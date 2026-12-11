/**
 * Spielertypen (K-08): Profil mit drei Stärken, Gesamtschnitt bleibt gleich.
 * Stürmer: Zwei-Wege, Kraft, Techniker, Vollstrecker, Spielmacher, Allrounder. Verteidiger: Abwehr, Offensiv, Kraft, Blocker, Allrounder.
 * Torhüter: Reflex oder Stellung. Der Weltgenerator (packages/data) ruft das beim Erzeugen neuer Spieler auf.
 */
import type { GoalieAttributes, Position, SkaterAttributes } from '@ehm/schema';
import type { Rng } from './rng.ts';
import { K08, K08_ATTR, K08_TYPES_D, K08_TYPES_F, K08_TYPES_G, K08_TYP_FREQ_D, K08_TYP_FREQ_F } from '../config/k08.ts';

export type SkaterType = 'zweiwege' | 'kraft' | 'techniker' | 'vollstrecker' | 'spielmacher' | 'abwehr' | 'offensiv' | 'kraftD' | 'blockD' | 'allrounder';
export type GoalieType = 'reflex' | 'stellung';

const clampR = (x: number) => Math.max(1, Math.min(200, Math.round(x)));

/** Typ nach Häufigkeit, bevorzugt passend zu den vorhandenen Stärken des Spielers */
export function assignSkaterType(sk: SkaterAttributes, position: Position, rng: Rng): SkaterType {
  const isD = position === 'LD' || position === 'RD';
  const freq = isD ? K08_TYP_FREQ_D : K08_TYP_FREQ_F;
  const types = isD ? K08_TYPES_D : K08_TYPES_F;
  const v = sk as unknown as Record<string, number>;
  const m = K08_ATTR.reduce((s, a) => s + v[a], 0) / K08_ATTR.length;
  const w = freq.map(([t, f]) => (t ? f * (1 + Math.max(0, types[t].reduce((s, a) => s + v[a], 0) / 3 - m) / 10) : f));
  return (rng.weighted(freq.map(([t]) => t), w) ?? 'allrounder') as SkaterType;
}

/** Feldspieler profilieren: Typ-Werte +S, die übrigen Spielwerte so gesenkt, dass der Schnitt gleich bleibt */
export function profileSkater(sk: SkaterAttributes, position: Position, rng: Rng): { skater: SkaterAttributes; type: SkaterType } {
  const type = assignSkaterType(sk, position, rng);
  if (type === 'allrounder') return { skater: sk, type };
  const up = (position === 'LD' || position === 'RD' ? K08_TYPES_D : K08_TYPES_F)[type];
  const rest = K08_ATTR.filter((a) => !up.includes(a));
  const S = rng.float(K08.PROF_MIN, K08.PROF_MAX);
  const out = { ...sk } as unknown as Record<string, number>;
  for (const a of up) out[a] = clampR(out[a] + S);
  for (const a of rest) out[a] = clampR(out[a] - S * up.length / rest.length);
  return { skater: out as unknown as SkaterAttributes, type };
}

/** Torhüter profilieren: Reflex (Reflexe, Beweglichkeit, Fanghand) oder Stellung (Stellungsspiel, flache Schüsse, Abprallkontrolle) */
export function profileGoalie(g: GoalieAttributes, rng: Rng): { goalie: GoalieAttributes; type: GoalieType } {
  const type = rng.pick(Object.keys(K08_TYPES_G)) as GoalieType;
  const S = rng.float(K08.PROF_MIN, K08.PROF_MAX);
  const keys = ['reflexes', 'positioning', 'lowShots', 'glove', 'blocker', 'reboundControl', 'agility'];
  const out = { ...g } as unknown as Record<string, number>;
  for (const a of keys) out[a] = clampR(out[a] + (K08_TYPES_G[type].includes(a) ? S : -S * 3 / (keys.length - 3)));
  return { goalie: out as unknown as GoalieAttributes, type };
}

/** Typ eines bestehenden Spielers aus seinen Werten ablesen (Anzeige; stärkste Dreiergruppe deutlich über dem Schnitt) */
export function readSkaterType(sk: SkaterAttributes, position: Position): SkaterType {
  const types = position === 'LD' || position === 'RD' ? K08_TYPES_D : K08_TYPES_F;
  const v = sk as unknown as Record<string, number>;
  const m = K08_ATTR.reduce((s, a) => s + v[a], 0) / K08_ATTR.length;
  let best: string | null = null, bv = 8;
  for (const t in types) {
    const d = types[t].reduce((s, a) => s + v[a], 0) / 3 - m;
    if (d > bv) { bv = d; best = t; }
  }
  return (best ?? 'allrounder') as SkaterType;
}
