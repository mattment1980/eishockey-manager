/**
 * Gewürfeltes Spielergebnis (Simulationsumgebung, Lieferung 4): ersetzt im Welt-Lauf die Engine, wenn nur die Wirtschaft
 * und der Saisonbetrieb interessieren. Sieger und Ergebnis kommen aus der Würfeltabelle (`pnpm simlab eichen`), dazu eine
 * grobe Statistik, damit der Rest des Spieltags unverändert weiterläuft: Eiszeit nach den Anteilen der Reihen (Müdigkeit,
 * Verletzungsrisiko, Scouting), Tore und Vorlagen nach Eiszeit (Moral, Statistik), Schüsse und Paraden des Torhüters.
 * Nicht abgebildet: Taktik, Tagesform, Chemie, Strafen im Einzelnen – wer das untersucht, rechnet mit der Engine.
 */
import { Rng, emptyTeamStats, levelOfClub, teamStrength, threeLinesCost, toDisplay1, type MatchInput, type MatchPlayer, type MatchResult, type PlayerGameStats, type TeamInput, type MatchEvent } from '@ehm/core';
import type { Player } from '@ehm/schema';
import { drawResult, type LevelCalibration } from './curve.ts';

export type Calibration = Record<string, LevelCalibration>;

const line = (playerId: string, team: 0 | 1): PlayerGameStats => ({
  playerId, team, goals: 0, assists: 0, shotsOnGoal: 0, shotAttempts: 0, shotsMissed: 0, shotsBlockedAgainst: 0, blocks: 0, hits: 0, giveaways: 0, takeaways: 0,
  faceoffsWon: 0, faceoffsLost: 0, pim: 0, plusMinus: 0, toi: 0, ppToi: 0, shToi: 0, xg: 0, shotsAgainst: 0, saves: 0, goalsAgainst: 0,
} as PlayerGameStats);

/** Stärke der Aufstellung des Tages in Anzeigepunkten (wie beim Eichen; Ersatzleute für Verletzte zählen mit) */
function strengthOf(t: TeamInput, level: number): number {
  const byId = new Map<string, Player>(t.players.map((p) => [p.id, p]));
  const has = (id: string) => byId.has(id);
  const plan = t.plan;
  if (![...plan.forwardLines.flat(), ...plan.defensePairs.flat(), plan.goalies[0]].every(has)) return NaN;
  // K-18 1m: Das gewürfelte Spiel kennt keine Müdigkeit – jede Sturmreihe ohne Eiszeit kostet den geeichten Abschlag
  return toDisplay1(teamStrength(plan, byId)) - threeLinesCost(plan, level);
}

export function quickResult(input: MatchInput, level: number, cal: Calibration): MatchResult {
  const c = cal[String(level)] ?? cal['3'] ?? Object.values(cal)[0];
  const rng = new Rng(`wurf:${input.seed}`);
  const sh = strengthOf(input.home, level), sa = strengthOf(input.away, level);
  const d = Number.isFinite(sh) && Number.isFinite(sa) ? sh - sa : 0;
  const draw = drawResult(c, d, input.homeEdge ?? 0, rng.next(), rng.next());
  // Playoffs: je nach Format kein Penaltyschießen – dann fällt die Entscheidung in der Verlängerung
  const decidedIn = draw.decidedIn === 'SO' && input.phase === 'playoff' ? 'OT' : draw.decidedIn;
  const score = draw.score;
  const seconds = decidedIn === 'REG' ? 3600 : 3900;
  // Tore aus dem Spiel (das Siegtor eines Penaltyschießens zählt nicht als Spielertor)
  const real: [number, number] = [score[0], score[1]];
  if (decidedIn === 'SO') real[score[0] > score[1] ? 0 : 1] -= 1;

  const stats = new Map<string, PlayerGameStats>();
  const sides = [input.home, input.away];
  const units = sides.map((t, s) => {
    const side = s as 0 | 1;
    type Unit = { ids: string[]; share: number };
    const lines: Unit[] = t.plan.forwardLines.map((ids, i) => ({ ids, share: t.plan.forwardShares[i] ?? 0 })).filter((u) => u.share > 0 && u.ids.length);
    const pairs: Unit[] = t.plan.defensePairs.map((ids, i) => ({ ids, share: t.plan.defenseShares[i] ?? 0 })).filter((u) => u.share > 0 && u.ids.length);
    const fs = lines.reduce((x, u) => x + u.share, 0) || 1, ds = pairs.reduce((x, u) => x + u.share, 0) || 1;
    for (const u of lines) for (const id of u.ids) { const l = line(id, side); l.toi = Math.round((u.share / fs) * seconds); stats.set(id, l); }
    for (const u of pairs) for (const id of u.ids) { const l = line(id, side); l.toi = Math.round((u.share / ds) * seconds); stats.set(id, l); }
    const g = line(t.plan.goalies[0], side); g.toi = seconds; stats.set(g.playerId, g);
    return { lines, pairs, goalie: g };
  });

  const events: MatchEvent[] = [];
  const team = [emptyTeamStats(), emptyTeamStats()];
  const periods: [number, number][] = [[0, 0], [0, 0], [0, 0]];
  if (decidedIn !== 'REG') periods.push([0, 0]);
  for (const s of [0, 1] as const) {
    const u = units[s], o = units[1 - s];
    if (!u.lines.length || !u.pairs.length) continue;
    // Schüsse: Grundwert plus Tore, etwas Streuung
    const shots = Math.max(real[s] + 8, Math.round(26 + real[s] * 1.3 + rng.normal(0, 4)));
    team[s].goals = real[s]; team[s].shotsOnGoal = shots; team[s].shotAttempts = Math.round(shots * 1.75); team[s].xg = Math.round((shots * 0.095) * 100) / 100;
    const pens = Math.max(0, Math.round(rng.normal(3.6, 1.6)));
    team[s].pim = pens * 2; team[1 - s].powerPlays = pens;
    for (let k = 0; k < pens; k++) { const ids = rng.pick(rng.chance(0.6) ? u.lines : u.pairs).ids; stats.get(rng.pick(ids))!.pim += 2; }
    o.goalie.shotsAgainst = shots; o.goalie.goalsAgainst = real[s]; o.goalie.saves = shots - real[s];
    for (let k = 0; k < shots - real[s]; k++) {
      const ids = rng.chance(0.72) ? rng.weighted(u.lines, u.lines.map((x) => x.share)).ids : rng.weighted(u.pairs, u.pairs.map((x) => x.share)).ids;
      stats.get(rng.pick(ids))!.shotsOnGoal++;
    }
    for (let k = 0; k < real[s]; k++) {
      const ln = rng.weighted(u.lines, u.lines.map((x) => x.share)), pr = rng.weighted(u.pairs, u.pairs.map((x) => x.share));
      const on = [...ln.ids, ...pr.ids];
      const scorer = rng.weighted(on, on.map((_, i) => (i < ln.ids.length ? 1 : 0.3)));
      const rest = on.filter((id) => id !== scorer);
      const a1 = rng.chance(0.92) && rest.length ? rng.pick(rest) : undefined;
      const rest2 = rest.filter((id) => id !== a1);
      const a2 = a1 && rng.chance(0.7) && rest2.length ? rng.pick(rest2) : undefined;
      const st = stats.get(scorer)!; st.goals++; st.shotsOnGoal++;
      if (a1) stats.get(a1)!.assists++;
      if (a2) stats.get(a2)!.assists++;
      for (const id of on) stats.get(id)!.plusMinus++;
      const ol = rng.weighted(o.lines.length ? o.lines : u.lines, (o.lines.length ? o.lines : u.lines).map((x) => x.share));
      const op = rng.weighted(o.pairs.length ? o.pairs : u.pairs, (o.pairs.length ? o.pairs : u.pairs).map((x) => x.share));
      if (o.lines.length && o.pairs.length) for (const id of [...ol.ids, ...op.ids]) stats.get(id)!.plusMinus--;
      // das Siegtor einer Verlängerung fällt in der Verlängerung
      const last = decidedIn === 'OT' && score[s] > score[1 - s] && k === real[s] - 1;
      const t = last ? rng.float(3600, 3900) : rng.float(0, 3600);
      const period = Math.min(periods.length, Math.floor(t / 1200) + 1);
      periods[period - 1][s]++;
      events.push({ t, period, clock: t - (period - 1) * 1200, type: 'goal', team: s, strength: '5v5', result: 'EV', players: { scorer, ...(a1 ? { assist1: a1 } : {}), ...(a2 ? { assist2: a2 } : {}) } } as MatchEvent);
    }
  }
  events.sort((a, b) => a.t - b.t);
  return {
    score, decidedIn, periodScores: periods, teamStats: [team[0], team[1]],
    lineStats: [{ lines: [], pairs: [] }, { lines: [], pairs: [] }], playerStats: [...stats.values()], ticker: [], events, rules: [],
    lineMatrix: { toi: [], shotsHome: [], shotsAway: [], goalsHome: [], goalsAway: [] }, emptyNetGoals: [0, 0], synthetic: true,
  } as MatchResult;
}

/** Spielfunktion für den Welt-Lauf: würfelt jedes Spiel aus der Tabelle der Ligaebene */
export const quickPlayer = (cal: Calibration): MatchPlayer => (input, ctx) => quickResult(input, levelOfClub(ctx.world, ctx.fixture.home), cal);
