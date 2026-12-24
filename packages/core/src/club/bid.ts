/**
 * Höchstgebot nach Mehrwert (K-22 L47, Matthias): Ein Spieler ist dem Verein so viel wert wie die beste verfügbare Alternative plus das, was derselbe
 * Zugewinn an Mannschaftsstärke auf anderen Plätzen kosten würde. Bringt Geld anderswo keine Stärke mehr, begrenzt nur noch das freie Geld.
 * Der Bietertyp (L41) entscheidet, welchen Anteil des Mehrwerts der Verein bietet. Reine Rechnung; Geldgrenzen setzt `planMarket.ts`.
 */
import type { PlanSlot, World } from '@ehm/schema';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { localPrice, slotGroup, slotShare } from '../lead/index.ts';

/** Wer den Platz sonst bekäme: Stärke (Anzeige) und Kosten je Saison */
export interface Alternative { q: number; cost: number }
/** Stärkster verfügbarer Spieler je Gruppe */
export type Supply = Record<'F' | 'D' | 'G', number>;

/** Billigster Weg, die Mannschaft an anderen offenen Plätzen um `gain` stärker zu machen; Infinity = der Markt gibt dort nichts Besseres her */
export function costElsewhere(world: World, others: PlanSlot[], supply: Supply, gain: number): number {
  let best = Infinity;
  for (const o of others) {
    const share = slotShare(o.line), g = slotGroup(o.line);
    if (!share) continue;
    const q = o.q + gain / share;
    if (q <= supply[g]) best = Math.min(best, localPrice(world, q, g) - localPrice(world, o.q, g));
  }
  return best;
}

export function maxBid(world: World, slot: PlanSlot, others: PlanSlot[], supply: Supply, q: number, alt: Alternative, bidder: number): number {
  const gain = slotShare(slot.line) * (q - alt.q);
  return gain <= 0 ? alt.cost : alt.cost + SP.BID_SHARE[bidder] * costElsewhere(world, others, supply, gain);
}
