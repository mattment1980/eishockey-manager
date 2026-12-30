/**
 * Erwartung je Spieler und Spiel (P-22 T-4, Form gegen Erwartung, A-29): was von einem Spieler in einem Spiel erwartet wird,
 * aus seiner Qualität gegen die Abwehr des Gegners (T-8), den gespielten Minuten und dem Stärkeabstand der Mannschaften
 * (Anzeigepunkte, eigene − Gegner).
 * Eine Quelle für die Form nach dem Spiel (`condition.ts`) und später für Feed und Moral (P-12). Stellschrauben `FORM_EXP`.
 */
import type { Player } from '@ehm/schema';
import { defenseRating } from '../base/index.ts';
import { FORM_EXP } from '../config/condition.ts';

/** Siegerwartung einer Mannschaft bei `gap` Stärkepunkten Abstand (eigene − Gegner) */
export const winExpectation = (gap: number): number => 1 / (1 + Math.exp(-FORM_EXP.WIN_K * gap));

/** Abwehrwert einer Aufstellung (Anzeigepunkte): Mittel der Feldspieler (`defenseRating`); Maßstab der Erwartung des Gegners (T-8) */
export function lineupDefense(skaters: Player[]): number {
  return skaters.length ? skaters.reduce((a, p) => a + defenseRating(p), 0) / skaters.length / 10 : 0;
}

