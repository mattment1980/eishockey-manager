/**
 * Rechenzeit und Spielstandgröße messen (Architektur-Review 3, 02.12.2026).
 *   npx tsx scripts/perf-check.ts [seed=2026] [saisons=2]
 * Volle Welt (alle Ligen), ein Manager-Verein. Misst: Weltaufbau, Spieltag, ganze Saison, Sommerpause, JSON-Größe.
 * Ablauf wie „Schnell weiter“ in der Oberfläche: vor jedem Spieltag stellt der Co-Trainer die Aufstellung des Managers um
 * (Ausfälle, Abgänge im Sommer); Zeit je Spieltag einschließlich dieser Vorbereitung.
 */
import { generateWorld, advanceOffseason, exportWorldJson } from '@ehm/data';
import { playDay, seasonRunning, prepareMatchday, lineupQuestion, coverLineup, offseasonPhase } from '@ehm/core';
import type { World } from '@ehm/schema';

const seed = Number(process.argv[2] ?? 2026);
const seasons = Number(process.argv[3] ?? 2);
const t = () => performance.now();
const mb = (w: World) => (Buffer.byteLength(exportWorldJson(w)) / 1e6).toFixed(1).replace('.', ',') + ' MB';
const sec = (ms: number) => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

let a = t();
let w = generateWorld(seed);
const me = w.clubs.find((c) => c.leagueId === w.leagues[1]?.id)?.id ?? w.clubs[0].id;
w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
console.log(`Weltaufbau: ${sec(t() - a)} · ${w.clubs.length} Vereine, ${w.players.length} Spieler, ${w.staff.length} Staff · Spielstand ${mb(w)}`);

for (let s = 1; s <= seasons; s++) {
  a = t();
  const days: number[] = [];
  let n = 0;
  while (seasonRunning(w) && n < 400) {
    const b = t();
    w = prepareMatchday(w);
    if (lineupQuestion(w, me).length) w = coverLineup(w, me);
    w = playDay(w).world;
    days.push(t() - b);
    n++;
  }
  days.sort((x, y) => x - y);
  const med = days[Math.floor(days.length / 2)], p95 = days[Math.floor(days.length * 0.95)];
  console.log(`Saison ${s}: ${sec(t() - a)} für ${n} Tage · Spieltag Median ${med.toFixed(0)} ms, 95 % ${p95.toFixed(0)} ms, max ${days.at(-1)!.toFixed(0)} ms · Spielstand ${mb(w)}`);
  a = t();
  let k = 0;
  while (offseasonPhase(w) !== null && k < 50) { w = advanceOffseason(w); k++; }
  const json = t();
  exportWorldJson(w);
  console.log(`  Sommerpause: ${sec(json - a)} (${k} Schritte) · Speichern (JSON): ${(t() - json).toFixed(0)} ms · Spielstand ${mb(w)}`);
}
