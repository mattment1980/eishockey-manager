/**
 * Simulationsumgebung, Lieferung 1: Welt-Läufe parallel, Variante gegen Basis (Projekt `simulationsumgebung-v2.md`, Doku `docs/simlab.md`).
 *
 *   pnpm simlab                                   nur die Basis rechnen und gegen die Zielwerte zeigen
 *   pnpm simlab <variante> [<variante> …]         Varianten gegen die Basis
 *   pnpm simlab --liste                           fertige Varianten und Zielwerte anzeigen
 *   pnpm simlab spiel … | pnpm simlab eichen      Spiel-Labor und Würfeltabelle (siehe `scripts/simlab-spiel.ts`)
 *   pnpm simlab strategie …                       Vereinsstrategien im Vergleich (siehe `scripts/simlab-strategie.ts`)
 *   pnpm simlab verein plan|lauf|tornado …        Vereins-Rechner (siehe `scripts/simlab-verein.ts`)
 *   pnpm simlab tabelle <ordner>                  Testergebnisse eines vorhandenen Laufs als Excel-Datei (siehe `scripts/simlab-tabelle.ts`)
 *
 * Optionen: --welten 8 · --saisons 15 · --kerne <n> · --ziel result,goals (Zielkennzahlen)
 *           --spiele engine|wuerfel (Standard engine; wuerfel = Ergebnisse aus der Würfeltabelle, rund doppelt so schnell, nur für Wirtschaftsfragen)
 *           --name <ordner> · --frisch (Zwischenspeicher nicht nutzen) · --start 2026 (erster Startwert)
 *           --detail (Rohdaten je Spiel, Woche, Spieler und die Endwelt gepackt unter sim-ergebnisse/<name>/detail/; vorhandene Zwischenergebnisse liefern keine)
 *           --sichern 4,8 (T-10 0.3: Spielstand jeder Welt nach diesen Saisons sichern, unter sim-ergebnisse/<name>/stand/)
 *           --ab <ordner>:<n> (T-10 0.3: alle Stände ab dem gesicherten Spielstand nach Saison n des Laufs <ordner> rechnen – Verzweigen)
 *           --basis <variante> (diese Variante statt „alles wie heute“ als Basis rechnen – direkter Vorgänger als Vergleich)
 * Zwischenspeicher (T-10 0.2): Basis und Varianten je Code-Stand, Saisonzahl, Spielart, Startstand und Stellschrauben – ein abgebrochener
 * Auftrag rechnet beim nächsten Aufruf nur, was fehlt.
 * <variante> = Name aus `data/lab/presets.ts`, Pfad zu einer JSON-Datei oder JSON direkt (mehrere Namen zusammen: a+b), z. B. '{"PROMOTION.PHASE":[0.3,0.7]}'.
 *
 * Ablauf: Der Worker wird einmal mit esbuild gebündelt (schneller als tsx). Jeder Lauf (Variante × Welt) bekommt einen eigenen
 * Worker, der die Stellschrauben vor dem Erzeugen der Welt setzt. Das Ergebnis hängt nicht von der Zahl der Kerne ab.
 * Die Basis wird je Code-Stand zwischengespeichert. Ausgabe: Konsole und `sim-ergebnisse/<name>/` (ergebnis.json, bericht.md).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { LAB } from '@ehm/data';
import { checkOverrides, compare, lines, order, TARGETS, type Compared, type Job, type JobResult, type Line, type Overrides } from '@ehm/sim';
import { chart, writeExtra, writeReport } from './simlab-html.ts';
import { moneyReport, priceReport } from './simlab-k22.ts';
import { squadReport } from './simlab-k22-markt.ts';
import { regression } from './regression.ts';
import { writeTable } from './simlab-tabelle.ts';
import { CACHE, ROOT, codeStand as stand, commitLabel, defaultWorkers, fmt, loadCalibration, parseVariant, pool as runPool, runWorker, sign, workerBundle } from './simlab-lib.ts';

// Spiel-Labor und Würfeltabelle haben einen eigenen Befehlsteil
if (process.argv[2] === 'spiel' || process.argv[2] === 'eichen') { await import('./simlab-spiel.ts'); process.exit(0); }
if (process.argv[2] === 'strategie') { await import('./simlab-strategie.ts'); process.exit(0); }
if (process.argv[2] === 'verein') { await import('./simlab-verein.ts'); process.exit(0); }
if (process.argv[2] === 'tabelle') { await import('./simlab-tabelle.ts'); process.exit(0); }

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
const detail = flag('--detail');
const sichern = (opt('--sichern') ?? '').split(',').map(Number).filter((x) => x >= 1);
const ab = opt('--ab');
const basisOpt = opt('--basis');
const spiele = opt('--spiele') ?? 'engine';
if (spiele !== 'engine' && spiele !== 'wuerfel') throw new Error('--spiele engine oder wuerfel');
const cal = spiele === 'wuerfel' ? (loadCalibration() as Job['cal']) : null;
for (const k of primary) if (!TARGETS.some((t) => t.key === k)) throw new Error(`Unbekannte Zielkennzahl ${k} (siehe --liste)`);
if (!(welten >= 1) || !(saisons >= 1)) throw new Error('--welten und --saisons müssen mindestens 1 sein');
const seeds = Array.from({ length: welten }, (_, i) => start + i);

const variante = (x: string): { key: string; params: Overrides } => parseVariant(x, LAB.VARIANTEN);
const varianten = args.map(variante);
const basis = basisOpt ? variante(basisOpt) : null;
if (basis) checkOverrides(basis.params);
// Tippfehler und falsche Formen melden, bevor irgendein Worker startet
for (const v of varianten) checkOverrides(v.params);

const commit = commitLabel();
const codeStand = stand();
const bundle = await workerBundle(codeStand);

type Task = { label: string; job: Job; file: string | null };
const standDir = join(ROOT, 'sim-ergebnisse', name, 'stand');
function runTask(t: Task): Promise<JobResult> {
  if (t.file && !frisch && existsSync(t.file)) {
    try { return Promise.resolve(JSON.parse(readFileSync(t.file, 'utf8')) as JobResult); } catch { /* neu rechnen */ }
  }
  return runWorker<JobResult>(bundle, t.job, (done, seconds) => process.stderr.write(`  ${t.label} · Welt ${t.job.seed}: Saison ${done}/${t.job.seasons} (${seconds} s)\n`))
    .then((res) => {
      // gesicherte Spielstände getrennt ablegen (groß), nicht im Zwischenspeicher
      if (res.snapshots) {
        mkdirSync(standDir, { recursive: true });
        const name = (n: string) => `${t.label === 'Basis' ? 'basis' : t.label}-welt-${t.job.seed}-s${n}`;
        for (const [n, json] of Object.entries(res.snapshots)) writeFileSync(join(standDir, `${name(n)}.json`), json);
        // Zuschauer der abgelaufenen Saison daneben (im Spielstand nach dem Sommer schon geleert)
        for (const [n, att] of Object.entries(res.snapshotAttendance ?? {})) writeFileSync(join(standDir, `${name(n)}-zuschauer.json`), JSON.stringify(att));
        delete res.snapshots; delete res.snapshotAttendance;
      }
      // Rohdaten und Endwelt gepackt neben dem Bericht, nicht im Zwischenspeicher
      if (res.detail) {
        const dir = join(ROOT, 'sim-ergebnisse', name, 'detail');
        mkdirSync(dir, { recursive: true });
        const file = `${t.label.replace(/[^a-z0-9+_-]/gi, '_')}-welt-${t.job.seed}`;
        writeFileSync(join(dir, `${file}.json.gz`), gzipSync(res.detail));
        if (res.endWorld) writeFileSync(join(dir, `${file}-endwelt.json.gz`), gzipSync(res.endWorld));
        delete res.detail; delete res.endWorld;
      }
      if (t.file) writeFileSync(t.file, JSON.stringify(res));
      return res;
    });
}

// Verzweigen: Spielstand je Welt aus einem früheren Lauf
let startKey = '';
const startOf = (seed: number): string | undefined => {
  if (!ab) return undefined;
  const [dir, n] = ab.split(':');
  const file = join(ROOT, 'sim-ergebnisse', dir, 'stand', `basis-welt-${seed}-s${n}.json`);
  if (!existsSync(file)) throw new Error(`Kein gesicherter Spielstand ${file} – zuerst den Lauf ${dir} mit --sichern ${n} rechnen`);
  return readFileSync(file, 'utf8');
};
if (ab) startKey = `ab-${ab.replace(/[^a-z0-9]/gi, '_')}`;
const vhash = (p: unknown) => createHash('sha1').update(JSON.stringify(p)).digest('hex').slice(0, 12);
const cacheDir = join(CACHE, `welt-${codeStand}-${saisons}${cal ? '-wuerfel' : ''}${startKey ? '-' + startKey : ''}`);
mkdirSync(cacheDir, { recursive: true });
const snapshotAfter = sichern.length ? sichern : undefined;
const tasks: Task[] = [
  ...seeds.map((seed) => ({ label: 'Basis', job: { seed, seasons: saisons, params: basis?.params ?? {}, cal, start: startOf(seed), startKey, snapshotAfter, detail }, file: snapshotAfter ? null : join(cacheDir, basis ? `v-${vhash(basis.params)}-welt-${seed}.json` : `basis-welt-${seed}.json`) })),
  ...varianten.flatMap((v) => seeds.map((seed) => ({ label: v.key, job: { seed, seasons: saisons, params: v.params, cal, start: startOf(seed), startKey, detail }, file: join(cacheDir, `v-${vhash(v.params)}-welt-${seed}.json`) }))),
];
const t0 = Date.now();
if (cal) console.log('Spielergebnisse gewürfelt: Die Kennzahlen der Spiele (Tore, Verlängerungen …) zeigen die Würfeltabelle, nicht die Engine.');
console.log(`Simulationsumgebung · ${welten} Welten × ${saisons} Saisons · ${1 + varianten.length} Stand/Stände · ${kerne} Worker · Code ${commit} (${codeStand})`);
const results = await runPool(tasks, kerne, runTask);
const sekunden = Math.round((Date.now() - t0) / 1000);

const base = results.slice(0, welten);
const outDir = join(ROOT, 'sim-ergebnisse', name);
/** Oben im Ordner liegt nur die Pflichtlektüre (Excel, Regressionsprüfung, bei Varianten der Bericht); alle Einzelberichte zum Nachschlagen (A-141) */
const details = join(outDir, 'details');
mkdirSync(details, { recursive: true });
const md: string[] = [`# Simulationslauf ${name}`, '', ...(basis ? [`- **Basis dieses Laufs: Variante ${basis.key}**`] : []), `- Welten: ${welten} (Startwerte ${seeds[0]}–${seeds.at(-1)}), Saisons: ${saisons}`, `- Code: ${commit}, Stand ${codeStand}, Config-Prüfsumme der Basis ${base[0].configHash}`, `- Rechenzeit: ${sekunden} s mit ${kerne} Workern`, `- Zielkennzahlen: ${primary.join(', ')}`, ''];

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
// Tabellen wie im früheren Langzeit-Test und Rohdaten je Welt
const s1 = LAB.stufe1(base.map((r) => r.run));
writeFileSync(join(details, 'ziele.csv'), LAB.csv(s1.ziele));
writeExtra(name, 'details/monitor', ['# Überwachte Größen', '', ...LAB.monitorReport(s1.ziele)]);
console.log(`\nÜberwachte Größen (Ziele je Mechanik): sim-ergebnisse/${name}/details/monitor.md`);
writeFileSync(join(details, 'verlauf.csv'), LAB.csv(s1.verlauf));
writeFileSync(join(details, 'sommer.csv'), LAB.csv(s1.sommer));
mkdirSync(join(outDir, 'laeufe'), { recursive: true });
for (const r of base) writeFileSync(join(outDir, 'laeufe', `basis-${r.job.seed}.json`), JSON.stringify(r.run));
// A-89: gegen die eingefrorenen Kennzahlen der freigegebenen Schichten (gleiche Welten)
{
  const r = regression(outDir);
  if (r) { writeFileSync(join(outDir, 'regression.md'), r.md.join('\n')); console.log(`\nRegressionsprüfung: ${r.shifted} Zeilen verschoben – sim-ergebnisse/${name}/regression.md`); }
  else console.log('\nRegressionsprüfung: keine Basis unter docs/t14-daten/basen mit gemeinsamen Welten – nicht geprüft.');
}
writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify({
  name, commit, codeStand, seeds, saisons, kerne, sekunden, primary,
  basis: { configHash: base[0].configHash, zeilen: baseLines.map((x) => x.line), laeufe: base.map((r) => r.run) },
  varianten: vergleiche.map((v, vi) => ({ key: v.key, params: v.params, configHash: v.configHash, zeilen: v.rows, laeufe: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) })),
}));
// T-10 Stufe 0: Dauerprüfungen, Geldfluss, Nutzung, Entscheidungen
{
  const t10 = LAB.t10Report(base.map((r) => r.run), varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) })));
  writeFileSync(join(details, 't10.md'), t10.md);
  writeFileSync(join(details, 't10.json'), JSON.stringify(t10.data));
  console.log(`\nT-10: ${t10.checks.length ? `✗ ${t10.checks.length} Dauerprüfung(en) verletzt – siehe details/t10.md` : '✓ Dauerprüfungen ohne Befund'} · Geldfluss, Nutzung, Entscheidungen: sim-ergebnisse/${name}/details/t10.md`);
  for (const c of t10.checks.slice(0, 8)) console.log(`  ✗ ${c}`);
}
// Kennzahlen zu Kondition, Frische und Belastung
{
  const p25 = LAB.loadReport([{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))]);
  if (p25) { writeFileSync(join(details, 'p25.md'), p25.md); console.log(`\nP-25: Kennzahlen je Stand in sim-ergebnisse/${name}/details/p25.md`); }
}
// T-14 Schicht 3: Ergebnistabellen je Kette (Zustand über die Saison), Varianten gegen die Basis
{
  const z = LAB.stateReport([{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))]);
  if (z) { writeFileSync(join(details, 'schicht3.md'), z.md); writeFileSync(join(details, 'schicht3.json'), JSON.stringify(z.data)); console.log(`\nSchicht 3: Ergebnistabellen je Kette in sim-ergebnisse/${name}/details/schicht3.md`); }
}
// T-14 Schicht 4: Tabelle, Playoffs, Auf- und Abstieg, Auflagen, Saisonziel
{
  const l = LAB.leagueReport([{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))]);
  if (l) { writeFileSync(join(details, 'schicht4.md'), l.md); console.log(`\nSchicht 4: Saison und Liga in sim-ergebnisse/${name}/details/schicht4.md`); }
}
// T-14 Schicht 5: Preisverlauf je Stärkepunkt, Budget und Geld
{
  const stands = [{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))];
  const k = priceReport(stands), m = moneyReport(stands), q = squadReport(stands);
  if (q) { writeExtra(name, 'details/k22-markt', q); console.log(`\nSchicht 5: Markt, Kader und Verein in sim-ergebnisse/${name}/details/k22-markt.html`); }
  if (m) { writeExtra(name, 'details/k22-geld', m); console.log(`\nSchicht 5: Budget und Geld in sim-ergebnisse/${name}/details/k22-geld.html`); }
  if (k) { writeExtra(name, 'details/k22', k.md); writeFileSync(join(details, 'k22-preise.csv'), k.csv); console.log(`\nSchicht 5: Preiskurven in sim-ergebnisse/${name}/details/k22.html`); }
}
// T-14 Schicht 6: Überschuss nach Lage, Tribünen, Kredite, Vereinsgelände
{
  const e = LAB.economyReport([{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))], LAB.T);
  if (e) { writeFileSync(join(details, 'schicht6.md'), e.md); console.log(`\nSchicht 6: Einzeltabellen der Wirtschaft in sim-ergebnisse/${name}/details/schicht6.md`); }
}
// P-23: Vereinsgelände
{
  const p23 = LAB.groundsReport([{ key: 'Basis', runs: base.map((r) => r.run) }, ...varianten.map((v, vi) => ({ key: v.key, runs: results.slice(welten * (vi + 1), welten * (vi + 2)).map((r) => r.run) }))]);
  if (p23) { writeFileSync(join(details, 'p23.md'), p23.md); console.log(`\nP-23: Kennzahlen je Stand in sim-ergebnisse/${name}/details/p23.md`); }
}
// Pflichtlektüre, zuletzt gemeldet
{
  const f = writeTable(outDir, name, base.map((r) => r.run), `gerechnet am ${new Date().toISOString().slice(0, 10).split('-').reverse().join('.')}, Stand ${commit}`, s1.ziele);
  if (f) console.log(`\nZuerst lesen: sim-ergebnisse/${name}/${f} (Testergebnisse), regression.md${varianten.length ? ', bericht.md (Varianten gegen die Basis)' : ''}`);
}
console.log(`\nDashboard: ${html} · Bericht: sim-ergebnisse/${name}/bericht.md · Einzelberichte und Tabellen: details/ · Rohdaten: ergebnis.json, laeufe/`);
