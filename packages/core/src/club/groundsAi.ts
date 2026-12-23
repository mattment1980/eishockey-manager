/**
 * KI auf dem Vereinsgelände (P-23 V19): Kader vor rentablen Investitionen vor Prestige, nie auf Kredit. Gebaut wird nur bei Rückstand
 * (Erwartung − Prestige > 0): bis `GROUNDS.TRUST_TOL` nur mit „Geld übrig“ (`AI_VENUE.SPARE`), darüber bis zur Reserve
 * (`AI_VENUE.RESERVE`); billigster Punkt zuerst (Bauschritt, Renovierung, Statue), höchstens `GROUNDS.AI_MAX_ORDERS` je Anlass
 * (Sommer nach dem Hallenbau, Winter aus dem Rest des Überschusses). Ohne Bauzeit wie die Hallenbauten der KI.
 * Gebaut wird erst bei einer Erwartung über der Grundausstattung (`GROUNDS.BASE_POINTS`).
 * Ab Eskalationsstufe 1 nichts Neues, ab Stufe 2 Unterhalt aus; auf Stufe 0 mit „Geld übrig“ wieder an. Vereinstypen gleich.
 */
import type { Club, World } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { GROUNDS as G } from '../config/grounds.ts';
import { AI_VENUE as A } from '../config/venue.ts';
import { book, clubOf, k22Plan, monthKey, p23On, probe, revenueOf, updateClub } from '../base/index.ts';
import { applyGroundsBuild, groundsOptions } from '../arena/index.ts';
import { clubPrestige, prestigeClaimOf } from '../lead/index.ts';

/** Unterhalt aller Bauwerke ein- oder ausschalten (Zustand bleibt) */
function allUpkeep(c: Club, on: boolean): Club {
  const g = c.grounds;
  if (!g) return c;
  const plots = { ...g.plots };
  for (const id of PLOT_IDS) if (plots[id]?.level) plots[id] = { ...plots[id]!, upkeep: on };
  return { ...c, grounds: { ...g, plots, statues: g.statues.map((s) => ({ ...s, upkeep: on })) } };
}

/**
 * Gelände-Regel für einen KI-Verein; `cap` begrenzt das Geld zusätzlich (Winter: Rest des Überschusses).
 */
export function aiGroundsClub(world: World, clubId: string, cap = Infinity): World {
  const c0 = clubOf(world, clubId);
  if (!p23On() || !c0 || c0.controller.type !== 'ai' || !c0.matchplan || !c0.lead) return world;
  if (c0.finances.frozen || c0.finances.restructuring) return world;
  const rev = revenueOf(c0);
  const stage = c0.lead.stage;
  if (stage >= 2) return c0.grounds ? updateClub(world, clubId, (c) => allUpkeep(c, false)) : world;
  if (stage >= 1) return world;
  let c = c0.finances.balance > rev * A.SPARE ? allUpkeep(c0, true) : c0;
  // erst bauen, wenn die Vereinsführung mehr erwartet als eine normale Grundausstattung (Rauchtest 16.12.2026: sonst bauen Vereine der
  // Liga 2 bei winziger Erwartung, weil ihnen Auflagen der Liga 1 fehlen; V6)
  if (prestigeClaimOf(c) <= G.BASE_POINTS) return c === c0 ? world : updateClub(world, clubId, () => c);
  let gap = prestigeClaimOf(c) - clubPrestige(c);
  let money = Math.min(cap, c.finances.balance - rev * (gap <= G.TRUST_TOL ? A.SPARE : A.RESERVE));
  let cash = c.finances.balance; // Kontostand vor dem jeweiligen Auftrag (Bauten buchen ins Monatsbuch)
  for (let n = 0; n < G.AI_MAX_ORDERS && gap > 0; n++) {
    const best = groundsOptions(c)
      .filter((o) => o.blocked === null && o.gain > 0 && o.price <= money)
      .sort((a, b) => a.price / a.gain - b.price / b.gain || a.price - b.price || a.key.localeCompare(b.key))[0];
    if (!best) break;
    c = applyGroundsBuild(book(c, monthKey(world.date), 'grounds', -best.price, 'build'), best.key, best.to, world.date);
    // value = Kontostand vor dem Auftrag: Dauerprüfung „nie auf Kredit“ im Labor (P-27 V7)
    probe({ kind: 'grounds', club: clubId, option: best.key, chosen: true, value: cash, cost: best.price, reason: `Rückstand ${Math.round(gap)}` });
    gap -= best.gain;
    money -= best.price;
    cash -= best.price;
  }
  return c === c0 ? world : updateClub(world, clubId, () => c);
}

/** Sommer: alle KI-Vereine nach dem Hallenbau (aiVenueSummer) */
export function aiGroundsSummer(world: World): World {
  // K-22: Prestige kommt zuletzt, aus dem Rest des Überschusses (`surplus.ts`)
  if (!p23On() || k22Plan()) return world;
  let w = world;
  for (const c of world.clubs) w = aiGroundsClub(w, c.id);
  return w;
}
