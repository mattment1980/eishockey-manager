/**
 * P-12 a5 Entwurf: Basiswert der Beziehung zweier Personen aus ihren Grundeigenschaften (Charaktermatrix, R6).
 * Rechnet den Entwurf auf erzeugten Welten durch (keine Spielsimulation): Verteilung je Kader, Freund- und Feindschaften, Beispiele.
 * Aufruf: npx tsx scripts/p12-matrix-entwurf.ts [Welten, Standard 3]
 */
import { generateWorld } from '@ehm/data';
import { squadOf } from '@ehm/core';
import type { Psyche, PsycheKey, Player } from '@ehm/schema';

const worlds = Number(process.argv[2] ?? 3);
const d = (x: number) => (x - 100) / 100; // Abweichung von der Mitte, −1 … +1
const hi = (x: number) => Math.max(0, d(x));
const lo = (x: number) => Math.max(0, -d(x));

/** Entwurf (Startwerte): Punkte auf der Skala −100 … +100 */
const M = {
  BASE: 36,
  /** jeder für sich: wirkt auf alle seine Beziehungen (Wert je Person, beide werden addiert) */
  GENERAL: { agreeableness: 35, ego: -25, sociability: 8 } as Partial<Record<PsycheKey, number>>,
  /** Ähnlichkeit verbindet: Abzug je Unterschied */
  SIMILAR: { sociability: 25, professionalism: 22, ambition: 15, adaptability: 12, selfControl: 8 } as Partial<Record<PsycheKey, number>>,
  /** beide hoch: reibt sich (negativ) oder verbindet (positiv) */
  BOTH_HIGH: { ego: -120, dominance: -80, sociability: 40 } as Partial<Record<PsycheKey, number>>,
  /** Kreuz: hohe Eigenschaft der einen Person trifft Eigenschaft der anderen (beide Richtungen) */
  CROSS: [
    { a: 'dominance', aHigh: true, b: 'agreeableness', bHigh: true, w: 40 }, // Leitwolf und Verträgliche
    { a: 'ego', aHigh: true, b: 'agreeableness', bHigh: false, w: -50 }, // Ego trifft Unverträglichen
    { a: 'selfControl', aHigh: false, b: 'composure', bHigh: false, w: -45 }, // Hitzkopf reizt Nervöse
    { a: 'professionalism', aHigh: true, b: 'professionalism', bHigh: false, w: -50 }, // Profi und Schlendrian
  ] as { a: PsycheKey; aHigh: boolean; b: PsycheKey; bHigh: boolean; w: number }[],
};

export function baseRelation(A: Psyche, B: Psyche): number {
  let v = M.BASE;
  for (const [k, w] of Object.entries(M.GENERAL) as [PsycheKey, number][]) v += w * (w < 0 ? hi(A[k]) + hi(B[k]) : d(A[k]) + d(B[k]));
  for (const [k, w] of Object.entries(M.SIMILAR) as [PsycheKey, number][]) v -= w * Math.abs(d(A[k]) - d(B[k]));
  for (const [k, w] of Object.entries(M.BOTH_HIGH) as [PsycheKey, number][]) v += w * hi(A[k]) * hi(B[k]);
  for (const c of M.CROSS) {
    const f = (x: Psyche, k: PsycheKey, high: boolean) => (high ? hi(x[k]) : lo(x[k]));
    v += c.w * (f(A, c.a, c.aHigh) * f(B, c.b, c.bHigh) + f(B, c.a, c.aHigh) * f(A, c.b, c.bHigh));
  }
  return Math.max(-100, Math.min(100, v));
}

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
