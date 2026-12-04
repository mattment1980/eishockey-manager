/**
 * Simulationsumgebung, Lieferung 1: Welt-Läufe parallel, Variante gegen Basis (Projekt `simulationsumgebung-v2.md`, Doku `docs/simlab.md`).
 *
 *   pnpm simlab                                   nur die Basis rechnen und gegen die Zielwerte zeigen
 *   pnpm simlab <variante> [<variante> …]         Varianten gegen die Basis
 *   pnpm simlab --liste                           fertige Varianten und Zielwerte anzeigen
 *
 * Optionen: --welten 8 · --saisons 15 · --kerne <n> · --modus basis|strategie · --ziel result,goals (Zielkennzahlen)
 *           --name <ordner> · --frisch (Zwischenspeicher der Basis nicht nutzen) · --start 2026 (erster Startwert)
 * <variante> = Name aus `data/lab/presets.ts`, Pfad zu einer JSON-Datei oder JSON direkt, z. B. '{"PROMOTION.PHASE":[0.3,0.7]}'.
 *
 * Ablauf: Der Worker wird einmal mit esbuild gebündelt (schneller als tsx). Jeder Lauf (Variante × Welt) bekommt einen eigenen
 * Worker, der die Stellschrauben vor dem Erzeugen der Welt setzt. Das Ergebnis hängt nicht von der Zahl der Kerne ab.
 * Die Basis wird je Code-Stand zwischengespeichert. Ausgabe: Konsole und `sim-ergebnisse/<name>/` (ergebnis.json, bericht.md).
 */
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { build } from 'esbuild';
import { LAB } from '@ehm/data';
import { checkOverrides, compare, lines, order, TARGETS, type Compared, type Job, type JobResult, type Line, type Overrides } from '@ehm/sim';

const ROOT = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k: string) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };

if (flag('--liste')) {
  console.log('Fertige Varianten:');
  for (const [k, v] of Object.entries(LAB.VARIANTEN)) console.log(`  ${k.padEnd(26)} ${v.text}`);
  console.log('\nZielwerte (--ziel <schlüssel>,…):');
  for (const t of TARGETS) console.log(`  ${t.key.padEnd(14)} ${t.label}`);
  process.exit(0);
}

const welten = Number(opt('--welten') ?? 8);
const saisons = Number(opt('--saisons') ?? 15);
const start = Number(opt('--start') ?? 2026);
const mode = (opt('--modus') ?? 'basis') as Job['mode'];
// Standard: höchstens 8 Worker – auf einem Rechner mit 8 Kernen / 16 Threads bringen mehr kaum etwas
const kerne = Math.max(1, Number(opt('--kerne') ?? Math.min(8, availableParallelism())));
const primary = (opt('--ziel') ?? 'result').split(',').map((x) => x.trim()).filter(Boolean);
const name = opt('--name') ?? new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const frisch = flag('--frisch');
for (const k of primary) if (!TARGETS.some((t) => t.key === k)) throw new Error(`Unbekannte Zielkennzahl ${k} (siehe --liste)`);
if (!(welten >= 1) || !(saisons >= 1)) throw new Error('--welten und --saisons müssen mindestens 1 sein');
const seeds = Array.from({ length: welten }, (_, i) => start + i);

/** Variante aus Name, Datei oder JSON */
function variante(x: string): { key: string; params: Overrides } {
  if (LAB.VARIANTEN[x]) return { key: x, params: LAB.VARIANTEN[x].params };
  if (existsSync(x)) return { key: x.replace(/^.*\//, '').replace(/\.json$/, ''), params: JSON.parse(readFileSync(x, 'utf8')) };
  const params = JSON.parse(x);
  return { key: 'eigen-' + createHash('sha1').update(x).digest('hex').slice(0, 6), params };
}
const varianten = args.map(variante);
// Tippfehler und falsche Formen melden, bevor irgendein Worker startet
for (const v of varianten) checkOverrides(v.params);

/** Code-Stand: Prüfsumme über alle Quelltexte der Pakete (Basis neu rechnen, sobald sich etwas ändert) */
function stand(): string {
  const h = createHash('sha1');
  const walk = (d: string) => { for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts')) h.update(readFileSync(p)); } };
  for (const pkg of ['core', 'data', 'schema', 'sim']) walk(join(ROOT, 'packages', pkg, 'src'));
  return h.digest('hex').slice(0, 10);
}
const commit = (() => { try { return execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() + (execSync('git status --porcelain', { cwd: ROOT }).toString().trim() ? '+geändert' : ''); } catch { return 'unbekannt'; } })();
const codeStand = stand();
const CACHE = join(ROOT, 'node_modules', '.cache', 'simlab');
mkdirSync(CACHE, { recursive: true });

// Worker einmal bündeln
const bundle = join(CACHE, `worker-${codeStand}.mjs`);
if (!existsSync(bundle)) {
  await build({ entryPoints: [join(ROOT, 'packages/sim/src/worker.ts')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'warning' });
}

type Task = { label: string; job: Job; file: string | null };
function runTask(t: Task): Promise<JobResult> {
  if (t.file && !frisch && existsSync(t.file)) {
    try { return Promise.resolve(JSON.parse(readFileSync(t.file, 'utf8')) as JobResult); } catch { /* neu rechnen */ }
  }
  return new Promise((res, rej) => {
    const w = new Worker(bundle, { workerData: t.job });
    w.on('message', (m: { type: string; done?: number; seconds?: number; res?: JobResult }) => {
      if (m.type === 'progress') process.stderr.write(`  ${t.label} · Welt ${t.job.seed}: Saison ${m.done}/${t.job.seasons} (${m.seconds} s)\n`);
      else if (m.type === 'done') { if (t.file) writeFileSync(t.file, JSON.stringify(m.res)); res(m.res!); }
    });
    w.on('error', rej);
    w.on('exit', (code) => { if (code !== 0) rej(new Error(`Lauf ${t.label} Welt ${t.job.seed} beendet mit Code ${code}`)); });
  });
}
async function pool(tasks: Task[]): Promise<JobResult[]> {
  const out: JobResult[] = new Array(tasks.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(kerne, tasks.length) }, async () => { while (next < tasks.length) { const i = next++; out[i] = await runTask(tasks[i]); } }));
  return out;
}

const baseDir = join(CACHE, `basis-${codeStand}-${mode}-${saisons}`);
mkdirSync(baseDir, { recursive: true });
const tasks: Task[] = [
  ...seeds.map((seed) => ({ label: 'Basis', job: { mode, seed, seasons: saisons, params: {} }, file: join(baseDir, `welt-${seed}.json`) })),
  ...varianten.flatMap((v) => seeds.map((seed) => ({ label: v.key, job: { mode, seed, seasons: saisons, params: v.params }, file: null }))),
];
const t0 = Date.now();
console.log(`Simulationsumgebung · ${welten} Welten × ${saisons} Saisons · ${1 + varianten.length} Stand/Stände · ${kerne} Worker · Code ${commit} (${codeStand})`);
const results = await pool(tasks);
const sekunden = Math.round((Date.now() - t0) / 1000);

const base = results.slice(0, welten);
const fmt = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '–');
const sign = (v: number, d = 2) => (Number.isFinite(v) ? (v > 0 ? '+' : '') + fmt(v, d) : '–');

const outDir = join(ROOT, 'sim-ergebnisse', name);
mkdirSync(outDir, { recursive: true });
const md: string[] = [`# Simulationslauf ${name}`, '', `- Welten: ${welten} (Startwerte ${seeds[0]}–${seeds.at(-1)}), Saisons: ${saisons}, Modus: ${mode}`, `- Code: ${commit}, Stand ${codeStand}, Config-Prüfsumme der Basis ${base[0].configHash}`, `- Rechenzeit: ${sekunden} s mit ${kerne} Workern`, `- Zielkennzahlen: ${primary.join(', ')}`, ''];

// Basis gegen Zielwerte
const baseLines = order(lines(base.map((r) => r.run)).map((line) => ({ line, primary: primary.includes(line.target) })));
const head = '| Kennzahl | Liga | Wert | 95-%-Intervall über Welten | Ziel | Ampel |\n|---|---|---|---|---|---|';
const row = (l: Line, p: boolean) => `| ${p ? '**' + l.label + '**' : l.label} | ${l.liga} | ${fmt(l.value)} | ${Number.isFinite(l.lo) ? `${fmt(l.lo)} bis ${fmt(l.hi)}` : '–'} | ${l.ziel} | ${l.ampel} |`;
md.push('## Basis gegen Zielwerte', '', head, ...baseLines.map((x) => row(x.line, x.primary)), '');
console.log(`\nBasis (${sekunden} s gesamt) – Zielkennzahlen und alles außerhalb des Ziels:`);
for (const { line: l, primary: p } of baseLines) {
  if (!p && (l.ampel === 'grün' || l.ampel === 'Info' || l.ampel === 'keine Daten')) continue;
  console.log(`  ${(p ? '★ ' : '  ') + `${l.label} · ${l.liga}`.padEnd(64)} ${fmt(l.value).padStart(8)}  [${fmt(l.lo)} … ${fmt(l.hi)}]  Ziel ${l.ziel}  ${l.ampel}`);
}

// Varianten
const vergleiche: { key: string; params: Overrides; configHash: string; rows: Compared[] }[] = [];
varianten.forEach((v, vi) => {
  const res = results.slice(welten * (vi + 1), welten * (vi + 2));
  const rows = order(compare(base.map((r) => r.run), res.map((r) => r.run), primary));
  vergleiche.push({ key: v.key, params: v.params, configHash: res[0].configHash, rows });
  console.log(`\nVariante ${v.key}  ${JSON.stringify(v.params)}`);
  md.push(`## Variante ${v.key}`, '', '`' + JSON.stringify(v.params) + '`', '', '| Kennzahl | Liga | Basis | Variante | Unterschied | Intervall | sichtbar ab | Welten höher | Gleichlauf | Urteil |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const l = r.line;
    md.push(`| ${r.primary ? '**' + l.label + '**' : l.label} | ${l.liga} | ${fmt(l.value)} (${l.ampel}) | ${fmt(r.variant.value)} (${r.variant.ampel}) | ${sign(r.diff)} | ${Number.isFinite(r.lo) ? `${sign(r.lo)} bis ${sign(r.hi)}` : '–'} | ${fmt(r.detectable)} | ${r.up}/${r.n} | ${fmt(r.corr)} | ${r.verdict}${r.ampelChange ? ' · Ampelwechsel' : ''} |`);
    if (!r.primary && r.verdict !== 'echt und relevant' && !r.ampelChange) continue;
    console.log(`  ${(r.primary ? '★ ' : '  ') + `${l.label} · ${l.liga}`.padEnd(64)} ${fmt(l.value).padStart(8)} → ${fmt(r.variant.value).padStart(8)}  ${sign(r.diff).padStart(7)}  [${sign(r.lo)} … ${sign(r.hi)}]  ${r.up}/${r.n} Welten höher  ${r.verdict}${r.ampelChange ? `  (${l.ampel} → ${r.variant.ampel})` : ''}`);
  }
  md.push('');
});
if (welten < 8) console.log(`\nHinweis: Mit ${welten} Welt(en) sind die Intervalle sehr breit. Für Entscheidungen mindestens 8 Welten rechnen.`);

writeFileSync(join(outDir, 'bericht.md'), md.join('\n') + '\n');
writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify({
  name, commit, codeStand, mode, seeds, saisons, kerne, sekunden, primary,
  basis: { configHash: base[0].configHash, zeilen: baseLines.map((x) => x.line), laeufe: base.map((r) => r.run) },
  varianten: vergleiche.map((v, vi) => ({ key: v.key, params: v.params, configHash: v.configHash, zeilen: v.rows, laeufe: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) })),
}));
console.log(`\nBericht: sim-ergebnisse/${name}/bericht.md · Rohdaten: sim-ergebnisse/${name}/ergebnis.json`);
