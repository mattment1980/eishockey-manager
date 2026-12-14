/**
 * P-12 b1: Kabinenstimmung (`cabinMood`) auf erzeugten Welten (keine Spielsimulation): Verteilung über alle Vereine,
 * Anteil Extreme, Wirkung der Gewichte. Aufruf: npx tsx scripts/p12-kabine.ts [Welten, Standard 3]
 */
import { generateWorld } from '@ehm/data';
import { cabinMood, squadOf } from '@ehm/core';

const worlds = Number(process.argv[2] ?? 3);
const moods: number[] = [];
for (let i = 0; i < worlds; i++) {
  const w = generateWorld(3000 + i);
  for (const c of w.clubs) if (squadOf(w, c.id).length >= 15) moods.push(cabinMood(w, c.id));
}
moods.sort((a, b) => a - b);
const q = (f: number) => moods[Math.floor(f * (moods.length - 1))].toFixed(1);
const mean = moods.reduce((s, x) => s + x, 0) / moods.length;
console.log(`Vereine ${moods.length} · Mittel ${mean.toFixed(1)} · Min ${q(0)} · 10% ${q(0.1)} · Median ${q(0.5)} · 90% ${q(0.9)} · Max ${q(1)}`);
console.log(`unter 0: ${(100 * moods.filter((x) => x < 0).length / moods.length).toFixed(0)} % · über +80/unter −80: ${moods.filter((x) => Math.abs(x) > 80).length}`);
