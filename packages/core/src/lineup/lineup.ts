import { DEFAULT_TACTICS, DEFAULT_SPECIAL_TEAMS, type Matchplan, type Player, type Position, type Tactics } from '@ehm/schema';
import { defaultRules } from './coaching.ts';
import { overall, offenseRating, defenseRating, weightedSkater, W, slotRating, effectiveRating, estimatedRating } from '../base/index.ts';
import { LINEUP, TEAM_DEF_SHARE, TEAM_GOALIE_SHARE } from '../config/index.ts';
import { checkDressed, isImport, type YoungSlots } from '../base/index.ts';

export interface LineupOptions {
  /** Ländercode, der als „einheimisch“ gilt (z. B. DE) */
  countryCode: string;
  /** maximale Anzahl Ausländer im Spieltagskader */
  importSlotsGame: number;
  tactics?: Tactics;
  /** bestehende Einstellungen (Special Teams, Matchups, Regeln) übernehmen */
  keep?: Pick<Matchplan, 'specialTeams' | 'matchups' | 'rules'> & { captain?: string | null };
  /** P-09 E28: Eiszeit für Junge – Vorsprung im Auswahlwert für Spieler, die nach `born` geboren sind (Leitlinie Zeithorizont) */
  young?: { born: string; bonus: number };
  /**
   * K-18 (1l, 4c): Pflichtplätze für deutsche U23/U21-Feldspieler – nach der besten Aufstellung wird mit dem günstigsten Tausch
   * nachgebessert, bis die Regel erfüllt ist (oder niemand mehr da ist; dann füllt der Spieltag auf bzw. spielt mit drei Reihen).
   * Aufrufer bauen die Angaben über `lineupOptions` (lineupRules.ts).
   */
  slots?: { young: YoungSlots; season: number; noCount?: ReadonlySet<string> };
  /** P-22: Raster des Trainerteams (`coachGrid`); fehlt es, gilt die gröbste Stufe. Aufrufer mit Verein füllen es über `lineupOptions`. */
  grid?: number;
  /** E3.38: Anspruch der eigenen Liga an die Fitness (`leagueDemand`); fehlt er, gilt der feste Bezug */
  demand?: number;
}

export type SlotLines = Record<'LW' | 'C' | 'RW' | 'LD' | 'RD', Player[]>;
const SLOT_KEYS = ['LW', 'C', 'RW', 'LD', 'RD'] as const;

/**
 * K-18 günstigster Tausch (4c): Solange Pflichtplätze fehlen (`missing` > 0), wird der Tausch „Aufgestellter raus, Spieler von der
 * Bank rein“ gewählt, der am wenigsten Stärke kostet (Stärke auf dem Platz × Eiszeit-Anteil der Reihe) und die Zahl der fehlenden
 * Plätze senkt. `resort`: Reihen danach neu nach Stärke ordnen (KI); ohne bleibt jeder auf seinem Platz (Aufstellung des Managers).
 * Ändert `lines` an Ort und Stelle; liefert die Zahl der Pflichtplätze, die danach noch fehlen.
 */
export function repairYoung(lines: SlotLines, bench: Player[], shares: { f: number[]; d: number[] }, missing: (skaters: Player[]) => number, resort: boolean, grid?: number, demand = 0): number {
  const all = () => SLOT_KEYS.flatMap((k) => lines[k]);
  const rate = (p: Player, slot: Position) => pickRating(p, slot, grid, demand);
  const shareOf = (slot: Position, i: number) => ((slot === 'LD' || slot === 'RD' ? shares.d : shares.f)[i] ?? 0);
  const value = (arr: Player[], slot: Position) => arr.reduce((t, p, i) => t + rate(p, slot) * shareOf(slot, i), 0);
  const pool = bench.filter((p) => p.position !== 'G');
  let miss = missing(all());
  while (miss > 0) {
    let best: { slot: (typeof SLOT_KEYS)[number]; i: number; y: Player; cost: number; miss: number } | null = null;
    for (const slot of SLOT_KEYS) {
      const isD = slot === 'LD' || slot === 'RD';
      lines[slot].forEach((x, i) => {
        for (const y of pool) {
          if ((y.position === 'LD' || y.position === 'RD') !== isD) continue;
          const m = missing(all().map((p) => (p === x ? y : p)));
          if (m >= miss) continue;
          const next = lines[slot].map((p) => (p === x ? y : p));
          if (resort) next.sort((a, b) => rate(b, slot) - rate(a, slot));
          const cost = value(lines[slot], slot) - value(next, slot);
          if (!best || cost < best.cost - 1e-9 || (Math.abs(cost - best.cost) <= 1e-9 && y.id < best.y.id)) best = { slot, i, y, cost, miss: m };
        }
      });
    }
    if (!best) break;
    const b = best as { slot: (typeof SLOT_KEYS)[number]; i: number; y: Player; miss: number };
    const out = lines[b.slot][b.i];
    lines[b.slot][b.i] = b.y;
    if (resort) lines[b.slot].sort((x, y) => rate(y, b.slot) - rate(x, b.slot));
    pool.splice(pool.indexOf(b.y), 1);
    pool.push(out);
    miss = b.miss;
  }
  return miss;
}

export const F_SLOTS = ['LW', 'C', 'RW'] as const satisfies readonly Position[];
export const D_SLOTS = ['LD', 'RD'] as const satisfies readonly Position[];


/**
 * Stärke auf dem Platz mit dem Zustand vor dem Spiel, wie das Trainerteam ihn schätzt (P-22, `estimatedRating` mit seinem Raster):
 * gleich für KI und Manager, ohne Vorausschau auf den Spielverlauf.
 */
function pickRating(p: Player, slot: Position, grid?: number, demand = 0): number {
  return estimatedRating(p, grid, slotRating(p, slot), demand);
}

/**
 * Auswahlwert eines Spielers für einen Platz (S-20): Stärke dort (mit Positionsabzug) und geschätzter Zustand;
 * Spieler mit dieser Stammposition bekommen den Vorsprung LINEUP.OFF_POSITION_MARGIN – eine fremde Position
 * lohnt sich also nur, wenn der Spieler dort deutlich besser ist.
 */
export function slotPick(p: Player, slot: Position, grid?: number, demand = 0): number {
  return pickRating(p, slot, grid, demand) + (p.position === slot ? LINEUP.OFF_POSITION_MARGIN : 0);
}

/**
 * Automatische Aufstellung (KI-Co-Trainer): beste Spieler je Position,
 * unter Beachtung der Ausländerlizenzen pro Spiel.
 * Sturm und Abwehr werden jeweils gemeinsam vergeben (beste Paarung Spieler–Platz zuerst), damit nicht die
 * zuerst besetzte Seite der anderen die Spieler wegnimmt (S-20). Fremde Position nur mit deutlichem Vorsprung.
 */
export function autoMatchplan(players: Player[], opts: LineupOptions): Matchplan {
  const used = new Set<string>();
  let imports = 0;
  const canUse = (p: Player) => !used.has(p.id) && (!isImport(p, opts.countryCode) || imports < opts.importSlotsGame);
  const use = (p: Player) => { used.add(p.id); if (isImport(p, opts.countryCode)) imports++; };

  /** Plätze einer Gruppe gemeinsam besetzen: alle Paarungen (Spieler, Platz) nach Auswahlwert, die beste zuerst */
  const fill = (need: Partial<Record<Position, number>>, pool: Player[]): Record<string, Player[]> => {
    const out: Record<string, Player[]> = {};
    const slots = Object.keys(need) as Position[];
    for (const s of slots) out[s] = [];
    const yb = (p: Player) => (opts.young && p.birthDate > opts.young.born ? opts.young.bonus : 0);
    const pairs = pool.flatMap((p) => slots.map((slot) => ({ p, slot, v: slotPick(p, slot, opts.grid, opts.demand) + yb(p) })))
      .sort((a, b) => b.v - a.v || (a.p.id < b.p.id ? -1 : 1));
    for (const { p, slot } of pairs) {
      if (out[slot].length >= need[slot]! || !canUse(p)) continue;
      use(p);
      out[slot].push(p);
    }
    // Notfall: fehlende Plätze mit beliebigen freien Spielern auffüllen (ohne Ausländerlimit zu brechen)
    for (const slot of slots) {
      const rest = players.filter((p) => (slot === 'G') === (p.position === 'G') && canUse(p))
        .sort((a, b) => pickRating(b, slot, opts.grid, opts.demand) - pickRating(a, slot, opts.grid, opts.demand));
      for (const p of rest) { if (out[slot].length >= need[slot]!) break; if (canUse(p)) { use(p); out[slot].push(p); } }
      // Reihen 1–4 nach Stärke auf dem Platz (mit Zustand)
      out[slot].sort((a, b) => pickRating(b, slot, opts.grid, opts.demand) - pickRating(a, slot, opts.grid, opts.demand));
    }
    return out;
  };

  const g = fill({ G: 2 }, players.filter((p) => p.position === 'G'));
  const f = fill({ C: 4, LW: 4, RW: 4 }, players.filter((p) => p.position === 'C' || p.position === 'LW' || p.position === 'RW'));
  const d = fill({ LD: 3, RD: 3 }, players.filter((p) => p.position === 'LD' || p.position === 'RD'));
  const goalies = g.G, centers = f.C, lw = f.LW, rw = f.RW, ld = d.LD, rd = d.RD;
  if (goalies.length < 2 || centers.length < 4 || lw.length < 4 || rw.length < 4 || ld.length < 3 || rd.length < 3) {
    throw new Error('autoMatchplan: Kader zu klein für eine vollständige Aufstellung');
  }

  // K-18: Pflichtplätze – günstigster Tausch mit der Bank (deutsche Spieler, die Ausländergrenze bleibt gewahrt)
  if (opts.slots) {
    const sl = opts.slots;
    const rules = { importSlotsGame: opts.importSlotsGame, young: sl.young };
    const ctx = { season: sl.season, nation: opts.countryCode, noCount: sl.noCount };
    const bench = players.filter((p) => !used.has(p.id) && !isImport(p, opts.countryCode));
    repairYoung({ LW: lw, C: centers, RW: rw, LD: ld, RD: rd }, bench, LINEUP.SHARES.standard, (sk) => checkDressed(sk, [], rules, ctx).missing, true, opts.grid, opts.demand);
  }

  const forwards = [...centers, ...lw, ...rw];
  const defense = [...ld, ...rd];
  const byOff = (a: Player, b: Player) => offenseRating(b) - offenseRating(a);
  const byDef = (a: Player, b: Player) => defenseRating(b) - defenseRating(a);
  const ppF = [...forwards].sort(byOff).slice(0, 6);
  const ppD = [...defense].sort(byOff).slice(0, 4);
  const pkF = [...forwards].sort(byDef).slice(0, 4);
  const pkD = [...defense].sort(byDef).slice(0, 4);
  const so = [...forwards]
    .sort((a, b) => weightedSkater(b, W.shootoutShooter) - weightedSkater(a, W.shootoutShooter))
    .slice(0, 5);

  return {
    tactics: opts.tactics ?? { ...DEFAULT_TACTICS },
    forwardLines: [0, 1, 2, 3].map((i) => [lw[i].id, centers[i].id, rw[i].id] as [string, string, string]),
    defensePairs: [0, 1, 2].map((i) => [ld[i].id, rd[i].id] as [string, string]),
    forwardShares: [...LINEUP.SHARES.standard.f],
    defenseShares: [...LINEUP.SHARES.standard.d],
    goalies: [goalies[0].id, goalies[1].id],
    powerPlay: [
      { forwards: ppF.slice(0, 3).map((p) => p.id), defense: ppD.slice(0, 2).map((p) => p.id) },
      { forwards: ppF.slice(3, 6).map((p) => p.id), defense: ppD.slice(2, 4).map((p) => p.id) },
    ],
    penaltyKill: [
      { forwards: pkF.slice(0, 2).map((p) => p.id), defense: pkD.slice(0, 2).map((p) => p.id) },
      { forwards: pkF.slice(2, 4).map((p) => p.id), defense: pkD.slice(2, 4).map((p) => p.id) },
    ],
    shootout: so.map((p) => p.id),
    specialTeams: opts.keep?.specialTeams ?? { ...DEFAULT_SPECIAL_TEAMS },
    matchups: opts.keep?.matchups ?? [],
    rules: opts.keep?.rules ?? defaultRules(),
    captain: opts.keep?.captain ?? null,
  };
}

/**
 * Stärke einer Aufstellung: Stürmer und Verteidiger je nach Eiszeit gewichtet (je mit `skater(p, Position)`), Verteidiger mit Anteil `TEAM_DEF_SHARE`
 * an den Feldspielern, dazu der Torhüter (`goalie(p)`), Anteil `TEAM_GOALIE_SHARE`. Gemeinsame Rechnung für `teamStrength` und `dayStrength`.
 */
function lineupStrength(plan: Matchplan, byId: Map<string, Player>, skater: (p: Player, slot: Position) => number, goalie: (p: Player) => number): number {
  let fSum = 0, fTot = 0, dSum = 0, dTot = 0;
  // Jeder Spieler mit seiner Stärke auf dem Platz (fremde Position kostet, siehe positionFit)
  plan.forwardLines.forEach((line, i) => line.forEach((id, k) => { fSum += skater(byId.get(id)!, F_SLOTS[k]) * plan.forwardShares[i]; fTot += plan.forwardShares[i]; }));
  plan.defensePairs.forEach((pair, i) => pair.forEach((id, k) => { dSum += skater(byId.get(id)!, D_SLOTS[k]) * plan.defenseShares[i]; dTot += plan.defenseShares[i]; }));
  const skaters = (fSum / fTot) * (1 - TEAM_DEF_SHARE) + (dSum / dTot) * TEAM_DEF_SHARE;
  const g = goalie(byId.get(plan.goalies[0])!);
  return skaters * (1 - TEAM_GOALIE_SHARE) + g * TEAM_GOALIE_SHARE;
}

/** Mannschaftsstärke (Durchschnitt der Aufstellung, gewichtet nach Eiszeit), nominell ohne Zustand */
export function teamStrength(plan: Matchplan, byId: Map<string, Player>): number {
  return lineupStrength(plan, byId, slotRating, overall);
}

/**
 * Tagesstärke (P-22 Schritt 9): wie `teamStrength`, aber jeder Spieler mit seiner aktuellen Stärke aus derselben Quelle wie Engine und
 * Anzeige (`effectiveRating`: Feldspieler über den Zustandsfaktor, Torhüter über die Tagesform). Grundlage des gewürfelten Spiels
 * und der Würfeltabelle.
 */
export function dayStrength(plan: Matchplan, byId: Map<string, Player>, demand = 0): number {
  return lineupStrength(plan, byId, (p, slot) => effectiveRating(p, slotRating(p, slot), demand), (p) => effectiveRating(p, overall(p), demand));
}

/**
 * Aufstellung für ein Spiel absichern: Über- und Unterzahlformationen sowie Penaltyschützen dürfen nur
 * Spieler enthalten, die auch in den Reihen stehen (sonst fehlen sie in der Simulation).
 * Fehlende werden durch die passendsten aufgestellten Spieler ersetzt. Unveränderte Pläne bleiben dasselbe Objekt.
 * Sind zu wenige andere da, bleibt ein Spieler aus `noSpecial` in seiner Formation.
 */
export function sanitizePlan(plan: Matchplan, byId: Map<string, Player>, noSpecial?: ReadonlySet<string>): Matchplan {
  const fw = plan.forwardLines.flat(), df = plan.defensePairs.flat();
  const dressed = new Set([...fw, ...df]);
  const units = [...plan.powerPlay, ...plan.penaltyKill];
  // `noSpecial`: aufgestellte Spieler, die heute keine Über- und Unterzahl spielen (dosiert, P-25)
  const special = (id: string) => dressed.has(id) && !noSpecial?.has(id);
  const ok = units.every((u) => [...u.forwards, ...u.defense].every(special)) && plan.shootout.every((id) => dressed.has(id));
  if (ok) return plan;
  // Ersatz nur aus aufgestellten Spielern, die im Kader sind: Ein Abgang, für den es keinen Ersatz gab (`coverPlan`), steht noch in
  // den Reihen, kann aber keine Formation füllen (sonst Absturz beim Sortieren; P-26: aufgefallen bei KI-Vereinen mit zu kleinem Kader)
  const known = (ids: string[]) => ids.filter((id) => byId.has(id) && !noSpecial?.has(id));
  const rate = (f: (p: Player) => number) => (a: string, b: string) => f(byId.get(b)!) - f(byId.get(a)!);
  const fix = (unit: string[], pool: string[], sort: (a: string, b: string) => number) => {
    const inPool = new Set(pool);
    const used = new Set(unit.filter((id) => inPool.has(id)));
    return unit.map((id) => {
      if (inPool.has(id)) return id;
      const rep = pool.filter((x) => !used.has(x)).sort(sort)[0];
      if (rep) used.add(rep);
      return rep ?? id;
    });
  };
  const off = rate(offenseRating), def = rate(defenseRating);
  const shoot = rate((p) => weightedSkater(p, W.shootoutShooter));
  const fwIn = known(fw), dfIn = known(df);
  const so = plan.shootout.filter((id) => dressed.has(id));
  for (const id of [...fwIn].sort(shoot)) if (so.length < plan.shootout.length && !so.includes(id)) so.push(id);
  return {
    ...plan,
    powerPlay: plan.powerPlay.map((u) => ({ forwards: fix(u.forwards, fwIn, off), defense: fix(u.defense, dfIn, off) })),
    penaltyKill: plan.penaltyKill.map((u) => ({ forwards: fix(u.forwards, fwIn, def), defense: fix(u.defense, dfIn, def) })),
    shootout: so,
  };
}
