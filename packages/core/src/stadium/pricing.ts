import { levelOfClub } from '../base/leagues.ts';
import { isHuman } from '../base/managers.ts';
import { clamp } from '../base/rng.ts';
import { businessManager } from '../people/sponsorPeople.ts';
import { STANDS } from '@ehm/schema';
import type { Club, World } from '@ehm/schema';
import { PRICE_SEASON } from '../config/stadium.ts';
import { map } from '../arena/stadium/constants.ts';
import { changePrices, pricesOf, refPrices, roundPrice, seatsOf } from '../arena/stadium/prices.ts';
import { aiPriceStrategy } from '../base/character.ts';

/**
 * Preisentscheidung zur Sommerplanung: KI-Vereine und delegierende Manager passen die Ticketpreise einmal je Saison an
 * (nach Auslastung der Vorsaison, Grenzen nach Preishaltung). Rechnungen der Halle in `planning.ts`, `prices.ts`. (P-10 C)
 */
/**
 * P-09 E26/E39: Preisanpassung einmal je Saison (Sommerplanung, vor dem Löschen der Spielberichte) für KI-Vereine und delegierende Manager.
 * Je Platzbereich nach der Auslastung der Hauptrunden-Heimspiele der Vorsaison ein Schritt hoch, runter oder keiner; Grenzen nach Preishaltung.
 */
export function seasonPriceStep(world: World, club: Club): Club {
  const human = isHuman(club);
  if (human && !(club.stadium.delegate && businessManager(world, club.id))) return club;
  const games = club.stadium.games.filter((g) => !g.playoffs);
  if (!games.length) return club;
  const strategy = human ? club.stadium.strategy : aiPriceStrategy(club);
  const P = PRICE_SEASON;
  const ref = refPrices(club, levelOfClub(world, club.id)), cur = pricesOf(club), seats = seatsOf(club);
  const next = map((s) => {
    const fill = games.reduce((t, g) => t + g.attendance[s] / Math.max(1, seats[s]), 0) / games.length;
    const step = fill >= P.RAISE_FROM ? 1 + P.STEP : fill < P.LOWER_BELOW ? 1 - P.STEP : 1;
    return roundPrice(clamp(cur[s] * step, ref[s] * P.FLOOR, ref[s] * P.CAP[strategy]));
  });
  return STANDS.some((s) => next[s] !== cur[s]) ? changePrices(club, next) : club;
}
