/**
 * Charakterzüge aus Grundeigenschaften (P-12 R4, R8): Wert je Zug, Entstehen mit Schwelle und Puffer, feste Ausschlüsse.
 * Tabelle und Schwellen in `config/traits.ts`; die Züge bleiben im Spielstand gespeichert (wegen des Puffers).
 */
import { TRAIT_IDS, type Psyche, type StaffRole, type Trait, type TraitId } from '@ehm/schema';
import { PSYCHE } from '../config/psyche.ts';
import { TRAITS, TRAIT_EXCLUDE, TRAIT_RULES, TRAIT_THRESHOLD } from '../config/traits.ts';
import { clamp, homeNation, isImport, p12On, squadOf } from '../base/index.ts';
import type { World, Player } from '@ehm/schema';

export type TraitHolder = { kind: 'player' } | { kind: 'staff'; role: StaffRole };

/** Wert eines Zugs: gewichtetes Mittel der Abweichung der Grundeigenschaften von der Mitte (Skalenpunkte) */
export function traitScore(psyche: Psyche, id: TraitId): number {
  const w = TRAIT_RULES[id].w;
  let sum = 0, weight = 0;
  for (const [k, x] of Object.entries(w) as [keyof Psyche, number][]) { sum += x * (psyche[k] - PSYCHE.NEUTRAL); weight += Math.abs(x); }
  return weight ? sum / weight : 0;
}

/** Kann der Zug bei dieser Person überhaupt vorkommen (Spieler/Staff, Rolle)? */
export function traitFits(id: TraitId, who: TraitHolder): boolean {
  const r = TRAIT_RULES[id];
  return r.kind === who.kind && (who.kind === 'player' || !r.roles || r.roles.includes(who.role));
}

/**
 * Züge einer Person aus ihren Grundeigenschaften: ein Zug entsteht ab der Schwelle (und nur im erlaubten Alter),
 * ein vorhandener bleibt bis Schwelle − Puffer (R8). Ausprägung nach dem Abstand zur Schwelle. Danach die festen Ausschlüsse
 * und die Obergrenze sichtbarer Züge (die stärksten bleiben).
 */
export function deriveTraits(psyche: Psyche, age: number, who: TraitHolder, current: Trait[] = []): Trait[] {
  const margin = new Map<TraitId, number>();
  for (const id of TRAIT_IDS) {
    if (!traitFits(id, who)) continue;
    const r = TRAIT_RULES[id];
    const m = traitScore(psyche, id) - TRAIT_THRESHOLD[id];
    const had = current.some((t) => t.id === id);
    const ageOk = (r.minAge === undefined || age >= r.minAge) && (r.maxAge === undefined || age <= r.maxAge);
    if ((m >= 0 && ageOk) || (had && m >= -TRAITS.BUFFER)) margin.set(id, m);
  }
  for (const x of TRAIT_EXCLUDE) {
    if (!margin.has(x.a) || !margin.has(x.b)) continue;
    const keep = x.keep ?? (margin.get(x.a)! >= margin.get(x.b)! ? x.a : x.b);
    margin.delete(keep === x.a ? x.b : x.a);
  }
  // höchstens MAX_VISIBLE Züge: die mit dem größten Abstand über der Schwelle (bei Gleichstand Reihenfolge der Zugliste)
  const kept = [...margin].sort((x, y) => y[1] - x[1]).slice(0, TRAITS.MAX_VISIBLE);
  return kept.sort((x, y) => TRAIT_IDS.indexOf(x[0]) - TRAIT_IDS.indexOf(y[0])).map(([id, m]) => ({ id, strength: Math.round(clamp(TRAITS.STRENGTH_AT + m * TRAITS.STRENGTH_PER_POINT, 50, 100)) }));
}

/** Züge einer neu erzeugten Person (Weltaufbau, Nachwuchs, Markt). Schalter aus: die bisherigen Zufallszüge (`legacy`) */
export function initialTraits(psyche: Psyche, age: number, who: TraitHolder, legacy: Trait[]): Trait[] {
  return p12On() ? deriveTraits(psyche, age, who) : legacy;
}

/** P-12: Importspieler (ohne Pass der Heimatnation des Vereins) in seiner ersten Saison im Land (keine frühere Saison in der Laufbahn) */
export function newImport(world: World, p: Player, clubId: string): boolean {
  return isImport(p, homeNation(world, clubId)) && !p.career.some((c) => c.season < world.season);
}

/** P-12: Zahl der Spieler mit einem Zug im Kader eines Vereins (aktiv ab Ausprägung 50) */
export function traitCount(world: World, clubId: string, id: TraitId): number {
  return squadOf(world, clubId).filter((p) => p.traits.some((t) => t.id === id && t.strength >= 50)).length;
}

/** Züge, die Spieler haben können (ohne Staff-Züge) – für Suche und Anzeige (P-12 12c) */
export const playerTraitIds = (): TraitId[] => (Object.keys(TRAIT_RULES) as TraitId[]).filter((k) => TRAIT_RULES[k].kind === 'player');
