/** Kalenderwoche eines Vereins (Blattdatei, X-11): Montag einer Woche und Spiele darin */
import type { World } from '@ehm/schema';
import { addDays } from './calendar.ts';
import { fixturesOfClub } from './leagues.ts';

/** Montag der Woche eines Datums */
export function mondayOf(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return addDays(iso, -((d.getUTCDay() + 6) % 7));
}

/** Spiele eines Vereins in der Woche ab `start` */
export function gamesInWeek(world: World, clubId: string, start: string): number {
  const end = addDays(start, 7);
  return fixturesOfClub(world, clubId).filter((f) => f.date >= start && f.date < end).length;
}

