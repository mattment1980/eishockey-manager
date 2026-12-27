/** Stadion: Dauerkarten */
import { INPUT_MSG, type Refused, isNum, isOneOf, refuseInput } from '../../base/index.ts';
import { fixturesOfClub, levelOfClub } from '../../base/index.ts';
import { bookExpense } from '../../base/index.ts';
import { clamp } from '../../base/index.ts';
import { STANDS } from '@ehm/schema';
import type { Club, StandValues, World } from '@ehm/schema';
import { baseDemand } from './catchment.ts';
import { ST, map } from './constants.ts';
import { FANS } from '../../config/stadium.ts';
import { fansOf } from '../../marketing/index.ts';
import { salesSeason } from '../../business/index.ts';
import { demandShare, priceDemandFactor, pricesOf, refPrices, seatsOf } from './prices.ts';

const regularHomeGames = (world: World, clubId: string) => fixturesOfClub(world, clubId).filter((f) => f.home === clubId && f.stage === 'regular').length || 26;

/** Prognose des Dauerkartenverkaufs für Rabatt und Kampagne */
export function seasonTicketOffer(world: World, club: Club, discount: number, campaign: keyof typeof ST.ST_CAMPAIGN): { holders: StandValues; price: StandValues; revenue: number; cost: number } {
  const seats = seatsOf(club), p = pricesOf(club), ref = refPrices(club, levelOfClub(world, club.id)), share = demandShare(club);
  const base = baseDemand(world, club) * ST.PLAN_UPLIFT;
  const mood = 1 + (club.mood.fans - 50) / 100;
  const pf = clamp(1 + (discount - 0.2) * 1.5, 0.6, 1.4);
  const amb = (1 + club.ambition * 0.06) * (1 + ((fansOf(club).core.loyalty - 50) / 50) * FANS.SEASON_TICKETS);
  const camp = ST.ST_CAMPAIGN[campaign];
  // Vertrieb & Ticketing (S-02b)
  const sales = 1 + salesSeason(world, club);
  const games = regularHomeGames(world, club.id);
  const holders = map((s) => {
    const att = Math.min(seats[s], base * share[s] * priceDemandFactor(ref[s], p[s], ST.ELASTICITY[s]));
    return Math.round(Math.min(seats[s] * ST.ST_MAX, att * ST.ST_RATE[s] * mood * pf * amb * camp.factor[s] * sales));
  });
  const price = map((s) => Math.round(p[s] * games * (1 - discount)));
  return { holders, price, revenue: STANDS.reduce((t, s) => t + holders[s] * price[s], 0), cost: camp.cost };
}

/** Dauerkarten-Bedingungen festlegen (vor dem Verkauf) */
export function setSeasonTicketTerms(world: World, clubId: string, discount: number, campaign: keyof typeof ST.ST_CAMPAIGN): World;
export function setSeasonTicketTerms(world: World, clubId: string, discount: number, campaign: keyof typeof ST.ST_CAMPAIGN): World | Refused {
  if (!isNum(discount)) return refuseInput(world, INPUT_MSG.number);
  if (!isOneOf(campaign, Object.keys(ST.ST_CAMPAIGN))) return refuseInput(world);
  return { ...world, clubs: world.clubs.map((c) => (c.id === clubId && c.stadium.seasonTickets.season !== world.season ? { ...c, stadium: { ...c.stadium, seasonTickets: { ...c.stadium.seasonTickets, discount: clamp(discount, 0, 0.4), campaign } } } : c)) };
}

/** Dauerkarten verkaufen (einmal je Saison): Geld vorab, Grundauslastung in der Hauptrunde */
export function sellSeasonTickets(world: World, clubId?: string): World {
  let w = world;
  for (const c of world.clubs) {
    if (clubId && c.id !== clubId) continue;
    const st = c.stadium.seasonTickets;
    if (st.season === world.season && st.holders) continue;
    const offer = seasonTicketOffer(w, c, st.discount, st.campaign);
    w = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, stadium: { ...x.stadium, seasonTickets: { ...st, holders: offer.holders, season: world.season, revenue: offer.revenue } } } : x)) }; // B-04: Familienpaket zählt in der Saisonbilanz der Fanbasis (fanBaseChange)
    w = bookExpense(w, c.id, 'tickets', -offer.revenue, { seasonStanding: offer.holders.standing * offer.price.standing, seasonSeated: offer.holders.seated * offer.price.seated, seasonBusiness: offer.holders.business * offer.price.business });
    if (offer.cost) w = bookExpense(w, c.id, 'matchday', offer.cost, 'season');
  }
  return w;
}

/** Heimvorteil der Engine aus Auslastung (Menge) und Stimmung (Art) */
