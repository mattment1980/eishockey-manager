/**
 * Hörprobe für den Kommentar: simuliert Spiele der ersten Spieltage und druckt den Ticker.
 * Aufruf: npx tsx scripts/commentary-check.ts [Spiele=3] [Startwert=2026]
 * Am Ende: Sätze, die über alle Spiele am häufigsten vorkamen („zu oft gelesen“).
 */
import { generateWorld } from '@ehm/data';
import { matchInputFor, simulateMatch, commentaryContext, Narrator, playDay } from '@ehm/core';

const games = Number(process.argv[2] ?? 3);
const seed = Number(process.argv[3] ?? 2026);
let world = generateWorld(seed);
// ein paar Spieltage spielen, damit Tabelle und Saisonzahlen existieren
for (let d = 0; d < 6; d++) world = playDay(world).world;
const comp = world.competitions[0];
const next = comp.fixtures.filter((f) => !f.result).slice(0, games);
const count = new Map<string, number>();
for (const f of next) {
  const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true });
  const nar = new Narrator(result, commentaryContext(world, f));
  console.log(`\n=== ${f.home} – ${f.away}  ${result.score.join(':')} ${result.decidedIn} ===`);
  for (const l of nar.ticker()) {
    console.log(`${l.period <= 3 ? l.period + '.' : 'OT'} ${l.clock}  [${l.type}] ${l.text}`);
    const key = l.text.replace(/[A-ZÄÖÜ][a-zäöüß]+/g, 'X').replace(/\d+/g, '#');
    count.set(key, (count.get(key) ?? 0) + 1);
  }
}
console.log('\n--- häufigste Satzmuster ---');
for (const [k, n] of [...count].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(n, k);
