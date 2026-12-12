/**
 * Zustand eines Spielers zu Spielbeginn: eine Quelle für Engine, Aufstellung, Anzeige und Würfeltabelle (P-22, Konzept E3/E6).
 * Bereitschaft (Fitness und Moral, schwächstes Glied) und Gelingen (Form) ergeben einen Faktor auf die Spielwerte.
 */
import type { World } from '@ehm/schema';
import { P22, STATE } from '../config/playerState.ts';
import { staffOfClub } from './update.ts';

/** Werte, aus denen der Zustand entsteht (Fitness 0–100, Form 0–100, Moral 0–100) */
export interface StateInput { fitness: number; form: number; morale: number }

/** Ist P-22 eingeschaltet? Einziger Leser des Schalters. */
export const p22On = (): boolean => P22.ON;

/** Wert auf die Skala der Bezugswerte: schwach −1, normal 0, top +1; außerhalb mit der Steigung des äußeren Abschnitts weiter */
export function stateScale(v: number, ref: { weak: number; normal: number; top: number }): number {
  return v >= ref.normal ? (v - ref.normal) / (ref.top - ref.normal) : (v - ref.normal) / (ref.normal - ref.weak);
}

/** Bereitschaft (Skala, 0 = normal): Mischung aus gewichtetem Schnitt von Moral und Fitness und dem schwächeren der beiden */
export function readiness(c: StateInput, goalie = false): number {
  const m = stateScale(c.morale, STATE.REF_MORALE), f = stateScale(c.fitness, STATE.REF_FITNESS);
  const wm = goalie ? STATE.G_READY_W_MORALE : STATE.READY_W_MORALE;
  const wf = goalie ? STATE.G_READY_W_FITNESS : STATE.READY_W_FITNESS;
  const mix = goalie ? STATE.G_READY_MIN_MIX : STATE.READY_MIN_MIX;
  const avg = (wm * m + wf * f) / (wm + wf);
  return (1 - mix) * avg + mix * Math.min(m, f);
}

/** Anteil auf die Spielwerte aus Bereitschaft und Form (0 = normaler Zustand); Größe nach oben und unten getrennt */
export function stateMod(c: StateInput, goalie = false): number {
  const r = readiness(c, goalie), s = stateScale(c.form, STATE.REF_FORM);
  const rUp = goalie ? STATE.G_READY_UP : STATE.READY_UP, rDown = goalie ? STATE.G_READY_DOWN : STATE.READY_DOWN;
  const fUp = goalie ? STATE.G_FORM_UP : STATE.FORM_UP, fDown = goalie ? STATE.G_FORM_DOWN : STATE.FORM_DOWN;
  return r * (r >= 0 ? rUp : rDown) + s * (s >= 0 ? fUp : fDown);
}

/** Faktor auf die Spielwerte (1 = normaler Zustand) */
export const stateFactor = (c: StateInput, goalie = false): number => 1 + stateMod(c, goalie);

/**
 * Raster des Trainerteams eines Vereins in Stärkepunkten (Konzept E7): je besser Cheftrainer und Co-Trainer in Taktik und Motivation,
 * desto feiner schätzen sie, wie weit der Zustand einen Spieler vom Nennwert wegzieht. Ohne Cheftrainer die gröbste Stufe.
 */
export function coachGrid(world: Pick<World, 'staff'>, clubId: string): number {
  const staff = staffOfClub(world, clubId);
  const head = staff.find((s) => s.role === 'headCoach');
  if (!head) return STATE.GRID_STEPS[0];
  const co = staff.find((s) => s.role === 'assistantCoach');
  const q = (s?: typeof head) => (s ? (s.ratings.tactics + s.ratings.motivation) / 2 : 0);
  const quality = STATE.GRID_HEAD_SHARE * q(head) + (1 - STATE.GRID_HEAD_SHARE) * q(co);
  let stage = 0;
  STATE.GRID_FROM.forEach((from, i) => { if (quality >= from) stage = i + 1; });
  return STATE.GRID_STEPS[stage];
}

/** Gröbstes Raster: für Aufstellungen ohne Verein (Weltaufbau, Prüfskripte) */
export const coarsestGrid = (): number => STATE.GRID_STEPS[0];
