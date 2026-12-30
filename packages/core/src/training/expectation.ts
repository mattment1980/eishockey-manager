/** Maßstäbe für die Leistung eines Spielers gegen den Gegner (P-22 T-8) */
import type { Player } from '@ehm/schema';
import { defenseRating } from '../base/index.ts';

/** Abwehrwert einer Aufstellung (Anzeigepunkte): Mittel der Feldspieler (`defenseRating`); Maßstab der Erwartung des Gegners (T-8) */
export function lineupDefense(skaters: Player[]): number {
  return skaters.length ? skaters.reduce((a, p) => a + defenseRating(p), 0) / skaters.length / 10 : 0;
}

