/**
 * Kurzprüfung der Engine K-08 (wie `scout.py`/`stat6.py` im Prototyp): alle Paarungen je Liga und Welt, Heimrecht abwechselnd.
 * Aufruf: pnpm tsx scripts/k08-check.ts [liga=1] [spiele je Paarung=6] ['{"K":0.03}'] [--profil] [--welten 2026,2027]
 * --profil: Kader vorher nach Spielertypen profilieren (wie der Prototyp mit PROFILE_WORLD, für Welten ohne Typen).
 */
import { K08, Rng, profileGoalie, profileSkater, simulateMatch, type MatchInput, type TeamInput } from '@ehm/core';
import { allLeagueTeams, mirrorTeam } from '../packages/sim/src/match/teams.ts';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const level = Number(pos[0] ?? 1), npp = Number(pos[1] ?? 6);
if (pos[2]) Object.assign(K08, JSON.parse(pos[2]));
const seeds = (opt('--welten') ?? '2026,2027,2028,2029').split(',').map(Number);

function profiled(t: TeamInput): TeamInput {
  const used = new Set([...t.plan.forwardLines.flat(), ...t.plan.defensePairs.flat(), ...t.plan.goalies]);
  return {
    ...t, players: t.players.map((p) => {
      if (!used.has(p.id)) return p;
      const rng = new Rng('typ:' + p.id);
      if (p.position === 'G' && p.goalie) return { ...p, goalie: profileGoalie(p.goalie, rng).goalie };
      return { ...p, skater: profileSkater(p.skater, p.position, rng).skater };
    }),
  };
}

const fit = (xs: [number, number][]) => {
  let b = 0;
  for (let it = 0; it < 50; it++) {
    let g = 0, h = 0;
    for (const [x, y] of xs) { const q = 1 / (1 + Math.exp(-b * x)); g += (y - q) * x; h += q * (1 - q) * x * x; }
    b += g / Math.max(h, 1e-9);
  }
  return b;
};

let miss = 0, n = 0, goals = 0, one = 0, big = 0, ge10 = 0, ot = 0, so = 0, home = 0, shots = 0, ppo = 0, ppg = 0, pens = 0, fo = 0, blocks = 0, att = 0, hits = 0, sq = 0;
const xs: [number, number][] = [];
const t0 = Date.now();
for (const seed of seeds) {
  const lg = allLeagueTeams(seed).find((l) => l.level === level)!;
  const teams = lg.teams.map((t) => ({ ...t, input: flag('--profil') ? profiled(t.input) : t.input }));
  for (let i = 0; i < teams.length; i++) for (let j = i + 1; j < teams.length; j++) {
    for (let k = 0; k < npp; k++) {
      const [h, v] = k % 2 === 0 ? [teams[i], teams[j]] : [teams[j], teams[i]];
      const input: MatchInput = { home: h.input, away: h.clubId === v.clubId ? mirrorTeam(v.input) : v.input, seed: `${seed}:${i}:${j}:${k}`, phase: 'regular', format: lg.format, keepEvents: false, homeEdge: h.homeEdge };
      const r = simulateMatch(input);
      const [g0, g1] = r.score;
      n++; goals += g0 + g1; sq += (g0 + g1) ** 2;
      const d = Math.abs(g0 - g1); one += d <= 1 ? 1 : 0; big += d >= 3 ? 1 : 0; ge10 += g0 + g1 >= 10 ? 1 : 0;
      ot += r.decidedIn !== 'REG' ? 1 : 0; so += r.decidedIn === 'SO' ? 1 : 0; home += g0 > g1 ? 1 : 0;
      const ts = r.teamStats;
      shots += (ts[0].shotsOnGoal + ts[1].shotsOnGoal) / 2; ppo += ts[0].powerPlays + ts[1].powerPlays; ppg += ts[0].powerPlayGoals + ts[1].powerPlayGoals;
      pens += (ts[0].pim + ts[1].pim) / 2; fo += ts[0].faceoffsWon + ts[1].faceoffsWon; blocks += (ts[0].blocks + ts[1].blocks) / 2;
      att += (ts[0].shotAttempts + ts[1].shotAttempts) / 2; miss += (ts[0].shotsMissed + ts[1].shotsMissed) / 2; hits += (ts[0].hits + ts[1].hits) / 2;
      xs.push([h.strength - v.strength, g0 > g1 ? 1 : g0 === g1 ? 0.5 : 0]);
    }
  }
}
const beta = fit(xs), p = (k: number) => Math.round(1000 / (1 + Math.exp(-beta * k))) / 10;
const r1 = (x: number) => Math.round(x * 10) / 10;
const mean = goals / n;
console.log(JSON.stringify({
  L: level, n, tore: Math.round(mean * 100) / 100, schuesse: r1(shots / n), versuche: r1(att / n), vorbei: r1(miss / n), einTor: r1(100 * one / n), dreiPlus: r1(100 * big / n), zehnPlus: r1(100 * ge10 / n),
  ot: r1(100 * ot / n), so: r1(100 * so / Math.max(1, ot)), pp: r1(100 * ppg / Math.max(1, ppo)), heim: r1(100 * home / n), p1: p(1), p3: p(3),
  disp: Math.round((sq / n - mean * mean) / mean * 100) / 100, strafminuten: r1(pens / n), bullys: r1(fo / n), blocks: r1(blocks / n), checks: r1(hits / n),
  ms: Math.round((Date.now() - t0) / n * 10) / 10,
}));
