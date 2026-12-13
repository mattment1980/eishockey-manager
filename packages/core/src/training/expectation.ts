/**
 * Erwartung je Spieler und Spiel (P-22 T-4, Form gegen Erwartung, A-29): was von einem Spieler in einem Spiel erwartet wird,
 * aus seiner Qualität gegen die Abwehr des Gegners (T-8), den gespielten Minuten und dem Stärkeabstand der Mannschaften
 * (Anzeigepunkte, eigene − Gegner).
 * Eine Quelle für die Form nach dem Spiel (`condition.ts`) und später für Feed und Moral (P-12). Stellschrauben `FORM_EXP`.
 */
import type { Player } from '@ehm/schema';
import { defenseRating, isDefensePos, offenseRating, overall } from '../base/index.ts';
import { FORM_EXP } from '../config/condition.ts';

/** Siegerwartung einer Mannschaft bei `gap` Stärkepunkten Abstand (eigene − Gegner) */
export const winExpectation = (gap: number): number => 1 / (1 + Math.exp(-FORM_EXP.WIN_K * gap));

/** Erwartung eines Spielers für ein Spiel */
export interface GameExpectation {
  /** Feldspieler: Punkte, xG, Plus/Minus */
  points: number; xg: number; plusMinus: number;
  /** Siegerwartung der Mannschaft (0–1); Torhüter: nur diese (seine Gegentore misst die Engine, `xgaNominal`) */
  win: number;
}

/** Abwehrwert einer Aufstellung (Anzeigepunkte): Mittel der Feldspieler (`defenseRating`); Maßstab der Erwartung des Gegners (T-8) */
export function lineupDefense(skaters: Player[]): number {
  return skaters.length ? skaters.reduce((a, p) => a + defenseRating(p), 0) / skaters.length / 10 : 0;
}

/**
 * Erwartung für `p` bei `minutes` Eiszeit, Stärkeabstand `gap`, Stärke der eigenen Mannschaft `teamStr` und Abwehrwert des Gegners
 * `oppDef` (Anzeigepunkte, `lineupDefense`). Wer viel kann, viel spielt und gegen Schwache spielt, von dem wird mehr erwartet
 * (Ursache und Wirkung, keine Ausgleichsgröße).
 */
export function expectedGame(p: Player, minutes: number, gap: number, teamStr: number, oppDef: number): GameExpectation {
  const E = FORM_EXP, h = minutes / 60;
  const win = winExpectation(gap);
  if (p.position === 'G') {
    return { points: 0, xg: 0, plusMinus: 0, win };
  }
  const d = isDefensePos(p.position), q = offenseRating(p) / 10 - oppDef - E.OFF_REF;
  return {
    points: h * (d ? E.PTS60_D : E.PTS60_F) * Math.exp((d ? E.PTS_Q_D : E.PTS_Q_F) * q + E.PTS_GAP * gap),
    xg: h * (d ? E.XG60_D : E.XG60_F) * Math.exp((d ? E.XG_Q_D : E.XG_Q_F) * q + E.XG_GAP * gap),
    plusMinus: h * (E.PM_GAP * gap + E.PM_Q * (overall(p) / 10 - teamStr)),
    win,
  };
}
