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


/** Spieltage (Datum) eines Vereins in der Woche ab `start` */
export function gameDatesInWeek(world: World, clubId: string, start: string): string[] {
  const end = addDays(start, 7);
  return fixturesOfClub(world, clubId).filter((f) => f.date >= start && f.date < end).map((f) => f.date);
}

/** Die sieben Tage einer Woche ab `start` */
export const weekDays = (start: string): string[] => Array.from({ length: 7 }, (_, i) => addDays(start, i));

/**
 * Trainingstage einer Woche: spielfrei und nicht am Vortag eines Spiels.
 * Reicht das nicht für die drei Einheiten, zählen auch die Vortage (nie die Spieltage selbst).
 */
export function trainingDays(start: string, gameDates: string[]): string[] {
  const games = new Set(gameDates);
  const free = weekDays(start).filter((d) => !games.has(d) && !games.has(addDays(d, 1)));
  return free.length >= 3 ? free : weekDays(start).filter((d) => !games.has(d));
}

/** Ersetzt ein Termin eine Trainingseinheit? Ohne Tag oder an einem Trainingstag ja, an einem trainingsfreien Tag nein. */
export function terminCostsUnit(day: string | undefined, start: string, gameDates: string[]): boolean {
  // ohne Tag oder Tag außerhalb dieser Woche (z. B. Wochen übersprungen): wie bisher eine Einheit
  if (!day || day < start || day >= addDays(start, 7)) return true;
  return trainingDays(start, gameDates).includes(day);
}

/** Wie viele Trainingseinheiten die geplanten Termine einer Woche kosten (höchstens zwei) */
export function unitsDropped(plan: { day?: string }[], start: string, gameDates: string[]): number {
  return Math.min(2, plan.filter((e) => terminCostsUnit(e.day, start, gameDates)).length);
}
