/**
 * Spielernoten (L-02): Schulnote 1,0–6,0 in halben Schritten je Spieler und Spiel, wie im Kicker.
 * Reine Funktion aus Spielergebnis und Aufstellung; rein darstellend (keine Wirkung auf Werte).
 * Gewichte in config/grades.ts (GRADES). Konzept: Projekt spielernoten.md.
 */
import type { Matchplan, Position } from '@ehm/schema';
import type { MatchResult, PlayerGameStats, Side, UnitStats } from '../base/engineTypes.ts';
import { GRADES, type SkaterWeights } from '../config/grades.ts';
import { posGroup } from '../base/positions.ts';
import { winningGoalScorer } from './threeStars.ts';

/** Note ×2 als Ganzzahl (2 = 1,0 … 12 = 6,0) – so wird sie gespeichert */
export type Grade2 = number;

/** Note ×2 → Anzeige „2,5“ */
export const fmtGrade = (g2: number) => (g2 / 2).toFixed(1).replace('.', ',');

/** Notenschnitt aus Summe (×2) und Anzahl → Note (Zahl, eine Nachkommastelle) oder null */
export const avgGrade = (sum2: number | undefined, n: number | undefined): number | null =>
  n ? Math.round((sum2! / n / 2) * 100) / 100 : null;

/** Anzeige eines Schnitts „3,25“ */
export const fmtAvg = (v: number | null) => (v == null ? '–' : v.toFixed(2).replace('.', ','));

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
export function goaliePoints(s: PlayerGameStats, xgAgainst: number, fullGame: boolean, won: boolean): number {
  const g = GRADES.G;
  let v = (xgAgainst - s.goalsAgainst) * g.GSAX;
  if (s.shotsAgainst >= g.MIN_SHOTS) v += (s.saves / s.shotsAgainst - g.SV_BASE) * g.SV;
  if (won && fullGame && s.goalsAgainst === 0 && s.shotsAgainst >= g.MIN_SHOTS) v += g.SHUTOUT;
  v += Math.max(0, s.shotsAgainst - g.WORK_FROM) * g.WORK;
  return v;
}

/** Leistungspunkte → Note ×2 (2–12) über die Kurve der Positionsgruppe */
export function toGrade2(points: number, group: 'F' | 'D' | 'G'): Grade2 {
  const c = GRADES.CURVE[group];
  const x = points + c.SHIFT;
  const shift = x > 0 ? c.POS * x ** c.EXP : c.NEG * x;
  return Math.max(2, Math.min(12, Math.round((GRADES.BASE - shift) * 2)));
}

/**
 * Noten aller Spieler eines Spiels (Spieler-ID → Note ×2). Spieler unter MIN_TOI Eiszeit bekommen keine Note,
 * Nachwuchs-Platzhalter (S-16) ebenfalls nicht. `posOf` liefert die Position (unbekannt → keine Note).
 */
export function gradeMatch(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined): Record<string, Grade2> {
  const out: Record<string, Grade2> = {};
  for (const [id, pts] of Object.entries(gradePoints(res, plans, posOf))) out[id] = toGrade2(pts, posGroup(posOf(id)!));
  return out;
}

/** Leistungspunkte aller benoteten Spieler eines Spiels inkl. Mannschaftsfaktor (vor der Umrechnung in Noten; Prüfskript) */
export function gradePoints(res: MatchResult, plans: [Matchplan, Matchplan], posOf: (id: string) => Position | undefined): Record<string, number> {
  const ctx = context(res);
  const out: Record<string, number> = {};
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
      const oppXg = res.teamStats[1 - side].xg;
      const xga = sogAgainst[side] > 0 ? (oppXg * s.shotsAgainst) / sogAgainst[side] : 0;
      const won = res.score[side] > res.score[1 - side];
      pts = goaliePoints(s, xga, s.toi >= 3500, won);
    } else {
      const ls = res.lineStats[side];
      pts = skaterPoints(s, pos, unitOf(plans[side], ls.lines, ls.pairs, s.playerId), ctx);
    }
    out[s.playerId] = pts + team(side);
  }
  return out;
}

/** Noten nach Seite aufteilen (Speicherform am Spielergebnis) */
export function gradesBySide(res: MatchResult, grades: Record<string, Grade2>): [Record<string, Grade2>, Record<string, Grade2>] {
  const out: [Record<string, Grade2>, Record<string, Grade2>] = [{}, {}];
  for (const s of res.playerStats) if (grades[s.playerId] !== undefined) out[s.team][s.playerId] = grades[s.playerId];
  return out;
}

/** Alle Noten eines gespeicherten Spiels (beide Seiten) als eine Liste */
export const gradesOf = (r: { grades?: [Record<string, number>, Record<string, number>] } | undefined): [string, number, 0 | 1][] =>
  r?.grades ? ([0, 1] as const).flatMap((s) => Object.entries(r.grades![s]).map(([id, g]) => [id, g, s] as [string, number, 0 | 1])) : [];
