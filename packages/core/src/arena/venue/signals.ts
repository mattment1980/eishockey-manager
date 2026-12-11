/**
 * Rückmeldungen zur Halle (S-02a, Idee Matthias 03.12.2026): Was in der Halle passt oder nicht passt, wird für den Manager
 * über Social-Media-Posts (feed.ts, Anlass „stadium“) und die Magazin-Rubrik „Rund ums Stadion“ (magazine/stadiumRubric.ts) sichtbar –
 * ohne Engine-Zahlen. Rein darstellend. Schwellen in `SIGNALS`.
 */
import type { Club, HomeGameReport, World } from '@ehm/schema';
import { levelOfClub } from '../../base/leagues.ts';
import { awayMin, kioskWait } from '../../base/venueEffects.ts';

export type StadiumTopic =
  | 'queue' | 'noQueue' | 'soldOut' | 'empty' | 'comfortLow' | 'comfortHigh' | 'building' | 'built'
  | 'lockerBad' | 'lockerGood' | 'roomsTop' | 'awayLocker' | 'vipGood' | 'vipBad';
export const STADIUM_TOPICS: StadiumTopic[] = ['queue', 'noQueue', 'soldOut', 'empty', 'comfortLow', 'comfortHigh', 'building', 'built', 'lockerBad', 'lockerGood', 'roomsTop', 'awayLocker', 'vipGood', 'vipBad'];

export interface StadiumSignal { topic: StadiumTopic; good: boolean; weight: number }

/** Schwellen (rein darstellend) */
export const SIGNALS = {
  /** Abgewiesene ab max(MIN, Anteil der Plätze) = „keine Karten mehr“ */
  TURNED_MIN: 80, TURNED_SHARE: 0.03,
  /** Auslastung darunter = „leere Ränge“ */
  EMPTY_BELOW: 0.55,
  /** Business-Bereich gilt als voll ab diesem Anteil */
  BUSINESS_FULL: 0.95,
  /** Gewichte schlechter Signale (Matthias: wenn etwas nicht passt, kommen eher negative Posts) */
  BAD: 3, MILD_BAD: 1.5, GOOD: 1,
};

const total = (g: HomeGameReport) => g.attendance.standing + g.attendance.seated + g.attendance.business;

/** Signale eines Heimspiels; `built` = in diesem Zeitraum fertig gewordene Bauten */
export function stadiumSignals(world: World, club: Club, game: HomeGameReport, built: boolean): StadiumSignal[] {
  const v = club.venue;
  if (!v?.blocks.length) return [];
  const cap = Math.max(1, club.arena.capacity);
  const fill = total(game) / cap;
  const out: StadiumSignal[] = [];
  const add = (topic: StadiumTopic, good: boolean, weight: number) => out.push({ topic, good, weight });
  if (fill > kioskWait(club)) add('queue', false, SIGNALS.BAD);
  else if (v.facilities.kiosks >= 3 && fill >= 0.9) add('noQueue', true, SIGNALS.GOOD);
  if (game.turnedAway >= Math.max(SIGNALS.TURNED_MIN, cap * SIGNALS.TURNED_SHARE)) add('soldOut', false, SIGNALS.BAD);
  if (fill < SIGNALS.EMPTY_BELOW && !game.playoffs) add('empty', false, SIGNALS.BAD);
  if (v.comfort === 0) add('comfortLow', false, SIGNALS.MILD_BAD);
  if (v.comfort >= 3) add('comfortHigh', true, SIGNALS.GOOD);
  if (v.builds.some((b) => !b.key.startsWith('facility') && b.key !== 'comfort')) add('building', false, SIGNALS.MILD_BAD);
  if (built) add('built', true, SIGNALS.BAD);
  if (v.facilities.homeLocker === 0) add('lockerBad', false, SIGNALS.MILD_BAD);
  if (v.facilities.homeLocker >= 3) add('lockerGood', true, SIGNALS.GOOD);
  if (v.facilities.gym >= 3 || v.facilities.medical >= 3) add('roomsTop', true, SIGNALS.GOOD);
  if (v.facilities.awayLocker <= Math.min(1, awayMin(levelOfClub(world, club.id)))) add('awayLocker', true, SIGNALS.GOOD);
  if (v.facilities.vip >= 2) add('vipGood', true, SIGNALS.GOOD);
  if (v.facilities.vip === 0 && game.attendance.business >= (club.arena.seats?.business ?? 0) * SIGNALS.BUSINESS_FULL) add('vipBad', false, SIGNALS.MILD_BAD);
  return out;
}
