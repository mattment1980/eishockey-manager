/**
 * Kabinenstimmung (P-12 b1, R13): aus den Beziehungen aller Spieler im Kader, −100 … +100, neutral 0.
 * Tiefe Feindschaften und Integrationsfiguren zählen stärker (Gewichte `CABIN` in `config/relations.ts`). Kein Speicherwert.
 */
import type { Player, World } from '@ehm/schema';
import { CABIN, REL } from '../config/relations.ts';
import { clamp, squadOf } from '../base/index.ts';
import { relationOf } from './relations.ts';

export interface CabinPair { a: Player; b: Player; value: number }

/** Alle Spielerpaare des Kaders mit ihrer Beziehung (einmal berechnet, Grundlage für Stimmung und Warnungen) */
export function cabinPairs(world: World, clubId: string): CabinPair[] {
  const roster = squadOf(world, clubId);
  const out: CabinPair[] = [];
  for (let i = 0; i < roster.length; i++) for (let j = i + 1; j < roster.length; j++) {
    out.push({ a: roster[i], b: roster[j], value: relationOf(world, roster[i], roster[j], clubId) });
  }
  return out;
}

/** Integrationsfiguren: Spieler mit mindestens CABIN.HUB_FRIENDS guten Beziehungen im Kader */
export function cabinHubs(pairs: CabinPair[]): Set<string> {
  const friends = new Map<string, number>();
  for (const { a, b, value } of pairs) if (value >= REL.FRIEND) {
    friends.set(a.id, (friends.get(a.id) ?? 0) + 1);
    friends.set(b.id, (friends.get(b.id) ?? 0) + 1);
  }
  return new Set([...friends].filter(([, n]) => n >= CABIN.HUB_FRIENDS).map(([id]) => id));
}

/** Kabinenstimmung eines Vereins, −100 … +100 (leerer Kader: 0) */
export function cabinMood(world: World, clubId: string, pairs = cabinPairs(world, clubId)): number {
  if (!pairs.length) return 0;
  const hubs = cabinHubs(pairs);
  let sum = 0, tot = 0;
  for (const { a, b, value } of pairs) {
    const w = (value <= REL.ENEMY ? CABIN.ENEMY_W : value <= REL.DISLIKE ? CABIN.DISLIKE_W : 1)
      * (hubs.has(a.id) || hubs.has(b.id) ? CABIN.HUB_W : 1);
    sum += value * w;
    tot += w;
  }
  return clamp(sum / tot, -100, 100);
}
