import { levelOfClub } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { businessManager } from '../people/index.ts';
import { STANDS } from '@ehm/schema';
import type { Club, World } from '@ehm/schema';
import { PRICE_SEASON } from '../config/stadium.ts';
import { beginSeasonStadium, changePrices, expectedHomeGame, expectedSport, learnPlanUplift, map, pricesOf, refPrices, roundPrice } from '../arena/index.ts';
import { aiPriceStrategy } from '../base/index.ts';

/**
 * Preisentscheidung zur Sommerplanung (P-09 E26/E39): KI-Vereine und delegierende Manager passen die Ticketpreise einmal je Saison an, je Platzbereich ein
 * Schritt hoch, runter oder keiner; Grenzen nach Preishaltung. Maßstab ist die Zuschauerprognose der neuen Saison (erwartete Nachfrage ÷ Plätze, L71) – der
 * Verein muss dafür schon in seiner neuen Liga stehen und die Lernfaktoren der Vorsaison kennen. Rechnungen der Halle in `planning.ts`, `prices.ts`. (P-10 C)
 */
export function seasonPriceStep(world: World, club: Club): Club {
  const human = isHuman(club);
  if (human && !(club.stadium.delegate && businessManager(world, club.id))) return club;
  // Ohne gespielte Saison (neuer Verein) gelten die Startpreise
  if (!club.stadium.games.some((g) => !g.playoffs)) return club;
  const strategy = human ? club.stadium.strategy : aiPriceStrategy(club);
  const P = PRICE_SEASON;
  const ref = refPrices(club, levelOfClub(world, club.id)), cur = pricesOf(club), { load } = expectedHomeGame(world, club);
  const next = map((s) => {
    const step = load[s] >= P.RAISE_FROM ? 1 + P.STEP : load[s] < P.LOWER_BELOW ? 1 - P.STEP : 1;
    return roundPrice(clamp(cur[s] * step, ref[s] * P.FLOOR, ref[s] * P.CAP[strategy]));
  });
  return STANDS.some((s) => next[s] !== cur[s]) ? changePrices(club, next) : club;
}

/** Halle und Zuschauerprognose der neuen Saison: aus der Vorsaison lernen, dann die Preise festlegen; `place` = erwarteter Rang in der (neuen) Liga,
 * `moved` = der Verein spielt auf einer anderen Ligaebene als zuletzt */
export const newStadiumSeason = (world: World, club: Club, place: number, moved: boolean): Club =>
  beginSeasonStadium(seasonPriceStep(world, learnPlanUplift(club, expectedSport(world, club, place), moved)));
