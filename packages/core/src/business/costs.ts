/**
 * Betrieb & Geschäftsstelle (S-02b): Kosten und Einnahmen je Entscheidung mit echtem Kostentreiber
 * (Entscheidung Matthias 03.12.2026). Genutzt von costs.ts (Monatsbuch, Planung) und economy.ts.
 */
import { clubOf, contractedTo, contractSquadOf } from '../update.ts';
import type { Club, World } from '@ehm/schema';
import { SALES, MARKETING, FANCARE, ADMIN, MEDIA_TEAM, SHOPS, SECURITY, TRAVEL } from '../config/business.ts';
import { COSTS, INVEST } from '../config/economy.ts';
import { ST } from '../config/stadium.ts';
import { fixturesOfClub, levelOfClub } from '../leagues.ts';
import { cityClassOf } from '../stadium/catchment.ts';
import { roomAmp } from '../venue/effects.ts';
import { airKm } from './geo.ts';
import { adminEfficiency, bizOf, gmAmp } from './effects.ts';
import { cityRevT, citySizeT, mediaCostT, mediaIncomeT, officeCostT, onlineFixedT, onlineRevT, securityCostT, travelComfortT } from './stages.ts';

const lvOf = (world: World, club: Club) => levelOfClub(world, club.id);
const at = (t: Record<number, number>, lv: number) => t[lv] ?? t[3] ?? 0;
/** Hauptrunden-Heimspiele (ohne Spielplan: 26) */
export const regularHomes = (world: World, clubId: string) => fixturesOfClub(world, clubId).filter((f) => f.home === clubId && f.stage === 'regular').length || 26;

/** Vertrieb & Ticketing: Plätze × Heimspiele (Hauptrunde) */
export const salesPerSeason = (world: World, club: Club) => (SALES.BASE + club.arena.capacity * regularHomes(world, club.id) * SALES.PER_SEAT_GAME) * officeCostT()[bizOf(club).office.sales];
/** Vertrieb je Heimspiel nach der Hauptrunde (Playoffs extra) */
export const salesPerExtraGame = (club: Club) => club.arena.capacity * SALES.PER_SEAT_GAME * officeCostT()[bizOf(club).office.sales];
/** Marketing: Stadtgröße × Liga */
/** Marketing: Stadtgröße × Liga × Reichweite (K-13 1d: wer mehr Menschen erreicht, zahlt mehr – Anteil REACH_SHARE wächst mit der Fanbasis) */
export const marketingCost = (world: World, club: Club) => at(MARKETING.LEAGUE, lvOf(world, club)) * INVEST.MARKETING_CITY[cityClassOf(club)] * officeCostT()[bizOf(club).office.marketing] * (1 - MARKETING.REACH_SHARE + MARKETING.REACH_SHARE * club.fanBase / MARKETING.REACH_REF);
/** Fanbetreuung: Fanbasis × Liga */
export const fanCarePerSeason = (world: World, club: Club) => club.fanBase * FANCARE.PER_POINT * at(FANCARE.LEAGUE, lvOf(world, club)) * officeCostT()[bizOf(club).office.fans];
/** Verwaltung: Liga + Verträge (Spieler und Staff), × Stufe der Verwaltung (P-06: kein Etat-Anteil) */
export function adminPerSeason(world: World, club: Club): number {
  const contracts = contractSquadOf(world, club.id).length + world.staff.filter((s) => contractedTo(s, club.id)).length;
  return (at(ADMIN.LEAGUE, lvOf(world, club)) + contracts * ADMIN.PER_CONTRACT) * officeCostT()[bizOf(club).office.admin];
}

/** Medienteam: Kosten und eigene Medieneinnahmen je Saison (Fanbasis × Liga, Presseraum und Geschäftsführer verstärken) */
export const mediaTeamCost = (world: World, club: Club) => mediaCostT()[bizOf(club).media] * at(MEDIA_TEAM.LEAGUE, lvOf(world, club));
export const mediaOwnIncome = (world: World, club: Club) =>
  club.fanBase * mediaIncomeT()[bizOf(club).media] * at(MEDIA_TEAM.LEAGUE, lvOf(world, club)) * roomAmp(club, 'press') * Math.min(1.15, gmAmp(world, club.id));

/** Sicherheitsdienst eines Heimspiels: Zuschauer × Risiko × Stufe (Einkauf über die Verwaltung) */
export const securityCost = (club: Club, spectators: number, highRisk: boolean) =>
  spectators * SECURITY.PER_FAN * securityCostT()[bizOf(club).security] * (highRisk ? COSTS.HIGH_RISK : 1) * adminEfficiency(club);

export interface Trip { km: number; overnight: boolean; flight: boolean; cost: number; fatigue: number }
/** Auswärtsfahrt zu `home`: echte Entfernung (Straße), Leitlinie entscheidet über Übernachtung und Flug */
export function tripOf(world: World, club: Club, home: Club | undefined): Trip {
  const lv = lvOf(world, club);
  const pol = bizOf(club).travel;
  const air = home ? airKm(club.city, home.city) ?? TRAVEL.DEFAULT_KM : TRAVEL.DEFAULT_KM;
  const km = Math.round(air * TRAVEL.ROAD);
  const flight = km >= TRAVEL.FLIGHT_FROM[pol];
  const overnight = flight || km >= TRAVEL.OVERNIGHT_FROM[pol];
  const move = flight ? km * TRAVEL.FLIGHT_PER_KM : 2 * km * TRAVEL.BUS_PER_KM;
  const cost = (at(TRAVEL.BASE, lv) + move + (overnight ? at(TRAVEL.HOTEL, lv) : 0)) * travelComfortT()[pol] * adminEfficiency(club);
  const fatigue = overnight ? 0 : Math.min(TRAVEL.FATIGUE_MAX, Math.max(0, (km - TRAVEL.FATIGUE_FROM) / 100) * TRAVEL.FATIGUE_PER_100);
  return { km, overnight, flight, cost: Math.round(cost), fatigue: Math.round(fatigue * 10) / 10 };
}

/** Erwartete Reisekosten der Hauptrunde (alle Auswärtsspiele des Spielplans; ohne Spielplan: Ligaschnitt) */
export function expectedTravel(world: World, club: Club): number {
  const fx = fixturesOfClub(world, club.id).filter((f) => f.away === club.id && f.stage === 'regular');
  if (!fx.length) {
    const others = world.clubs.filter((c) => c.leagueId === club.leagueId && c.id !== club.id);
    return others.reduce((t, o) => t + tripOf(world, club, o).cost, 0) * 2;
  }
  return fx.reduce((t, f) => t + tripOf(world, club, clubOf(world, f.home)).cost, 0);
}
/** Mittlere Kosten einer Auswärtsfahrt (Playoff-Planung) */
export function averageTrip(world: World, club: Club): number {
  const others = world.clubs.filter((c) => c.leagueId === club.leagueId && c.id !== club.id);
  return others.length ? others.reduce((t, o) => t + tripOf(world, club, o).cost, 0) / others.length : tripOf(world, club, undefined).cost;
}

/** Fanshop außerhalb der Halle: Umsatz (Anteil des Hallen-Shops „normal“) und Kosten je Monat */
export function outletsMonth(club: Club, baseRevenue: number, marketing: number): { revenue: number; costs: number } {
  const b = bizOf(club).shops;
  const cc = cityClassOf(club);
  const city = baseRevenue * cityRevT()[b.city] * SHOPS.CITY_WALKIN[cc];
  const online = baseRevenue * onlineRevT()[b.online] * (1 + marketing * 2);
  const fixed = (SHOPS.CITY_RENT[cc] * citySizeT()[b.city] + onlineFixedT()[b.online]) / 12;
  return { revenue: Math.round(city + online), costs: Math.round((city + online) * ST.SHOP_COST + fixed) };
}
