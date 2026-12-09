/**
 * Fingerabdruck des Spielverhaltens: eine komplette Saison plus Sommerpause und Start der Folgesaison
 * mit festem Startwert. Reine Umbauten dürfen den Hash nicht verändern.
 * Aufruf: pnpm fingerprint [ki|manager]   (ohne Angabe beide Läufe nacheinander; check:full startet beide parallel)
 * P-09: mit Umgebungsvariable P09_ALT=1 laufen alle Schalter auf „alt“ (technische Prüfung E50: `P09_ALT=1 pnpm check:full --umbau`).
 */
import { createHash } from 'node:crypto';
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays, simulateMatch, matchInputFor, CONFIG } from '@ehm/core';

if (process.env.P09_ALT === '1') CONFIG.p09AllOld();
// P-09 Feinschliff: P09_FEIN_ALT=1 schaltet nur F1–F6 ab (Vergleich mit dem Stand `sicherung/p09-stand-2026-12-09`)
if (process.env.P09_FEIN_ALT === '1') for (const k of ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'B7'] as const) CONFIG.P09[k] = false;

const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);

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
