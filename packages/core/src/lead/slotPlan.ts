/**
 * Platzplan (K-22 L8, L10 bis L12): vom Ziel über die nötige Stärke zu Stärke und Budget je Platz. Reine Rechnung ohne Geldquellen –
 * was der Verein ausgeben darf, bestimmt `finance/moneyPlan.ts`, die Abstimmung beider `club/clubPlan.ts`.
 */
import type { Club, PlanSlot, Player, World } from '@ehm/schema';
import { LINEUP, TEAM_DEF_SHARE, TEAM_GOALIE_SHARE } from '../config/engine.ts';
import { PLAN } from '../config/economy.ts';
import { SALARY } from '../config/market.ts';
import { YOUTH } from '../config/development.ts';
import { DYNASTY, SLOT_PLAN as SP, type PlanLine } from '../config/k22.ts';
import { endsWithSeason, group, movesKey, overall, seasonClosed } from '../base/index.ts';
import { bestStrength } from '../lineup/index.ts';
import { abroadPrice, familyKey, minBasePrice, priceAt } from '../market/index.ts';
import { type Goal } from './goal.ts';

/** Alle Plätze: vier Reihen, drei Paare, zwei Torhüter, dazu die Ergänzung bis zum Sollkader (14/9/2) */
export const PLAN_SLOTS: { id: string; line: PlanLine; pos: string }[] = [
  ...(['F1', 'F2', 'F3', 'F4'] as const).flatMap((line) => ['LW', 'C', 'RW'].map((pos) => ({ id: `${line}-${pos}`, line, pos }))),
  ...[1, 2].map((n) => ({ id: `FX-${n}`, line: 'FX' as const, pos: 'F' })),
  ...(['D1', 'D2', 'D3'] as const).flatMap((line) => ['LD', 'RD'].map((pos) => ({ id: `${line}-${pos}`, line, pos }))),
  ...[1, 2, 3].map((n) => ({ id: `DX-${n}`, line: 'DX' as const, pos: 'D' })),
  { id: 'G1', line: 'G1', pos: 'G' }, { id: 'G2', line: 'G2', pos: 'G' },
];
export const slotGroup = (line: string): 'F' | 'D' | 'G' => line[0] as 'F' | 'D' | 'G';

/** Anteil jeder Reihe an der Mannschaftsstärke (gleiche Gewichte wie `teamStrength`) */
function lineWeights(): Partial<Record<PlanLine, number>> {
  const { f, d } = LINEUP.SHARES.standard;
  const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);
  const sk = 1 - TEAM_GOALIE_SHARE;
  const out: Partial<Record<PlanLine, number>> = { G1: TEAM_GOALIE_SHARE };
  (['F1', 'F2', 'F3', 'F4'] as const).forEach((l, i) => { out[l] = (sk * (1 - TEAM_DEF_SHARE) * f[i]) / sum(f); });
  (['D1', 'D2', 'D3'] as const).forEach((l, i) => { out[l] = (sk * TEAM_DEF_SHARE * d[i]) / sum(d); });
  return out;
}

/** Zielstärke je Reihe (Anzeige), so dass die Aufstellung im Mittel genau `strength` ergibt */
export function lineTargets(strength: number, spread: number): Record<PlanLine, number> {
  const w = lineWeights();
  const mean = (Object.keys(w) as PlanLine[]).reduce((t, l) => t + w[l]! * SP.OFFSET[l], 0);
  return Object.fromEntries((Object.keys(SP.OFFSET) as PlanLine[]).map((l) => [l, strength + (SP.OFFSET[l] - mean) * spread])) as Record<PlanLine, number>;
}

/** Basispreis eines einheimischen Spielers im besten Alter – Maßstab für „von“ und „bis“ */
const basePrice = (world: World, q: number, g: 'F' | 'D' | 'G') =>
  Math.max(minBasePrice(), priceAt(world.market.salaryPrices, q, familyKey(g, false, 'b')) ?? minBasePrice());

const round500 = (v: number) => Math.round(v / 500) * 500;
/** Spanne eines offenen Platzes: Basispreis RANGE schwächer bis RANGE stärker; ganz unten das Mindestgehalt, Ergänzungsplätze auch mit eigenen Talenten */
function priced(world: World, s: PlanSlot, q: number): PlanSlot {
  const g = slotGroup(s.line), low = basePrice(world, q - SP.RANGE, g);
  const from = SP.TIER[s.line as PlanLine] === 3 ? Math.min(low, YOUTH.SALARY) : low <= minBasePrice() + 1 ? SALARY.MIN : low;
  return { ...s, q: Math.round(q * 10) / 10, from: round500(from), to: round500(basePrice(world, q + SP.RANGE, g)) };
}

/**
 * „bis“ für einen Spieler der Stärke `q` (Anzeige): Basispreis RANGE stärker. Ausländer haben ihren eigenen Basispreis, mindestens den im Ausland –
 * sonst wären starke Ausländer für keinen Platz bezahlbar (L45).
 */
export function topPrice(world: World, q: number, g: 'F' | 'D' | 'G', imp = false): number {
  const local = basePrice(world, q + SP.RANGE, g);
  return round500(imp ? Math.max(local, priceAt(world.market.salaryPrices, q + SP.RANGE, familyKey(g, true, 'b')) ?? 0, abroadPrice(world, q + SP.RANGE)) : local);
}

/** Basispreis eines einheimischen Spielers im besten Alter bei Stärke `q` */
export const localPrice = basePrice;

/** Stärkster einheimischer Spieler (Anzeige), der noch zum kleinsten Basispreis zu haben ist – wer eine Lücke ohne Geld füllt (L63) */
export function cheapStrength(world: World, g: 'F' | 'D' | 'G'): number {
  let q = 1;
  while (q < 20 && basePrice(world, q + 0.5, g) <= minBasePrice() + 1) q += 0.5;
  return q;
}

/** Anteil eines einzelnen Platzes an der Mannschaftsstärke (Ergänzungsplätze und Ersatztorhüter 0) */
export const slotShare = (line: string): number => (lineWeights()[line as PlanLine] ?? 0) / PLAN_SLOTS.filter((x) => x.line === line).length;

/** Anteile der Plätze einer Gruppe an der Mannschaftsstärke, größter zuerst */
export function groupWeights(g: 'F' | 'D' | 'G'): number[] {
  const w = lineWeights(), own = PLAN_SLOTS.filter((x) => slotGroup(x.line) === g);
  return own.map((x) => (w[x.line] ?? 0) / own.filter((y) => y.line === x.line).length).sort((a, b) => b - a);
}

/** Wirkliche Stärke eines Platzplans: Spieler unter Vertrag mit ihrer Stärke `rating`, offene Plätze wie geplant (L59) */
export const planStrength = (slots: PlanSlot[], rating: (id: string) => number): number => slots.reduce((t, s) => t + slotShare(s.line) * (s.playerId ? rating(s.playerId) : s.q), 0);

/** Leere Plätze zur Mannschaftsstärke `strength` */
export function emptySlots(world: World, club: Club, strength: number): PlanSlot[] {
  const q = lineTargets(strength, (club.dynasty ? DYNASTY.SPREAD[club.profile] : undefined) ?? SP.SPREAD[club.profile]);
  return PLAN_SLOTS.map((s) => priced(world, { ...s, q: 0, from: 0, to: 0, playerId: null, salary: 0 }, q[s.line]));
}

/** Stärkster Spieler je Gruppe in den Kadern der Liga (Anzeige) – stärker kann kein Platz geplant werden */
export function leagueBest(world: World, clubIds: string[]): Record<'F' | 'D' | 'G', number> {
  const ids = new Set(clubIds), out = { F: 0, D: 0, G: 0 };
  for (const p of world.players) {
    if (p.youth || !p.contract || !ids.has(p.contract.clubId)) continue;
    const g = group(p.position);
    out[g] = Math.max(out[g], overall(p) / 10);
  }
  return out;
}

/** Grenze für offene Plätze je Gruppe: eine feste Stärke (Phase I, `leagueBest`) oder die verfügbaren Spieler, stärkster zuerst (`marketSupply`) */
export type SlotCeiling = Record<'F' | 'D' | 'G', number | number[]>;

/**
 * Wer für die Saison wirklich zu haben ist (K-22 L52): Stärken (Anzeige) je Gruppe, stärkster zuerst, ohne die Spieler in `except`. Jeder zählt in
 * `balanceSlots` nur für einen Platz.
 */
const supplyCache = new WeakMap<Player[], Map<string, { id: string; g: 'F' | 'D' | 'G'; q: number }[]>>();
export function marketSupply(world: World, forSeason: number, except: ReadonlySet<string> = new Set()): SlotCeiling {
  let bySeason = supplyCache.get(world.players);
  if (!bySeason) { bySeason = new Map(); supplyCache.set(world.players, bySeason); }
  const key = `${world.season}:${forSeason}:${seasonClosed(world)}:${world.offseason?.phase ?? ''}:${movesKey(world)}`;
  let all = bySeason.get(key);
  if (!all) {
    all = world.players.filter((p) => !p.youth && !p.nextContract && (!p.contract || (forSeason > world.season && endsWithSeason(world, p))))
      .map((p) => ({ id: p.id, g: group(p.position), q: overall(p) / 10 })).sort((a, b) => b.q - a.q);
    bySeason.set(key, all);
  }
  const out = { F: [] as number[], D: [] as number[], G: [] as number[] };
  for (const x of all) if (!except.has(x.id)) out[x.g].push(x.q);
  return out;
}

/**
 * Offene Plätze gemeinsam so anheben (mit `save` auch senken, wenn der Bestand stärker ist als nötig), dass die Aufstellung mit den Spielern unter Vertrag (ihre echte Stärke `rating`) die nötige
 * Stärke erreicht. Grenze nach oben ist `best`: der stärkste Spieler der Liga oder je Platz der nächste verfügbare Spieler, der stärkste offene Platz zuerst. `reach` = false: Auch damit reicht es nicht.
 */
export function balanceSlots(world: World, slots: PlanSlot[], strength: number, rating: (id: string) => number, best: SlotCeiling, save: boolean): { slots: PlanSlot[]; reach: boolean } {
  const w = lineWeights();
  const share = (s: PlanSlot) => (w[s.line as PlanLine] ?? 0) / slots.filter((x) => x.line === s.line).length;
  const cap = new Map<string, number>();
  for (const g of ['F', 'D', 'G'] as const) {
    const top = best[g];
    slots.filter((s) => !s.playerId && slotGroup(s.line) === g).sort((a, b) => b.q - a.q).forEach((s, i) => cap.set(s.id, typeof top === 'number' ? top : top[i] ?? 1));
  }
  const at = (s: PlanSlot, lift: number) => Math.min(cap.get(s.id)!, s.q + lift);
  const total = (lift: number) => slots.reduce((t, s) => t + share(s) * (s.playerId ? rating(s.playerId) : at(s, lift)), 0);
  // 1–20 deckt jeden möglichen Abstand ab
  let lo = save ? -20 : 0, hi = 20;
  const reach = total(hi) >= strength - SP.REACH_TOLERANCE;
  if (total(lo) >= strength) hi = lo;
  for (let i = 0; i < 20 && hi > lo; i++) { const mid = (lo + hi) / 2; if (total(mid) < strength) lo = mid; else hi = mid; }
  return { slots: slots.map((s) => (s.playerId || !share(s) ? s : priced(world, s, Math.max(1, at(s, hi))))), reach };
}

/**
 * Spieler mit Vertrag für die geplante Saison auf die Plätze setzen: Stärkste zuerst, jeweils der höchste freie Platz der eigenen Position,
 * sonst der Gruppe. Ein Platz, für den der Stärkste der Übrigen mehr als RANGE zu schwach ist, bleibt frei, solange die Gruppe genug Lücken hat:
 * Dort fehlt die Stärke, nicht in der vierten Reihe. Wer keinen Platz findet (Kader größer als der Plan), steht in `extra` und kostet trotzdem.
 */
export function assignSlots(slots: PlanSlot[], signed: { p: Player; salary: number }[]): { slots: PlanSlot[]; extra: number } {
  const out = slots.map((s) => ({ ...s }));
  let extra = 0;
  for (const g of ['F', 'D', 'G'] as const) {
    const mates = signed.filter((x) => group(x.p.position) === g).sort((a, b) => overall(b.p) - overall(a.p) || (a.p.id < b.p.id ? -1 : 1));
    let open = out.filter((s) => slotGroup(s.line) === g).sort((a, b) => b.q - a.q);
    let gaps = open.length - mates.length;
    for (const { p, salary } of mates) {
      while (gaps > 0 && overall(p) / 10 < open[0].q - SP.RANGE) { open = open.slice(1); gaps--; }
      const s = open.find((x) => x.pos === p.position) ?? open[0];
      if (!s) { extra += salary; continue; }
      s.playerId = p.id; s.salary = salary;
      open = open.filter((x) => x !== s);
    }
  }
  return { slots: out, extra };
}

/**
 * Geplante Austausche (K-22 L30) den höchsten offenen Plätzen ihrer Gruppe zuordnen. Findet sich kein Ersatz, bleibt der alte Spieler:
 * Sein Gehalt ist das Mindeste, was der Platz kostet.
 */
export function markSwaps(slots: PlanSlot[], leaving: Player[]): PlanSlot[] {
  const out = slots.map((s) => ({ ...s })), rest = [...leaving];
  for (const s of out.filter((x) => !x.playerId).sort((a, b) => b.q - a.q)) {
    const i = rest.findIndex((p) => group(p.position) === slotGroup(s.line));
    if (i < 0) continue;
    const p = rest.splice(i, 1)[0];
    s.out = p.id; s.from = Math.max(s.from, p.contract!.salary); s.to = Math.max(s.to, s.from);
  }
  return out;
}

export const slotCost = (slots: PlanSlot[], at: 'from' | 'mid' | 'to') =>
  slots.reduce((t, s) => t + (s.playerId ? s.salary : at === 'from' ? s.from : at === 'to' ? s.to : (s.from + s.to) / 2), 0);

const goalRanks = (): Record<Goal, [number, number]> => {
  const R = PLAN.GOAL_RANKS;
  return { title: [1, R.title], semifinal: [R.title + 1, R.semifinal], quarterfinal: [R.semifinal + 1, R.quarterfinal], prePlayoffs: [R.quarterfinal + 1, R.prePlayoffs], survival: [R.prePlayoffs + 1, 99] };
};

/** Stärken der Vereine einer Liga (Anzeige), stärkster zuerst; `leagueId` = Liga der geplanten Saison (Auf- und Absteiger zählen dort) */
export function leagueStrengths(world: World, clubIds: string[]): number[] {
  return clubIds.map((id) => bestStrength(world, id) / 10).filter((v) => v > 0).sort((a, b) => b - a);
}

/** Nötige Mannschaftsstärke für ein Ziel: Mittel der Vereine auf den Rängen dieser Zielstufe */
export function strengthForGoal(strengths: number[], goal: Goal): number {
  const [a, b] = goalRanks()[goal];
  const xs = strengths.slice(a - 1, b);
  const use = xs.length ? xs : strengths.slice(-1);
  return use.length ? use.reduce((t, v) => t + v, 0) / use.length : 0;
}
