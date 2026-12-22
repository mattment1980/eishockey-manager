/**
 * Zustand eines Spielers zu Spielbeginn: eine Quelle für Engine, Aufstellung, Anzeige und Würfeltabelle (P-22, Konzept E3/E6).
 * Bereitschaft (Fitness und Moral, schwächstes Glied) und Gelingen (Form) ergeben einen Faktor auf die Spielwerte.
 */
import type { Condition, Player, World } from '@ehm/schema';
import { MOOD, STATE } from '../config/playerState.ts';
import { K08 } from '../config/k08.ts';
import { LOAD } from '../config/load.ts';
import { clubOf, staffOfClub } from './update.ts';
import { clamp } from './rng.ts';

/** Werte, aus denen der Zustand entsteht (Fitness 0–100, Form 0–100, Moral 0–100) */
export interface StateInput {
  fitness: number; form: number; morale: number;
  /** Anspruch des Spiels an die Fitness (E3.38): um so viele Punkte liegen die Bezugswerte der Fitness höher (0 = fester Bezug) */
  demand?: number;
}

/**
 * Fitness eines Spielers, wie die Engine sie liest: Kondition × Frische / 100 (P-25); nur Rechengröße, nicht gespeichert und nicht
 * angezeigt.
 */
export const fitnessOf = (c: Condition): number => (c.conditioning * c.freshness) / 100;

/** Frische eines Spielers (in %): der Wert, auf den Verbrauch, Trainingskosten und Erholung wirken */
export const freshOf = (c: Condition): number => c.freshness;

/** Zustand mit neuer Frische; Grenzen und Rundung setzt der Aufrufer */
export const withFresh = (c: Condition, v: number): Condition => ({ ...c, freshness: v });

/**
 * Zustand so setzen, dass die Engine die Fitness `v` liest (Labor und Tests): Die Kondition bleibt, die Frische folgt; reicht die
 * Kondition nicht, steigt sie auf `v`.
 */
export function withFitness(c: Condition, v: number): Condition {
  const conditioning = Math.max(c.conditioning, v);
  return { ...c, conditioning, freshness: conditioning > 0 ? (v / conditioning) * 100 : 0 };
}

/** Zustand eines Spielers für Engine, Aufstellung und Anzeige: Fitness (Rechengröße), Form, Moral – die eine Quelle für alle Leser */
export const stateOf = (c: Condition, demand = 0): StateInput => ({ fitness: fitnessOf(c), form: c.form, morale: c.morale, demand });

/** Zustand ohne Angaben (Mannschaften aus Tests und Prüfskripten): Fitness top, Form und Moral 50 */
export const blankState = (): StateInput => ({ fitness: STATE.REF_FITNESS.top, form: 50, morale: 50 });

/** Bezugswerte der Fitness, gegen die die Engine misst */
export const refFitness = (): { weak: number; normal: number; top: number } => STATE.REF_FITNESS;

/** Tempo einer Aufstellung bzw. eines Spiels (E3.38): Ø Schnelligkeit der Feldspieler, Anzeige 1–20 */
export function tempoOf(skaters: Pick<Player, 'position' | 'skater'>[]): number {
  const xs = skaters.filter((p) => p.position !== 'G');
  return xs.length ? xs.reduce((t, p) => t + p.skater.skating, 0) / xs.length / 10 : STATE.DEMAND_REF_TEMPO;
}

/** Anspruch eines Spiels mit diesem Tempo an die Fitness (Fitnesspunkte über dem festen Bezug; 0, wenn E3.38 aus) */
export const fitnessDemand = (tempo: number): number => (STATE.DEMAND_ON ? STATE.DEMAND_PER_TEMPO * (tempo - STATE.DEMAND_REF_TEMPO) : 0);

/** Zwischenspeicher je Stand der Spieler und Vereine: Ø-Tempo je Liga */
const leagueTempoCache = new WeakMap<Player[], WeakMap<object, Map<string, number>>>();

/**
 * Anspruch der eigenen Liga an die Fitness (E3.38) für Aufstellung und Anzeige: Ø-Tempo der Aufstellungen aller Vereine der Liga
 * (fehlen Aufstellungen: Kader). 0, wenn E3.38 aus oder der Verein fehlt.
 */
export function leagueDemand(world: Pick<World, 'players' | 'clubs'>, clubId: string): number {
  if (!STATE.DEMAND_ON) return 0;
  const club = clubOf(world as World, clubId);
  if (!club) return 0;
  let a = leagueTempoCache.get(world.players);
  if (!a) leagueTempoCache.set(world.players, (a = new WeakMap()));
  let b = a.get(world.clubs);
  if (!b) a.set(world.clubs, (b = new Map()));
  let tempo = b.get(club.leagueId);
  if (tempo === undefined) {
    const byId = new Map(world.players.map((p) => [p.id, p]));
    const xs: number[] = [];
    for (const c of world.clubs) {
      if (c.leagueId !== club.leagueId || !c.matchplan) continue;
      const ps = [...c.matchplan.forwardLines.flat(), ...c.matchplan.defensePairs.flat()].map((id) => byId.get(id)).filter((p): p is Player => !!p);
      if (ps.length) xs.push(tempoOf(ps));
    }
    tempo = xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : STATE.DEMAND_REF_TEMPO;
    b.set(club.leagueId, tempo);
  }
  return fitnessDemand(tempo);
}

/**
 * Grundniveau der Kondition ohne Training: aus der Ausdauer (Anlage, Anzeigeskala 1–20 ohne Rundung), Torhüter fest. Dorthin fällt die Kondition ohne Training,
 * Training hebt das Ziel darüber (P-25 F12, F27 b).
 */
export function conditioningBase(p: Pick<Player, 'position' | 'skater'>): number {
  if (p.position === 'G') return LOAD.BASE_GOALIE;
  return LOAD.BASE_MIN + ((clamp(p.skater.stamina / 10, 1, 20) - 1) * LOAD.BASE_SPAN) / 19;
}

/**
 * Zustandswerte eines neuen Spielers: Kondition auf dem Niveau des normalen Trainingsbetriebs, Frische wie angegeben; `spread`
 * (−1 … 1) streut die Kondition.
 */
export function startCondition(p: Pick<Player, 'position' | 'skater'>, c: { fitness: number; form: number; morale: number }, spread = 0): Condition {
  const conditioning = Math.round(clamp(conditioningBase(p) + LOAD.START_ABOVE_BASE + spread * LOAD.START_SPREAD, LOAD.COND_MIN, 100) * 10) / 10;
  return { ...c, conditioning, freshness: c.fitness };
}

/** Wert auf die Skala der Bezugswerte: schwach −1, normal 0, top +1; außerhalb mit der Steigung des äußeren Abschnitts weiter */
export function stateScale(v: number, ref: { weak: number; normal: number; top: number }): number {
  return v >= ref.normal ? (v - ref.normal) / (ref.top - ref.normal) : (v - ref.normal) / (ref.normal - ref.weak);
}

/** Bereitschaft (Skala, 0 = normal): Mischung aus gewichtetem Schnitt von Moral und Fitness und dem schwächeren der beiden */
export function readiness(c: StateInput, goalie = false): number {
  const m = stateScale(c.morale, STATE.REF_MORALE), f = stateScale(c.fitness - (c.demand ?? 0), refFitness());
  const wm = goalie ? STATE.G_READY_W_MORALE : STATE.READY_W_MORALE;
  const wf = goalie ? STATE.G_READY_W_FITNESS : STATE.READY_W_FITNESS;
  const mix = goalie ? STATE.G_READY_MIN_MIX : STATE.READY_MIN_MIX;
  const avg = (wm * m + wf * f) / (wm + wf);
  return (1 - mix) * avg + mix * Math.min(m, f);
}

/** Feldspieler: Anteil auf die Spielwerte aus Bereitschaft und Form (0 = normaler Zustand); Größe nach oben und unten getrennt */
export function stateMod(c: StateInput): number {
  const r = readiness(c), s = stateScale(c.form, STATE.REF_FORM);
  return r * (r >= 0 ? STATE.READY_UP : STATE.READY_DOWN) + s * (s >= 0 ? STATE.FORM_UP : STATE.FORM_DOWN);
}

/** Feldspieler: Faktor auf die Spielwerte (1 = normaler Zustand) */
export const stateFactor = (c: StateInput): number => 1 + stateMod(c);

/**
 * Torhüter (T-1): Verschiebung seiner Tagesform aus Bereitschaft und Form (0 = normaler Zustand, positiv = hält besser).
 * Die Engine zieht sie im Exponenten der Torchance ab; Anzeige und Schätzung rechnen sie über `goalieStatePoints` in Punkte um.
 */
export function goalieShift(c: StateInput): number {
  const r = readiness(c, true), s = stateScale(c.form, STATE.REF_FORM);
  return r * (r >= 0 ? STATE.G_READY_SHIFT_UP : STATE.G_READY_SHIFT_DOWN) + s * (s >= 0 ? STATE.G_FORM_SHIFT_UP : STATE.G_FORM_SHIFT_DOWN);
}

/** Torhüter: Verschiebung der Tagesform in Torhüterpunkten (Skala 1–200), so wie sie in der Torchance wirkt (÷ K_G je 20 Punkte) */
export const goalieStatePoints = (c: StateInput): number => (goalieShift(c) * 20) / K08.K_G;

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

/** Auffälligkeit eines Werts für die Anzeige: 1 = hoch, −1 = niedrig, 0 = unauffällig */
export type Flag = -1 | 0 | 1;

/** Auffällige Werte eines Spielers (Konzept 7, Symbole): Form, Moral, Frische je hoch / niedrig / unauffällig */
export function conditionFlags(c: Condition): { form: Flag; morale: Flag; fitness: Flag } {
  const flag = (v: number, hi: number, lo: number): Flag => (v >= hi ? 1 : v < lo ? -1 : 0);
  return {
    form: flag(c.form, STATE.FLAG_FORM_HIGH, STATE.FLAG_FORM_LOW),
    morale: flag(c.morale, MOOD.HIGH, MOOD.LOW),
    fitness: flag(c.freshness, STATE.FLAG_FRESH_HIGH, STATE.FLAG_FRESH_LOW),
  };
}
