/**
 * P-09 Baustein 3 (E14, E40c): Planungspunkte der Vereinsführung in der Saison. Herbst- und Winterprüfung: Leitlinien neu setzen
 * (je Punkt höchstens eine Stufe, E27) und den Korridor mit neuen Tatsachen nachrechnen (Strukturrisiken: Sponsoren, Saisonziel,
 * Mäzen) – die Härte des schlechten Falls (Boden) bleibt für die Saison fest (E40c). Die Vorplanung liest `prePlanning`.
 */
import type { Club, World } from '@ehm/schema';
import { P09 } from '../config/p09.ts';
import { deriveGuide } from './squad.ts';
import { structuralRisk } from './stress.ts';

const DONE = '9999-12-31';
/** Sportliche Aufträge (Baustein 4): schieben Zeithorizont und Zahlungsbereitschaft */
export const SPORT_TASKS = new Set(['playoffs', 'survival', 'goalUp', 'homegrown']);
export const hasSportTask = (club: Club) => !!club.lead?.task && SPORT_TASKS.has(club.lead.task.id);

/** Leitlinien einer Planung neu setzen (Sommer, Herbst, Winter) */
export function replanGuide(club: Club, payroll: number): Club {
  if (!club.lead) return club;
  const free = club.finances.salaryBudget > 0 ? 1 - payroll / club.finances.salaryBudget : 0;
  const guide = deriveGuide(club, { free, sportTask: hasSportTask(club), survival: club.seasonGoal === 'survival' });
  return { ...club, lead: { ...club.lead, guide } };
}

/** Täglich: fällige Herbst- und Winterprüfungen (`payroll` = Personalkosten je Verein, aus economy.ts) */
export function leadPoints(world: World, payroll: (clubId: string) => number): World {
  if (!P09.B3) return world;
  let changed = false;
  const clubs = world.clubs.map((c) => {
    const L = c.lead, d = L?.dates;
    if (!c.matchplan || !L || !d) return c;
    const key = world.date >= d.autumn && d.autumn !== DONE ? 'autumn' : world.date >= d.winter && d.winter !== DONE ? 'winter' : null;
    if (!key) return c;
    changed = true;
    const structRisk = structuralRisk(world, c, c.seasonGoal);
    const x: Club = { ...c, lead: { ...L, structRisk, upper: L.lower + structRisk, dates: { ...d, [key]: DONE } } };
    return x.controller.type === 'ai' ? replanGuide(x, payroll(x.id)) : x;
  });
  return changed ? { ...world, clubs } : world;
}
