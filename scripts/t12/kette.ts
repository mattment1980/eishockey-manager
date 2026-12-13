/**
 * T-12 Engine-Vollprüfung: Rechenkette einer Phase mit Protokoll. Fertige Schritte (Ergebnisdatei vorhanden) werden übersprungen,
 * ein Abbruch kostet nur den laufenden Schritt. Jedes Spiel hat eine Zeitgrenze; Überschreitung zählt als „hängt“.
 *
 *   npx tsx scripts/t12/kette.ts phase1 [--probe] [--kerne 8] [--aus t12-ergebnisse]
 */
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import type { LabLeague } from '@ehm/sim';
import { BASE_SPREAD } from './lib.ts';
import { EDGE } from './edge.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const PROBE = args.includes('--probe');
const KERNE = Number(opt('--kerne', String(Math.min(8, availableParallelism()))));
const PHASE = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a)) ?? 'phase1';
const OUT = join(ROOT, opt('--aus', 't12-ergebnisse'), PHASE + (PROBE ? '-probe' : '') + (args.includes('--nur') ? '-teil' : ''));
const GAME_MS = 5000;
/** nur diese Schritte rechnen (Präfix, mit Komma getrennt), z. B. --nur 1-wiederholbarkeit */
const NUR = opt('--nur', '').split(',').filter(Boolean);
const want = (name: string) => !NUR.length || NUR.some((n) => name.startsWith(n));
mkdirSync(OUT, { recursive: true });
const LOG = join(OUT, 'protokoll.log');
const log = (s: string) => { const line = `[${new Date().toISOString()}] ${s}`; console.log(line); appendFileSync(LOG, line + '\n'); };

// ---------- Worker ----------
let bundleP: Promise<string> | null = null;
const getBundle = () => (bundleP ??= makeBundle());
async function makeBundle(): Promise<string> {
  let bundle = '';
  const h = createHash('sha1').update(readFileSync(join(ROOT, 'scripts/t12/worker.ts'))).update(readFileSync(join(ROOT, 'scripts/t12/lib.ts'))).update(readFileSync(join(ROOT, 'scripts/t12/edge.ts'))).digest('hex').slice(0, 8);
  bundle = join(ROOT, 'node_modules/.cache', `t12-worker-${h}.mjs`);
  mkdirSync(dirname(bundle), { recursive: true });
  if (!existsSync(bundle)) await build({ entryPoints: [join(ROOT, 'scripts/t12/worker.ts')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'warning' });
  return bundle;
}

type Out<R> = { res?: R; hang?: number; error?: string };
/** Ein Auftrag in einem eigenen Worker; meldet er `limitMs` lang keinen Fortschritt, wird er beendet (hang = letztes fertiges Spiel + 1) */
async function runJob<R>(job: Record<string, unknown>, limitMs: number): Promise<Out<R>> {
  const b = await getBundle();
  return new Promise((resolve) => {
    const w = new Worker(b, { workerData: job });
    let last = -1, timer: NodeJS.Timeout;
    const arm = () => { clearTimeout(timer); timer = setTimeout(() => { w.terminate(); resolve({ hang: last + 1 }); }, limitMs); };
    arm();
    w.on('message', (m: { type: string; g?: number; res?: R; msg?: string }) => {
      if (m.type === 'progress') { last = m.g!; arm(); }
      else if (m.type === 'done') { clearTimeout(timer); resolve({ res: m.res }); }
      else if (m.type === 'error') { clearTimeout(timer); resolve({ error: m.msg }); }
    });
    w.on('error', (e) => { clearTimeout(timer); resolve({ error: String(e?.stack ?? e) }); });
  });
}
async function pool<T, R>(tasks: T[], run: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(tasks.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(KERNE, tasks.length) }, async () => { while (next < tasks.length) { const i = next++; out[i] = await run(tasks[i]); } }));
  return out;
}

// ---------- Mannschaften ----------
const WORLDS = PROBE || args.includes('--nur') ? [2026] : [2026, 2027, 2028, 2029];
const DAYS = [0, 39];
const teamFile = (ws: number, day: number) => join(OUT, '..', 'mannschaften', `${ws}-${day}.json.gz`);
const leagues = new Map<string, LabLeague[]>();
async function ensureTeams() {
  mkdirSync(join(OUT, '..', 'mannschaften'), { recursive: true });
  const todo = WORLDS.flatMap((ws) => DAYS.map((day) => ({ ws, day }))).filter((x) => !existsSync(teamFile(x.ws, x.day)));
  if (todo.length) log(`Mannschaften bauen: ${todo.map((x) => `${x.ws}/${x.day}`).join(', ')}`);
  await pool(todo, async (x) => {
    const r = await runJob<LabLeague[]>({ kind: 'teams', ws: x.ws, day: x.day }, 20 * 60_000);
    if (!r.res) throw new Error(`Mannschaften ${x.ws}/${x.day}: ${r.error ?? 'hängt'}`);
    writeFileSync(teamFile(x.ws, x.day), gzipSync(JSON.stringify(r.res)));
  });
  for (const ws of WORLDS) for (const day of DAYS) leagues.set(`${ws}-${day}`, JSON.parse(gunzipSync(readFileSync(teamFile(ws, day))).toString()));
}
const lg = (ws: number, day: number, level: number) => leagues.get(`${ws}-${day}`)!.find((l) => l.level === level)!;

// ---------- Schritte ----------
const save = (name: string, data: unknown) => writeFileSync(join(OUT, name + '.json.gz'), gzipSync(JSON.stringify(data)));
const done = (name: string) => !want(name) || existsSync(join(OUT, name + '.json.gz'));

/** Spiele eines Szenarios auf alle Welten verteilt (Stücke zu 500 Spielen) */
async function games(name: string, spec: { scenario: 'spiegel' | 'liga'; level: number; day: number; n: number; salt: string; spread?: unknown; deltaA?: number; team?: unknown; teamB?: unknown; books?: boolean }) {
  if (done(name)) return;
  const per = Math.ceil(spec.n / WORLDS.length);
  const tasks = WORLDS.flatMap((ws) => Array.from({ length: Math.ceil(per / 500) }, (_, k) => ({ ws, from: k * 500, count: Math.min(500, per - k * 500) })));
  const t0 = Date.now();
  const parts = await pool(tasks, async (t) => {
    const r = await runJob<{ recs: number[][]; books?: unknown }>({ kind: 'games', scenario: spec.scenario, league: lg(t.ws, spec.day, spec.level), salt: spec.salt, from: t.from, count: t.count, spread: spec.spread, deltaA: spec.deltaA, team: spec.team, teamB: spec.teamB, books: spec.books }, 60_000);
    if (!r.res) { log(`  ${name} Welt ${t.ws} ab ${t.from}: ${r.error ? 'Fehler ' + r.error.split('\n')[0] : 'hängt bei Spiel ' + r.hang}`); return { ws: t.ws, recs: [] as number[][], err: r.error ?? `hängt ${r.hang}` }; }
    return { ws: t.ws, recs: r.res.recs, books: r.res.books };
  });
  save(name, { spec, worlds: WORLDS, parts });
  log(`  fertig ${name}: ${parts.reduce((a, p) => a + p.recs.length, 0)} Spiele, ${Math.round((Date.now() - t0) / 1000)} s`);
}

const SALTS = ['s1', 's2', 's3', 's4', 's5'];
const N = PROBE ? 400 : 10_000;
const LEVELS = [1, 2, 3];
const DELTAS = [0, 0.5, 1, 1.5, 2, 3, 4];

async function phase1() {
  log(`Phase 1 · Stand ${existsSync(join(ROOT, 'STAND.txt')) ? readFileSync(join(ROOT, 'STAND.txt'), 'utf8').trim() : 'ohne STAND.txt'} · Kerne ${KERNE}${PROBE ? ' · PROBELAUF' : ''}`);
  await ensureTeams();

  // 1 Wiederholbarkeit: je Liga 600 Spiele in einem Stück und in 4 Stücken (andere Worker), mit/ohne Aufzeichnung, Kopie der Eingabe
  if (!done('1-wiederholbarkeit')) {
    const n = PROBE ? 40 : 600;
    const res: Record<string, unknown> = {};
    for (const level of LEVELS) {
      const L = lg(WORLDS[0], 39, level);
      const one = await runJob<any>({ kind: 'repro', league: L, from: 0, count: n }, 120_000);
      const four = await pool([0, 1, 2, 3], (k) => runJob<any>({ kind: 'repro', league: L, from: (k * n) / 4, count: n / 4 }, 120_000));
      res[`liga${level}`] = { one: one.res ?? one, four: four.map((f) => f.res ?? f) };
    }
    save('1-wiederholbarkeit', res);
    log('  fertig 1-wiederholbarkeit');
  }
  if (!done('1-spieltag')) {
    const r = await runJob<any>({ kind: 'daypath', ws: WORLDS[0], skip: 30, days: PROBE ? 2 : 14 }, 20 * 60_000);
    save('1-spieltag', r);
    log('  fertig 1-spieltag');
  }

  // 2 Buchhaltung: 4 Welten × 3 Ligen × Saisonstart/Spieltag 39, Hauptrunde und Playoff, Zustand gestreut an Spieltag 39
  if (!done('2-buchhaltung')) {
    const per = PROBE ? 50 : 1250;
    const tasks = WORLDS.flatMap((ws) => DAYS.flatMap((day) => LEVELS.map((level) => ({ ws, day, level }))));
    const parts = await pool(tasks, async (t) => ({ ...t, out: await runJob<any>({ kind: 'books', league: lg(t.ws, t.day, t.level), salt: 'books', from: 0, count: per, spread: t.day ? BASE_SPREAD : undefined }, 60_000) }));
    save('2-buchhaltung', parts);
    log('  fertig 2-buchhaltung');
  }

  // 3 Grenzfälle: je Fall 300 Spiele, Zeitgrenze je Spiel; hängt ein Spiel, geht es mit dem nächsten weiter
  if (!done('3-grenzfaelle')) {
    const n = PROBE ? 20 : 300;
    const names = Object.keys(EDGE);
    const parts = await pool(names, async (name) => {
      const res: { recs: number[][]; books: any[]; errors: Record<string, number>; errEx: string[]; hangs: number[] } = { recs: [], books: [], errors: {}, errEx: [], hangs: [] };
      let from = 0;
      while (from < n) {
        const r = await runJob<any>({ kind: 'edge', name, league: lg(WORLDS[0], 39, 1), from, count: n - from }, GAME_MS);
        if (r.res) { res.recs.push(...r.res.recs); res.books.push(r.res.books); for (const [k, v] of Object.entries(r.res.errors as Record<string, number>)) res.errors[k] = (res.errors[k] ?? 0) + v; if (r.res.errEx) res.errEx.push(r.res.errEx); break; }
        if (r.error) { res.errors[r.error.split('\n')[0]] = (res.errors[r.error.split('\n')[0]] ?? 0) + 1; res.errEx.push(r.error.slice(0, 400)); break; }
        res.hangs.push(from + r.hang!); from += r.hang! + 1;
      }
      return { name, note: EDGE[name].note, ...res };
    });
    save('3-grenzfaelle', parts);
    log('  fertig 3-grenzfaelle');
  }

  // 5 Rauschgrenze: Basis gegen Basis mit 5 Salzen (Spieltag 39, Zustand gestreut), Spiegel und Liga je Ligaebene
  for (const level of LEVELS) for (const sc of ['spiegel', 'liga'] as const) for (const salt of PROBE ? SALTS.slice(0, 2) : SALTS)
    await games(`5-rauschen-${sc}${level}-${salt}`, { scenario: sc, level, day: 39, n: N, salt, spread: BASE_SPREAD, books: true });

  // 6 Stärkekurve: A um Δ Anzeigepunkte stärker (Spiegel), Saisonstart ohne Streuung, Spieltag 39 mit Streuung; Liga am Saisonstart
  for (const level of LEVELS) for (const day of DAYS) for (const d of PROBE ? [0, 1] : DELTAS) {
    if (day === 39 && d === 0) continue; // = Rauschlauf s1
    await games(`6-kurve-l${level}-t${day}-d${d}`, { scenario: 'spiegel', level, day, n: N, salt: 's1', spread: day ? BASE_SPREAD : undefined, deltaA: d });
  }
  for (const level of LEVELS) await games(`6-liga-l${level}-t0`, { scenario: 'liga', level, day: 0, n: PROBE ? 400 : 12_000, salt: 's1' });

  // 4 Würfeltabelle: gewürfelte Welt mit alter Tabelle, neu eichen, gewürfelt mit neuer Tabelle, Engine – je 8 Welten × 3 Saisons
  const simlab = (name: string, a: string[]) => {
    if (!want(name) || existsSync(join(OUT, name + '.ok'))) return;
    log(`  pnpm simlab ${a.join(' ')}`);
    const t0 = Date.now();
    const r = spawnSync('pnpm', ['simlab', ...a], { cwd: ROOT, shell: true, encoding: 'utf8', maxBuffer: 1 << 28 });
    writeFileSync(join(OUT, name + '.txt'), (r.stdout ?? '') + '\n--- stderr ---\n' + (r.stderr ?? ''));
    if (r.status !== 0) { log(`  ${name}: Code ${r.status}`); return; }
    writeFileSync(join(OUT, name + '.ok'), String(Date.now() - t0));
    log(`  fertig ${name} (${Math.round((Date.now() - t0) / 1000)} s)`);
  };
  const welt = PROBE ? ['--welten', '1', '--saisons', '1'] : ['--welten', '8', '--saisons', '3'];
  const cal = join(ROOT, 'packages/sim/calibration.json');
  if (!existsSync(join(OUT, 'calibration-alt.json'))) copyFileSync(cal, join(OUT, 'calibration-alt.json'));
  simlab('4-wuerfel-alt', [...welt, '--spiele', 'wuerfel', '--kerne', String(KERNE), '--name', `t12-${PHASE}${PROBE ? '-probe' : ''}-wuerfel-alt`]);
  if (!PROBE) {
    simlab('4-eichen', ['eichen']);
    if (existsSync(join(OUT, '4-eichen.ok')) && !existsSync(join(OUT, 'calibration-neu.json'))) copyFileSync(cal, join(OUT, 'calibration-neu.json'));
    simlab('4-wuerfel-neu', [...welt, '--spiele', 'wuerfel', '--kerne', String(KERNE), '--name', `t12-${PHASE}-wuerfel-neu`]);
  }
  simlab('4-engine', [...welt, '--kerne', String(KERNE), '--name', `t12-${PHASE}${PROBE ? '-probe' : ''}-engine`]);
  log('Phase 1 fertig.');
}

if (PHASE === 'phase1') await phase1();
else throw new Error('unbekannte Phase ' + PHASE);
