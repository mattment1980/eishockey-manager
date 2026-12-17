/**
 * T-12 Engine-Vollprüfung: gemeinsame Teile der Prüfwerkzeuge (ohne Node-APIs, läuft im Worker).
 * Nur Labor: liest die Engine über `@ehm/core`, ändert nichts am Spiel.
 */
import { simulateMatch, type MatchInput, type MatchResult, type TeamInput } from '@ehm/core';
import { applyP3, type P3Mod } from './p3mods.ts';
import { dayStrengthOf, drawState, mirrorTeam, modTeam, type LabLeague, type Spread, type TeamMods } from '@ehm/sim';

/** Zustand im Grundszenario (Spieltag 39, wie P-22-Testprotokoll): Moral, Form, Chemie normal verteilt; Fitness wie nach 39 Spieltagen */
export const BASE_SPREAD: Spread = { morale: [60, 10], form: [50, 12], chemistry: [65, 10] };

/** Datensatz je Spiel – Reihenfolge der Felder = R */
export const R = {
  aSide: 0, gh: 1, ga: 2, dec: 3, sh: 4, sa: 5, pph: 6, ppgh: 7, ppa: 8, ppga: 9, pimh: 10, pima: 11, hitsh: 12, hitsa: 13,
  tankh: 14, tanka: 15, enh: 16, ena: 17, gap: 18, edge: 19, exph: 20, expa: 21,
} as const;
export type Rec = number[];

/** Ø Tankverlust der drei Feldspieler mit der meisten Eiszeit einer Seite */
function tankTop(res: MatchResult, t: TeamInput, side: 0 | 1): number {
  if (!res.tankEnd) return NaN;
  const fit = new Map(t.players.map((p) => [p.id, p.condition.fitness]));
  const sk = res.playerStats.filter((s) => s.team === side && res.tankEnd![s.playerId] !== undefined && fit.has(s.playerId));
  sk.sort((x, y) => y.toi - x.toi);
  const top = sk.slice(0, 3);
  return top.length ? top.reduce((a, s) => a + fit.get(s.playerId)! - res.tankEnd![s.playerId], 0) / top.length : NaN;
}

/** Verletzungs-Exposition einer Seite: Summe Eiszeit der Feldspieler in Spielminuten (Grundlage des Spielrisikos in `gameInjuries`) */
const exposure = (res: MatchResult, t: TeamInput, side: 0 | 1) => {
  const pos = new Map(t.players.map((p) => [p.id, p.position]));
  return res.playerStats.filter((s) => s.team === side && pos.has(s.playerId) && pos.get(s.playerId) !== 'G').reduce((a, s) => a + s.toi, 0) / 60;
};

export function rec(res: MatchResult, input: MatchInput, aSide: number, gap: number): Rec {
  const [h, a] = res.teamStats;
  const r: Rec = new Array(22).fill(0);
  r[R.aSide] = aSide; r[R.gh] = res.score[0]; r[R.ga] = res.score[1]; r[R.dec] = res.decidedIn === 'REG' ? 0 : res.decidedIn === 'OT' ? 1 : 2;
  r[R.sh] = h.shotsOnGoal; r[R.sa] = a.shotsOnGoal; r[R.pph] = h.powerPlays; r[R.ppgh] = h.powerPlayGoals; r[R.ppa] = a.powerPlays; r[R.ppga] = a.powerPlayGoals;
  r[R.pimh] = h.pim; r[R.pima] = a.pim; r[R.hitsh] = h.hits; r[R.hitsa] = a.hits;
  r[R.tankh] = round2(tankTop(res, input.home, 0)); r[R.tanka] = round2(tankTop(res, input.away, 1));
  r[R.enh] = res.emptyNetGoals[0]; r[R.ena] = res.emptyNetGoals[1]; r[R.gap] = round2(gap); r[R.edge] = input.homeEdge ?? NaN;
  r[R.exph] = round2(exposure(res, input.home, 0)); r[R.expa] = round2(exposure(res, input.away, 1));
  return r;
}
const round2 = (x: number) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : x);

/** Faktor auf alle Spielwerte (Feldspieler und Torhüter), der die Nenn-Tagesstärke um `delta` Anzeigepunkte hebt (Bisektion) */
export function factorForDelta(t: TeamInput, delta: number): number {
  if (delta === 0) return 1;
  const s0 = dayStrengthOf(t);
  const at = (f: number) => dayStrengthOf(modTeam(t, { skaters: f, goalies: f })) - s0;
  let lo = delta > 0 ? 1 : 0.3, hi = delta > 0 ? 2.5 : 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m) < delta) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

export interface GamesJob {
  kind: 'games';
  scenario: 'spiegel' | 'liga';
  league: LabLeague;
  salt: string;
  from: number;
  count: number;
  spread?: Spread;
  /** Spiegel: Änderungen an A bzw. B; Liga: an allen */
  team?: TeamMods;
  teamB?: TeamMods;
  /** Spiegel: A um so viele Anzeigepunkte stärker (Faktor auf alle Spielwerte) */
  deltaA?: number;
  /** Spiegel: Index der Mannschaft nach Stärke (Standard Mitte) */
  pick?: number;
  /** Ersatztorhüter-Rotation im Liga-Szenario wie im Saisonbetrieb */
  rotate?: boolean;
  keepEvents?: boolean;
  /** Heimvorteil für alle Spiele fest setzen (Phase 2, Kurve Heimvorteil) */
  edge?: number;
  /** Phase 3: geprüfte Seite je Spiel (gerade Spiele Heim, ungerade Gast) mit Änderung `p3`; Seite steht im Datensatz (aSide) */
  p3side?: boolean;
  p3?: P3Mod;
  /** Phase 4: Änderung am Gegner der geprüften Seite */
  p3opp?: P3Mod;
  /** Phase 3: Spielart (Standard Hauptrunde) */
  phase?: 'regular' | 'playoff';
}

/** Spiele eines Auftrags rechnen; `onGame` nach jedem Spiel (Fortschritt/Zeitgrenze) */
export function playGames(job: GamesJob, onGame?: (g: number) => void, inspect?: (res: MatchResult, input: MatchInput, g: number) => void): Rec[] {
  const lg = job.league;
  const out: Rec[] = [];
  const keepEvents = job.keepEvents ?? false;
  if (job.scenario === 'liga') {
    const pairs: [number, number][] = [];
    lg.teams.forEach((h, i) => lg.teams.forEach((a, j) => { if (i !== j && h.leagueId === a.leagueId) pairs.push([i, j]); }));
    for (let g = job.from; g < job.from + job.count; g++) {
      const [i, j] = pairs[g % pairs.length];
      const bh = job.rotate !== false && g % 4 === 3, ba = job.rotate !== false && g % 4 === 1;
      const prep = (k: number, side: string, backup: boolean) =>
        modTeam(modTeam(drawState(lg.teams[k].input, job.spread && { ...job.spread, seed: 0 }, `${job.salt}:${lg.worldSeed}:${lg.level}:${g}:${side}`), job.team), backup ? { backupGoalie: true } : undefined);
      let home = prep(i, 'h', bh), away = prep(j, 'a', ba);
      const gap = dayStrengthOf(home) - dayStrengthOf(away);
      const side = job.p3side ? g % 2 : -1;
      if (side === 0) { home = applyP3(home, job.p3); away = applyP3(away, job.p3opp); } else if (side === 1) { away = applyP3(away, job.p3); home = applyP3(home, job.p3opp); }
      const input: MatchInput = { home, away, seed: `t12:${job.salt}:liga:${lg.level}:${lg.worldSeed}:${g}`, phase: job.phase ?? 'regular', format: lg.format, keepEvents, homeEdge: job.edge ?? lg.teams[i].homeEdge };
      const res = simulateMatch(input);
      inspect?.(res, input, g);
      out.push([...rec(res, input, side, gap), g]);
      onGame?.(g);
    }
    return out;
  }
  const order = lg.teams.map((_, i) => i).sort((a, b) => lg.teams[b].strength - lg.teams[a].strength);
  const t = lg.teams[order[Math.min(order.length - 1, Math.max(0, job.pick ?? Math.floor(order.length / 2)))]];
  const f = job.deltaA ? factorForDelta(t.input, job.deltaA) : 1;
  const baseA = f !== 1 ? modTeam(t.input, { skaters: f, goalies: f }) : t.input;
  const mirror = mirrorTeam(t.input);
  for (let g = job.from; g < job.from + job.count; g++) {
    const aHome = g % 2 === 0;
    const key = `${job.salt}:${lg.worldSeed}:${lg.level}:${g}`;
    const A = modTeam(drawState(baseA, job.spread && { ...job.spread, seed: 0 }, key + ':A'), job.team);
    const B = modTeam(drawState(mirror, job.spread && { ...job.spread, seed: 0 }, key + ':B'), job.teamB);
    const input: MatchInput = { home: aHome ? A : B, away: aHome ? B : A, seed: `t12:${job.salt}:spiegel:${lg.level}:${lg.worldSeed}:${g}`, phase: 'regular', format: lg.format, keepEvents, homeEdge: job.edge ?? t.homeEdge };
    const res = simulateMatch(input);
    inspect?.(res, input, g);
    out.push(rec(res, input, aHome ? 0 : 1, aHome ? dayStrengthOf(A) - dayStrengthOf(B) : dayStrengthOf(B) - dayStrengthOf(A)));
    onGame?.(g);
  }
  return out;
}

/** FNV-1a 32 Bit über einen Text */
export function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Kern eines Ergebnisses ohne Aufzeichnung (für den Vergleich mit/ohne `keepEvents`) */
export function core(res: MatchResult): unknown {
  const { score, decidedIn, periodScores, teamStats, lineStats, playerStats, shootout, rules, lineMatrix, emptyNetGoals, tankEnd, stateDuels } = res;
  return { score, decidedIn, periodScores, teamStats, lineStats, playerStats, shootout, rules, lineMatrix, emptyNetGoals, tankEnd, stateDuels };
}

/** Prüfregeln der Buchhaltung für ein Spiel; liefert die verletzten Regeln (leer = alles stimmt) */
export function checkBooks(res: MatchResult, input: MatchInput): string[] {
  const bad: string[] = [];
  const fail = (k: string) => bad.push(k);
  const allNums = (o: unknown): boolean => {
    if (typeof o === 'number') return Number.isFinite(o);
    if (Array.isArray(o)) return o.every(allNums);
    if (o && typeof o === 'object') return Object.values(o).every(allNums);
    return true;
  };
  if (!allNums(core(res))) fail('NaN/Unendlich in Statistik');
  const [s0, s1] = res.score;
  if (s0 === s1) fail('kein Sieger');
  if (input.phase === 'playoff' && res.decidedIn === 'SO') fail('Penaltyschießen im Playoff');
  if (res.decidedIn === 'SO' && !res.shootout) fail('SO ohne Penaltyschießen');
  const reg = res.periodScores.slice(0, 3).reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  const all = res.periodScores.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  if (res.decidedIn === 'REG' && (reg[0] === reg[1] || res.periodScores.length !== 3)) fail('REG, aber nach 60 Minuten unentschieden oder mehr als 3 Drittel');
  if (res.decidedIn !== 'REG' && reg[0] !== reg[1]) fail('Verlängerung/SO trotz Entscheidung nach 60 Minuten');
  const so = res.decidedIn === 'SO' ? 1 : 0;
  // Spielstand = Tore aus den Abschnitten (+1 für den Sieger im Penaltyschießen)
  const win = s0 > s1 ? 0 : 1;
  for (const i of [0, 1] as const) {
    const fromPeriods = all[i] + (so && i === win ? 1 : 0);
    if (fromPeriods !== res.score[i]) fail(`Tore Abschnitte ≠ Spielstand (Seite ${i})`);
    const ts = res.teamStats[i];
    const ps = res.playerStats.filter((p) => p.team === i);
    if (ts.goals !== all[i]) fail(`Teamtore ≠ Tore der Abschnitte (Seite ${i})`);
    if (ps.reduce((a, p) => a + p.goals, 0) !== ts.goals) fail(`Summe Torschützen ≠ Teamtore (Seite ${i})`);
    if (ps.reduce((a, p) => a + p.assists, 0) > 2 * ts.goals) fail(`mehr als 2 Vorlagen je Tor (Seite ${i})`);
    if (ts.goals - res.emptyNetGoals[i] > ts.shotsOnGoal) fail(`Tore > Schüsse aufs Tor (Seite ${i})`);
    if (ts.shotsOnGoal > ts.shotAttempts) fail(`Schüsse aufs Tor > Schussversuche (Seite ${i})`);
    if (ps.reduce((a, p) => a + p.shotsOnGoal, 0) !== ts.shotsOnGoal) fail(`Summe Spielerschüsse ≠ Teamschüsse (Seite ${i})`);
    if (ps.reduce((a, p) => a + p.pim, 0) !== ts.pim) fail(`Summe Strafminuten Spieler ≠ Team (Seite ${i})`);
    if (ps.reduce((a, p) => a + p.faceoffsWon, 0) !== ts.faceoffsWon) fail(`Bullys Spieler ≠ Team (Seite ${i})`);
    if (ps.some((p) => p.goals > p.shotsOnGoal)) fail(`Spieler mit mehr Toren als Schüssen (Seite ${i})`);
    // Eine Überzahl kann mehrere Tore bringen: 2+2 zwei, große Strafe (5 Min) beliebig viele – regelgerecht (O-70)
    const oppPens = res.events.filter((e) => e.type === 'penalty' && e.team === 1 - i).map((e) => String((e as { result?: unknown }).result ?? ''));
    if (!oppPens.some((x) => x.includes('5 Min')) && ts.powerPlayGoals > ts.powerPlays + oppPens.filter((x) => x.includes('2+2')).length) fail(`mehr Überzahltore als Überzahlspiele (Seite ${i})`);
    // Torhüter: Paraden + Gegentore = Schüsse gegen; Summe der Gegentore = gegnerische Tore ohne leeres Tor
    const gk = ps.filter((p) => p.shotsAgainst > 0 || p.saves > 0 || p.goalsAgainst > 0);
    if (gk.some((p) => p.saves + p.goalsAgainst !== p.shotsAgainst)) fail(`Torhüter: Paraden + Gegentore ≠ Schüsse (Seite ${i})`);
    const opp = res.teamStats[1 - i];
    if (gk.reduce((a, p) => a + p.goalsAgainst, 0) !== opp.goals - res.emptyNetGoals[1 - i]) fail(`Gegentore Torhüter ≠ gegnerische Tore ohne leeres Tor (Seite ${i})`);
    if (gk.reduce((a, p) => a + p.shotsAgainst, 0) !== opp.shotsOnGoal - res.emptyNetGoals[1 - i]) fail(`Schüsse gegen Torhüter ≠ gegnerische Schüsse aufs Tor ohne leeres Tor (Seite ${i})`);
    // Eiszeit: Spieldauer aus den Abschnitten; Feldspieler zusammen 3–6 auf dem Eis, Torhüter höchstens Spieldauer
    const ot = input.phase === 'playoff' ? input.format.playoffOvertime.minutes : input.format.regularOvertime.minutes;
    const max = 3600 + Math.max(0, res.periodScores.length - 3) * ot * 60;
    const sk = ps.filter((p) => !gk.includes(p)).reduce((a, p) => a + p.toi, 0);
    if (sk < 3 * 3600 - 1 || sk > 6 * max + 1) fail(`Eiszeit Feldspieler außerhalb 3 × 60 min bis 6 × Spieldauer (Seite ${i})`);
    const over = gk.reduce((a, p) => a + p.toi, 0) - max;
    // Torhüter-Eiszeit folgt der Spieluhr; liegt sie über der Sollspieldauer, ist die Uhr über das Ende hinausgelaufen (nur Seite 0 zählen, gleiche Uhr)
    if (i === 0 && over > 0) fail(over <= 10 ? `Uhr läuft über das Spielende (1–10 s)` : `Uhr läuft über das Spielende (mehr als 10 s)`);
  }
  if (res.tankEnd && Object.values(res.tankEnd).some((v) => !(v >= 0 && v <= 100))) fail('Tank außerhalb 0–100');
  if (input.keepEvents !== false && res.events.length) {
    for (const i of [0, 1] as const) {
      const ev = res.events.filter((e) => e.team === i && e.type === 'goal').length;
      if (ev !== res.teamStats[i].goals) fail(`Tor-Ereignisse ≠ Teamtore (Seite ${i})`);
    }
    const ts = res.events.map((e) => e.t);
    if (ts.some((t, k) => k && t < ts[k - 1])) fail('Ereignisse nicht zeitlich geordnet');
  }
  return bad;
}

export { mirrorTeam, modTeam, drawState, dayStrengthOf };
