/**
 * P-09 Baustein 5 (E13 Lieferung 2): Bewertung der Kandidaten – sportlicher Wert über den Zeithorizont der Leitlinie.
 * Jetzt-Wert = gesehene Stärke; Zukunftswert = erwartete Stärke in zwei Jahren aus gesehenem Potenzial und Alter.
 * Gewichte je Stufe des Zeithorizonts (jetzt · ausgewogen · Zukunft). Kein pauschaler Aufschlag für Top-Talente: ihr Wert steckt im Potenzial.
 */
import { marketAge } from '../base/u23.ts';
import type { Player, World } from '@ehm/schema';
import { ageOn } from '../base/ratings.ts';
import { seenPotential } from '../people/scouting.ts';
import { HORIZON_WEIGHT, GROWTH } from '../config/lead.ts';

/** erwartete Stärke in zwei Jahren */
export function futureRating(world: World, clubId: string, p: Player, seen: number): number {
  const age = marketAge(p.birthDate, world.date);
  if (age <= GROWTH.YOUNG_UNTIL) {
    const pot = seenPotential(world, clubId, p);
    const share = Math.min(1, (GROWTH.YOUNG_UNTIL + 1 - age) * GROWTH.SHARE_PER_YEAR_LEFT);
    return seen + Math.max(0, pot - seen) * share;
  }
  return age >= GROWTH.DECLINE_FROM ? seen * (1 - 2 * GROWTH.DECLINE) : seen;
}

export function horizonValue(world: World, clubId: string, p: Player, seen: number, horizon: number): number {
  const [now, fut] = HORIZON_WEIGHT[horizon] ?? HORIZON_WEIGHT[1];
  return now * seen + fut * futureRating(world, clubId, p, seen);
}
