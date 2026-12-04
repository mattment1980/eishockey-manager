/**
 * Simulationsumgebung, Lieferung 1: Welt-Läufe parallel, Variante gegen Basis (Projekt `simulationsumgebung-v2.md`, Doku `docs/simlab.md`).
 *
 *   pnpm simlab                                   nur die Basis rechnen und gegen die Zielwerte zeigen
 *   pnpm simlab <variante> [<variante> …]         Varianten gegen die Basis
 *   pnpm simlab --liste                           fertige Varianten und Zielwerte anzeigen
 *   pnpm simlab spiel … | pnpm simlab eichen      Spiel-Labor und Würfeltabelle (siehe `scripts/simlab-spiel.ts`)
 *   pnpm simlab strategie …                       Vereinsstrategien im Vergleich (siehe `scripts/simlab-strategie.ts`)
 *   pnpm simlab verein plan|lauf|tornado …        Vereins-Rechner (siehe `scripts/simlab-verein.ts`)
 *
 * Optionen: --welten 8 · --saisons 15 · --kerne <n> · --ziel result,goals (Zielkennzahlen)
 *           --spiele engine|wuerfel (Standard engine; wuerfel = Ergebnisse aus der Würfeltabelle, rund doppelt so schnell, nur für Wirtschaftsfragen)
 *           --name <ordner> · --frisch (Zwischenspeicher der Basis nicht nutzen) · --start 2026 (erster Startwert)
 * <variante> = Name aus `data/lab/presets.ts`, Pfad zu einer JSON-Datei oder JSON direkt, z. B. '{"PROMOTION.PHASE":[0.3,0.7]}'.
 *
 * Ablauf: Der Worker wird einmal mit esbuild gebündelt (schneller als tsx). Jeder Lauf (Variante × Welt) bekommt einen eigenen
 * Worker, der die Stellschrauben vor dem Erzeugen der Welt setzt. Das Ergebnis hängt nicht von der Zahl der Kerne ab.
 * Die Basis wird je Code-Stand zwischengespeichert. Ausgabe: Konsole und `sim-ergebnisse/<name>/` (ergebnis.json, bericht.md).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAB } from '@ehm/data';
import { checkOverrides, compare, lines, order, TARGETS, type Compared, type Job, type JobResult, type Line, type Overrides } from '@ehm/sim';
import { chart, writeReport } from './simlab-html.ts';
import { CACHE, ROOT, codeStand as stand, commitLabel, defaultWorkers, fmt, loadCalibration, parseVariant, pool as runPool, runWorker, sign, workerBundle } from './simlab-lib.ts';

// Spiel-Labor und Würfeltabelle haben einen eigenen Befehlsteil
if (process.argv[2] === 'spiel' || process.argv[2] === 'eichen') { await import('./simlab-spiel.ts'); process.exit(0); }
if (process.argv[2] === 'strategie') { await import('./simlab-strategie.ts'); process.exit(0); }
if (process.argv[2] === 'verein') { await import('./simlab-verein.ts'); process.exit(0); }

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
const kerne = Math.max(1, Number(opt('--kerne') ?? defaultWorkers()));
const primary = (opt('--ziel') ?? 'result').split(',').map((x) => x.trim()).filter(Boolean);
const name = opt('--name') ?? new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const frisch = flag('--frisch');
const spiele = opt('--spiele') ?? 'engine';
if (spiele !== 'engine' && spiele !== 'wuerfel') throw new Error('--spiele engine oder wuerfel');
const cal = spiele === 'wuerfel' ? (loadCalibration() as Job['cal']) : null;
for (const k of primary) if (!TARGETS.some((t) => t.key === k)) throw new Error(`Unbekannte Zielkennzahl ${k} (siehe --liste)`);
if (!(welten >= 1) || !(saisons >= 1)) throw new Error('--welten und --saisons müssen mindestens 1 sein');
const seeds = Array.from({ length: welten }, (_, i) => start + i);

const variante = (x: string): { key: string; params: Overrides } => parseVariant(x, LAB.VARIANTEN);
const varianten = args.map(variante);
// Tippfehler und falsche Formen melden, bevor irgendein Worker startet
for (const v of varianten) checkOverrides(v.params);

const commit = commitLabel();
const codeStand = stand();
const bundle = await workerBundle(codeStand);

type Task = { label: string; job: Job; file: string | null };
function runTask(t: Task): Promise<JobResult> {
  if (t.file && !frisch && existsSync(t.file)) {
    try { return Promise.resolve(JSON.parse(readFileSync(t.file, 'utf8')) as JobResult); } catch { /* neu rechnen */ }
  }
  return runWorker<JobResult>(bundle, t.job, (done, seconds) => process.stderr.write(`  ${t.label} · Welt ${t.job.seed}: Saison ${done}/${t.job.seasons} (${seconds} s)\n`))
    .then((res) => { if (t.file) writeFileSync(t.file, JSON.stringify(res)); return res; });
}

const baseDir = join(CACHE, `basis-${codeStand}-${saisons}${cal ? '-wuerfel' : ''}`);
mkdirSync(baseDir, { recursive: true });
const tasks: Task[] = [
  ...seeds.map((seed) => ({ label: 'Basis', job: { seed, seasons: saisons, params: {}, cal }, file: join(baseDir, `welt-${seed}.json`) })),
  ...varianten.flatMap((v) => seeds.map((seed) => ({ label: v.key, job: { seed, seasons: saisons, params: v.params, cal }, file: null }))),
];
const t0 = Date.now();
if (cal) console.log('Spielergebnisse gewürfelt: Die Kennzahlen der Spiele (Tore, Verlängerungen …) zeigen die Würfeltabelle, nicht die Engine.');
console.log(`Simulationsumgebung · ${welten} Welten × ${saisons} Saisons · ${1 + varianten.length} Stand/Stände · ${kerne} Worker · Code ${commit} (${codeStand})`);
const results = await runPool(tasks, kerne, runTask);
const sekunden = Math.round((Date.now() - t0) / 1000);

const base = results.slice(0, welten);
const outDir = join(ROOT, 'sim-ergebnisse', name);
mkdirSync(outDir, { recursive: true });
const md: string[] = [`# Simulationslauf ${name}`, '', `- Welten: ${welten} (Startwerte ${seeds[0]}–${seeds.at(-1)}), Saisons: ${saisons}`, `- Code: ${commit}, Stand ${codeStand}, Config-Prüfsumme der Basis ${base[0].configHash}`, `- Rechenzeit: ${sekunden} s mit ${kerne} Workern`, `- Zielkennzahlen: ${primary.join(', ')}`, ''];

// Basis gegen Zielwerte
const baseLines = order(lines(base.map((r) => r.run)).map((line) => ({ line, primary: primary.includes(line.target) })));
const head = '| Kennzahl | Liga | Wert | 95-%-Intervall über Welten | Ziel | Ampel |\n|---|---|---|---|---|---|';
const row = (l: Line, p: boolean) => `| ${p ? '**' + l.label + '**' : l.label} | ${l.liga} | ${fmt(l.value)} | ${Number.isFinite(l.lo) ? `${fmt(l.lo)} bis ${fmt(l.hi)}` : '–'} | ${l.ziel} | ${l.ampel} |`;
const shownBase = baseLines.filter((x) => x.primary || (x.line.ampel !== 'grün' && x.line.ampel !== 'Info' && x.line.ampel !== 'keine Daten')).slice(0, 30);
md.push('## Basis gegen Zielwerte', '');
if (shownBase.length) md.push(chart({ type: 'targets', title: 'Zielkennzahlen und alles außerhalb des Ziels', rows: shownBase.map(({ line: l }) => ({ label: `${l.label} · ${l.liga}`, value: l.value, lo: l.lo, hi: l.hi, ziel: l.ziel, ampel: l.ampel })), note: 'Jede Zeile hat ihre eigene Skala. Alle Kennzahlen stehen in der Tabelle darunter.' }), '');
md.push(head, ...baseLines.map((x) => row(x.line, x.primary)), '');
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

const html = writeReport(name, 'Welt-Lauf', md, { commit, summary: `${welten} Welten × ${saisons} Saisons${cal ? ', gewürfelt' : ''}${varianten.length ? ` · ${varianten.map((v) => v.key).join(', ')}` : ''}` });
// Tabellen wie im früheren Langzeit-Test und Rohdaten je Welt (für `betrieb-report.ts`, `stadion-report.ts`)
const s1 = LAB.stufe1(base.map((r) => r.run));
writeFileSync(join(outDir, 'ziele.csv'), LAB.csv(s1.ziele));
writeFileSync(join(outDir, 'verlauf.csv'), LAB.csv(s1.verlauf));
writeFileSync(join(outDir, 'sommer.csv'), LAB.csv(s1.sommer));
mkdirSync(join(outDir, 'laeufe'), { recursive: true });
for (const r of base) writeFileSync(join(outDir, 'laeufe', `basis-${r.job.seed}.json`), JSON.stringify(r.run));
writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify({
  name, commit, codeStand, seeds, saisons, kerne, sekunden, primary,
  basis: { configHash: base[0].configHash, zeilen: baseLines.map((x) => x.line), laeufe: base.map((r) => r.run) },
  varianten: vergleiche.map((v, vi) => ({ key: v.key, params: v.params, configHash: v.configHash, zeilen: v.rows, laeufe: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) })),
}));
console.log(`\nDashboard: ${html} · Bericht: sim-ergebnisse/${name}/bericht.md · Tabellen: ziele.csv, verlauf.csv, sommer.csv · Rohdaten: ergebnis.json, laeufe/`);
