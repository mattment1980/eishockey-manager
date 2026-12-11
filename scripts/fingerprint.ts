/**
 * Fingerabdruck des Spielverhaltens: eine komplette Saison plus Sommerpause und Start der Folgesaison
 * mit festem Startwert. Reine Umbauten dürfen den Hash nicht verändern.
 * Aufruf: pnpm fingerprint [ki|manager]   (ohne Angabe beide Läufe nacheinander; check:full startet beide parallel)
 */
import { createHash } from 'node:crypto';
import { generateWorld, advanceOffseason, offseasonPhase, LAB } from '@ehm/data';
import { playDays, simulateMatch, matchInputFor } from '@ehm/core';

// Stellschrauben für diesen Lauf (JSON, Pfade wie in der Simlab), z. B. EHM_PARAMS='{"YOUNG.ON":false}' – für den Nachweis,
// dass ein abgeschalteter Baustein das Verhalten der Fallback-Version liefert (K-18)
if (process.env.EHM_PARAMS) LAB.applyParams(JSON.parse(process.env.EHM_PARAMS));

// EHM_FP_SCHEMA: Schemaversion, mit der die Welten in den Fingerabdruck eingehen – für den Vergleich mit einer Basis vor einem
// Schemawechsel (K-18: Version 33, Fallback-Basis 32; das Verhalten ist gleich, nur die Versionsnummer im Spielstand nicht)
const fpSchema = process.env.EHM_FP_SCHEMA ? Number(process.env.EHM_FP_SCHEMA) : null;
const norm = (x: unknown) => (fpSchema !== null && x && typeof x === 'object' && 'schemaVersion' in x ? { ...x, schemaVersion: fpSchema } : x);
// EHM_FP_DROP: Felder (kommagetrennt), die nicht in den Fingerabdruck eingehen – für den Nachweis eines Umbaus, der ein totes Feld entfernt
const drop = new Set((process.env.EHM_FP_DROP ?? '').split(',').filter(Boolean));
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(norm(x), drop.size ? (k, v) => (drop.has(k) ? undefined : v) : undefined)).digest('hex').slice(0, 16);

const only = process.argv[2];
if (only !== 'manager') {
  let w = generateWorld(4242);
  const first = w.competitions[0].fixtures.find((f) => f.day === 1)!;
  const single = simulateMatch(matchInputFor(w, first));
  console.log('Einzelspiel ', h(single));
  w = playDays(w, 400);
  console.log('Saison      ', h(w));
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  console.log('Sommerpause ', h(w));
  w = playDays(w, 10);
  console.log('Folgesaison ', h(w));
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
