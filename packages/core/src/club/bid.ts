/**
 * Höchstgebot nach Mehrwert (K-22 L47, Matthias): Ein Spieler ist dem Verein so viel wert wie die beste verfügbare Alternative plus das, was derselbe
 * Zugewinn an Mannschaftsstärke auf anderen Plätzen kosten würde; ohne ihn rückt die eigene Mannschaft auf (L63). Bringt Geld anderswo keine Stärke mehr, begrenzt nur noch das freie Geld.
 * Der Bietertyp (L41) entscheidet, welchen Anteil des Mehrwerts der Verein bietet. Reine Rechnung; Geldgrenzen setzt `planMarket.ts`.
 */
import type { PlanSlot, World } from '@ehm/schema';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { PLAN_SLOTS, localPrice, slotGroup, slotShare } from '../lead/index.ts';

/** Wer den Platz sonst bekäme: Stärke (Anzeige) und Kosten je Saison */
export interface Alternative { q: number; cost: number }
/** Stärkster verfügbarer Spieler je Gruppe */
export type Supply = Record<'F' | 'D' | 'G', number>;

/**
 * Billigster Weg, die Mannschaft an anderen offenen Plätzen um `gain` stärker zu machen: in Schritten von `RANGE` Punkten, der billigste Schritt je Zugewinn zuerst,
 * auch auf mehrere Plätze verteilt (L63); Infinity = der Markt gibt dort zusammen nicht so viel her
 */
export function costElsewhere(world: World, others: PlanSlot[], supply: Supply, gain: number): number {
  const open = others.flatMap((o) => { const share = slotShare(o.line), g = slotGroup(o.line); return share ? [{ g, share, q: o.q, price: localPrice(world, o.q, g) }] : []; });
  let cost = 0, left = gain;
  while (left > 1e-9) {
    let best: { o: (typeof open)[number]; dq: number; price: number; rate: number } | null = null;
    for (const o of open) {
      const dq = Math.min(SP.RANGE, left / o.share, supply[o.g] - o.q);
      if (dq <= 1e-9) continue;
      const price = localPrice(world, o.q + dq, o.g), rate = (price - o.price) / (dq * o.share);
      if (!best || rate < best.rate) best = { o, dq, price, rate };
    }
    if (!best) return Infinity;
    cost += best.price - best.o.price; left -= best.dq * best.o.share;
    best.o.q += best.dq; best.o.price = best.price;
  }
  return cost;
}

/**
 * Zugewinn an Mannschaftsstärke durch einen Spieler der Stärke `q` gegen die Alternative `alt` (L63): Alle Spieler der Gruppe rücken nach Stärke auf die
 * Reihen, `mates` = eigene Spieler und schon geplante offene Plätze. Fehlt der Neue, rücken die anderen auf, und die Lücke liegt in der letzten Reihe.
 */
export function lineupGain(group: 'F' | 'D' | 'G', mates: number[], q: number, alt: number): number {
  const weights = PLAN_SLOTS.filter((s) => slotGroup(s.line) === group).map((s) => slotShare(s.line)).sort((a, b) => b - a);
  const total = (x: number) => { const xs = [...mates, x].sort((a, b) => b - a); return weights.reduce((t, w, i) => t + w * (xs[i] ?? 0), 0); };
  return total(q) - total(alt);
}

export function maxBid(world: World, slot: PlanSlot, others: PlanSlot[], supply: Supply, q: number, alt: Alternative, bidder: number, mates: number[]): number {
  const gain = lineupGain(slotGroup(slot.line), mates, q, alt.q);
  return gain <= 0 ? alt.cost : alt.cost + SP.BID_SHARE[bidder] * costElsewhere(world, others, supply, gain);
}
