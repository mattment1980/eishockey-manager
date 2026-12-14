/**
 * Kabinenstimmung (P-12 b1, R13): aus den Beziehungen aller Spieler im Kader, −100 … +100, neutral 0.
 * Tiefe Feindschaften und Integrationsfiguren zählen stärker (Gewichte `CABIN` in `config/relations.ts`). Kein Speicherwert.
 */
import type { Player, World } from '@ehm/schema';
import { CABIN, REL } from '../config/relations.ts';
import { clamp, clubOf, daysBetween, squadOf, staffOfClub } from '../base/index.ts';
import { hasTrait } from './pairs.ts';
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

/** Kabinenstimmung eines Vereins, −100 … +100 (leerer Kader: 0) */
export function cabinMood(world: World, clubId: string, pairs = cabinPairs(world, clubId)): number {
  if (!pairs.length) return 0;
  const hubs = cabinHubs(pairs);
  // b5b: die Paare des Kapitäns zählen wie die einer Integrationsfigur
  const cap = clubOf(world, clubId)?.matchplan?.captain;
  if (cap) hubs.add(cap);
  let sum = 0, tot = 0;
  for (const { a, b, value } of pairs) {
    const w = (value <= REL.ENEMY ? CABIN.ENEMY_W : value <= REL.DISLIKE ? CABIN.DISLIKE_W : 1)
      * (hubs.has(a.id) || hubs.has(b.id) ? CABIN.HUB_W : 1);
    sum += value * w;
    tot += w;
  }
  return clamp(sum / tot, -100, 100);
}

export interface Camp { members: string[]; leader: string }

/**
 * Lager im Kader (b3b Nr. 3): zusammenhängende Freundeskreise (Beziehung ab REL.FRIEND) mit mindestens CABIN.CAMP_MIN Spielern;
 * geliefert wird das Paar von Kreisen mit der schlechtesten mittleren Beziehung zueinander, wenn sie höchstens CABIN.CAMP_CROSS ist
 * (größeres Lager zuerst). Wortführer: Führungswille plus Zuschlag für Kapitän bzw. Leader.
 */
export function cabinCamps(world: World, clubId: string, pairs = cabinPairs(world, clubId)): [Camp, Camp] | null {
  const parent = new Map<string, string>();
  const find = (x: string): string => { const p = parent.get(x) ?? x; if (p === x) return x; const r = find(p); parent.set(x, r); return r; };
  const rel = new Map<string, number>();
  const players = new Map<string, Player>();
  for (const { a, b, value } of pairs) {
    players.set(a.id, a); players.set(b.id, b);
    rel.set(a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`, value);
    if (value >= REL.FRIEND) parent.set(find(a.id), find(b.id));
  }
  const groups = new Map<string, string[]>();
  for (const id of players.keys()) { const r = find(id); groups.set(r, [...(groups.get(r) ?? []), id]); }
  const big = [...groups.values()].filter((g) => g.length >= CABIN.CAMP_MIN).sort((x, y) => y.length - x.length || (x[0] < y[0] ? -1 : 1));
  let best: [string[], string[], number] | null = null;
  for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) {
    let s = 0, n = 0;
    for (const a of big[i]) for (const b of big[j]) { s += rel.get(a < b ? `${a}|${b}` : `${b}|${a}`) ?? 0; n++; }
    const m = s / Math.max(1, n);
    if (m <= CABIN.CAMP_CROSS && (!best || m < best[2])) best = [big[i], big[j], m];
  }
  if (!best) return null;
  const captain = clubOf(world, clubId)?.matchplan?.captain;
  const lead = (ids: string[]) => [...ids].sort((x, y) => score(y) - score(x) || (x < y ? -1 : 1))[0];
  const score = (id: string) => {
    const p = players.get(id)!;
    return p.psyche.dominance + (id === captain ? CABIN.CAMP_CAPTAIN : 0) + (hasTrait(p, 'leader') ? CABIN.CAMP_LEADER : 0);
  };
  return [{ members: best[0], leader: lead(best[0]) }, { members: best[1], leader: lead(best[1]) }];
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
