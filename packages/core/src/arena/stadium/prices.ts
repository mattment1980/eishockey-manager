/** Stadion: Plätze und Preise */
import { priceAnger } from '../../business/index.ts';
import { VENUE } from '../../config/venue.ts';
import { CROWD, PRICE_PAIN } from '../../config/stadium.ts';
import { clamp } from '../../base/index.ts';
import { STANDS } from '@ehm/schema';
import type { Club, StandValues } from '@ehm/schema';
import { ST, map, sumOf } from './constants.ts';
import { r1 } from '../../base/index.ts';

/** Plätze je Bereich (aus der Halle oder nach Profil aufgeteilt) */
export function seatsOf(club: Club): StandValues {
  const cap = club.arena.capacity;
  const s = club.arena.seats;
  if (s && sumOf(s) === cap) return s;
  const [st, , bu] = ST.SEAT_SPLIT[club.profile];
  const standing = Math.round(cap * st), business = Math.round(cap * bu);
  return { standing, seated: cap - standing - business, business };
}

/** Ligafaktor des üblichen Preises (K-13 1b) */
const leaguePrice = (level?: number) => (level ? PRICE_PAIN.LEAGUE[level] ?? PRICE_PAIN.LEAGUE[Math.max(...Object.keys(PRICE_PAIN.LEAGUE).map(Number))] : 1);
/** B-06 (K-13 1b): Anteil der Kundschaft je Bereich nach Vereinsprofil (wie die Platzaufteilung einer neuen Halle) */
export const demandShare = (club: Club): StandValues => { const [standing, seated, business] = ST.SEAT_SPLIT[club.profile]; return { standing, seated, business }; };

/** üblicher Preis für diesen Verein (Nachfrage-Referenz); `level` = Ligaebene (ohne Angabe Faktor 1) */
export const refPrices = (club: Club, level?: number): StandValues => map((s) => ST.REF_PRICE[s] * ST.PROFILE_PRICE[club.profile] * comfortPrice(club) * leaguePrice(level));

/**
 * K-13 1b (B-03): Nachfragefaktor eines Preises gegenüber dem akzeptierten Preis, mit Schmerzgrenze (PRICE_PAIN).
 * Unter dem üblichen Preis wie bisher (höchstens CROWD.PRICE_FACTOR[1]); darüber steigt die Empfindlichkeit ab +10 % und
 * ab +20 % steil – keine Untergrenze mehr.
 */
export function priceDemandFactor(accepted: number, price: number, elasticity: number): number {
  const p = Math.max(CROWD.MIN_PRICE, price);
  const d = p / accepted - 1;
  if (d <= 0) return Math.min(CROWD.PRICE_FACTOR[1], Math.pow(accepted / p, elasticity));
  const P = PRICE_PAIN;
  const m = d <= P.UPSET ? 1 : d <= P.PAIN ? 1 + ((P.MID - 1) * (d - P.UPSET)) / (P.PAIN - P.UPSET) : P.MID + P.STEEP * (d - P.PAIN);
  return Math.max(CROWD.PRICE_FACTOR[0], Math.pow(1 / (1 + d), elasticity * m));
}

/** Ärger über zu teure Karten: Fanstimmung je Heimspiel (≤ 0), d = Preis ÷ üblicher Preis − 1 */
export const priceUpsetMood = (d: number) => (d > PRICE_PAIN.UPSET ? -PRICE_PAIN.MOOD_PER_10 * ((d - PRICE_PAIN.UPSET) / 0.1) : 0);
/** Komfort (S-02a): Fans akzeptieren je Stufe über 1 einen höheren üblichen Preis */
const comfortPrice = (club: Club) => (club.venue?.blocks.length ? 1 + VENUE.COMFORT_PRICE * Math.max(0, club.venue.comfort - 1) : 1);
export const roundPrice = (v: number) => Math.max(1, Math.round(v * 2) / 2);
export const defaultPrices = (club: Club, level?: number): StandValues => map((s) => roundPrice(refPrices(club, level)[s]));
export const pricesOf = (club: Club): StandValues => club.stadium.prices ?? defaultPrices(club);

/** Durchschnittspreis über alle Plätze */
export function averagePrice(club: Club): number {
  const seats = seatsOf(club), p = pricesOf(club);
  return Math.round((STANDS.reduce((t, s) => t + seats[s] * p[s], 0) / Math.max(1, club.arena.capacity)) * 100) / 100;
}

export const cateringMode = (club: Club): 'own' | 'lease' => club.stadium.catering.mode ?? (club.profile === 'tradition' || club.profile === 'corporate' ? 'own' : 'lease');

/** Preise ändern; Erhöhungen verärgern die Fans, Senkungen freuen sie ein wenig */
export function changePrices(club: Club, next: StandValues): Club {
  const prev = pricesOf(club), seats = seatsOf(club);
  const w = (p: StandValues) => STANDS.reduce((t, s) => t + seats[s] * p[s], 0);
  const r = w(next) / Math.max(1, w(prev)) - 1;
  // Fanbetreuung (S-02b) dämpft oder verstärkt den Ärger über Erhöhungen
  const fans = r > 0.02 ? -Math.min(8, r * 40) * priceAnger(club) : r < -0.02 ? Math.min(3, -r * 12) : 0;
  const prices = map((s) => roundPrice(clamp(next[s], 1, 500)));
  const c = { ...club, stadium: { ...club.stadium, prices }, mood: { ...club.mood, fans: r1(clamp(club.mood.fans + fans, 0, 100)) } };
  return { ...c, finances: { ...c.finances, ticketPrice: averagePrice(c) } };
}
