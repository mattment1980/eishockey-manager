/** Stadion: Plätze und Preise */
import { priceAnger } from '../business/effects.ts';
import { VENUE } from '../config/venue.ts';
import { clamp } from '../rng.ts';
import { STANDS } from '@ehm/schema';
import type { Club, StandValues } from '@ehm/schema';
import { ST, map, r1, sumOf } from './constants.ts';

/** Plätze je Bereich (aus der Halle oder nach Profil aufgeteilt) */
export function seatsOf(club: Club): StandValues {
  const cap = club.arena.capacity;
  const s = club.arena.seats;
  if (s && sumOf(s) === cap) return s;
  const [st, , bu] = ST.SEAT_SPLIT[club.profile];
  const standing = Math.round(cap * st), business = Math.round(cap * bu);
  return { standing, seated: cap - standing - business, business };
}

/** üblicher Preis für diesen Verein (Nachfrage-Referenz) */
export const refPrices = (club: Club): StandValues => map((s) => ST.REF_PRICE[s] * ST.PROFILE_PRICE[club.profile] * comfortPrice(club));
/** Komfort (S-02a): Fans akzeptieren je Stufe über 1 einen höheren üblichen Preis */
const comfortPrice = (club: Club) => (club.venue?.blocks.length ? 1 + VENUE.COMFORT_PRICE * Math.max(0, club.venue.comfort - 1) : 1);
export const roundPrice = (v: number) => Math.max(1, Math.round(v * 2) / 2);
export const defaultPrices = (club: Club): StandValues => map((s) => roundPrice(refPrices(club)[s]));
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
