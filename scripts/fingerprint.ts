/**
 * Fingerabdruck des Spielverhaltens: eine komplette Saison plus Sommerpause und Start der Folgesaison
 * mit festem Startwert. Reine Umbauten dürfen den Hash nicht verändern.
 * Aufruf: pnpm fingerprint [ki|manager] [--kennzahlen [--save]]   (ohne Angabe beide Läufe nacheinander; check:full startet beide parallel)
 * --kennzahlen: im Lauf „ki“ zusätzlich die Kennzahlen an derselben Welt (statt eines eigenen Laufs von scripts/kennzahlen.ts);
 * sie folgen nach der Zeile KENNZAHLEN_TRENNER und gehen nicht in den Fingerabdruck ein. Die Messung liest die Welt nur.
 */
import { createHash } from 'node:crypto';
import { generateWorld, advanceOffseason, LAB } from '@ehm/data';
import { playDays, simulateMatch, matchInputFor, seasonRunning, offseasonPhase } from '@ehm/core';
import { KENNZAHLEN_SEED, seasonRows, summerRows, report, type Rows } from './kennzahlen-lib.ts';
import { KENNZAHLEN_TRENNER } from './kennzahlen-trenner.ts';

const kpis = process.argv.includes('--kennzahlen');

// Stellschrauben für diesen Lauf (JSON, Pfade wie in der Simlab), z. B. EHM_PARAMS='{"YOUNG.FEE_SCALE":2}' – für den Nachweis,
// dass ein Baustein mit bestimmten Werten das Verhalten einer älteren Basis liefert
if (process.env.EHM_PARAMS) LAB.applyParams(JSON.parse(process.env.EHM_PARAMS));

// EHM_FP_SCHEMA: Schemaversion, mit der die Welten in den Fingerabdruck eingehen – für den Vergleich mit einer Basis vor einem
// Schemawechsel (das Verhalten ist gleich, nur die Versionsnummer im Spielstand nicht)
const fpSchema = process.env.EHM_FP_SCHEMA ? Number(process.env.EHM_FP_SCHEMA) : null;
const norm = (x: unknown) => (fpSchema !== null && x && typeof x === 'object' && 'schemaVersion' in x ? { ...x, schemaVersion: fpSchema } : x);
// EHM_FP_DROP: Felder (kommagetrennt), die nicht in den Fingerabdruck eingehen – für den Nachweis eines Umbaus, der ein totes Feld entfernt
const drop = new Set((process.env.EHM_FP_DROP ?? '').split(',').filter(Boolean));
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(norm(x), drop.size ? (k, v) => (drop.has(k) ? undefined : v) : undefined)).digest('hex').slice(0, 16);

const only = process.argv[2];
if (only !== 'manager') {
  const t0 = Date.now();
  let w = generateWorld(KENNZAHLEN_SEED);
  const first = w.competitions[0].fixtures.find((f) => f.day === 1)!;
  const single = simulateMatch(matchInputFor(w, first));
  console.log('Einzelspiel ', h(single));
  w = playDays(w, 400);
  console.log('Saison      ', h(w));
  let rows: Rows = [];
  if (kpis) {
    if (seasonRunning(w)) throw new Error('Kennzahlen: Saison nach 400 Tagen nicht beendet');
    rows = seasonRows(w);
  }
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  console.log('Sommerpause ', h(w));
  if (kpis) rows.push(...summerRows(w));
  w = playDays(w, 10);
  console.log('Folgesaison ', h(w));
  if (kpis) console.log(`${KENNZAHLEN_TRENNER}\n${report(rows, (Date.now() - t0) / 1000, process.argv.includes('--save'))}`);
}

// Zweiter Durchlauf mit einem Manager-Verein: deckt die Wege ab, die nur für den Menschen laufen
// (Sommerpause mit Standardentscheidungen, Stadion, Sponsoren, Nachrichten …)
if (only !== 'ki') {
  let m = generateWorld(4243);
  m = { ...m, clubs: m.clubs.map((c, i) => (i === 0 ? { ...c, controller: { type: 'human' as const } } : c)) };
  m = playDays(m, 400);
  console.log('Manager Saison ', h(m));
  while (offseasonPhase(m) !== null) m = advanceOffseason(m);
  console.log('Manager Sommer ', h(m));
  m = playDays(m, 10);
  console.log('Manager Folge  ', h(m));
}
