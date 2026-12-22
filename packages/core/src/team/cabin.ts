/**
 * Kabinenstimmung (P-12 b1, R13): aus den Beziehungen aller Spieler im Kader, −100 … +100, neutral 0.
 * Tiefe Feindschaften und Integrationsfiguren zählen stärker (Gewichte `CABIN` in `config/relations.ts`). Kein Speicherwert.
 */
import type { Player, World } from '@ehm/schema';
import { CABIN, REL } from '../config/relations.ts';
import { clamp, clubOf, daysBetween, squadOf, staffOfClub } from '../base/index.ts';
import { relationOf, seesRelation } from './relations.ts';
import { TROUBLE } from '../config/relations.ts';

export interface CabinPair { a: Player; b: Player; value: number }

/** Alle Spielerpaare des Kaders mit ihrer Beziehung (einmal berechnet, Grundlage für Stimmung und Warnungen) */
export function cabinPairs(world: World, clubId: string): CabinPair[] {
  // b5b: suspendierte Spieler sind nicht in der Kabine
  const roster = squadOf(world, clubId).filter((p) => !p.suspended);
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

/** Gewicht eines Paares nach seiner Beziehung: Abneigung und Feindschaft zählen mehr */
const pairWeight = (value: number): number => (value <= REL.ENEMY ? CABIN.ENEMY_W : value <= REL.DISLIKE ? CABIN.DISLIKE_W : 1);

/** Wie gut ein Spieler in der Kabine ankommt, soweit der Cheftrainer es sieht (gewichtet wie die Kabinenstimmung); null = er weiß nichts über ihn */
export function standingSeen(world: World, clubId: string, playerId: string, pairs = cabinPairs(world, clubId)): number | null {
  let sum = 0, tot = 0;
  for (const { a, b, value } of pairs) {
    if ((a.id !== playerId && b.id !== playerId) || !seesRelation(world, clubId, a, b)) continue;
    sum += value * pairWeight(value);
    tot += pairWeight(value);
  }
  return tot ? sum / tot : null;
}

/** Kabinenstimmung eines Vereins, −100 … +100 (leerer Kader: 0) */
export function cabinMood(world: World, clubId: string, pairs = cabinPairs(world, clubId)): number {
  if (!pairs.length) return 0;
  const hubs = cabinHubs(pairs);
  // b5b, E3.53: die Paare des Kapitäns zählen CAPTAIN_W-fach
  const cap = clubOf(world, clubId)?.matchplan?.captain;
  let sum = 0, tot = 0;
  for (const { a, b, value } of pairs) {
    const w = pairWeight(value)
      * Math.max(hubs.has(a.id) || hubs.has(b.id) ? CABIN.HUB_W : 1, cap && (a.id === cap || b.id === cap) ? CABIN.CAPTAIN_W : 1);
    sum += value * w;
    tot += w;
  }
  return clamp(sum / tot, -100, 100);
}

export interface Camp { members: string[]; leader: string }

/**
 * Lager im Kader (O-54): zwei Wortführer, die sich nicht ausstehen können (Beziehung höchstens REL.DISLIKE), jeder mit Anhängern –
 * zu ihm mindestens CABIN.CAMP_FOLLOW und ihm um mindestens CABIN.CAMP_GAP näher als dem anderen. Jede Seite mindestens CABIN.CAMP_MIN
 * Spieler mit Wortführer. Bei mehreren möglichen Paaren gilt das mit den meisten Beteiligten (dann die tiefere Abneigung); größeres Lager zuerst.
 */
export function cabinCamps(world: World, clubId: string, pairs = cabinPairs(world, clubId)): [Camp, Camp] | null {
  const rel = new Map<string, number>();
  const players = new Set<string>();
  const key = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  for (const { a, b, value } of pairs) { players.add(a.id); players.add(b.id); rel.set(key(a.id, b.id), value); }
  const r = (a: string, b: string) => rel.get(key(a, b)) ?? 0;
  const followers = (lead: string, other: string) => [...players].filter((q) => q !== lead && q !== other && r(q, lead) >= CABIN.CAMP_FOLLOW && r(q, lead) - r(q, other) >= CABIN.CAMP_GAP);
  let best: { a: string[]; b: string[]; la: string; lb: string; v: number } | null = null;
  for (const { a, b, value } of pairs) {
    if (value > REL.DISLIKE) continue;
    const fa = followers(a.id, b.id), fb = followers(b.id, a.id);
    if (fa.length + 1 < CABIN.CAMP_MIN || fb.length + 1 < CABIN.CAMP_MIN) continue;
    const n = fa.length + fb.length;
    const bn = best ? best.a.length + best.b.length - 2 : -1;
    if (!best || n > bn || (n === bn && value < best.v)) best = { a: [a.id, ...fa], b: [b.id, ...fb], la: a.id, lb: b.id, v: value };
  }
  if (!best) return null;
  const x = { members: best.a, leader: best.la }, y = { members: best.b, leader: best.lb };
  return x.members.length >= y.members.length ? [x, y] : [y, x];
}

/** Zahl der Freunde (Beziehung ab REL.FRIEND) je Spieler im Kader */
export function friendCounts(pairs: CabinPair[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const { a, b, value } of pairs) {
    out.set(a.id, (out.get(a.id) ?? 0) + (value >= REL.FRIEND ? 1 : 0));
    out.set(b.id, (out.get(b.id) ?? 0) + (value >= REL.FRIEND ? 1 : 0));
  }
  return out;
}

/** P-12 b7: Unruhestifter im Kader, wie der Staff sie sieht – Zahl der sichtbaren Feindschaften (absteigend), nur mit niedriger Bindung */
export function troublemakers(world: World, clubId: string, pairs = cabinPairs(world, clubId)): { p: Player; enemies: number }[] {
  const n = new Map<string, number>();
  for (const { a, b, value } of pairs) if (value <= REL.ENEMY && seesRelation(world, clubId, a, b)) {
    n.set(a.id, (n.get(a.id) ?? 0) + 1);
    n.set(b.id, (n.get(b.id) ?? 0) + 1);
  }
  const byId = new Map(pairs.flatMap(({ a, b }) => [[a.id, a], [b.id, b]] as [string, Player][]));
  return [...n].filter(([id, k]) => k >= TROUBLE.ENEMIES && (byId.get(id)!.bond?.value ?? 100) < TROUBLE.BOND_BELOW)
    .map(([id, k]) => ({ p: byId.get(id)!, enemies: k })).sort((x, y) => y.enemies - x.enemies);
}

/** P-12 12c: Beziehungen eines Spielers im Kader, wie der Trainer sie sieht – gute und gespannte (stärkste zuerst) */
export function relationsSeen(world: World, clubId: string, p: Player, pairs = cabinPairs(world, clubId)): { friends: Player[]; tensions: Player[] } {
  const mine = pairs.filter((x) => (x.a.id === p.id || x.b.id === p.id) && seesRelation(world, clubId, x.a, x.b))
    .map((x) => ({ other: x.a.id === p.id ? x.b : x.a, value: x.value }));
  return {
    friends: mine.filter((x) => x.value >= REL.FRIEND).sort((a, b) => b.value - a.value).map((x) => x.other),
    tensions: mine.filter((x) => x.value <= REL.DISLIKE).sort((a, b) => a.value - b.value).map((x) => x.other),
  };
}

/** P-12 12c Kabinengrafik (R12): nur, was der Trainer sieht – Knoten, deutliche Linien, Trainerlinien, Auffällige */
export interface CabinMap {
  nodes: { p: Player; hub: boolean; camp: 0 | 1 | null; outsider: boolean; trouble: boolean }[];
  edges: { a: string; b: string; value: number }[];
  coach: { id: string; edges: { p: string; value: number }[] } | null;
  camps: [Camp, Camp] | null;
}

export function cabinMap(world: World, clubId: string): CabinMap {
  const all = cabinPairs(world, clubId);
  const seen = all.filter((x) => seesRelation(world, clubId, x.a, x.b));
  const hubs = cabinHubs(seen);
  const camps = cabinCamps(world, clubId, seen);
  const friends = friendCounts(seen);
  const trouble = new Set(troublemakers(world, clubId, all).map((x) => x.p.id));
  const roster = squadOf(world, clubId).filter((p) => !p.suspended);
  const known = new Set(seen.flatMap((x) => [x.a.id, x.b.id]));
  // Außenseiter: kein Freund und im Schnitt eher abgelehnt (nur sichtbare Paare) – wer nur kollegial ist, ist kein Außenseiter
  const anyFriends = seen.some((x) => x.value >= REL.FRIEND);
  const sum = new Map<string, [number, number]>();
  for (const x of seen) for (const id of [x.a.id, x.b.id]) { const s = sum.get(id) ?? [0, 0]; sum.set(id, [s[0] + x.value, s[1] + 1]); }
  const cold = (id: string) => { const s = sum.get(id); return !!s && s[0] / s[1] < 0; };
  const head = staffOfClub(world, clubId).find((s) => s.role === 'headCoach');
  return {
    nodes: roster.map((p) => ({
      p, hub: hubs.has(p.id), camp: camps?.[0].members.includes(p.id) ? 0 : camps?.[1].members.includes(p.id) ? 1 : null,
      outsider: anyFriends && known.has(p.id) && cold(p.id) && (friends.get(p.id) ?? 0) === 0 && !!p.bond && daysBetween(p.bond.since, world.date) >= CABIN.OUTSIDER_DAYS, trouble: trouble.has(p.id),
    })),
    edges: seen.filter((x) => x.value >= REL.FRIEND || x.value <= REL.DISLIKE).map((x) => ({ a: x.a.id, b: x.b.id, value: x.value })),
    coach: head ? { id: head.id, edges: roster.map((p) => ({ p: p.id, value: relationOf(world, p, head, clubId) })).filter((e) => e.value >= REL.FRIEND || e.value <= REL.DISLIKE) } : null,
    camps,
  };
}
