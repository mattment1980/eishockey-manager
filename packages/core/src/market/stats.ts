/** Gehaltsmarkt (P-08): Angebote und Abschlüsse des laufenden Monats je Segment mitschreiben (Grundlage der Preisbildung). */
import type { Market, Player, Terms, World } from '@ehm/schema';
import { homegrownDiscount, marketPrice, successBonusValue } from './valuation.ts';
import { familyOf, priceAt, priceQ, segmentOf } from './segments.ts';
import { clubOf, contractedTo, isHuman, k22Prices } from '../base/index.ts';
import { group } from '../base/index.ts';
import { overall, toDisplay } from '../base/index.ts';

/** Ein Angebot für den Spieler wurde abgegeben (zählt als Nachfrage im Segment) */
export function recordOffer(world: World, market: Market, p: Player): Market {
  const k = segmentOf(world, p);
  const st = market.salaryStats ?? {};
  const cur = st[k] ?? { offers: 0, deals: 0, ratio: 0 };
  return { ...market, salaryStats: { ...st, [k]: { ...cur, offers: cur.offers + 1 } } };
}

/**
 * Gehalt, das der Verein ohne Rabatte gezahlt hätte (K-22, B-40): erwarteter Wert der Erfolgsprämien dazu, Treuerabatt der KI bei eigenen Spielern
 * heraus. Nur so zeigt der Abschluss, ob über oder unter dem Basispreis verhandelt wurde.
 */
export function dealValue(world: World, p: Player, clubId: string, terms: Pick<Terms, 'salary' | 'bonus'>): number {
  const discount = contractedTo(p, clubId) && !isHuman(clubOf(world, clubId)) ? homegrownDiscount(world, p, clubId) : 0;
  return (terms.salary + successBonusValue(world, clubId, terms.bonus)) / (1 - discount);
}

/** Ergebnis einer Verhandlung als Basispreis des Segments: `ratio` = Ergebnis ÷ Marktpreis des Spielers */
export function dealRecord(world: World, p: Player, ratio: number, left = false): Market['recentDeals'][number] {
  const q = priceQ(overall(p)), f = familyOf(world, p);
  const base = priceAt(world.market.salaryPrices ?? {}, q, f);
  return { m: world.date.slice(0, 7), g: group(p.position), q: Math.round(q * 10) / 10, f, ...(base === null ? {} : { v: Math.round(base * ratio) }), ...(left ? { x: true } : {}) };
}

/** Ein Vertrag wurde geschlossen: Gehalt im Verhältnis zum Marktpreis (Zug des Preises zu den Abschlüssen); Forderung zurücksetzen. `value` = Gehalt ohne Rabatte (`dealValue`) */
export function recordDeal(world: World, market: Market, p: Player, salary: number, value = salary): Market {
  const k = segmentOf(world, p);
  const st = market.salaryStats ?? {};
  const cur = st[k] ?? { offers: 0, deals: 0, ratio: 0 };
  const ref = Math.max(1, marketPrice(world, p));
  const asking = { ...(market.asking ?? {}) };
  delete asking[p.id];
  const recentDeals = k22Prices() ? [...(market.recentDeals ?? []), dealRecord(world, p, value / ref)] : [...(market.recentDeals ?? []), { m: world.date.slice(0, 7), g: group(p.position), q: Math.round(toDisplay(overall(p)) * 10) / 10 }];
  return { ...market, asking, recentDeals, salaryStats: { ...st, [k]: { ...cur, deals: cur.deals + 1, ratio: cur.ratio + salary / ref } } };
}
