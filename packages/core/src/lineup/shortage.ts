/**
 * Personalnot (S-16): zu wenige einsatzfähige Spieler für ein Spiel.
 * 1. Drei Sturmreihen statt vier – die gesunden Spieler der 4. Reihe füllen die Lücken (4. Reihe bekommt keine Eiszeit).
 * 2. Reicht das nicht, füllt der Nachwuchs: Manager-Vereine nehmen die besten passenden U20-Spieler des eigenen Nachwuchses (S-27,
 *    echte Spieler mit Statistik, ohne Kader- und Ausländerregeln); danach – und bei KI-Vereinen immer – Platzhalter je Spiel
 *    (Stärke nach Nachwuchs-Investition), nie im Kader, ohne Saisonstatistik, Sterne, Verletzungen.
 */
import type { Club, Fixture, Matchplan, Player, Position } from '@ehm/schema';
import { GOALIE_ATTRIBUTES, SKATER_ATTRIBUTES } from '@ehm/schema';
import { hash01 } from '../base/index.ts';
import { startCondition } from '../base/index.ts';
import { neutralPsyche } from '../people/index.ts';
import { SHORTAGE } from '../config/season.ts';
import { YOUNG } from '../config/young.ts';
import { checkDressed, type CheckContext, type CheckRules } from '../base/index.ts';
import { repairYoung, sanitizePlan, type SlotLines } from './lineup.ts';
import { slotRating as slotValue } from '../base/index.ts';
import { playClubId } from '../base/index.ts';
import { isAvailable } from '../base/index.ts';

export const TEMP_PREFIX = 'nw:';
/** Nachwuchs-Platzhalter eines einzelnen Spiels (nicht in `world.players`) */
export const isTemp = (id: string) => id.startsWith(TEMP_PREFIX);
/** K-18: Platzhalter für einen Pflichtplatz (zählt für die U23/U21-Regel; die der Personalnot zählen nicht, 1j-3) */
const FILL_TAG = 'u:';
export const isFillTemp = (id: string) => id.startsWith(TEMP_PREFIX + FILL_TAG);
/** Stärke der Platzhalter (intern wie Spielerstärke), siehe `fillStrength` */
export interface TempStrength { skater: number; goalie: number }

const FIRST = ['Lukas', 'Jonas', 'Leon', 'Felix', 'Max', 'Paul', 'Tim', 'Noah', 'Elias', 'Ben', 'Moritz', 'Jakob'];
const LAST = ['Huber', 'Bauer', 'Wagner', 'Maier', 'Schmid', 'Fischer', 'Weber', 'Hofmann', 'Brandl', 'Seidl', 'Lechner', 'Kraus'];
const F_POS: Position[] = ['LW', 'C', 'RW'];
const D_POS: Position[] = ['LD', 'RD'];

export interface Shortage {
  plan: Matchplan;
  temps: Player[];
  /** mit drei Sturmreihen */
  threeLines: boolean;
}

/** Platzhalter bauen: Werte gleichmäßig auf die Zielstärke, neutral in Form und Moral, ohne Eigenschaften */
function makeTemp(template: Player, club: Club, fixture: Fixture, k: number, pos: Position, birthYear: number, strength?: TempStrength, tag = '', nation?: string): Player {
  const key = `${TEMP_PREFIX}${tag}${fixture.id}:${club.id}:${k}`;
  const [lo, hi] = SHORTAGE.TEMP_STRENGTH;
  // K-18 1i/N2: Stärke aus der U20 der eigenen Akademie (± Streuung je Spiel) statt nach Haushaltslage
  const v = strength
    ? Math.max(10, Math.round((pos === 'G' ? strength.goalie : strength.skater) + (hash01(`${key}:st`) - 0.5) * 2 * YOUNG.FILL_SPREAD))
    : Math.round((lo + hash01(`${key}:st`) * (hi - lo)) * 10);
  const flat = <K extends string>(keys: readonly K[], x: number) => Object.fromEntries(keys.map((a) => [a, x])) as Record<K, number>;
  const g = pos === 'G';
  const skater = flat(SKATER_ATTRIBUTES, g ? 30 : v);
  return {
    ...template,
    id: key,
    // eigenes Gesicht statt dem der Vorlage (über die Platzhalter-ID)
    face: undefined,
    firstName: FIRST[Math.floor(hash01(`${key}:f`) * FIRST.length)],
    lastName: LAST[Math.floor(hash01(`${key}:l`) * LAST.length)],
    birthDate: `${birthYear}-06-01`,
    position: pos,
    skater,
    goalie: g ? flat(GOALIE_ATTRIBUTES, v) : template.goalie,
    hidden: { potential: 50, consistency: 50, injuryProneness: 50 },
    psyche: neutralPsyche({ professionalism: 50, adaptability: 50, malleability: 50 }),
    iceAvg: null, bond: null, fanFavorite: false, bestFriend: null,
    condition: startCondition({ position: pos, skater }, { fitness: 100, form: 50, morale: 55 }),
    traits: [],
    contract: template.contract ? { ...template.contract, clubId: club.id, promises: [] } : null,
    nextContract: null,
    youthClub: club.id,
    career: [], injury: null, injuries: [], suspended: 0, retrain: null, combine: [],
    // K-18: Platzhalter für Pflichtplätze kommen aus der eigenen Akademie (Pass der Heimatnation)
    ...(nation ? { nationalities: [nation], youth: null } : {}),
  };
}

/**
 * Aufstellung für ein Spiel bei Personalnot. `plan` ist bereits durch `coverPlan` gelaufen (freie Spieler eingesetzt);
 * `pool` = alle Spieler mit Vertrag (für Vorlagen). Ohne Ausfall bleibt alles unverändert.
 */
export function applyShortage(plan: Matchplan, roster: Player[], club: Club, fixture: Fixture, template?: Player, youth: Player[] = [], strength?: TempStrength): Shortage {
  const byId = new Map(roster.map((p) => [p.id, p]));
  const ok = (id: string) => { const p = byId.get(id); return !!p && isAvailable(p, fixture.date); };
  const next: Matchplan = structuredClone(plan);
  const holesF = next.forwardLines.some((l) => l.some((id) => !ok(id)));
  const holesD = next.defensePairs.some((l) => l.some((id) => !ok(id)));
  const holesG = next.goalies.some((id) => !ok(id));
  if (!holesF && !holesD && !holesG) return { plan, temps: [], threeLines: false };

  let threeLines = false;
  if (holesF || holesD) {
    // 1. Drei Sturmreihen: gesunde Spieler der 4. Reihe springen ein, die 4. Reihe bekommt keine Eiszeit
    threeLines = true;
    const pool = next.forwardLines[3].filter(ok);
    const fill = (arr: string[]) => arr.map((id) => (ok(id) ? id : pool.shift() ?? id));
    next.forwardLines = next.forwardLines.map((l, i) => (i < 3 ? fill(l) : l)) as Matchplan['forwardLines'];
    next.defensePairs = next.defensePairs.map((l) => fill(l)) as Matchplan['defensePairs'];
    const s = next.forwardShares.slice(0, 3);
    const sum = s.reduce((t, x) => t + x, 0) || 1;
    next.forwardShares = [...s.map((x) => x / sum), 0];
  }
  // 2. Nachwuchs füllt, was dann noch fehlt
  const temps: Player[] = [];
  const base = template ?? roster[0];
  const gTemplate = roster.find((p) => p.position === 'G') ?? template ?? base;
  const birthYear = Number(fixture.date.slice(0, 4)) - 18;
  const group = (p: Position) => (p === 'G' ? 'G' : p === 'LD' || p === 'RD' ? 'D' : 'F');
  const usedYouth = new Set<string>();
  const temp = (pos: Position) => {
    // S-27: zuerst echte U20-Spieler des eigenen Nachwuchses (bester passender)
    const y = youth.find((p) => !usedYouth.has(p.id) && group(p.position) === group(pos));
    if (y) { usedYouth.add(y.id); temps.push(y); return y.id; }
    const t = makeTemp(pos === 'G' ? gTemplate : base, club, fixture, temps.length, pos, birthYear, strength);
    temps.push(t);
    return t.id;
  };
  next.forwardLines = next.forwardLines.map((l, i) => (i < 3 || !threeLines ? l.map((id, k) => (ok(id) ? id : temp(F_POS[k]))) : l)) as Matchplan['forwardLines'];
  next.defensePairs = next.defensePairs.map((l) => l.map((id, k) => (ok(id) ? id : temp(D_POS[k])))) as Matchplan['defensePairs'];
  next.goalies = next.goalies.map((id) => (ok(id) ? id : temp('G'))) as Matchplan['goalies'];
  // 4. Reihe ohne Eiszeit: mit der 1. Reihe belegen, damit keine kranken Spieler im Aufgebot stehen
  if (threeLines) next.forwardLines[3] = [...next.forwardLines[0]];
  // Starttorhüter: ein gesunder eigener Torhüter vor dem Platzhalter
  if (isTemp(next.goalies[0]) && !isTemp(next.goalies[1])) next.goalies = [next.goalies[1], next.goalies[0]];
  return { plan: next, temps, threeLines };
}

// ---------------------------------------------------------------- K-18: Pflichtplätze am Spieltag

export interface YoungFill {
  plan: Matchplan;
  /** Platzhalter für Pflichtplätze (nur dieses Spiel) */
  temps: Player[];
  /** Pflichtplätze dieses Spiels nach Art (Kennzahl 6c): Spieler mit Vertrag, Hochgezogene, Platzhalter, leer */
  kinds: { contract: number; up: number; temp: number; empty: number };
  /** wegen leerer Pflichtplätze mit drei Sturmreihen */
  threeLines: boolean;
  /** der Co-Trainer hat getauscht (Spieler von der Bank für Ältere) */
  swaps: { out: string; in: string }[];
}

/**
 * U23/U21-Regel für ein Spiel durchsetzen (1g–1j-2, 1l), nach Ausfall-Ersatz und Personalnot. Reihenfolge der Pflichtplätze:
 * (1) eigene junge Deutsche mit Vertrag, (2) Hochgezogene – beide über den günstigsten Tausch mit der Bank –, (3) Platzhalter
 * aus der eigenen Akademie (nur mit `fill`, höchstens `YOUNG.FILL_MAX`, nur so viele wie danach offen sind). Wer auffüllen kann,
 * muss auffüllen. Bleibt ein Pflichtplatz leer, wird mit drei Sturmreihen gespielt („Reihe ohne Eiszeit“: 4. Reihe = Kopie der
 * ersten, Anteil 0) – gesperrt wird nie.
 * `players` = Kader plus Ersatzleute der Personalnot; `noCount` = wer nicht für die Pflicht zählt (Personalnot, Hochgezogene
 * unter der Lizenzschwelle); `fill` = Stärke der Platzhalter oder null (unter der Lizenzschwelle).
 */
export function applyYoungRule(plan: Matchplan, players: Player[], club: Club, fixture: Fixture, rules: CheckRules, ctx: CheckContext, fill: TempStrength | null, template?: Player, grid?: number): YoungFill {
  const none = { plan, temps: [], kinds: { contract: 0, up: 0, temp: 0, empty: 0 }, threeLines: false, swaps: [] };
  if (!rules.young) return none;
  const byId = new Map(players.map((p) => [p.id, p]));
  const dressedAll = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat()]);
  if ([...dressedAll].some((id) => !byId.has(id))) return none;
  const missing = (sk: Player[]) => checkDressed(sk, [], rules, ctx).missing;
  const kindsOf = (p: Matchplan, all: Map<string, Player>, empty: number): YoungFill['kinds'] => {
    const ids = new Set<string>();
    p.forwardLines.forEach((l, i) => { if (p.forwardShares[i] > 0) l.forEach((id) => ids.add(id)); });
    p.defensePairs.forEach((l) => l.forEach((id) => ids.add(id)));
    const k = { contract: 0, up: 0, temp: 0, empty };
    const y = rules.young!;
    // die Pflichtplätze belegen zuerst Vertragsspieler, dann Hochgezogene, dann Platzhalter (1j)
    const el = [...ids].map((id) => all.get(id)!).filter((q) => !ctx.noCount?.has(q.id) && checkDressed([q], [], { importSlotsGame: 99, young: { u23: 1, u21: 0, u24: y.u24 } }, { ...ctx, noCount: undefined }).u23 > 0);
    const rank = (q: Player) => (isFillTemp(q.id) ? 2 : q.youth?.upUntil ? 1 : 0);
    for (const q of el.sort((a, b) => rank(a) - rank(b)).slice(0, Math.max(0, y.u23 - empty))) { const r = rank(q); if (r === 2) k.temp++; else if (r === 1) k.up++; else k.contract++; }
    return k;
  };
  // schon drei Reihen (Personalnot) oder Regel erfüllt
  if (!(plan.forwardShares[3] > 0)) return { ...none, kinds: kindsOf(plan, byId, 0) };
  const lines = (p: Matchplan): SlotLines => ({
    LW: p.forwardLines.map((l) => byId.get(l[0])!), C: p.forwardLines.map((l) => byId.get(l[1])!), RW: p.forwardLines.map((l) => byId.get(l[2])!),
    LD: p.defensePairs.map((l) => byId.get(l[0])!), RD: p.defensePairs.map((l) => byId.get(l[1])!),
  });
  const sl = lines(plan);
  const skaters = () => [...sl.LW, ...sl.C, ...sl.RW, ...sl.LD, ...sl.RD];
  const before = skaters();
  let miss = missing(before);
  if (miss === 0) return { ...none, kinds: kindsOf(plan, byId, 0) };
  // (1)+(2) günstigster Tausch mit der Bank: einsatzfähige Spieler des Kaders, die nicht aufgestellt sind (ohne Ersatzleute der Personalnot)
  const goalies = new Set(plan.goalies);
  const bench = players.filter((p) => !dressedAll.has(p.id) && !goalies.has(p.id) && !isTemp(p.id) && playClubId(p) === club.id && isAvailable(p, fixture.date) && p.nationalities.includes(ctx.nation));
  const shares = { f: plan.forwardShares, d: plan.defenseShares };
  miss = repairYoung(sl, bench, shares, missing, false, grid);
  // (3) Platzhalter aus der eigenen Akademie für die schwächsten Älteren (nach Eiszeit gewichtet)
  const temps: Player[] = [];
  if (miss > 0 && fill && miss <= YOUNG.FILL_MAX) {
    const base = template ?? players.find((p) => p.position !== 'G') ?? players[0];
    const birthYear = ctx.season - 18;
    const keys = ['LW', 'C', 'RW', 'LD', 'RD'] as const;
    while (miss > 0) {
      let best: { k: (typeof keys)[number]; i: number; cost: number; t: Player; m: number } | null = null;
      for (const k of keys) sl[k].forEach((x, i) => {
        if (isTemp(x.id)) return;
        const t = makeTemp(base, club, fixture, temps.length, k, birthYear, fill, FILL_TAG, ctx.nation);
        const m = missing(skaters().map((p) => (p === x ? t : p)));
        if (m >= miss) return;
        const share = (k === 'LD' || k === 'RD' ? shares.d : shares.f)[i] ?? 0;
        const cost = (slotValue(x, k) - slotValue(t, k)) * share;
        if (!best || cost < best.cost) best = { k, i, cost, t, m };
      });
      if (!best) break;
      const b = best as { k: (typeof keys)[number]; i: number; t: Player; m: number };
      sl[b.k][b.i] = b.t; temps.push(b.t); miss = b.m;
    }
  }
  if (miss > 0) {
    // leere Pflichtplätze: drei Sturmreihen mit der ursprünglichen Aufstellung (Tausch und Platzhalter verworfen)
    const next: Matchplan = structuredClone(plan);
    const s = next.forwardShares.slice(0, 3);
    const sum = s.reduce((t, x) => t + x, 0) || 1;
    next.forwardShares = [...s.map((x) => x / sum), 0];
    next.forwardLines[3] = [...next.forwardLines[0]];
    const out = sanitizePlan(next, byId);
    return { plan: out, temps: [], kinds: kindsOf(out, byId, missing(before)), threeLines: true, swaps: [] };
  }
  const all = new Map(byId);
  for (const t of temps) all.set(t.id, t);
  const next: Matchplan = structuredClone(plan);
  next.forwardLines = next.forwardLines.map((_, i) => [sl.LW[i].id, sl.C[i].id, sl.RW[i].id]) as Matchplan['forwardLines'];
  next.defensePairs = next.defensePairs.map((_, i) => [sl.LD[i].id, sl.RD[i].id]) as Matchplan['defensePairs'];
  const now = skaters();
  const swaps = before.map((p, i) => ({ out: p.id, in: now[i].id })).filter((x) => x.out !== x.in && !isTemp(x.in));
  const out = sanitizePlan(next, all);
  return { plan: out, temps, kinds: kindsOf(out, all, 0), threeLines: false, swaps };
}
