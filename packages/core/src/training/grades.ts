/**
 * Spielernoten (L-02): Schulnote 1,0–6,0 in halben Schritten je Spieler und Spiel, wie im Kicker. Reine Funktion aus Spielergebnis und
 * Aufstellung. Liegt in `training`, weil die Form nach dem Spiel an der Note hängt (T-14 S3 P3); Anzeige-Helfer in `media/grades.ts`.
 * Gewichte in config/grades.ts (GRADES). Konzept: Projekt spielernoten.md.
 */
import type { Matchplan, Player, Position } from '@ehm/schema';
import type { MatchResult, PlayerGameStats, Side, UnitStats } from '../base/index.ts';
import { GRADES, type SkaterWeights } from '../config/grades.ts';
import { defenseRating, offenseRating, overall, posGroup } from '../base/index.ts';
import { teamStrength } from '../lineup/index.ts';
import { lineupDefense } from './expectation.ts';

/** Note ×2 als Ganzzahl (2 = 1,0 … 12 = 6,0) – so wird sie gespeichert */
export type Grade2 = number;

/** Torschütze des Siegtors (null bei Penaltyschießen oder ohne Tor-Ereignisse) */
export function winningGoalScorer(res: MatchResult): string | null {
  if (res.decidedIn === 'SO' || res.score[0] === res.score[1]) return null;
  const winner: Side = res.score[0] > res.score[1] ? 0 : 1;
  const needed = res.score[1 - winner] + 1;
  let n = 0;
  for (const e of res.events) {
    if (e.type !== 'goal' || e.team !== winner) continue;
    n++;
    if (n === needed) return e.players?.scorer ?? e.players?.shooter ?? null;
  }
  return null;
}

const share = (f: number, a: number) => (f + a > 0 ? f / (f + a) : 0.5);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Einheit (Sturmreihe bzw. Verteidigerpaar) eines Spielers bei 5-gegen-5 */
function unitOf(plan: Matchplan, lines: UnitStats[], pairs: UnitStats[], id: string): UnitStats | null {
  const li = plan.forwardLines.findIndex((l) => l.includes(id));
  if (li >= 0 && lines[li]) return lines[li];
  const pi = plan.defensePairs.findIndex((l) => l.includes(id));
  if (pi >= 0 && pairs[pi]) return pairs[pi];
  return null;
}

/** Leistungspunkte der Einheit auf dem Eis (CF %, xGF %), nach Stichprobengröße gewichtet */
function onIce(u: UnitStats | null, w: SkaterWeights): number {
  if (!u) return 0;
  const cfRel = clamp01((u.corsiFor + u.corsiAgainst) / GRADES.CORSI_SAMPLE);
  const xgRel = clamp01((u.xgFor + u.xgAgainst) / GRADES.XG_SAMPLE);
  return (share(u.corsiFor, u.corsiAgainst) - 0.5) * w.CF * cfRel + (share(u.xgFor, u.xgAgainst) - 0.5) * w.XGF * xgRel;
}

export interface GradeContext {
  gwg: string | null;
  ppg: Map<string, number>;
  shg: Map<string, number>;
}

function context(res: MatchResult): GradeContext {
  const ppg = new Map<string, number>(), shg = new Map<string, number>();
  for (const e of res.events) {
    if (e.type !== 'goal' || !e.players?.scorer) continue;
    const m = e.result === 'PP' ? ppg : e.result === 'SH' ? shg : null;
    if (m) m.set(e.players.scorer, (m.get(e.players.scorer) ?? 0) + 1);
  }
  return { gwg: winningGoalScorer(res), ppg, shg };
}

/** Leistungspunkte eines Feldspielers (ohne Mannschaftsfaktor) */
export function skaterPoints(s: PlayerGameStats, pos: Position, unit: UnitStats | null, ctx: GradeContext): number {
  const w = posGroup(pos) === 'D' ? GRADES.D : GRADES.F;
  let v = s.goals * w.GOAL + s.assists * w.ASSIST + s.xg * w.IXG + s.shotsOnGoal * w.SOG
    + onIce(unit, w)
    + (pos === 'C' ? (s.faceoffsWon - s.faceoffsLost) * w.FACEOFF : 0)
    + s.takeaways * w.TAKEAWAY - s.giveaways * w.GIVEAWAY + s.blocks * w.BLOCK + s.hits * w.HIT
    + s.plusMinus * w.PLUS_MINUS - s.pim * w.PIM + (s.shToi / 60) * w.SH_MIN
    + (ctx.gwg === s.playerId ? w.GWG : 0) + (ctx.ppg.get(s.playerId) ?? 0) * w.PPG + (ctx.shg.get(s.playerId) ?? 0) * w.SHG;
  // wenig Eiszeit → Note rückt zur Mitte
  v *= GRADES.TOI_FLOOR + (1 - GRADES.TOI_FLOOR) * clamp01(s.toi / w.TOI_FULL);
  return v;
}

/** Leistungspunkte eines Torhüters; xgAgainst = xG der Schüsse, die er abbekommen hat */
export function goaliePoints(s: PlayerGameStats, xgAgainst: number, fullGame: boolean, won: boolean, svBase: number = GRADES.G.SV_BASE): number {
  const g = GRADES.G;
  let v = (xgAgainst - s.goalsAgainst) * g.GSAX;
  if (s.shotsAgainst >= g.MIN_SHOTS) v += (s.saves / s.shotsAgainst - svBase) * g.SV;
  if (won && fullGame && s.goalsAgainst === 0 && s.shotsAgainst >= g.MIN_SHOTS) v += g.SHUTOUT;
  v += Math.max(0, s.shotsAgainst - g.WORK_FROM) * g.WORK;
  return v;
}

/** Note gegen die Erwartung an (T-14 S3 P3, `GRADES.REL.ON`) */
export const gradeRelative = (): boolean => GRADES.REL.ON;

/** Nennwerte eines Spiels für die erwartete Leistung: Spieler, Stärke, Abwehr und Offensive der Feldspieler je Seite (Anzeigepunkte) */
export interface GradeExpect { byId: Map<string, Player>; str: [number, number]; def: [number, number]; off: [number, number] }

/** Nennwerte aus den Aufstellungen des Spiels; undefined, wenn ein Aufgestellter fehlt (dann keine Note gegen die Erwartung) */
export function gradeExpect(plans: [Matchplan, Matchplan], byId: Map<string, Player>): GradeExpect | undefined {
  if (!plans.every((pl) => [...pl.forwardLines.flat(), ...pl.defensePairs.flat(), ...pl.goalies.slice(0, 1)].every((id) => byId.has(id)))) return undefined;
  const skaters = (pl: Matchplan) => [...pl.forwardLines.flat(), ...pl.defensePairs.flat()].map((id) => byId.get(id)).filter((p): p is Player => !!p);
  const off = (xs: Player[]) => (xs.length ? xs.reduce((a, p) => a + offenseRating(p), 0) / xs.length / 10 : 0);
  const sk = plans.map(skaters) as [Player[], Player[]];
  return {
    byId,
    str: [teamStrength(plans[0], byId) / 10, teamStrength(plans[1], byId) / 10],
    def: [lineupDefense(sk[0]), lineupDefense(sk[1])],
    off: [off(sk[0]), off(sk[1])],
  };
}

/** Merkmale der Erwartung (Reihenfolge wie die Gewichte in `GRADES.REL`); null ohne Nennwerte */
export function gradeFeatures(s: PlayerGameStats, pos: Position, ex: GradeExpect): number[] | null {
  const side = s.team, gap = ex.str[side] - ex.str[1 - side];
  if (pos === 'G') return [1, gap];
  const p = ex.byId.get(s.playerId);
  if (!p) return null;
  const h = s.toi / 3600, q = offenseRating(p) / 10 - ex.def[1 - side], qd = defenseRating(p) / 10 - ex.off[1 - side], own = overall(p) / 10 - ex.str[side];
  return [1, h, h * q, h * qd, h * gap, h * own, gap];
}

const dot = (w: readonly number[], f: number[]) => f.reduce((a, x, i) => a + x * (w[i] ?? 0), 0);

/** Leistungspunkte → Note 1,0–6,0 (ungerundet) über die Kurve der Positionsgruppe; `rel` = Kurve der Note gegen die Erwartung */
export function gradeValue(points: number, group: 'F' | 'D' | 'G', rel = false): number {
  const c = rel ? GRADES.REL.CURVE[group] : GRADES.CURVE[group];
  const x = points + c.SHIFT;
  const shift = x > 0 ? c.POS * x ** c.EXP : c.NEG * x;
  return Math.max(1, Math.min(6, (rel ? GRADES.REL.BASE : GRADES.BASE) - shift));
}

/** Leistungspunkte → Note ×2 (2–12) über die Kurve der Positionsgruppe */
export function toGrade2(points: number, group: 'F' | 'D' | 'G', rel = false): Grade2 {
  return Math.round(gradeValue(points, group, rel) * 2);
}

/**
 * Noten aller Spieler eines Spiels (Spieler-ID → Note ×2). Spieler unter MIN_TOI Eiszeit bekommen keine Note,
 * Nachwuchs-Platzhalter (S-16) ebenfalls nicht. `posOf` liefert die Position (unbekannt → keine Note).
 * Mit `ex` (Nennwerte, `gradeExpect`) gegen die Erwartung (`GRADES.REL`), sonst absolut.
 */
export function gradeMatch(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined, ex?: GradeExpect): Record<string, Grade2> {
  const out: Record<string, Grade2> = {};
  for (const [id, v] of Object.entries(gradeValues(res, plans, posOf, ex))) out[id] = Math.round(v * 2);
  return out;
}

/** Noten 1,0–6,0 ungerundet (Form nach dem Spiel, Anzeige rundet auf halbe Noten) */
export function gradeValues(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined, ex?: GradeExpect): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, pts] of Object.entries(gradePoints(res, plans, posOf, ex))) out[id] = gradeValue(pts, posGroup(posOf(id)!), !!ex);
  return out;
}

/** Leistungspunkte aller benoteten Spieler eines Spiels inkl. Mannschaftsfaktor (vor der Umrechnung in Noten; Prüfskript) */
export function gradePoints(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined, ex?: GradeExpect): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, x] of Object.entries(gradeSamples(res, plans, posOf, ex))) out[id] = x.points - (x.features ? dot(GRADES.REL[x.group], x.features) : 0);
  return out;
}

/**
 * Leistungspunkte je Spieler vor Abzug der Erwartung, mit den Merkmalen der Erwartung (nur mit `ex`). Mit `ex` misst der Torhüter gegen
 * seinen Nennwert (`xgaNominal`) statt gegen die xG der Schüsse. Grundlage der Eichung (`scripts/t14/noten-erwartung.ts`).
 */
export function gradeSamples(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined, ex?: GradeExpect): Record<string, { group: 'F' | 'D' | 'G'; points: number; features: number[] | null }> {
  const ctx = context(res);
  const out: Record<string, { group: 'F' | 'D' | 'G'; points: number; features: number[] | null }> = {};
  const diff = res.score[0] - res.score[1];
  const team = (side: Side) => {
    const d = side === 0 ? diff : -diff;
    const t = GRADES.TEAM;
    return d > 0 ? t.WIN : d <= -t.BLOWOUT ? t.BLOWOUT_LOSS : t.LOSS;
  };
  // Torhüter: xG des Gegners anteilig nach Schüssen aufs Tor, die er abbekommen hat
  const sogAgainst = [res.teamStats[1].shotsOnGoal, res.teamStats[0].shotsOnGoal];
  for (const s of res.playerStats) {
    if (s.toi < GRADES.MIN_TOI || s.playerId.startsWith('nw:')) continue;
    const pos = posOf(s.playerId);
    if (!pos) continue;
    const side = s.team;
    let pts: number;
    if (pos === 'G') {
      const won = res.score[side] > res.score[1 - side];
      if (ex) {
        // gegen den eigenen Nennwert: erwartete Gegentore der Engine bei seinem Nennwert, Fangquote gegen die daraus erwartete
        const xga = s.xgaNominal ?? 0;
        pts = goaliePoints(s, xga, s.toi >= 3500, won, s.shotsAgainst > 0 ? 1 - xga / s.shotsAgainst : GRADES.G.SV_BASE);
      } else {
        const oppXg = res.teamStats[1 - side].xg;
        const xga = sogAgainst[side] > 0 ? (oppXg * s.shotsAgainst) / sogAgainst[side] : 0;
        pts = goaliePoints(s, xga, s.toi >= 3500, won);
      }
    } else {
      const ls = res.lineStats[side];
      pts = skaterPoints(s, pos, unitOf(plans[side], ls.lines, ls.pairs, s.playerId), ctx);
    }
    out[s.playerId] = { group: posGroup(pos), points: pts + team(side), features: ex ? gradeFeatures(s, pos, ex) : null };
  }
  return out;
}

