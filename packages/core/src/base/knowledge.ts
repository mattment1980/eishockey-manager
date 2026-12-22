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
import type { World } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { KNOWLEDGE } from '../config/lead.ts';
import { hash01 } from './calendar.ts';
import { staffOfClub } from './update.ts';

export type { KnowledgeArea } from '../config/lead.ts';
import type { KnowledgeArea } from '../config/lead.ts';

export { KNOWLEDGE } from '../config/lead.ts';

/** Streuung einer Schätzung für diesen Verein (Anteil) */
export function knowledgeSd(world: World, clubId: string, area: KnowledgeArea): number {
  const k = KNOWLEDGE[area];
  const staff = staffOfClub(world, clubId).filter((s) => k.roles.includes(s.role));
  const best = staff.reduce((m, s) => Math.max(m, s.ratings[k.rating] ?? 0), 0);
  return k.SD * (1 - k.CUT * Math.min(1, best / 200));
}

/** Trefferquote beim Finden der besten Wahl nach Können (0–1): `EVT.PSY.ADVICE_MIN` … `ADVICE_MAX` – Rat, Kapitän, Nachfolger des Trainers */
export const hitChance = (q: number): number => EVT.PSY.ADVICE_MIN + (EVT.PSY.ADVICE_MAX - EVT.PSY.ADVICE_MIN) * q;

/** Relative Streuung (Standardabweichung) einer Schätzung aus `estimate`: Fehler u hat die Streuung 1/3, skaliert mit `sd × 1,7` */
export const estimateRelSd = (world: World, clubId: string, area: KnowledgeArea): number => (knowledgeSd(world, clubId, area) * 1.7) / 3;

/** Geschätzter Wert: wahr × (1 + Fehler), Fehler symmetrisch um 0 (Summe dreier Gleichverteilungen), je Verein, Größe und Saison fest */
export function estimate(world: World, clubId: string, area: KnowledgeArea, key: string, truth: number): number {
  
  const sd = knowledgeSd(world, clubId, area);
  const h = `${world.seed}:wissen:${area}:${key}:${clubId}:${world.season}`;
  const u = (hash01(`${h}:a`) + hash01(`${h}:b`) + hash01(`${h}:c`)) / 1.5 - 1; // −1 … 1, Mittel 0
  return truth * (1 + u * sd * 1.7);
}
