import type { Player, Training, TrainingUnit } from '@ehm/schema';
import { clamp, r1 } from '../base/index.ts';
import { hasTrait } from '../team/index.ts';
import { INTENSITY, TRAIN, TRAIN_TRAITS } from '../config/training.ts';
import { drainByConditioning } from './conditioning.ts';

/**
 * Belastung einer Trainingswoche: was sie einen Spieler an Frische und Moral kostet und wie sie die Erholung zwischen den Spielen
 * bremst oder beschleunigt. Eigene Datei, weil Training, Erholung und die Vorausschau der Frische dieselben Regeln brauchen.
 */

/** Erholungstempo zwischen den Spielen nach der Belastung der Woche (1 = neutral) */
export function recoveryFactor(training: Training | undefined): number {
  const wk = training?.week;
  if (!wk) return 1;
  const regen = wk.units.filter((u) => u.intensity === 'recovery').length;
  return clamp(1 + (TRAIN.RECOVERY_NEUTRAL_LOAD - wk.load) * TRAIN.RECOVERY_PER_LOAD + regen * TRAIN.RECOVERY_PER_REGEN, TRAIN.RECOVERY_MIN, TRAIN.RECOVERY_MAX);
}

/** Wirkung einer Woche auf einen Spieler (Frische, Moral) – auch für die Vorschau */
export function weekEffect(p: Player, units: TrainingUnit[], games: number, individual: boolean, boost = 1): { fitness: number; morale: number } {
  // Kosten harter Einheiten: nach der Kondition (hohe Kondition verbraucht weniger)
  const fatigue = drainByConditioning(p.condition.conditioning);
  let fitness = 0, morale = 0;
  for (const u of units) {
    const it = INTENSITY[u.intensity];
    fitness += it.fitness < 0 ? it.fitness * boost * fatigue : it.fitness;
    morale += it.morale;
  }
  const hard = units.filter((u) => u.intensity === 'hard').length * (boost > 1 ? TRAIN.CAMP_HARD : 1);
  const tolerance = (TRAIN.TOL_BASE - p.psyche.professionalism / 200 * TRAIN.TOL_SPAN) // Profis stecken harte Wochen besser weg
    * (hasTrait(p, 'trainingsweltmeister') ? TRAIN_TRAITS.trainingsweltmeister.TOLERANCE : 1); // P-12
  // O-84: ohne Pflichtspiel in der Woche (Vorbereitung, Pause) nur ein Teil der Strafe für harte Wochen
  const idle = games === 0 ? TRAIN.HARD_IDLE : 1;
  if (hard >= 3) morale += TRAIN.HARD3 * tolerance * idle; else if (hard >= 2) morale += TRAIN.HARD2 * tolerance * idle;
  if (games >= TRAIN.CRAMMED_GAMES && hard >= 1) { fitness -= TRAIN.CRAMMED_FITNESS; morale -= TRAIN.CRAMMED_MORALE; }
  if (individual) { morale += TRAIN.INDIV_MORALE; fitness -= TRAIN.INDIV_FITNESS; }
  return { fitness: r1(fitness), morale: r1(morale) };
}

