import { DEFAULT_TACTICS, DEFAULT_SPECIAL_TEAMS, type Matchplan, type Player, type Position, type Tactics } from '@ehm/schema';
import { defaultRules } from './coaching.ts';
import { overall, offenseRating, defenseRating, weightedSkater, W, slotRating } from './ratings.ts';

export interface LineupOptions {
  /** Ländercode, der als „einheimisch“ gilt (z. B. DE) */
  countryCode: string;
  /** maximale Anzahl Ausländer im Spieltagskader */
  importSlotsGame: number;
  tactics?: Tactics;
  /** bestehende Einstellungen (Special Teams, Matchups, Regeln) übernehmen */
  keep?: Pick<Matchplan, 'specialTeams' | 'matchups' | 'rules'> & { captain?: string | null };
}

export const F_SLOTS = ['LW', 'C', 'RW'] as const satisfies readonly Position[];
export const D_SLOTS = ['LD', 'RD'] as const satisfies readonly Position[];

export const isImport = (p: Player, countryCode: string) => !p.nationalities.includes(countryCode);

/**
 * Automatische Aufstellung (KI-Co-Trainer): beste Spieler je Position,
 * unter Beachtung der Ausländerlizenzen pro Spiel.
 */
export function autoMatchplan(players: Player[], opts: LineupOptions): Matchplan {
  const used = new Set<string>();
  let imports = 0;
  const sorted = [...players].sort((a, b) => overall(b) - overall(a));

  /** Beste Spieler für einen Platz: Stärke dort × Positionsfaktor; `allowed` = in Frage kommende Stammpositionen */
  const take = (slot: Position, allowed: Position[], count: number): Player[] => {
    const out: Player[] = [];
    const pick = (pool: Player[]) => {
      const ranked = pool.map((p) => ({ p, r: slotRating(p, slot) })).sort((a, b) => b.r - a.r);
      for (const { p } of ranked) {
        if (out.length >= count) break;
        if (used.has(p.id)) continue;
        const imp = isImport(p, opts.countryCode);
        if (imp && imports >= opts.importSlotsGame) continue;
        used.add(p.id);
        if (imp) imports++;
        out.push(p);
      }
    };
    pick(sorted.filter((p) => allowed.includes(p.position)));
    // Notfall: beliebige Feldspieler auffüllen (ohne Ausländerlimit zu brechen)
    if (out.length < count) pick(sorted.filter((p) => (slot === 'G') === (p.position === 'G')));
    return out.sort((a, b) => slotRating(b, slot) - slotRating(a, slot));
  };

  const goalies = take('G', ['G'], 2);
  const centers = take('C', ['C'], 4);
  const lw = take('LW', ['LW', 'RW', 'C'], 4);
  const rw = take('RW', ['RW', 'LW', 'C'], 4);
  const ld = take('LD', ['LD', 'RD'], 3);
  const rd = take('RD', ['RD', 'LD'], 3);
  if (goalies.length < 2 || centers.length < 4 || lw.length < 4 || rw.length < 4 || ld.length < 3 || rd.length < 3) {
    throw new Error('autoMatchplan: Kader zu klein für eine vollständige Aufstellung');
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
    forwardShares: [0.34, 0.3, 0.22, 0.14],
    defenseShares: [0.4, 0.34, 0.26],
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

/** Mannschaftsstärke (Durchschnitt der Aufstellung, gewichtet nach Eiszeit) */
export function teamStrength(plan: Matchplan, byId: Map<string, Player>): number {
  let sum = 0, tot = 0;
  // Jeder Spieler mit seiner Stärke auf dem Platz (fremde Position kostet, siehe positionFit)
  plan.forwardLines.forEach((line, i) => line.forEach((id, k) => { sum += slotRating(byId.get(id)!, F_SLOTS[k]) * plan.forwardShares[i]; tot += plan.forwardShares[i]; }));
  plan.defensePairs.forEach((pair, i) => pair.forEach((id, k) => { sum += slotRating(byId.get(id)!, D_SLOTS[k]) * plan.defenseShares[i]; tot += plan.defenseShares[i]; }));
  const skaters = sum / tot;
  const g = overall(byId.get(plan.goalies[0])!);
  return skaters * 0.75 + g * 0.25;
}

/**
 * Aufstellung für ein Spiel absichern: Über- und Unterzahlformationen sowie Penaltyschützen dürfen nur
 * Spieler enthalten, die auch in den Reihen stehen (sonst fehlen sie in der Simulation).
 * Fehlende werden durch die passendsten aufgestellten Spieler ersetzt. Unveränderte Pläne bleiben dasselbe Objekt.
 */
export function sanitizePlan(plan: Matchplan, byId: Map<string, Player>): Matchplan {
  const fw = plan.forwardLines.flat(), df = plan.defensePairs.flat();
  const dressed = new Set([...fw, ...df]);
  const units = [...plan.powerPlay, ...plan.penaltyKill];
  const ok = units.every((u) => [...u.forwards, ...u.defense].every((id) => dressed.has(id))) && plan.shootout.every((id) => dressed.has(id));
  if (ok) return plan;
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
  const so = plan.shootout.filter((id) => dressed.has(id));
  for (const id of [...fw].sort(shoot)) if (so.length < plan.shootout.length && !so.includes(id)) so.push(id);
  return {
    ...plan,
    powerPlay: plan.powerPlay.map((u) => ({ forwards: fix(u.forwards, fw, off), defense: fix(u.defense, df, off) })),
    penaltyKill: plan.penaltyKill.map((u) => ({ forwards: fix(u.forwards, fw, def), defense: fix(u.defense, df, def) })),
    shootout: so,
  };
}
