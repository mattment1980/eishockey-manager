/**
 * Halle & Ausbau (S-02a): laufende Kosten und Einnahmen der Halle – Unterhalt der Anlagen, Kreditraten, Unterhalt und
 * Fremdveranstaltungen der eigenen Halle. Stellschrauben `config/venue.ts`. Blattdatei (nur Schema und Config).
 */
import type { Club, ClubVenue } from '@ehm/schema';
import { FACILITIES } from '@ehm/schema';
import { VENUE as V } from '../config/venue.ts';

const sum = (a: number[], n: number) => a.slice(0, n).reduce((t, x) => t + x, 0);

/** Plätze der fertigen Halle (ohne Sperren) */
const seatsAll = (v: ClubVenue) => v.blocks.reduce((t, b) => t + b.seats + b.loges * V.LOGE_SEATS, 0) + v.businessSeats;

/** Wert der Anlagen (Räume, VIP, Komfort, Logen) – Grundlage des Unterhalts */
export function facilityValue(v: ClubVenue): number {
  const rooms = FACILITIES.reduce((t, f) => t + sum(V.FACILITY_COST[f], v.facilities[f]), 0);
  const comfort = v.comfort > 0 ? V.COMFORT_COST.slice(0, v.comfort).reduce((t, x) => t + x, 0) + sum(V.COMFORT_PER_SEAT, v.comfort) * seatsAll(v) : 0;
  const loges = v.blocks.reduce((t, b) => t + b.loges, 0) * V.LOGE_COST;
  return rooms + comfort + loges;
}

/** Unterhalt je Saison: Anlagen (alle Besitzmodelle) plus Gebäude bei eigener Halle */
export function venueUpkeep(club: Club): { facilities: number; building: number; total: number } {
  const v = club.venue;
  if (!v.blocks.length) return { facilities: 0, building: 0, total: 0 };
  const facilities = facilityValue(v) * V.UPKEEP_SHARE;
  const building = v.ownership === 'own' ? seatsAll(v) * V.OWN_UPKEEP_PER_SEAT : 0;
  return { facilities, building, total: facilities + building };
}

/** Kreditraten der Halle in einer Saison */
export const loanRates = (v: ClubVenue, season: number) => v.loans.filter((l) => l.fromSeason <= season && l.untilSeason >= season).reduce((t, l) => t + l.perYear, 0);

/** Eigene Halle: Einnahmen aus Fremdveranstaltungen je Saison */
export const venueRental = (club: Club) => (club.venue.ownership === 'own' ? seatsAll(club.venue) * V.RENTAL_PER_SEAT * V.RENTAL_COMFORT[club.venue.comfort] : 0);

/** Komfort: Faktor „Stadionerlebnis“ im Marktwert und Nachfragezuschlag */
export const comfortImage = (club: Club) => (club.venue.blocks.length ? V.COMFORT_IMAGE[club.venue.comfort] : 1);
export const comfortDemand = (club: Club) => (club.venue.blocks.length ? V.COMFORT_DEMAND[club.venue.comfort] : 0);
