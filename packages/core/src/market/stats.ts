/** Gehaltsmarkt (P-08): Angebote und Abschlüsse des laufenden Monats je Segment mitschreiben (Grundlage der Preisbildung). */
import type { Market, Player, World } from '@ehm/schema';
import { marketPrice } from './valuation.ts';
import { segmentOf } from './segments.ts';

/** Ein Angebot für den Spieler wurde abgegeben (zählt als Nachfrage im Segment) */
export function recordOffer(world: World, market: Market, p: Player): Market {
  const k = segmentOf(world, p);
  const st = market.salaryStats ?? {};
  const cur = st[k] ?? { offers: 0, deals: 0, ratio: 0 };
  return { ...market, salaryStats: { ...st, [k]: { ...cur, offers: cur.offers + 1 } } };
}

/** Ein Vertrag wurde geschlossen: Gehalt im Verhältnis zum Marktpreis (Zug des Preises zu den Abschlüssen); Forderung zurücksetzen */
export function recordDeal(world: World, market: Market, p: Player, salary: number): Market {
  const k = segmentOf(world, p);
  const st = market.salaryStats ?? {};
  const cur = st[k] ?? { offers: 0, deals: 0, ratio: 0 };
  const ref = Math.max(1, marketPrice(world, p));
  const asking = { ...(market.asking ?? {}) };
  delete asking[p.id];
  return { ...market, asking, salaryStats: { ...st, [k]: { ...cur, deals: cur.deals + 1, ratio: cur.ratio + salary / ref } } };
}
