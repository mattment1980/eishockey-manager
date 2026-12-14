/**
 * P-12 a5: Basiswert der Beziehungen aus den Grundeigenschaften (Charaktermatrix `REL_MATRIX`, R6) auf erzeugten Welten
 * (keine Spielsimulation): Verteilung je Kader, Freund- und Feindschaften, Mittel nach Zug. Feste Gemeinsamkeiten sind nicht enthalten.
 * Aufruf: npx tsx scripts/p12-beziehungen.ts [Welten, Standard 3]
 */
import { generateWorld } from '@ehm/data';
import { psycheRelation as baseRelation, squadOf } from '@ehm/core';
import type { Player } from '@ehm/schema';

const worlds = Number(process.argv[2] ?? 3);
const all: number[] = [];
const friends: number[] = [], enemies: number[] = [], loners: number[] = [];
const byTrait = new Map<string, number[]>();
for (let i = 0; i < worlds; i++) {
  const w = generateWorld(3000 + i);
  for (const c of w.clubs) {
    const sq = squadOf(w, c.id) as Player[];
    if (sq.length < 15) continue;
    let fr = 0, en = 0;
    const best = new Map<string, number>();
    for (let x = 0; x < sq.length; x++) for (let y = x + 1; y < sq.length; y++) {
      const v = baseRelation(sq[x].psyche, sq[y].psyche);
      all.push(v);
      if (v >= 40) fr++;
      if (v <= -40) en++;
      best.set(sq[x].id, Math.max(best.get(sq[x].id) ?? -999, v)); best.set(sq[y].id, Math.max(best.get(sq[y].id) ?? -999, v));
      for (const p of [sq[x], sq[y]]) for (const t of p.traits) { const a = byTrait.get(t.id) ?? []; a.push(v); byTrait.set(t.id, a); }
    }
    friends.push(fr); enemies.push(en);
    loners.push([...best.values()].filter((b) => b < 10).length);
  }
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const pct = (f: (x: number) => boolean) => `${((all.filter(f).length / all.length) * 100).toFixed(1)} %`;
console.log(`Paare ${all.length} in ${friends.length} Kadern`);
console.log(`Basiswert: Mittel ${mean(all).toFixed(1)}, Streuung ${sd(all).toFixed(1)}, ≥ +40 ${pct((x) => x >= 40)}, ≤ −40 ${pct((x) => x <= -40)}, ≥ +60 ${pct((x) => x >= 60)}, ≤ −60 ${pct((x) => x <= -60)}`);
console.log(`Je Kader: Freundschaften (≥ +40) Ø ${mean(friends).toFixed(1)}, Feindschaften (≤ −40) Ø ${mean(enemies).toFixed(1)} (0: ${((enemies.filter((e) => e === 0).length / enemies.length) * 100).toFixed(0)} % der Kader), Spieler ohne gute Beziehung (bester Wert < 10) Ø ${mean(loners).toFixed(1)}`);
console.log('\nMittlerer Basiswert der Beziehungen nach Zug:');
for (const [t, xs] of [...byTrait].sort((a, b) => mean(a[1]) - mean(b[1]))) console.log(`  ${t.padEnd(22)} ${mean(xs).toFixed(1).padStart(6)}  (${xs.length})`);
