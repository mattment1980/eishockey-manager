/**
 * Spiel-Labor: Spiele rechnen und je Spiel einen knappen Datensatz liefern. Ohne Node-APIs.
 * Szenarien:
 *  - `liga`: alle Paarungen einer Ligaebene (innerhalb der Staffel), Heimrecht wie im Spielplan – zeigt, was die Liga als Ganzes
 *    liefert (Tore, klare Siege, Favoriten), und ist die Grundlage der Würfeltabelle.
 *  - `spiegel`: eine Mannschaft gegen ihr Spiegelbild mit abwechselndem Heimrecht – isoliert die Wirkung einer Änderung an
 *    Mannschaft A (Taktik, Fitness, Stärke) oder an einer Stellschraube.
 */
import { CONFIG, fitnessOf, simulateMatch, type MatchInput, type MatchResult, type TeamInput } from '@ehm/core';
import { fnv } from '../overrides.ts';
import { allLeagueTeams, dayStrengthOf, drawState, leagueTeams, mirrorTeam, modTeam, neutralLeague, type LabLeague, type Spread, type TeamMods } from './teams.ts';

/** Datensatz eines Spiels (Reihenfolge der Felder = `F`) */
export type Rec = number[];
export const F = {
  d: 0, edge: 1, gh: 2, ga: 3, dec: 4, shots: 5, pp: 6, ppg: 7, pim: 8, xg: 9, en: 10, maxGa: 11, goalies: 12, rankH: 13, rankA: 14, aHome: 15,
  // P-22 (Bauanleitung Schritt 6); „betrachtete Seiten“ = Mannschaft A im Spiegel, beide Mannschaften in der Liga
  /** betrachtete Seiten, die mit 2+ Toren zurücklagen, und davon gewonnen */
  trail2: 16, win2: 17,
  /** Tordifferenz je Drittel aus Sicht von A (Spiegel) bzw. Heim (Liga) */
  pd1: 18, pd2: 19, pd3: 20,
  /** nach 40 Minuten lag jemand zurück (1/0) und dessen Tordifferenz im Schlussdrittel */
  t3has: 21, t3d: 22,
  /** Tankverlust am Spielende (Fitness vor dem Spiel − Tank): Ø der drei Feldspieler mit der meisten Eiszeit bzw. der vierten Sturmreihe (NaN ohne P-22) */
  tankTop: 23, tank4: 24,
  /** Duelle im Angriff, davon vom Zustand entschieden (beide 0 ohne P-22) */
  sdec: 25, stot: 26,
} as const;

/** Tankverlust der betrachteten Mannschaften: Ø Top-3-Eiszeit und Ø vierte Sturmreihe */
function tankLoss(res: MatchResult, teams: TeamInput[]): [number, number] {
  if (!res.tankEnd) return [NaN, NaN];
  const toi = new Map(res.playerStats.map((p) => [p.playerId, p.toi]));
  const top: number[] = [], four: number[] = [];
  for (const t of teams) {
    const fit = new Map(t.players.map((p) => [p.id, fitnessOf(p.condition)]));
    const loss = (id: string) => fit.get(id)! - res.tankEnd![id];
    const sk = [...t.plan.forwardLines.flat(), ...t.plan.defensePairs.flat()].filter((id) => res.tankEnd![id] !== undefined);
    sk.sort((x, y) => (toi.get(y) ?? 0) - (toi.get(x) ?? 0));
    top.push(...sk.slice(0, 3).map(loss));
    four.push(...(t.plan.forwardLines[3] ?? []).filter((id) => res.tankEnd![id] !== undefined).map(loss));
  }
  const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);
  return [Math.round(avg(top) * 100) / 100, Math.round(avg(four) * 100) / 100];
}

/** Lag `side` irgendwann mit 2+ Toren zurück? (aus der Torfolge) */
function trailed2(res: MatchResult, side: 0 | 1): boolean {
  const sc = [0, 0];
  for (const e of res.events) {
    if (e.type !== 'goal') continue;
    sc[e.team]++;
    if (sc[1 - side] - sc[side] >= 2) return true;
  }
  return false;
}

/** `sides`: betrachtete Seiten (0 = Heim); `persp`: Sicht der Drittel-Differenzen (0 = Heim, 1 = Gast); `teams`: Eingaben der betrachteten Seiten */
function record(res: MatchResult, d: number, edge: number, rankH: number, rankA: number, aHome: number, sides: (0 | 1)[], persp: 0 | 1, teams: TeamInput[]): Rec {
  const [h, a] = res.teamStats;
  const gks = res.playerStats.filter((x) => x.shotsAgainst > 0);
  const winner = res.score[0] > res.score[1] ? 0 : 1;
  let trail = 0, won = 0;
  for (const s of sides) if (trailed2(res, s)) { trail++; if (winner === s) won++; }
  const ps = res.periodScores;
  const pd = (i: number) => (ps[i] ? (persp === 0 ? ps[i][0] - ps[i][1] : ps[i][1] - ps[i][0]) : 0);
  const after2 = ps.length >= 2 ? (ps[0][0] + ps[1][0]) - (ps[0][1] + ps[1][1]) : 0;
  const third = ps[2] ? ps[2][0] - ps[2][1] : 0;
  const [tankTop, tank4] = tankLoss(res, teams);
  const sdu = res.stateDuels ?? [0, 0];
  return [
    d, edge, res.score[0], res.score[1], res.decidedIn === 'REG' ? 0 : res.decidedIn === 'OT' ? 1 : 2,
    h.shotsOnGoal + a.shotsOnGoal, h.powerPlays + a.powerPlays, h.powerPlayGoals + a.powerPlayGoals, h.pim + a.pim,
    Math.round((h.xg + a.xg) * 1000) / 1000, res.emptyNetGoals[0] + res.emptyNetGoals[1],
    Math.max(0, ...gks.map((x) => x.goalsAgainst)), gks.length, rankH, rankA, aHome,
    trail, won, pd(0), pd(1), pd(2), after2 !== 0 ? 1 : 0, after2 < 0 ? third : after2 > 0 ? -third : 0, tankTop, tank4, sdu[0], sdu[1],
  ];
}

export interface MatchJob {
  kind: 'spiel';
  scenario: 'liga' | 'spiegel';
  level: number;
  worldSeed: number;
  /** Spiele [from, from + count) dieser Welt */
  from: number; count: number;
  /** Heimvorteil statt des echten: Werte reihum (für die Würfeltabelle) */
  edges?: number[];
  /** Änderungen an Mannschaft A (Spiegel) bzw. an allen Mannschaften (Liga); Spiegel: welcher Verein (Rang nach Stärke, 0 = stärkster; Standard: Mitte) */
  team?: TeamMods; pick?: number;
  /** P-22: Änderungen an Mannschaft B im Spiegel (nicht im Liga-Szenario) */
  teamB?: TeamMods;
  /** P-22: Zustand je Spiel normal verteilt ziehen (alle Mannschaften gleich; vor `team`/`teamB`, die einzelne Werte danach setzen können) */
  spread?: Spread;
  /** P-22 Schritt 9: Stärkeabstand `d` aus der Tagesstärke der tatsächlich aufgestellten Mannschaften (Eichen der Würfeltabelle) statt nominell */
  dayGap?: boolean;
  /** Liga: Torhüter-Rotation wie im Saisonbetrieb (Standard an) */
  rotate?: boolean;
  /** fertig gebaute Mannschaften (aus einem `teams`-Job); fehlt es, werden sie am Saisonstart gebaut */
  league?: LabLeague;
  /** P-27 V10: neutraler Zustand (`neutralLeague`); ein `spread` entfällt dann, Änderungen `team`/`teamB` gelten danach */
  neutral?: boolean;
}

/** Mannschaften aller Ligaebenen einer Welt bauen (einmal je Welt und Variante, dann an die Spiel-Jobs weitergeben) */
export interface TeamsJob { kind: 'teams'; worldSeed: number; day: number }
export const buildTeams = (job: TeamsJob): LabLeague[] => allLeagueTeams(job.worldSeed, job.day);

/** Paarungen einer Liga: alle Heim/Gast-Kombinationen innerhalb jeder Staffel, fest gemischt */
function pairsOf(lg: LabLeague): [number, number][] {
  const out: [number, number, string][] = [];
  lg.teams.forEach((h, i) => lg.teams.forEach((a, j) => { if (i !== j && h.leagueId === a.leagueId) out.push([i, j, fnv(`${lg.worldSeed}:${h.clubId}:${a.clubId}`)]); }));
  out.sort((x, y) => (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0));
  return out.map(([i, j]) => [i, j]);
}

export function playMatches(job0: MatchJob): Rec[] {
  const job = job0.neutral ? { ...job0, spread: undefined } : job0;
  const lg0 = job.league ?? leagueTeams(job.worldSeed, job.level);
  const lg = job.neutral ? neutralLeague(lg0) : lg0;
  const order = lg.teams.map((_, i) => i).sort((a, b) => lg.teams[b].strength - lg.teams[a].strength);
  const rank = new Map(order.map((i, r) => [i, r]));
  const out: Rec[] = [];
  const base = { phase: 'regular' as const, format: lg.format, keepEvents: false };
  if (job.scenario === 'liga') {
    const pairs = pairsOf(lg);
    if (job.teamB) throw new Error('$teamB gibt es nur im Spiegel-Szenario');
    const inputs = lg.teams.map((t) => modTeam(t.input, job.team));
    // wie im Saisonbetrieb: jede Mannschaft beginnt jedes so vielte Spiel mit dem Ersatztorhüter
    const backups = lg.teams.map((_, k) => modTeam(inputs[k], { backupGoalie: true }));
    const every = CONFIG.LOAD.BACKUP_EVERY, rotate = job.rotate !== false && every > 0;
    // P-22: normal verteilter Zustand je Spiel und Mannschaft (gezogen vor den Änderungen `team`)
    const drawn = (k: number, g: number, backup: boolean) => modTeam(modTeam(drawState(lg.teams[k].input, job.spread, `${job.worldSeed}:${job.level}:${g}:${k}`), job.team), backup ? { backupGoalie: true } : undefined);
    for (let g = job.from; g < job.from + job.count; g++) {
      const [i, j] = pairs[g % pairs.length];
      const h = lg.teams[i], a = lg.teams[j];
      // Heimvorteil unabhängig vom Ersatztorhüter-Wechsel (g % every) wählen – sonst fällt „hoher Heimvorteil“ immer mit dem Ersatztorhüter des Heimteams zusammen
      const edge = job.edges?.length ? job.edges[Math.floor(g / Math.max(1, every)) % job.edges.length] : h.homeEdge;
      const bh = rotate && g % every === every - 1, ba = rotate && g % every === 1;
      const home = job.spread ? drawn(i, g, bh) : bh ? backups[i] : inputs[i];
      const away = job.spread ? drawn(j, g, ba) : ba ? backups[j] : inputs[j];
      const input: MatchInput = { ...base, home, away, seed: `labor:${job.level}:${job.worldSeed}:${g}`, homeEdge: edge };
      const gap = job.dayGap ? dayStrengthOf(home) - dayStrengthOf(away) : h.strength - a.strength;
      out.push(record(simulateMatch(input), Math.round(gap * 100) / 100, edge, rank.get(i)!, rank.get(j)!, -1, [0, 1], 0, [home, away]));
    }
    return out;
  }
  const pick = order[Math.min(order.length - 1, Math.max(0, job.pick ?? Math.floor(order.length / 2)))];
  const t = lg.teams[pick];
  const mirror = mirrorTeam(t.input);
  const A0 = modTeam(t.input, job.team), B0 = modTeam(mirror, job.teamB);
  for (let g = job.from; g < job.from + job.count; g++) {
    const aHome = g % 2 === 0;
    const edge = job.edges?.length ? job.edges[g % job.edges.length] : t.homeEdge;
    const key = `${job.worldSeed}:${job.level}:${g}`;
    const A = job.spread ? modTeam(drawState(t.input, job.spread, key + ':A'), job.team) : A0;
    const B = job.spread ? modTeam(drawState(mirror, job.spread, key + ':B'), job.teamB) : B0;
    const input: MatchInput = { ...base, home: aHome ? A : B, away: aHome ? B : A, seed: `spiegel:${job.level}:${job.worldSeed}:${g}`, homeEdge: edge };
    const aSide = aHome ? 0 : 1;
    out.push(record(simulateMatch(input), 0, edge, 0, 0, aHome ? 1 : 0, [aSide], aSide, [A]));
  }
  return out;
}
