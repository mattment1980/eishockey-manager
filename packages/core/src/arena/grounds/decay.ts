/**
 * Verfall und Renovierung des Vereinsgeländes (P-23 V20, V21, B3). Monatsschritt: Bauwerke ohne Unterhalt zählen einen Monat weiter
 * und schreiben den gesparten Monatsunterhalt als „aufgelaufen“ an (höchstens bis Bausumme × `RENOVATE_CAP` ÷ `RENOVATE_MARKUP`).
 * Wieder einschalten hält den Stand; heilen nur über Renovieren (aufgelaufen × `RENOVATE_MARKUP`).
 */
import type { Club, GroundsUpkeep } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { plotValue, statuePrice } from './prices.ts';

function neglect<T extends GroundsUpkeep>(e: T, value: number): T {
  if (e.upkeep) return e;
  const cap = (value * G.RENOVATE_CAP) / G.RENOVATE_MARKUP;
  return { ...e, neglectMonths: e.neglectMonths + 1, owed: Math.min(cap, e.owed + (value * G.UPKEEP_SHARE) / 12) };
}

/** Monatsschritt des Verfalls (im Monatsabschluss) */
export function groundsMonth(club: Club): Club {
  const g = club.grounds;
  if (!g) return club;
  const plots = { ...g.plots };
  for (const id of PLOT_IDS) if (plots[id]?.level) plots[id] = neglect(plots[id], plotValue(id, plots[id].level));
  const statues = g.statues.map((s, n) => neglect(s, statuePrice(n)));
  return { ...club, grounds: { ...g, plots, statues } };
}

/** Kosten der Renovierung eines Bauwerks (0 = nichts zu renovieren) */
export const renovateCost = (e: GroundsUpkeep): number => (e.neglectMonths ? e.owed * G.RENOVATE_MARKUP : 0);
