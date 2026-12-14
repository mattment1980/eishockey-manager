/**
 * P-12 b3a Rauchtest (keine Kalibrierung, nur nach Rückfrage laufen lassen): eine Liga über einige Wochen – Anlässe je Verein und Monat,
 * Anteil je Quelle und Richtung, Spanne der Ruhe am Ende. Aufruf: npx tsx scripts/p12-anlaesse.ts [Tage, Standard 120] [Startwert, Standard 2026]
 */
import { generateWorld } from '@ehm/data';
import { playDays, RANDOM_EVENTS, calmOf } from '@ehm/core';

const days = Number(process.argv[2] ?? 120), seed = Number(process.argv[3] ?? 2026);
let w = generateWorld(seed, { singleLeague: true });
const start = w.date;
w = playDays(w, days);
const src = new Map(RANDOM_EVENTS.map((d) => [d.id, `${d.source}/${d.direction}`]));
const count = new Map<string, number>();
let total = 0, popups = 0;
const clubs = w.clubs.filter((c) => c.matchplan);
for (const c of clubs) for (const d of c.events.done) {
  if (d.date < start || !src.has(d.id)) continue;
  total++;
  if (d.popup) popups++;
  count.set(src.get(d.id)!, (count.get(src.get(d.id)!) ?? 0) + 1);
}
const months = days / 30.44;
console.log(`${clubs.length} Vereine, ${days} Tage: ${(total / clubs.length / months).toFixed(2)} Anlässe je Verein und Monat, Popups gesamt ${popups}`);
for (const [k, v] of [...count].sort()) console.log(`  ${k}: ${(v / clubs.length / months).toFixed(2)} je Monat`);
const byId = new Map<string, number>();
for (const c of clubs) for (const d of c.events.done) if (d.date >= start && src.has(d.id)) byId.set(d.id, (byId.get(d.id) ?? 0) + 1);
console.log('Häufigste je Verein und Monat:', [...byId].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${(v / clubs.length / months).toFixed(2)}`).join(' · '));
const calm = clubs.map((c) => calmOf(w, c.id)).sort((a, b) => a - b);
console.log(`Ruhe am Ende: min ${calm[0].toFixed(0)} · Median ${calm[calm.length >> 1].toFixed(0)} · max ${calm[calm.length - 1].toFixed(0)}`);
