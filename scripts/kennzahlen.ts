/**
 * Kennzahlen einer Testwelt (Startwert wie Fingerabdruck „ki“): eine Saison aller Ligen plus Sommerpause.
 * Vergleicht mit dem gespeicherten Stand in scripts/kennzahlen-basis.json und markiert Werte außerhalb des Zielbereichs.
 * Aufruf: npx tsx scripts/kennzahlen.ts [--save]   (--save = aktuellen Stand als neue Basis speichern)
 * Teil von `pnpm check:params`; `pnpm check:full` rechnet dieselben Kennzahlen an der Fingerabdruck-Welt (`fingerprint.ts ki --kennzahlen`).
 */
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDays } from '@ehm/core';
import { KENNZAHLEN_SEED, seasonRows, summerRows, report } from './kennzahlen-lib.ts';

const t0 = Date.now();
let w = generateWorld(KENNZAHLEN_SEED);
w = playDays(w, 1000);
const rows = seasonRows(w);
while (offseasonPhase(w) !== null) w = advanceOffseason(w);
rows.push(...summerRows(w));
console.log(report(rows, (Date.now() - t0) / 1000, process.argv.includes('--save')));
