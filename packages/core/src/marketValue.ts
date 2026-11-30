/**
 * Marktwert eines Vereins (Deployment 2 Wirtschaft, Entscheidung Matthias 30.11.2026):
 * Ligabasis × Standort × Vereinstyp × Fanbasis × Erfolg × Image – Grundlage der Sponsorenangebote und damit des Etats.
 * Stellschrauben: config/economy.ts MARKET_VALUE.
 */
import type { CityClass, Club, World } from '@ehm/schema';
import { MARKET_VALUE as MV } from './config/economy.ts';
import { leagueOfClub } from './leagues.ts';

/** Einwohnerklasse; alte Spielstände ohne Angabe: geschätzt aus der Hallengröße */
export function cityClassOf(club: Club): CityClass {
  if (club.location?.cityClass) return club.location.cityClass;
  const cap = club.arena.capacity;
  return cap >= 10_000 ? 'A' : cap >= 7_000 ? 'B' : cap >= 4_500 ? 'C' : cap >= 3_000 ? 'D' : 'E';
}

/** Standort-Faktor (fester Wert aus dem Editor hat Vorrang) */
export function locationFactor(club: Club): number {
  if (club.location?.factor) return club.location.factor;
  return 1 + (MV.CITY[cityClassOf(club)] - 1) * MV.SPREAD;
}

/** Erfolg der letzten Saisons: relative Endplatzierung (1 = Erster, 0 = Letzter), gewichtet; ohne Archiv 0,5 */
export function successScore(world: World, clubId: string): number {
  const seasons = world.archive
    .filter((a) => a.finalStandings?.includes(clubId))
    .sort((a, b) => b.season - a.season)
    .slice(0, MV.SUCCESS_WEIGHTS.length);
  if (!seasons.length) return 0.5;
  let sum = 0, w = 0;
  seasons.forEach((a, i) => {
    const n = a.finalStandings!.length;
    const place = a.finalStandings!.indexOf(clubId);
    sum += (n > 1 ? 1 - place / (n - 1) : 0.5) * MV.SUCCESS_WEIGHTS[i];
    w += MV.SUCCESS_WEIGHTS[i];
  });
  return sum / w;
}

export interface MarketValue {
  total: number;
  league: number;
  location: number;
  type: number;
  fans: number;
  success: number;
  image: number;
}

/** Marktwert (Sponsoring-Potenzial pro Saison) mit Aufschlüsselung */
export function marketValue(world: World, club: Club): MarketValue {
  const league = MV.LEAGUE_BASE[leagueOfClub(world, club.id).level] ?? MV.LEAGUE_BASE[4];
  const location = locationFactor(club);
  const type = MV.TYPE[club.profile];
  const fans = 1 + (club.fanBase - 50) * MV.FANS;
  const success = 1 + (successScore(world, club.id) - 0.5) * MV.SUCCESS;
  const image = 1;
  return { total: Math.round((league * location * type * fans * success * image) / 1000) * 1000, league, location, type, fans, success, image };
}
