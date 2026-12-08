/**
 * P-09 E21 (Matthias 08.12.2026, Variante A): Anlagen der Halle stilllegen und wieder öffnen – Räume, VIP, Kioske, Komfort.
 * Stillgelegte Stufen wirken nicht (alle Wirkungen und Lizenzauflagen lesen die aktive Stufe), kosten nur `MOTHBALL.UPKEEP` ihres
 * Unterhalts (`money.ts venueUpkeep`). Wiedereröffnen: Gebühr `MOTHBALL.FEE` × Bausumme der Stufen (Vereinsanteil), fertig nach
 * `MOTHBALL.MONTHS` Monaten (Bauauftrag `reopen:<anlage>`, übernommen in `build.ts finishVenueBuilds`). Gleiche Eingabe für KI und Manager.
 * Betreiberhalle: nur die eigenen Räume (`OPERATOR_ROOMS`); Komfort, VIP und Kioske gehören dem Betreiber.
 * Blattdatei im Bereich Halle (nur Schema, Config, layout, ledger, update, calendar).
 */
import type { Club, ClubVenue, Facility, World } from '@ehm/schema';
import { FACILITIES } from '@ehm/schema';
import { VENUE as V, ROOMS } from '../config/venue.ts';
import { P09 } from '../config/p09.ts';
import { addDays, monthKey } from '../calendar.ts';
import { book } from '../ledger.ts';
import { clubOf, updateClub } from '../update.ts';
import { FACILITY_LABEL, syncArena, totalSeats } from './layout.ts';

export type MothballKey = Facility | 'comfort';
export const MOTHBALL_KEYS: MothballKey[] = [...FACILITIES, 'comfort'];

const NO_DORMANT: NonNullable<ClubVenue['dormant']> = { vip: 0, kiosks: 0, press: 0, homeLocker: 0, awayLocker: 0, medical: 0, gym: 0, comfort: 0 };

/** Aktive Stufe einer Anlage */
export const activeLevel = (v: ClubVenue, k: MothballKey) => (k === 'comfort' ? v.comfort : v.facilities[k]);
/** Stillgelegte Stufen einer Anlage */
export const dormantLevels = (v: ClubVenue, k: MothballKey) => v.dormant?.[k] ?? 0;

/** Anlagen, die dieser Verein stilllegen kann (Betreiberhalle: nur die eigenen Räume) */
export const mothballKeys = (club: Club): MothballKey[] => (club.venue.ownership === 'operator' ? V.OPERATOR_ROOMS : MOTHBALL_KEYS);

/** Bausumme der Stufen `from+1 … to` (Vereinsanteil; städtische Halle: die Stadt trägt ihren Anteil) */
export function levelsCost(club: Club, k: MothballKey, from: number, to: number): number {
  const share = club.venue.ownership === 'city' ? 1 - V.CITY_SHARE : 1;
  const cap = totalSeats(club.venue);
  let cost = 0;
  for (let lv = from + 1; lv <= to; lv++) cost += k === 'comfort' ? V.COMFORT_COST[lv - 1] + V.COMFORT_PER_SEAT[lv - 1] * cap : V.FACILITY_COST[k][lv - 1];
  return Math.round(cost * share);
}

/** Gebühr für das Wiedereröffnen der stillgelegten Stufen einer Anlage */
export const reopenFee = (club: Club, k: MothballKey, levels = dormantLevels(club.venue, k)) =>
  Math.round((V.MOTHBALL.FEE * levelsCost(club, k, activeLevel(club.venue, k), activeLevel(club.venue, k) + levels)) / 1000) * 1000;

const busy = (v: ClubVenue, k: MothballKey) => v.builds.some((b) => b.key === (k === 'comfort' ? 'comfort' : `facility:${k}`) || b.key === `reopen:${k}`);
const vipSeats = (from: number, to: number) => V.VIP_SEATS.slice(from, to).reduce((t, x) => t + x, 0);

/** Stufen einer Anlage sofort übernehmen: aktiv auf `to`, stillgelegt entsprechend (Wiedereröffnung fertig bzw. Stilllegen) */
export function setActive(club: Club, k: MothballKey, to: number): Club {
  const v = club.venue, cur = activeLevel(v, k);
  const dormant = { ...NO_DORMANT, ...v.dormant, [k]: Math.max(0, dormantLevels(v, k) + cur - to) };
  const seats = k === 'vip' ? (to > cur ? vipSeats(cur, to) : -vipSeats(to, cur)) : 0;
  const venue: ClubVenue = k === 'comfort'
    ? { ...v, comfort: to, dormant }
    : { ...v, facilities: { ...v.facilities, [k]: to }, businessSeats: Math.max(0, v.businessSeats + seats), dormant };
  return syncArena({ ...club, venue });
}

/** Eingabe: `levels` Stufen einer Anlage stilllegen (sofort, ohne Kosten) */
export function mothballVenue(world: World, clubId: string, key: MothballKey, levels = 1): { world: World; error?: string } {
  const club = clubOf(world, clubId);
  if (!P09.B1 || !club?.venue.blocks.length) return { world, error: 'Stilllegen ist nicht möglich.' };
  if (!mothballKeys(club).includes(key)) return { world, error: 'Das entscheidet der Betreiber der Halle.' };
  if (busy(club.venue, key)) return { world, error: 'Hier läuft gerade eine Baustelle.' };
  const cur = activeLevel(club.venue, key);
  const n = Math.min(Math.max(1, Math.round(levels)), cur);
  if (n <= 0) return { world, error: 'Keine aktive Stufe zum Stilllegen.' };
  return { world: updateClub(world, clubId, (c) => setActive(c, key, cur - n)) };
}

/** Eingabe: stillgelegte Stufen wieder öffnen (Gebühr sofort, fertig nach MOTHBALL.MONTHS Monaten) */
export function reopenVenue(world: World, clubId: string, key: MothballKey, levels?: number): { world: World; error?: string } {
  const club = clubOf(world, clubId);
  if (!P09.B1 || !club) return { world, error: 'Wiedereröffnen ist nicht möglich.' };
  const d = dormantLevels(club.venue, key);
  if (!d) return { world, error: 'Hier ist nichts stillgelegt.' };
  if (busy(club.venue, key)) return { world, error: 'Hier läuft gerade eine Baustelle.' };
  const n = Math.min(Math.max(1, Math.round(levels ?? d)), d);
  const cur = activeLevel(club.venue, key), to = cur + n;
  const fee = reopenFee(club, key, n);
  if (club.finances.balance < fee && club.controller.type === 'human') return { world, error: 'Nicht genug Geld auf dem Konto.' };
  const name = key === 'comfort' ? 'Komfort' : FACILITY_LABEL[key];
  const ready = addDays(world.date, Math.round(V.MOTHBALL.MONTHS * 30.4));
  return {
    world: updateClub(world, clubId, (c) => book({ ...c, venue: { ...c.venue, builds: [...c.venue.builds, { key: `reopen:${key}`, label: `${name}: wieder geöffnet (Stufe ${to})`, to, start: world.date, ready, cost: fee, funding: 'cash', delayDays: 0, events: 0 }] } }, monthKey(world.date), 'build', -fee, 'cash')),
  };
}

/** Lizenzbedarf einer Ligaebene je Raum (Gästekabine: Mindeststufe) */
const licenceNeed = (k: MothballKey, level: number): number =>
  k === 'awayLocker' ? ROOMS.AWAY_MIN[level] ?? 0 : k === 'comfort' ? ROOMS.LICENCE_COMFORT[level] ?? 0 : ROOMS.LICENCE_ROOMS[level]?.[k] ?? 0;

/** Räume der Mannschaft, die die KI vorerst stilllegt bzw. wieder öffnet (Komfort, VIP, Kioske und Akademie erst mit Baustein 2/4/6) */
const AI_ROOMS: MothballKey[] = ['press', 'homeLocker', 'awayLocker', 'medical', 'gym'];

/**
 * KI nach einem Ligawechsel (P-09, bis Baustein 2): nach einem Abstieg die Raumstufen über der Lizenzauflage der neuen Liga stilllegen,
 * nach einem Aufstieg alles Stillgelegte wieder öffnen.
 */
export function aiRoomsOnLeagueChange(world: World, clubId: string, newLevel: number, down: boolean): World {
  const club = clubOf(world, clubId);
  if (!P09.B1 || !club?.venue.blocks.length || club.controller.type !== 'ai') return world;
  let w = world;
  for (const k of AI_ROOMS) {
    const c = clubOf(w, clubId)!;
    if (!mothballKeys(c).includes(k)) continue;
    if (down) {
      const extra = activeLevel(c.venue, k) - licenceNeed(k, newLevel);
      if (extra > 0) w = mothballVenue(w, clubId, k, extra).world;
    } else if (dormantLevels(c.venue, k)) w = reopenVenue(w, clubId, k).world;
  }
  return w;
}
