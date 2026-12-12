import type { Player, Position, SkaterAttribute, GoalieAttribute } from '@ehm/schema';
import { C } from '../config/engine.ts';
import { isDefensePos } from './positions.ts';
import { coarsestGrid, goalieStatePoints, p22On, stateFactor } from './playerState.ts';

type Weights<K extends string> = Partial<Record<K, number>>;

export function weightedSkater(p: Player, w: Weights<SkaterAttribute>): number {
  let sum = 0, tot = 0;
  for (const k in w) {
    const wk = w[k as SkaterAttribute]!;
    sum += p.skater[k as SkaterAttribute] * wk;
    tot += wk;
  }
  return tot ? sum / tot : 0;
}

export function weightedGoalie(p: Player, w: Weights<GoalieAttribute>): number {
  if (!p.goalie) return 40;
  let sum = 0, tot = 0;
  for (const k in w) {
    const wk = w[k as GoalieAttribute]!;
    sum += p.goalie[k as GoalieAttribute] * wk;
    tot += wk;
  }
  return tot ? sum / tot : 0;
}

/** Gewichtungen der Duelle – zentral, damit Kalibrierung an einer Stelle passiert. */
export const W = {
  breakout: { passing: 0.35, hockeyIQ: 0.25, skating: 0.2, puckHandling: 0.2 },
  forecheck: { workRate: 0.3, skating: 0.25, anticipation: 0.25, bodyChecking: 0.2 },
  carry: { skating: 0.35, puckHandling: 0.35, agility: 0.2, hockeyIQ: 0.1 },
  gap: { defPositioning: 0.4, skating: 0.25, anticipation: 0.25, stickChecking: 0.1 },
  battle: { strength: 0.3, workRate: 0.3, bodyChecking: 0.2, agility: 0.2 },
  cycle: { puckHandling: 0.3, passing: 0.3, hockeyIQ: 0.2, strength: 0.2 },
  dzone: { defPositioning: 0.35, stickChecking: 0.25, anticipation: 0.2, strength: 0.2 },
  shooting: { shotAccuracy: 0.5, shotPower: 0.3, composure: 0.2 },
  shootoutShooter: { puckHandling: 0.45, shotAccuracy: 0.35, composure: 0.2 },
  faceoff: { faceoffs: 0.8, strength: 0.1, hockeyIQ: 0.1 },
  goalie: { reflexes: 0.3, positioning: 0.3, glove: 0.1, blocker: 0.1, lowShots: 0.1, concentration: 0.1 },
} as const;

/** Gesamtstärke eines Spielers auf seiner Position (interne Skala 1–200). */
export function overall(p: Player): number {
  switch (p.position) {
    case 'G':
      return weightedGoalie(p, W.goalie);
    case 'C':
      return weightedSkater(p, {
        passing: 2, hockeyIQ: 2, puckHandling: 1.5, skating: 1.5, faceoffs: 1.2, shotAccuracy: 1.2,
        defPositioning: 1, anticipation: 1, workRate: 0.8, strength: 0.6, shotPower: 0.6, composure: 0.6,
      });
    case 'LW':
    case 'RW':
      return weightedSkater(p, {
        shotAccuracy: 2, shotPower: 1.2, skating: 1.8, puckHandling: 1.5, passing: 1.2, hockeyIQ: 1.2,
        workRate: 1, strength: 0.8, defPositioning: 0.6, anticipation: 0.8, composure: 0.6,
      });
    case 'LD':
    case 'RD':
      return weightedSkater(p, {
        defPositioning: 2, stickChecking: 1.2, shotBlocking: 1, strength: 1.2, skating: 1.4, passing: 1.4,
        hockeyIQ: 1.2, anticipation: 1.2, bodyChecking: 0.8, shotPower: 0.6, puckHandling: 0.8,
      });
  }
}

export const offenseRating = (p: Player) =>
  weightedSkater(p, { shotAccuracy: 2, shotPower: 1, passing: 1.5, puckHandling: 1.5, hockeyIQ: 1.2, skating: 1 });
export const defenseRating = (p: Player) =>
  weightedSkater(p, { defPositioning: 2, stickChecking: 1.2, anticipation: 1.2, shotBlocking: 1, workRate: 1, strength: 0.8 });

/** Interne Skala (1–200) → Anzeige (1–20) */
export const toDisplay = (v: number): number => Math.max(1, Math.min(20, Math.round(v / 10)));

export function ageOn(birthDate: string, date: string): number {
  // Üblicher Fall „JJJJ-MM-TT“: direkt aus dem Text rechnen (wird sehr oft aufgerufen; außerdem unabhängig von der Zeitzone)
  if (birthDate.length === 10 && date.length === 10 && birthDate.charCodeAt(4) === 45 && birthDate.charCodeAt(7) === 45 && date.charCodeAt(4) === 45 && date.charCodeAt(7) === 45) {
    const age = +date.slice(0, 4) - +birthDate.slice(0, 4);
    if (Number.isInteger(age)) return date.slice(5) < birthDate.slice(5) ? age - 1 : age;
  }
  const b = new Date(birthDate), d = new Date(date);
  let age = d.getFullYear() - b.getFullYear();
  if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) age--;
  return age;
}

/** Interne Skala → Anzeige mit einer Nachkommastelle (z. B. 12,6) */
export const toDisplay1 = (v: number): number => Math.max(1, Math.min(20, Math.round(v) / 10));

/** Leistungsfaktor aus der Fitness (100 % = 1,0); nur noch für P-22 aus */
export const fitnessFactor = (fitness: number): number => 1 - Math.max(0, 100 - fitness) * C.FITNESS_EFFECT;

/**
 * Alte Zustandsformel (nur noch für P-22 aus, entfällt mit dem Abbau des Schalters):
 * Leistungsanteil aus Form und Moral eines Feldspielers, gedeckelt über `capMod`.
 */
export const formMoraleMod = (c: { form: number; morale: number }): number => (c.form - 50) * C.FORM_EFFECT + (c.morale - 50) * C.MORALE_EFFECT;

/** Deckel der alten Zustandsformel (nur P-22 aus) */
export const capMod = (m: number): number => Math.max(-C.CHARACTER_CAP, Math.min(C.CHARACTER_CAP, m));

/** Leistungsfaktor eines Torhüters aus seiner Form (nur P-22 aus) */
export const goalieFormFactor = (form: number): number => 1 + (form - 50) / 800;

/**
 * Aktuelle Stärke: Grundwert × Zustandsfaktor (`stateFactor`, P-22); Torhüter: Grundwert + Verschiebung der Tagesform in Punkten (`goalieStatePoints`, T-1) – genau so bewertet die Match-Engine den Spieler
 * zu Spielbeginn (ohne Position, Chemie, Eingespieltheit und Verlauf im Spiel). Mit P-22 aus gilt die alte Formel mit Deckel.
 */
export function effectiveRating(p: Player, base: number = overall(p)): number {
  if (p22On()) return p.position === 'G' ? base + goalieStatePoints(p.condition) : base * stateFactor(p.condition);
  const fit = fitnessFactor(p.condition.fitness);
  if (p.position === 'G') return base * fit * goalieFormFactor(p.condition.form);
  return base * fit * (1 + capMod(formMoraleMod(p.condition)));
}

/**
 * Geschätzte aktuelle Stärke (Konzept E7): Nennwert genau, die Abweichung durch den Zustand auf das Raster des Trainerteams gerundet
 * (`coachGrid`, Stärkepunkte der Anzeige 1–20). Gerundet wird nur die Abweichung, nie die Gesamtzahl – das Vorzeichen bleibt.
 * Kein Zufall. Grundlage von Aufstellung und Anzeige „aktuell“; Engine und Würfeltabelle rechnen mit dem echten Zustand.
 * Mit P-22 aus: genau `effectiveRating`.
 */
export function estimatedRating(p: Player, grid: number = coarsestGrid(), base: number = overall(p)): number {
  const eff = effectiveRating(p, base);
  if (!p22On()) return eff;
  const dev = (eff - base) / 10;
  const steps = Math.round(Math.abs(dev) / grid);
  return base + Math.sign(dev) * steps * grid * 10;
}

/** Talent (Obergrenze der Entwicklung) in Sternen 0,5–5 */
export const talentStars = (potential: number): number => Math.max(0.5, Math.min(5, Math.round(((potential - 70) / 12) * 2) / 2));

const isDefPos = isDefensePos;

/** Grundfaktor für einen Spieler seiner Stammposition `from` auf dem Platz `slot` (1 = Stammposition) */
export function slotFit(from: Position, slot: Position): number {
  if (from === slot || from === 'G' || slot === 'G') return 1;
  const fD = isDefPos(from), sD = isDefPos(slot);
  if (fD !== sD) return C.POS_FIT_CROSS;
  if (fD) return C.POS_FIT_SIDE; // LD ↔ RD
  if (from === 'C') return C.POS_FIT_C_TO_W;
  if (slot === 'C') return C.POS_FIT_W_TO_C;
  return C.POS_FIT_SIDE; // LW ↔ RW
}

/**
 * Leistungsfaktor eines Spielers auf einem Platz in der Aufstellung.
 * Eine laufende Umschulung auf genau diese Position verringert den Abzug anteilig.
 */
export function positionFit(p: Player, slot: Position): number {
  const base = slotFit(p.position, slot);
  if (base === 1) return 1;
  const progress = p.retrain?.to === slot ? p.retrain.progress : 0;
  return 1 - (1 - base) * (1 - progress);
}

/** Stärke eines Spielers auf einem Platz: Gesamtstärke mit den Gewichten des Platzes × Positionsfaktor */
export function slotRating(p: Player, slot: Position): number {
  return (p.position === slot ? overall(p) : overall({ ...p, position: slot })) * positionFit(p, slot);
}
