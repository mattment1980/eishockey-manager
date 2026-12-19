/**
 * Grundeigenschaften des Charakters (P-12 R5, R10): Erzeugung und Grundregeln für Spieler und Staff.
 * Zufall aus einem eigenen Strom je Person (Startwert aus der Kennung), damit der übrige Weltaufbau unberührt bleibt.
 */
import { PSYCHE_KEYS, type Player, type Psyche, type PsycheKey, type World } from '@ehm/schema';
import { PSYCHE, PSYCHE_VIEW } from '../config/psyche.ts';
import { characterStage } from './scouting.ts';
import { Rng, clamp, hash01, p12On, p29On } from '../base/index.ts';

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

/** Eine Grundeigenschaft, wie der Verein sie kennt: Felder lo … hi von 1 … 5 (R9: Spanne statt Zahl) */
export interface PsycheSeen { key: PsycheKey; lo: number; hi: number }

/** Charakterprofil nach Wissen des Vereins (`characterStage`): Spannen je Grundeigenschaft, ab Stufe 5 Formbarkeit als Wort (P-12 12c) */
export function psycheView(world: World, p: Player, clubId: string): { stage: number; seen: PsycheSeen[]; malleable: 'formbar' | 'mittel' | 'gefestigt' | null } {
  const V = PSYCHE_VIEW;
  const stage = characterStage(world, p, clubId);
  const width = V.WIDTH[Math.max(0, Math.min(V.WIDTH.length - 1, stage))];
  if (!width) return { stage, seen: [], malleable: null };
  const keys = (PSYCHE_KEYS.filter((k) => k !== 'malleability') as PsycheKey[]);
  const shown = width >= 3 ? [...keys].sort((a, b) => Math.abs(p.psyche[b] - 100) - Math.abs(p.psyche[a] - 100)).slice(0, V.SHOW_FEW) : keys;
  const field = (v: number) => Math.max(1, Math.min(V.FIELDS, Math.floor(v / (200 / V.FIELDS)) + 1));
  const seen = keys.filter((k) => shown.includes(k)).map((key) => {
    const f = field(p.psyche[key]);
    const off = Math.floor(hash01(`${p.id}:${key}:sicht`) * width);
    const lo = Math.max(1, Math.min(V.FIELDS - width + 1, f - off));
    return { key, lo, hi: lo + width - 1 };
  });
  const m = p.psyche.malleability;
  return { stage, seen, malleable: stage >= V.MALLEABLE_FROM ? (m >= V.MALLEABLE[1] ? 'formbar' : m <= V.MALLEABLE[0] ? 'gefestigt' : 'mittel') : null };
}

/** Spielwert → Grundeigenschaft, aus der er beim Erzeugen zum Teil folgt (P-29 E1b) */
const COUPLE_FROM: Record<string, PsycheKey> = { composure: 'composure', discipline: 'selfControl', leadership: 'dominance' };

/**
 * Neuer Spieler (P-29 E1b): Spielwerte, die es auch als Grundeigenschaft gibt, folgen ihr zum Teil
 * (Spielwert + `PSYCHE.COUPLE` × (Grundeigenschaft − Mitte)); beim Torhüter auch seine Nervenstärke. Schalter aus: unverändert.
 */
export function coupleToPsyche(p: Player): Player {
  if (!p29On()) return p;
  const shift = (v: number, key: string) => Math.round(clamp(v + (PSYCHE.COUPLE[key] ?? 0) * (p.psyche[COUPLE_FROM[key]] - PSYCHE.NEUTRAL), 1, 200));
  const skater = { ...p.skater };
  for (const k in COUPLE_FROM) (skater as Record<string, number>)[k] = shift((p.skater as Record<string, number>)[k], k);
  const goalie = p.goalie ? { ...p.goalie, composure: shift(p.goalie.composure, 'composure') } : p.goalie;
  return { ...p, skater, goalie };
}
