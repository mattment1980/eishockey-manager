/**
 * Wirkungen der Räume (S-02a, Entscheidungen Matthias 03.12.2026). Blattdatei: nur Schema und Config, damit Medizin,
 * Training, Moral, Markt, Catering, Medien und Heimvorteil sie ohne Import-Kreise nutzen können.
 * Grundprinzip: Räume verstärken den Nutzen des Staffs (`amp`), gemessen absolut (Stufe 0 schwach … 3 top).
 */
import type { Club, Facility } from '@ehm/schema';
import { ROOMS, VENUE as V } from '../config/venue.ts';

/** Stufe eines Raums (alte Vereine ohne Halle: Stufe 1 = neutral) */
export const roomLevel = (club: Club | undefined, f: Facility): number => (club?.venue?.blocks.length ? club.venue.facilities[f] : 1);
/** Verstärker des Staff-Nutzens */
export const roomAmp = (club: Club | undefined, f: Facility): number => ROOMS.AMP[roomLevel(club, f)] ?? 1;
/**
 * Faktor mit Staff: `none` = Wert bei unbesetzter Stelle, `staff` = Wert mit dem Mitarbeiter.
 * Der Nutzen (Abstand zu „unbesetzt“) wird mit dem Raum verstärkt.
 */
export const amplified = (none: number, staff: number, amp: number) => none - (none - staff) * amp;

export const medicalCostFactor = (club: Club | undefined) => ROOMS.MED_COST[roomLevel(club, 'medical')] ?? 1;
/** Kraftraum × Athletiktrainer (Wert 1–20, 0 = keiner): Faktor auf den Zuwachs der Athletik-Attribute */
export const athleticsGain = (club: Club | undefined, athletics: number) => 1 + ROOMS.TRAIN_GAIN * (athletics / 20) * roomAmp(club, 'gym');
export const ATHLETIC_ATTRS = new Set(['skating', 'agility', 'strength', 'stamina']);
/** Heimkabine: Verschiebung des Moral-Ziels und Gehaltswert eines Angebots */
export const lockerMorale = (club: Club | undefined) => ROOMS.LOCKER_MORALE[roomLevel(club, 'homeLocker')] ?? 0;
export const lockerMarket = (club: Club | undefined) => ROOMS.LOCKER_MARKET[roomLevel(club, 'homeLocker')] ?? 0;
/** Gästekabine: Mindeststufe der Liga, Abzug vom Heimvorteil über der Mindeststufe */
export const awayMin = (level: number) => ROOMS.AWAY_MIN[level] ?? ROOMS.AWAY_MIN[3] ?? 0;
export const awayEdge = (club: Club | undefined, level: number) => (club?.venue?.blocks.length && club.venue.facilities.awayLocker > awayMin(level) ? -ROOMS.AWAY_EDGE : 0);
export const awayBelowMin = (club: Club | undefined, level: number) => !!club?.venue?.blocks.length && club.venue.facilities.awayLocker < awayMin(level);
/** Presseraum: Medieneinnahmen und Image */
export const pressMedia = (club: Club | undefined) => ROOMS.PRESS_MEDIA[roomLevel(club, 'press')] ?? 1;
export const pressImage = (club: Club | undefined) => ROOMS.PRESS_IMAGE[roomLevel(club, 'press')] ?? 1;
/** Kioske: Schwelle der Wartezeiten, erlaubtes Catering-Angebot, Pacht */
export const kioskWait = (club: Club | undefined) => ROOMS.KIOSK_WAIT[roomLevel(club, 'kiosks')] ?? 0.9;
export const kioskAllows = (club: Club | undefined, level: string) => (ROOMS.KIOSK_LEVEL[roomLevel(club, 'kiosks')] ?? []).includes(level);
/** Wirksames Catering-Angebot: höchstens das, was die Kioske hergeben */
export function cateringLevelOf(club: Club): 'basic' | 'standard' | 'premium' {
  const want = club.stadium.catering.level;
  if (kioskAllows(club, want)) return want;
  return kioskAllows(club, 'standard') ? 'standard' : 'basic';
}
export const kioskLease = (club: Club | undefined) => ROOMS.KIOSK_LEASE[roomLevel(club, 'kiosks')] ?? 1;
/** VIP-Bereich: Business-Catering, Ziel der Sponsorenstimmung, Zusatz beim Business-Spieltag */
export const vipSpend = (club: Club | undefined) => ROOMS.VIP_SPEND[roomLevel(club, 'vip')] ?? 1;
export const vipMood = (club: Club | undefined) => ROOMS.VIP_MOOD[roomLevel(club, 'vip')] ?? 0;
export const vipAction = (club: Club | undefined) => ROOMS.VIP_ACTION[roomLevel(club, 'vip')] ?? 0;

/** Komfort: Faktor „Stadionerlebnis“ im Marktwert */
export const comfortImage = (club: Club) => (club.venue.blocks.length ? V.COMFORT_IMAGE[club.venue.comfort] : 1);
