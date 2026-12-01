/**
 * Marktpreise je Leistungsklasse (Angebot und Nachfrage, Entscheidung Matthias 30.11.2026: Gehälter folgen realen economics):
 * Gehälter richten sich nach der Stärke des Spielers. Wie viel eine Stärke kostet, passt sich jeden Sommer dem Geld an,
 * das in der Liga dieser Leistungsklasse zur Verfügung steht. Stellschrauben: config/market.ts MARKET_PRICE.
 */
import type { World } from '@ehm/schema';
import { MARKET_PRICE as MP } from '../config/market.ts';
import { levelOfClub } from '../leagues.ts';
import { payrollOf } from '../economy.ts';
import { priceIndexOf } from './valuation.ts';

/** Sommer (nach der Etatplanung der neuen Saison): Preis-Index je Leistungsklasse anpassen. Gibt die Änderung je Klasse zurück. */
export function marketPriceUpdate(world: World): { world: World; change: Record<number, number> } {
  const idx = { ...world.market.priceIndex };
  const change: Record<number, number> = {};
  for (const level of [1, 2, 3]) {
    const clubs = world.clubs.filter((c) => c.matchplan && c.controller.type === 'ai' && levelOfClub(world, c.id) === level);
    if (!clubs.length) continue;
    const frame = clubs.reduce((t, c) => t + c.finances.salaryBudget, 0);
    const pay = clubs.reduce((t, c) => { const p = payrollOf(world, c.id); return t + p.players + p.staff; }, 0);
    if (!pay) continue;
    const use = pay / frame;
    const step = Math.max(-MP.MAX_STEP, Math.min(MP.MAX_STEP, (MP.TARGET - use) * MP.SENS));
    const moved = priceIndexOf(idx, level) * (1 + step);
    const next = Math.max(MP.MIN, Math.min(MP.MAX, 1 + (moved - 1) * (1 - MP.REVERT)));
    change[level] = next / priceIndexOf(idx, level) - 1;
    idx[String(level)] = Math.round(next * 1000) / 1000;
  }
  return { world: { ...world, market: { ...world.market, priceIndex: idx } }, change };
}
