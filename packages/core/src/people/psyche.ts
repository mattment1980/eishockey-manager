/**
 * Grundeigenschaften des Charakters (P-12 R5, R10): Erzeugung und Grundregeln für Spieler und Staff.
 * Zufall aus einem eigenen Strom je Person (Startwert aus der Kennung), damit der übrige Weltaufbau unberührt bleibt.
 */
import { PSYCHE_KEYS, type Psyche, type PsycheKey } from '@ehm/schema';
import { PSYCHE } from '../config/psyche.ts';
import { Rng, clamp, p12On } from '../base/index.ts';

/** Charakter in der Mitte der Skala, einzelne Werte überschreibbar (z. B. aus dem bisherigen Weltaufbau) */
export function neutralPsyche(over: Partial<Psyche> = {}): Psyche {
  return { ...(Object.fromEntries(PSYCHE_KEYS.map((k) => [k, PSYCHE.NEUTRAL])) as Psyche), ...over };
}

/**
 * Charakter einer neuen Person (Spieler oder Staff), R10: unabhängig um die Mitte, seltene Ausreißer, zwei leichte Zusammenhänge,
 * Reife mit dem Alter, Formbarkeit sinkt mit dem Alter. `key` macht den Wurf wiederholbar (Kennung der Person).
 * Schalter aus: Mitte plus die Werte des bisherigen Weltaufbaus (`legacy`).
 */
export function rollPsyche(key: string, age: number, legacy: Partial<Psyche> = {}): Psyche {
  if (!p12On()) return neutralPsyche(legacy);
  const P = PSYCHE;
  const rng = new Rng(`psyche:${key}`);
  const z = Object.fromEntries(PSYCHE_KEYS.map((k) => [k, rng.normal(0, 1)])) as Record<PsycheKey, number>;
  const mix = (base: number, other: number, r: number) => r * other + Math.sqrt(1 - r * r) * base;
  z.ego = mix(z.ego, z.agreeableness, P.CORR_EGO_AGREE);
  z.ambition = mix(z.ambition, z.professionalism, P.CORR_PRO_AMBITION);
  const mature = Math.min(P.MATURE_MAX, Math.max(0, age - P.MATURE_FROM) * P.MATURE_PER_YEAR);
  const out = {} as Psyche;
  for (const k of PSYCHE_KEYS) {
    let v = rng.chance(P.EXTREME_CHANCE)
      ? P.NEUTRAL + (z[k] < 0 ? -1 : 1) * rng.float(P.EXTREME_FROM, P.EXTREME_TO)
      : P.NEUTRAL + z[k] * P.SD;
    if (k === 'professionalism' || k === 'composure' || k === 'selfControl') v += mature;
    if (k === 'malleability') v = Math.max(P.MALL_MIN, P.MALL_BASE - age * P.MALL_PER_YEAR + z[k] * P.MALL_SD);
    out[k] = Math.round(clamp(v, 1, 200));
  }
  return out;
}
