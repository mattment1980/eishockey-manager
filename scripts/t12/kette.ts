/**
 * T-12 Engine-Vollprüfung: Rechenkette einer Phase mit Protokoll. Fertige Schritte (Ergebnisdatei vorhanden) werden übersprungen,
 * ein Abbruch kostet nur den laufenden Schritt. Jedes Spiel hat eine Zeitgrenze; Überschreitung zählt als „hängt“.
 *
 *   npx tsx scripts/t12/kette.ts phase1 [--probe] [--neutral] [--kerne 8] [--aus t12-ergebnisse]
 */
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { neutralLeague, type LabLeague } from '@ehm/sim';
import { BASE_SPREAD } from './lib.ts';
import { EDGE } from './edge.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const PROBE = args.includes('--probe');
/** P-27 V10: neutraler Zustand der Mannschaften (`neutralLeague`), gezogener Zustand (`spread`) entfällt; Welt-Läufe (Schritt 4) unverändert */
const NEUTRAL = args.includes('--neutral');
const KERNE = Number(opt('--kerne', String(Math.min(8, availableParallelism()))));
const PHASE = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a)) ?? 'phase1';
const OUT = join(ROOT, opt('--aus', 't12-ergebnisse'), PHASE + (PROBE ? '-probe' : '') + (NEUTRAL ? '-neutral' : '') + (args.includes('--nur') ? '-teil' : ''));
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
  // Schlüssel über das Werkzeug UND den Spielcode (core, data, sim, schema): sonst rechnet ein altes Bündel nach einer Engine-Änderung weiter (B-33)
  const hash = createHash('sha1');
  for (const f of ['scripts/t12/worker.ts', 'scripts/t12/lib.ts', 'scripts/t12/edge.ts', 'scripts/t12/labparams.ts']) hash.update(readFileSync(join(ROOT, f)));
  const walk = (dir: string): void => {
    for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p); else if (e.name.endsWith('.ts') || e.name.endsWith('.json')) hash.update(p).update(readFileSync(p));
    }
  };
  for (const pkg of ['core', 'data', 'sim', 'schema']) walk(join(ROOT, 'packages', pkg, 'src'));
  const h = hash.digest('hex').slice(0, 12);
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
    // --neutral: kein gezogener Zustand je Spiel (er würde den Neutralpunkt überschreiben)
    const w = new Worker(b, { workerData: NEUTRAL ? { ...job, spread: undefined } : job });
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
async function pool<T, R>(tasks: T[], run: (t: T) => Promise<R>): Promise<R[]> { return poolN(tasks, KERNE, run); }
async function poolN<T, R>(tasks: T[], n: number, run: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(tasks.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, tasks.length) }, async () => { while (next < tasks.length) { const i = next++; out[i] = await run(tasks[i]); } }));
  return out;
}

// ---------- Mannschaften ----------
const WORLDS = (PROBE && PHASE === 'phase1') || args.includes('--nur') ? [2026] : [2026, 2027, 2028, 2029];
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
  for (const ws of WORLDS) for (const day of DAYS) {
    const lgs = JSON.parse(gunzipSync(readFileSync(teamFile(ws, day))).toString()) as LabLeague[];
    leagues.set(`${ws}-${day}`, NEUTRAL ? lgs.map(neutralLeague) : lgs);
  }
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

// ======================================================================= Phase 2
/** Kennzahlen eines Satzes Spiele und gepaarte Unterschiede gegen die Basis (gleiche Welt und gleicher Spielindex) */
type P2Rec = number[];
const IDX = 22; // Spielindex im Datensatz
const RR = { aSide: 0, gh: 1, ga: 2, dec: 3, sh: 4, sa: 5, pph: 6, ppgh: 7, ppa: 8, ppga: 9, pimh: 10, pima: 11, hitsh: 12, hitsa: 13, tankh: 14, tanka: 15, enh: 16, ena: 17, gap: 18, edge: 19, exph: 20, expa: 21 };
const perGame: Record<string, (r: P2Rec) => number> = {
  goals: (r) => r[RR.gh] + r[RR.ga],
  ot: (r) => (r[RR.dec] > 0 ? 1 : 0),
  one: (r) => (Math.abs(r[RR.gh] - r[RR.ga]) === 1 ? 1 : 0),
  big: (r) => (Math.abs(r[RR.gh] - r[RR.ga]) >= 3 ? 1 : 0),
  ge10: (r) => (r[RR.gh] + r[RR.ga] >= 10 ? 1 : 0),
  homeWin: (r) => (r[RR.gh] > r[RR.ga] ? 1 : 0),
  shots: (r) => r[RR.sh] + r[RR.sa],
  pim: (r) => r[RR.pimh] + r[RR.pima],
  hits: (r) => r[RR.hitsh] + r[RR.hitsa],
  pp: (r) => r[RR.pph] + r[RR.ppa],
  ppg: (r) => r[RR.ppgh] + r[RR.ppga],
  en: (r) => r[RR.enh] + r[RR.ena],
  tank: (r) => (Number.isFinite(r[RR.tankh]) ? (r[RR.tankh] + r[RR.tanka]) / 2 : 0),
  expo: (r) => (r[RR.exph] + r[RR.expa]) / 2,
};
/** Favorit gewinnt (Spiele mit Abstand im Bereich), Heimsieg bei gleicher Stärke */
/** Phase 3: Sicht der geprüften Seite (aSide 0 = Heim, 1 = Gast) */
const P3 = PHASE.startsWith('phase3') || PHASE.startsWith('phase4');
const me = (r: P2Rec, h: number, a: number) => (r[RR.aSide] === 1 ? r[a] : r[h]);
const perP3: Record<string, (r: P2Rec) => number> = {
  pWin: (r) => (me(r, RR.gh, RR.ga) > me(r, RR.ga, RR.gh) ? 1 : 0),
  pPts: (r) => { const w = me(r, RR.gh, RR.ga) > me(r, RR.ga, RR.gh); return r[RR.dec] === 0 ? (w ? 3 : 0) : w ? 2 : 1; },
  pGF: (r) => me(r, RR.gh, RR.ga), pGA: (r) => me(r, RR.ga, RR.gh), pSF: (r) => me(r, RR.sh, RR.sa), pSA: (r) => me(r, RR.sa, RR.sh),
  pPP: (r) => me(r, RR.pph, RR.ppa), pPPG: (r) => me(r, RR.ppgh, RR.ppga), pPKGA: (r) => me(r, RR.ppga, RR.ppgh), pPIM: (r) => me(r, RR.pimh, RR.pima),
  pTank: (r) => me(r, RR.tankh, RR.tanka),
};
const favWin = (r: P2Rec) => ((r[RR.gh] > r[RR.ga]) === (r[RR.gap] > 0) ? 1 : 0);
const BINS: Record<string, (r: P2Rec) => boolean> = { fav1: (r) => Math.abs(r[RR.gap]) >= 0.5 && Math.abs(r[RR.gap]) < 1.5, fav2: (r) => Math.abs(r[RR.gap]) >= 1.5 && Math.abs(r[RR.gap]) < 2.5, heim: (r) => Math.abs(r[RR.gap]) < 0.5 };
function logit3(R: P2Rec[]): number[] {
  let b = [0, 0, 0];
  for (let it = 0; it < 25; it++) {
    const g = [0, 0, 0], H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const r of R) {
      const v = [1, r[RR.gap], Number.isFinite(r[RR.edge]) ? r[RR.edge] : 0];
      const p = 1 / (1 + Math.exp(-(b[0] + b[1] * v[1] + b[2] * v[2])));
      const y = r[RR.gh] > r[RR.ga] ? 1 : 0;
      for (let j = 0; j < 3; j++) { g[j] += (y - p) * v[j]; for (let k = 0; k < 3; k++) H[j][k] += p * (1 - p) * v[j] * v[k]; }
    }
    for (let j = 0; j < 3; j++) H[j][j] += 1e-6;
    const M = H.map((row, i) => [...row, g[i]]);
    for (let c = 0; c < 3; c++) { let pv = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[pv][c])) pv = r; [M[c], M[pv]] = [M[pv], M[c]]; for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } }
    const d = M.map((row, i) => row[3] / M[i][i]);
    if (d.some((x) => !Number.isFinite(x))) break;
    b = b.map((x, i) => x + d[i]);
  }
  return b;
}
const sig = (x: number) => 100 / (1 + Math.exp(-x));
function summarize(base: Map<string, P2Rec>, recs: P2Rec[], paired: boolean) {
  const n = recs.length;
  const out: Record<string, unknown> = { n };
  const meanEdge = recs.reduce((a, r) => a + (Number.isFinite(r[RR.edge]) ? r[RR.edge] : 0), 0) / Math.max(1, n);
  const b = logit3(recs);
  out.logit = { p1: sig(b[1]), p2: sig(2 * b[1]), heim: sig(b[0] + b[2] * meanEdge), steigung: b[1] };
  const stats = (vals: number[]) => { const m = vals.reduce((a, x) => a + x, 0) / Math.max(1, vals.length); const sd = Math.sqrt(vals.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, vals.length - 1)); return { m, ci: (1.96 * sd) / Math.sqrt(Math.max(1, vals.length)), n: vals.length }; };
  const val: Record<string, number> = {}, diff: Record<string, { m: number; ci: number; n: number }> = {};
  for (const [k, f] of Object.entries(perGame)) val[k] = recs.reduce((a, r) => a + f(r), 0) / Math.max(1, n);
  if (P3) for (const [k, f] of Object.entries(perP3)) val[k] = recs.reduce((a, r) => a + f(r), 0) / Math.max(1, n);
  for (const [k, sel] of Object.entries(BINS)) { const s = recs.filter(sel); val[k] = (100 * s.reduce((a, r) => a + (k === 'heim' ? perGame.homeWin(r) : favWin(r)), 0)) / Math.max(1, s.length); }
  val.save = 100 * (1 - recs.reduce((a, r) => a + r[RR.gh] + r[RR.ga] - r[RR.enh] - r[RR.ena] - (r[RR.dec] === 2 ? 1 : 0), 0) / Math.max(1, recs.reduce((a, r) => a + r[RR.sh] + r[RR.sa], 0)));
  val.ppq = (100 * val.ppg) / Math.max(1e-9, val.pp);
  out.val = val;
  if (paired) {
    const pairs = recs.map((r) => [base.get(`${r[RR.gap]}|${r[IDX]}|${r[RR.edge]}|${r[23]}`), r] as const).filter((x): x is readonly [P2Rec, P2Rec] => !!x[0]);
    for (const [k, f] of Object.entries(perGame)) diff[k] = stats(pairs.map(([a, v]) => f(v) - f(a)));
    if (P3) for (const [k, f] of Object.entries(perP3)) diff[k] = stats(pairs.map(([a, v]) => (k === 'pWin' ? 100 : 1) * (f(v) - f(a))));
    for (const [k, sel] of Object.entries(BINS)) diff[k] = stats(pairs.filter(([a]) => sel(a)).map(([a, v]) => 100 * ((k === 'heim' ? perGame.homeWin(v) : favWin(v)) - (k === 'heim' ? perGame.homeWin(a) : favWin(a)))));
    for (const k of ['ot', 'one', 'big', 'ge10', 'homeWin']) diff[k] = { m: 100 * diff[k].m, ci: 100 * diff[k].ci, n: diff[k].n };
    // Verlängerung gezielt: nur Spiele, die in der Basis in die Verlängerung gehen (bis 60:00 gleicher Verlauf, wenn nur OT-Werte geändert sind)
    const ot = pairs.filter(([a]) => a[RR.dec] > 0);
    diff.otErreicht = stats(ot.map(([, v]) => 100 * (v[RR.dec] > 0 ? 1 : 0)));
    diff.otSo = stats(ot.map(([a, v]) => 100 * ((v[RR.dec] === 2 ? 1 : 0) - (a[RR.dec] === 2 ? 1 : 0))));
    diff.otHeim = stats(ot.map(([a, v]) => 100 * (perGame.homeWin(v) - perGame.homeWin(a))));
    diff.otFav = stats(ot.filter(([a]) => Math.abs(a[RR.gap]) >= 0.5).map(([a, v]) => 100 * (favWin(v) - favWin(a))));
    diff.otGleich = stats(ot.map(([a, v]) => 100 * (v[RR.gh] === a[RR.gh] && v[RR.ga] === a[RR.ga] && v[RR.dec] === a[RR.dec] ? 1 : 0)));
    const bl = logit3(pairs.map(([a]) => a));
    out.logitBasis = { p1: sig(bl[1]), p2: sig(2 * bl[1]), heim: sig(bl[0] + bl[2] * meanEdge) };
    out.diff = diff;
    out.gepaart = pairs.length;
  }
  return out;
}

type Variante = { id: string; block: number; key: string; stufe: string; label: string; faktor?: number; value: unknown; n: number; edge?: number; teams?: string;
  gruppe?: string; p3?: unknown; p3opp?: unknown; phase?: 'regular' | 'playoff'; params?: Record<string, unknown>; salt?: string; level?: number; day?: number; paar?: [string, string] };
async function phase2() {
  const BLOCK = Number(opt('--block', '1'));
  const N_SCALE = PROBE ? 0.02 : 1;
  log(`${P3 ? (PHASE.startsWith("phase4") ? (PHASE === "phase4" ? "Phase 4" : "Phase 4 Nachlauf") : "Phase 3") : `Phase 2 · Block ${BLOCK}`} · Stand ${existsSync(join(ROOT, 'STAND.txt')) ? readFileSync(join(ROOT, 'STAND.txt'), 'utf8').trim() : '?'} · Kerne ${KERNE}${PROBE ? ' · PROBELAUF' : ''}`);
  await ensureTeams();
  const DAY = 39, LEVEL = 1;
  const all = P3
    ? (JSON.parse(readFileSync(join(ROOT, `scripts/t12/${PHASE}-varianten.json`), 'utf8')).varianten as Variante[])
    : BLOCK === 3
    ? (JSON.parse(readFileSync(join(ROOT, 'scripts/t12/phase2-block3.json'), 'utf8')).varianten as Variante[])
    : (JSON.parse(readFileSync(join(ROOT, 'scripts/t12/phase2-varianten.json'), 'utf8')) as Variante[]);
  let vars = all.filter((v) => (P3 || v.block === BLOCK) && v.stufe !== 'basis');
  /** Zeitgrenze (Minuten): danach keine neuen Varianten mehr beginnen (Abbruchregel: mehr als doppelt so lang wie geplant) */
  const MAX_MIN = Number(opt('--max-min', '0'));
  if (BLOCK === 1 && !P3) {
    // A4 Kurve Heimvorteil (für alle Spiele fest), A5 Auto-Aufstellung (Mannschaften je Wert neu gebaut)
    for (const e of [0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.2, 0.5, 1]) vars.push({ id: `homeEdge@${e}`, block: 1, key: 'homeEdge (Eingabe)', stufe: 'kurve', label: String(e), value: e, n: 10000, edge: e });
    for (const m of [0, 10, 15, 25, 40, 100, 2000]) vars.push({ id: `LINEUP.OFF_POSITION_MARGIN@${m}`, block: 1, key: 'LINEUP.OFF_POSITION_MARGIN', stufe: m === 15 || m === 25 ? 'grob' : 'extrem', label: String(m), value: m, n: 5000, teams: `lineup-${m}` });
  }
  if (PROBE) vars = vars.filter((_, i) => i % 40 === 0);
  const per = (n: number) => Math.max(10, Math.round((n * N_SCALE) / WORLDS.length));
  const runGames = async (v: Variante | null, leagueOf: (ws: number) => LabLeague, salt = 'p2', nBase = 20000): Promise<{ recs: P2Rec[]; hangs: string[]; errors: string[]; books: Record<string, number> }> => {
    const n = per(v ? v.n : nBase);
    const tasks = WORLDS.flatMap((ws) => Array.from({ length: Math.ceil(n / 1250) }, (_, k) => ({ ws, from: k * 1250, count: Math.min(1250, n - k * 1250) })));
    const res = { recs: [] as P2Rec[], hangs: [] as string[], errors: [] as string[], books: {} as Record<string, number> };
    // Heimvorteil 0 ist ein Wert, nicht „nicht gesetzt“ (Werkzeugfehler Block 1)
    const params = v?.params ?? (v && !P3 && v.edge === undefined && !v.teams ? { [v.key]: v.value } : undefined);
    await poolN(tasks, WORLDS.length, async (t) => {
      let from = t.from; const end = t.from + t.count; let hangs = 0;
      while (from < end) {
        const r = await runJob<{ recs: P2Rec[]; books?: { bad: Record<string, number> } }>({ kind: 'games', scenario: 'liga', league: leagueOf(t.ws), salt, from, count: end - from, spread: BASE_SPREAD, params, edge: v?.edge, books: v?.stufe === 'extrem', p3side: P3, p3: v?.p3, p3opp: v?.p3opp, phase: v?.phase }, GAME_MS);
        if (r.res) { for (const x of r.res.recs) { x.push(t.ws); res.recs.push(x); } for (const [k, c] of Object.entries(r.res.books?.bad ?? {})) res.books[k] = (res.books[k] ?? 0) + c; break; }
        if (r.error) { res.errors.push(`${t.ws}/${from}: ${r.error.split('\n')[0].slice(0, 200)}`); break; }
        res.hangs.push(`${t.ws}/${from + r.hang!}`); from += r.hang! + 1;
        if (++hangs >= 3) { res.hangs.push(`${t.ws}: nach 3 Hängern abgebrochen`); break; }
      }
    });
    return res;
  };
  // Basen: je Salz, Liga und Spieltag eine (Block 1/2: Salz p2, Liga 1, Spieltag 39 → basis.json.gz)
  const keyOf = (r: P2Rec) => `${r[RR.gap]}|${r[IDX]}|${r[RR.edge]}|${r[23]}`;
  type Base = { byKey: Map<string, P2Rec>; byIdx: Map<string, P2Rec> };
  const bases = new Map<string, Promise<Base>>();
  const baseOf = (salt: string, level: number, day: number): Promise<Base> => {
    const id = `${salt}|${level}|${day}`;
    if (!bases.has(id)) bases.set(id, (async () => {
      const std = salt === 'p2' && level === LEVEL && day === DAY;
      const f = join(OUT, std ? 'basis.json.gz' : `basis-${salt}-L${level}-T${day}.json.gz`);
      let recs: P2Rec[];
      if (existsSync(f)) recs = JSON.parse(gunzipSync(readFileSync(f)).toString());
      else {
        const t0 = Date.now(); const nB = salt === 'p3' ? 40000 : 20000;
        recs = (await runGames(null, (ws) => lg(ws, day, level), salt, nB)).recs;
        writeFileSync(f, gzipSync(JSON.stringify(recs)));
        writeFileSync(f.replace('.json.gz', '-zusammenfassung.json'), JSON.stringify(summarize(new Map(), recs, false)));
        log(`  Basis ${id}: ${recs.length} Spiele, ${Math.round((Date.now() - t0) / 1000)} s`);
      }
      return { byKey: new Map(recs.map((r) => [keyOf(r), r])), byIdx: new Map(recs.map((r) => [`${r[23]}|${r[IDX]}`, r])) };
    })());
    return bases.get(id)!;
  };
  const std = await baseOf('p2', LEVEL, DAY);
  if (!existsSync(join(OUT, 'basis-zusammenfassung.json'))) writeFileSync(join(OUT, 'basis-zusammenfassung.json'), JSON.stringify(summarize(std.byKey, [...std.byKey.values()], false)));
  const sumFile = join(OUT, P3 ? `${PHASE}.jsonl` : `block${BLOCK}.jsonl`);
  const doneIds = new Set(existsSync(sumFile) ? readFileSync(sumFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
  mkdirSync(join(OUT, 'roh'), { recursive: true });
  const teamCache = new Map<string, LabLeague[]>();
  const t0 = Date.now(); let k = 0; const todo = vars.filter((v) => !doneIds.has(v.id));
  log(`  ${todo.length} von ${vars.length} Varianten offen`);
  let stopped = 0;
  await poolN(todo, Math.max(1, Math.floor(KERNE / WORLDS.length)), async (v) => {
    if (MAX_MIN && (Date.now() - t0) / 60000 > MAX_MIN) { if (!stopped++) log(`  ZEITGRENZE ${MAX_MIN} min erreicht – keine neuen Varianten mehr`); return; }
    const salt = v.salt ?? 'p2', level = v.level ?? LEVEL, day = v.day ?? DAY;
    const base = await baseOf(salt, level, day);
    let leagueOf = (ws: number) => lg(ws, day, level);
    if (v.teams) {
      if (!teamCache.has(v.teams)) {
        const built = await pool(WORLDS, async (ws) => { const r = await runJob<LabLeague[]>({ kind: 'teams', ws, day: DAY, params: { [v.key]: v.value } }, 30 * 60_000); if (!r.res) throw new Error(`Mannschaften ${v.id} ${ws}: ${r.error ?? 'hängt'}`); return r.res.find((l) => l.level === LEVEL)!; });
        teamCache.set(v.teams, built);
      }
      const built = teamCache.get(v.teams)!; leagueOf = (ws) => built[WORLDS.indexOf(ws)];
    }
    const r = await runGames(v, leagueOf, salt);
    // gepaart über Welt + Spielnummer; bei geändertem Heimvorteil oder neuen Mannschaften Paarung nur über den Index
    const paired = !v.teams;
    const bm = new Map<string, P2Rec>();
    if (paired) for (const x of r.recs) { const b = base.byIdx.get(`${x[23]}|${x[IDX]}`); if (b) bm.set(keyOf(x), b); }
    const s = summarize(bm, r.recs, paired);
    const line = { id: v.id, gruppe: v.gruppe, paar: v.paar, params: v.params, salt, level, day, key: v.key, stufe: v.stufe, label: v.label, faktor: v.faktor, value: v.value, ...s, hangs: r.hangs, errors: r.errors, books: r.books };
    appendFileSync(sumFile, JSON.stringify(line) + '\n');
    writeFileSync(join(OUT, 'roh', `${v.id.replace(/[^A-Za-z0-9_.@-]/g, '_')}.json.gz`), gzipSync(JSON.stringify(r.recs)));
    if (++k % 25 === 0 || r.hangs.length || r.errors.length) log(`  ${k}/${todo.length} (${Math.round((Date.now() - t0) / 60000)} min) zuletzt ${v.id}${r.hangs.length ? ' HÄNGT ' + r.hangs.length : ''}${r.errors.length ? ' FEHLER ' + r.errors[0] : ''}`);
  });
  log(`${P3 ? (PHASE.startsWith("phase4") ? (PHASE === "phase4" ? "Phase 4" : "Phase 4 Nachlauf") : "Phase 3") : `Phase 2 Block ${BLOCK}`} ${stopped ? `abgebrochen nach Zeitgrenze (${stopped} Varianten nicht begonnen)` : 'fertig'} (${Math.round((Date.now() - t0) / 60000)} min).`);
}

if (PHASE === 'phase1') await phase1();
else if (PHASE === 'phase2' || P3) await phase2();
else throw new Error('unbekannte Phase ' + PHASE);

