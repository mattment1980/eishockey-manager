/**
 * Spiel-Labor: Spiele rechnen und je Spiel einen knappen Datensatz liefern. Ohne Node-APIs.
 * Szenarien:
 *  - `liga`: alle Paarungen einer Ligaebene (innerhalb der Staffel), Heimrecht wie im Spielplan – zeigt, was die Liga als Ganzes
 *    liefert (Tore, klare Siege, Favoriten), und ist die Grundlage der Würfeltabelle.
 *  - `spiegel`: eine Mannschaft gegen ihr Spiegelbild mit abwechselndem Heimrecht – isoliert die Wirkung einer Änderung an
 *    Mannschaft A (Taktik, Fitness, Stärke) oder an einer Stellschraube.
 */
import { simulateMatch, type MatchInput, type MatchResult } from '@ehm/core';
import { fnv } from '../overrides.ts';
import { allLeagueTeams, leagueTeams, mirrorTeam, modTeam, type LabLeague, type TeamMods } from './teams.ts';

/** Datensatz eines Spiels (Reihenfolge der Felder = `F`) */
export type Rec = number[];
export const F = { d: 0, edge: 1, gh: 2, ga: 3, dec: 4, shots: 5, pp: 6, ppg: 7, pim: 8, xg: 9, en: 10, maxGa: 11, goalies: 12, rankH: 13, rankA: 14, aHome: 15 } as const;

function record(res: MatchResult, d: number, edge: number, rankH: number, rankA: number, aHome: number): Rec {
  const [h, a] = res.teamStats;
  const gks = res.playerStats.filter((x) => x.shotsAgainst > 0);
  return [
    d, edge, res.score[0], res.score[1], res.decidedIn === 'REG' ? 0 : res.decidedIn === 'OT' ? 1 : 2,
    h.shotsOnGoal + a.shotsOnGoal, h.powerPlays + a.powerPlays, h.powerPlayGoals + a.powerPlayGoals, h.pim + a.pim,
    Math.round((h.xg + a.xg) * 1000) / 1000, res.emptyNetGoals[0] + res.emptyNetGoals[1],
    Math.max(0, ...gks.map((x) => x.goalsAgainst)), gks.length, rankH, rankA, aHome,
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
  /** Liga: Torhüter-Rotation wie im Saisonbetrieb (Standard an) */
  rotate?: boolean;
  /** fertig gebaute Mannschaften (aus einem `teams`-Job); fehlt es, werden sie am Saisonstart gebaut */
  league?: LabLeague;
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

export function playMatches(job: MatchJob): Rec[] {
  const lg = job.league ?? leagueTeams(job.worldSeed, job.level);
  const order = lg.teams.map((_, i) => i).sort((a, b) => lg.teams[b].strength - lg.teams[a].strength);
  const rank = new Map(order.map((i, r) => [i, r]));
  const out: Rec[] = [];
  const base = { phase: 'regular' as const, format: lg.format, keepEvents: false };
  if (job.scenario === 'liga') {
    const pairs = pairsOf(lg);
    const inputs = lg.teams.map((t) => modTeam(t.input, job.team));
    // wie im Saisonbetrieb: jede Mannschaft beginnt jedes vierte Spiel mit dem Ersatztorhüter
    const backups = lg.teams.map((_, k) => modTeam(inputs[k], { backupGoalie: true }));
    const rotate = job.rotate !== false;
    for (let g = job.from; g < job.from + job.count; g++) {
      const [i, j] = pairs[g % pairs.length];
      const h = lg.teams[i], a = lg.teams[j];
      // Heimvorteil unabhängig vom Ersatztorhüter-Wechsel (g % 4) wählen – sonst fällt „hoher Heimvorteil“ immer mit dem Ersatztorhüter des Heimteams zusammen
      const edge = job.edges?.length ? job.edges[Math.floor(g / 4) % job.edges.length] : h.homeEdge;
      const input: MatchInput = { ...base, home: rotate && g % 4 === 3 ? backups[i] : inputs[i], away: rotate && g % 4 === 1 ? backups[j] : inputs[j], seed: `labor:${job.level}:${job.worldSeed}:${g}`, homeEdge: edge };
      out.push(record(simulateMatch(input), Math.round((h.strength - a.strength) * 100) / 100, edge, rank.get(i)!, rank.get(j)!, -1));
    }
    return out;
  }
  const pick = order[Math.min(order.length - 1, Math.max(0, job.pick ?? Math.floor(order.length / 2)))];
  const t = lg.teams[pick];
  const A = modTeam(t.input, job.team), B = mirrorTeam(t.input);
  for (let g = job.from; g < job.from + job.count; g++) {
    const aHome = g % 2 === 0;
    const edge = job.edges?.length ? job.edges[g % job.edges.length] : t.homeEdge;
    const input: MatchInput = { ...base, home: aHome ? A : B, away: aHome ? B : A, seed: `spiegel:${job.level}:${job.worldSeed}:${g}`, homeEdge: edge };
    out.push(record(simulateMatch(input), 0, edge, 0, 0, aHome ? 1 : 0));
  }
  return out;
}
