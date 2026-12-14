/**
 * P-12 b5c Psychologe beim Scouting (Matthias 14.12.2026): ab einer Stufe der Charakterkenntnis nennt er, zu welchen Spielern im Kader ein
 * Kandidat passen könnte, mit wem es schwierig wird und ob er mit dem Trainerteam klarkommt. Grundlage ist der Grundwert der Beziehung
 * (Charaktermatrix, `baseRelation`); seine Einschätzung streut umso mehr, je schwächer er ist (`REL.FIT_*`).
 */
import type { Player, World } from '@ehm/schema';
import { REL } from '../config/relations.ts';
import { hash01, squadOf, staffOfClub, toDisplay } from '../base/index.ts';
import { characterStage } from '../people/index.ts';
import { baseRelation } from './relations.ts';

export interface FitReport { good: Player[]; bad: Player[]; coach: 'gut' | 'schwierig' | 'offen' }

/** Einschätzung des Psychologen zu einem Kandidaten (null: kein Psychologe oder Charakter noch zu wenig bekannt) */
export function psychFit(world: World, clubId: string, cand: Player): FitReport | null {
  const staff = staffOfClub(world, clubId);
  const psy = staff.find((s) => s.role === 'psychologist');
  if (!psy || characterStage(world, cand, clubId) < REL.FIT_STAGE) return null;
  const spread = REL.FIT_NOISE * (1 - toDisplay(psy.ratings.motivation) / 20);
  const guess = (other: { id: string }, v: number) => v + (hash01(`${psy.id}:${cand.id}:${other.id}`) * 2 - 1) * spread;
  const rated = squadOf(world, clubId).filter((p) => p.id !== cand.id).map((p) => ({ p, v: guess(p, baseRelation(world, cand, p, clubId)) }));
  const good = rated.filter((x) => x.v >= REL.FRIEND).sort((a, b) => b.v - a.v).slice(0, 3).map((x) => x.p);
  const bad = rated.filter((x) => x.v <= REL.DISLIKE).sort((a, b) => a.v - b.v).slice(0, 3).map((x) => x.p);
  const head = staff.find((s) => s.role === 'headCoach');
  const c = head ? guess(head, baseRelation(world, cand, head, clubId)) : 0;
  return { good, bad, coach: c >= REL.FIT_COACH ? 'gut' : c <= -REL.FIT_COACH ? 'schwierig' : 'offen' };
}
