/**
 * P-09 Baustein 5 (E16, E17, E40e): Wissen. Je Schätzung eine zuständige Rolle; ohne die Rolle gilt die Grundgenauigkeit, besseres
 * Personal verkleinert die Streuung, nie mit Schlagseite (Fehler im Mittel 0). Die Kosten der Feinheit sind das Gehalt des Staffs.
 *
 * - Spieler und Potenzial: Scouts und Sportdirektor (der Bessere zählt)
 * - Einnahmen und Investitionsertrag: Geschäftsführer
 * - Jugendertrag: Nachwuchstrainer
 * - eigene Stärke im Ligavergleich (Saisonziel): Cheftrainer
 * Exakt bleibt, was aus bekannten Daten gerechnet wird (Verträge, abgeschlossene Sponsoren, feste Kosten).
 * Die Schätzung ist je Verein, Größe und Saison fest (wiederholbar), damit sie sich nicht von Tag zu Tag ändert.
 */
import type { StaffRole, World } from '@ehm/schema';
import { P09 } from '../config/p09.ts';
import { hash01 } from '../calendar.ts';
import { staffOfClub } from '../update.ts';

export type KnowledgeArea = 'player' | 'income' | 'youth' | 'strength';

/** Grundgenauigkeit (Streuung ohne zuständige Rolle, Anteil) und Verkleinerung durch bestes Personal (Wert 200 → × (1 − CUT)) */
export const KNOWLEDGE: Record<KnowledgeArea, { SD: number; CUT: number; roles: StaffRole[]; rating: 'scouting' | 'business' | 'development' | 'tactics' }> = {
  player: { SD: 0.08, CUT: 0.7, roles: ['scout', 'sportsDirector'], rating: 'scouting' },
  income: { SD: 0.06, CUT: 0.7, roles: ['manager'], rating: 'business' },
  youth: { SD: 0.25, CUT: 0.6, roles: ['youthCoach'], rating: 'development' },
  strength: { SD: 0.03, CUT: 0.7, roles: ['headCoach'], rating: 'tactics' },
};

/** Streuung einer Schätzung für diesen Verein (Anteil) */
export function knowledgeSd(world: World, clubId: string, area: KnowledgeArea): number {
  const k = KNOWLEDGE[area];
  const staff = staffOfClub(world, clubId).filter((s) => k.roles.includes(s.role));
  const best = staff.reduce((m, s) => Math.max(m, s.ratings[k.rating] ?? 0), 0);
  return k.SD * (1 - k.CUT * Math.min(1, best / 200));
}

/** Geschätzter Wert: wahr × (1 + Fehler), Fehler symmetrisch um 0 (Summe dreier Gleichverteilungen), je Verein, Größe und Saison fest */
export function estimate(world: World, clubId: string, area: KnowledgeArea, key: string, truth: number): number {
  if (!P09.B5) return truth;
  const sd = knowledgeSd(world, clubId, area);
  const h = `${world.seed}:wissen:${area}:${key}:${clubId}:${world.season}`;
  const u = (hash01(`${h}:a`) + hash01(`${h}:b`) + hash01(`${h}:c`)) / 1.5 - 1; // −1 … 1, Mittel 0
  return truth * (1 + u * sd * 1.7);
}
