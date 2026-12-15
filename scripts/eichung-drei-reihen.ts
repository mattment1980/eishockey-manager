/**
 * Engine-Eichung „drei gegen vier Sturmreihen“.
 * Die Mannschaftsstärke (`teamStrength`) ist ein nach Eiszeit gewichteter Mittelwert – ohne vierte Reihe steigt er, und das
 * gewürfelte Spiel kennt keine Müdigkeit. Dieses Skript misst mit der Engine, was drei Reihen wirklich kosten, und leitet daraus
 * den Abschlag je fehlender Reihe ab (`YOUNG.LINE_COST`); nach jeder Engine-Änderung neu messen (K-18 1m).
 *
 *   npx tsx scripts/eichung-drei-reihen.ts saison basis|drei [startwert] [saisons]   Saison-Lauf (Fitness, Verletzungen, Punkte der Testvereine)
 *   npx tsx scripts/eichung-drei-reihen.ts spiegel <fitF3> <fitF4> <fitD3> <fitD4> [spiele] [welten]
 *        Mannschaft mit drei Reihen (Fitness wie im Saison-Lauf gemessen) gegen ihr Spiegelbild mit vier Reihen
 *
 * Ergebnis und Herleitung: docs/k18-bauvermerke.md.
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { generateWorld, advanceOffseason } from '@ehm/data';
import { fitnessOf, withFitness, playDay, simulateMatch, sanitizePlan, teamStrength, toDisplay1, levelOfClub, clubOf, type MatchInput, type TeamInput, offseasonPhase } from '@ehm/core';
import type { Matchplan, Player, World } from '@ehm/schema';
import { allLeagueTeams, mirrorTeam } from '../packages/sim/src/match/teams.ts';

/** Aufstellung auf drei Sturmreihen umstellen – Darstellung wie bei Personalnot (`shortage.ts`): 4. Reihe = Kopie der 1., Anteil 0 */
function threeLines(t: TeamInput): TeamInput {
  const plan: Matchplan = structuredClone(t.plan);
  const s = plan.forwardShares.slice(0, 3);
  const sum = s.reduce((a, b) => a + b, 0) || 1;
  plan.forwardShares = [...s.map((x) => x / sum), 0];
  plan.forwardLines[3] = [...plan.forwardLines[0]] as [string, string, string];
  return { ...t, plan: sanitizePlan(plan, new Map(t.players.map((p) => [p.id, p]))) };
}
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const strength = (t: TeamInput) => toDisplay1(teamStrength(t.plan, new Map<string, Player>(t.players.map((p) => [p.id, p]))));

const [mode, ...rest] = process.argv.slice(2);
mkdirSync('sim-ergebnisse/eichung-drei-reihen', { recursive: true });

if (mode === 'saison') {
  const variant = rest[0] ?? 'basis';
  const seed = Number(rest[1] ?? 2026), seasons = Number(rest[2] ?? 2);
  let w: World = generateWorld(seed);
  // Testvereine: je Ligaebene vier Vereine verteilt über die Stärke (fest für beide Läufe)
  const byId0 = new Map(w.players.map((p) => [p.id, p]));
  const test = new Set<string>();
  for (const lv of [1, 2, 3]) {
    const cs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv).sort((a, b) => teamStrength(b.matchplan!, byId0) - teamStrength(a.matchplan!, byId0));
    for (const q of [0.15, 0.4, 0.6, 0.85]) test.add(cs[Math.floor(q * (cs.length - 1))].id);
  }
  type Row = { fitF: number[]; fitD: number[]; pts: number; games: number; inj: number; injDays: number; ts3: number[]; ts4: number[]; level: number };
  const rows: Record<string, Row> = {};
  for (const id of test) rows[id] = { fitF: [], fitD: [], pts: 0, games: 0, inj: 0, injDays: 0, ts3: [], ts4: [], level: levelOfClub(w, id) };
  const play = (input: MatchInput) => {
    const side = (t: TeamInput): TeamInput => {
      if (!test.has(t.clubId)) return t;
      const r = rows[t.clubId];
      const u = variant === 'drei' ? threeLines(t) : t;
      const byId = new Map(u.players.map((p) => [p.id, p]));
      const fw = u.plan.forwardLines.filter((_, i) => u.plan.forwardShares[i] > 0).flat();
      r.fitF.push(mean(fw.map((id) => fitnessOf(byId.get(id)!.condition))));
      r.fitD.push(mean(u.plan.defensePairs.flat().map((id) => fitnessOf(byId.get(id)!.condition))));
      r.ts4.push(strength(t)); r.ts3.push(strength(threeLines(t)));
      return u;
    };
    const res = simulateMatch({ ...input, home: side(input.home), away: side(input.away) });
    const [a, b] = res.score;
    const reg = res.decidedIn === 'REG';
    for (const [id, win] of [[input.home.clubId, a > b], [input.away.clubId, b > a]] as const) {
      if (!test.has(id)) continue;
      rows[id].games++; rows[id].pts += win ? (reg ? 3 : 2) : reg ? 0 : 1;
    }
    return res;
  };
  const t0 = Date.now();
  for (let s = 0; s < seasons; s++) {
    for (let i = 0; i < 400; i++) {
      const before = new Map(w.players.map((p) => [p.id, p.injury?.date]));
      const r = playDay(w, {}, { play });
      if (!Object.keys(r.results).length) break;
      for (const p of r.world.players) {
        if (!p.injury || !p.contract || !test.has(p.contract.clubId) || before.get(p.id) === p.injury.date) continue;
        rows[p.contract.clubId].inj++;
        rows[p.contract.clubId].injDays += Math.round((Date.parse(p.injury.out) - Date.parse(p.injury.date)) / 864e5);
      }
      w = r.world;
    }
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    console.error(`${variant}: Saison ${s + 1} fertig (${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  const out = Object.entries(rows).map(([id, r]) => ({
    club: clubOf(w, id)!.name, level: r.level, games: r.games, ppg: r.pts / r.games, fitF: mean(r.fitF), fitD: mean(r.fitD),
    inj: r.inj / seasons, injDays: r.injDays / seasons, ts3: mean(r.ts3), ts4: mean(r.ts4),
  }));
  writeFileSync(`sim-ergebnisse/eichung-drei-reihen/saison-${variant}-${seed}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out));
} else if (mode === 'spiegel') {
  const [fitF3, fitF4, fitD3, fitD4] = rest.slice(0, 4).map(Number);
  const n = Number(rest[4] ?? 2000), worlds = Number(rest[5] ?? 4);
  const cal = JSON.parse(readFileSync(new URL('../packages/sim/calibration.json', import.meta.url), 'utf8')) as { levels: Record<string, { coef: [number, number, number] }> };
  const setFit = (t: TeamInput, f: number, d: number): TeamInput => {
    const fw = new Set(t.plan.forwardLines.flat()), df = new Set(t.plan.defensePairs.flat());
    return { ...t, players: t.players.map((p) => (fw.has(p.id) ? { ...p, condition: withFitness(p.condition, f) } : df.has(p.id) ? { ...p, condition: withFitness(p.condition, d) } : p)) };
  };
  const res: Record<number, { games: number; winA: number; dts: number[] }> = { 1: { games: 0, winA: 0, dts: [] }, 2: { games: 0, winA: 0, dts: [] }, 3: { games: 0, winA: 0, dts: [] } };
  for (let k = 0; k < worlds; k++) {
    for (const lg of allLeagueTeams(2026 + k, 0)) {
      const order = [...lg.teams].sort((a, b) => b.strength - a.strength);
      // drei Mannschaften je Liga und Welt: stark, mittel, schwach
      for (const q of [0.2, 0.5, 0.8]) {
        const t = order[Math.floor(q * (order.length - 1))];
        const A = setFit(threeLines(t.input), fitF3, fitD3), B = mirrorTeam(setFit(t.input, fitF4, fitD4));
        res[lg.level].dts.push(strength(threeLines(t.input)) - strength(t.input));
        const per = Math.ceil(n / (worlds * 3));
        for (let g = 0; g < per; g++) {
          const aHome = g % 2 === 0;
          const r = simulateMatch({ phase: 'regular', format: lg.format, keepEvents: false, home: aHome ? A : B, away: aHome ? B : A, seed: `k18:${lg.level}:${k}:${t.clubId}:${g}`, homeEdge: t.homeEdge });
          res[lg.level].games++;
          if ((r.score[0] > r.score[1]) === aHome) res[lg.level].winA++;
        }
      }
    }
    console.error(`Welt ${k + 1}/${worlds}`);
  }
  const out = Object.entries(res).map(([lv, r]) => {
    const p = r.winA / r.games, b = cal.levels[lv].coef[1];
    const dEngine = Math.log(p / (1 - p)) / b;
    const se = Math.sqrt(p * (1 - p) / r.games) / (p * (1 - p)) / b;
    const dTs = mean(r.dts);
    return { level: Number(lv), games: r.games, winA: p, dEngine, se, dTeamStrength: dTs, abschlag: dTs - dEngine };
  });
  writeFileSync(`sim-ergebnisse/eichung-drei-reihen/spiegel-${fitF3}-${fitF4}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
} else {
  console.log('Aufruf: npx tsx scripts/eichung-drei-reihen.ts saison basis|drei [startwert] [saisons]  |  spiegel <fitF3> <fitF4> <fitD3> <fitD4> [spiele] [welten]');
}
