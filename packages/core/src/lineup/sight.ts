/**
 * P-12 a8 Sichtbarkeit (R9): wie gut ein Verein Charakter und Beziehungen kennt. Eigene Spieler Stufe 1–5 nach Zugehörigkeit
 * (Psychologe beschleunigt), mindestens die Scouting-Stufe; Beziehungsgeflecht über die Beziehung des Cheftrainers. Für die Oberfläche (12c).
 */
import type { Player, World } from '@ehm/schema';
import { SIGHT } from '../config/relations.ts';
import { daysBetween, staffOfClub } from '../base/index.ts';
import { relationOf } from './relations.ts';

const scoutStage = (points: number) => Math.max(1, Math.min(4, 1 + Math.floor(points / 100)));

/** Stufe 1–5, wie gut der Verein den Charakter eines Spielers kennt */
export function characterStage(world: World, p: Player, clubId: string): number {
  const scout = scoutStage(world.scouting[clubId]?.knowledge[p.id] ?? 0);
  if (!p.bond || p.bond.clubId !== clubId) return scout;
  const psych = staffOfClub(world, clubId).some((s) => s.role === 'psychologist');
  const months = daysBetween(p.bond.since, world.date) / 30.4;
  const tenure = 1 + Math.floor(months / (psych ? SIGHT.STEP_MONTHS_PSY : SIGHT.STEP_MONTHS));
  return Math.min(5, Math.max(scout, tenure));
}

/** Sieht der Verein (über seinen Cheftrainer) die Beziehung zweier eigener Spieler? */
export function seesRelation(world: World, clubId: string, a: Player, b: Player): boolean {
  const staff = staffOfClub(world, clubId);
  const head = staff.find((s) => s.role === 'headCoach');
  if (!head) return false;
  const help = (staff.some((s) => s.role === 'psychologist') ? 1 : 0)
    + (staff.some((s) => s.traits.some((t) => t.id === 'menschenkenner' && t.strength >= 50)) ? 1 : 0)
    + (head.traits.some((t) => t.id === 'feuerwehrmann' && t.strength >= 50) ? 1 : 0);
  return Math.max(relationOf(world, a, head, clubId), relationOf(world, b, head, clubId)) >= SIGHT.SEE_FROM - help * SIGHT.SEE_HELP;
}
