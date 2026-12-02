/**
 * Spielserien fürs Entwickler-Labor (X-12, Wunsch Matthias 02.12.2026): zwei Vereine n-mal gegeneinander mit bestimmten
 * Stellschrauben – für Sensitivitätsanalysen (Szenario A/B/C oder ein Parameter in Stufen). Ohne Dateizugriff.
 * Jedes Spiel hat einen eigenen Zufallswert; dieselbe Serie mit denselben Werten liefert dasselbe Ergebnis.
 */
import type { Fixture, World } from '@ehm/schema';
import { compOf, homeGameForecast, levelOfClub, matchInputFor, simulateMatch, teamStrength, toDisplay1 } from '@ehm/core';
import { generateWorld } from '../generator.ts';
import { applyParams, type Params } from './params.ts';

export interface SeriesOptions { worldSeed: number; home: string; away: string; games: number; params: Params; neutral?: boolean }
export interface SeriesStats {
  games: number; homeWins: number; awayWins: number; ot: number; so: number;
  goalsHome: number; goalsAway: number; shotsHome: number; shotsAway: number; ge10: number; ga6: number;
  pp: number; ppg: number; diff: Record<string, number>; homeEdge: number;
}

const worlds = new Map<number, World>();
/** Startwelt eines Startwerts (je Worker zwischengespeichert) */
export function labWorld(seed: number): World {
  let w = worlds.get(seed);
  if (!w) { w = generateWorld(seed); worlds.set(seed, w); }
  return w;
}

export interface LabClub { id: string; name: string; level: number; strength: number }
/** Vereine der Startwelt mit Liga und Stärke (Auswahlliste) */
export function labClubs(seed: number): LabClub[] {
  const w = labWorld(seed);
  const byId = new Map(w.players.map((p) => [p.id, p]));
  return w.clubs.filter((c) => c.matchplan).map((c) => ({ id: c.id, name: c.name, level: levelOfClub(w, c.id), strength: toDisplay1(teamStrength(c.matchplan!, byId)) }))
    .sort((a, b) => a.level - b.level || b.strength - a.strength);
}

/** Serie spielen; `onProgress(gespielte Spiele)` */
export function matchSeries(o: SeriesOptions, onProgress?: (done: number) => void): SeriesStats {
  const undo = applyParams(o.params);
  try {
    const w = labWorld(o.worldSeed);
    const comp = compOf(w, o.home)!;
    const tpl = comp.fixtures[0];
    const s: SeriesStats = { games: 0, homeWins: 0, awayWins: 0, ot: 0, so: 0, goalsHome: 0, goalsAway: 0, shotsHome: 0, shotsAway: 0, ge10: 0, ga6: 0, pp: 0, ppg: 0, diff: {}, homeEdge: 0 };
    for (let i = 0; i < o.games; i++) {
      const fixture: Fixture = { ...tpl, id: `labor-${o.home}-${o.away}-${i}`, home: o.home, away: o.away, result: undefined } as Fixture;
      const edge = o.neutral ? 0 : homeGameForecast(w, fixture).homeEdge;
      const r = simulateMatch({ ...matchInputFor(w, fixture), homeEdge: edge, keepEvents: false });
      const [a, b] = r.score;
      s.games++; s.homeEdge += edge;
      if (a > b) s.homeWins++; else s.awayWins++;
      if (r.decidedIn === 'OT') s.ot++;
      if (r.decidedIn === 'SO') s.so++;
      s.goalsHome += a; s.goalsAway += b;
      s.shotsHome += r.teamStats[0].shotsOnGoal; s.shotsAway += r.teamStats[1].shotsOnGoal;
      if (a + b >= 10) s.ge10++;
      if (r.playerStats.some((x) => x.goalsAgainst >= 6)) s.ga6++;
      s.pp += r.teamStats[0].powerPlays + r.teamStats[1].powerPlays;
      s.ppg += r.teamStats[0].powerPlayGoals + r.teamStats[1].powerPlayGoals;
      const d = String(Math.max(-5, Math.min(5, a - b)));
      s.diff[d] = (s.diff[d] ?? 0) + 1;
      if (onProgress && (i % 10 === 9 || i === o.games - 1)) onProgress(i + 1);
    }
    return s;
  } finally {
    undo();
  }
}

/** Kennzahlen einer Serie für die Anzeige; Heimsiege mit 95-%-Bereich (Wilson) */
export function seriesSummary(s: SeriesStats) {
  const n = Math.max(1, s.games);
  const p = s.homeWins / n, z = 1.96;
  const c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
  return {
    homeWinPct: 100 * p, homeWinLo: 100 * (c - h), homeWinHi: 100 * (c + h),
    otPct: (100 * s.ot) / n, soPct: (100 * s.so) / n,
    goals: (s.goalsHome + s.goalsAway) / n, goalsHome: s.goalsHome / n, goalsAway: s.goalsAway / n,
    shots: (s.shotsHome + s.shotsAway) / n, ge10Pct: (100 * s.ge10) / n, ga6Pct: (100 * s.ga6) / n,
    ppPct: s.pp ? (100 * s.ppg) / s.pp : 0, homeEdge: s.homeEdge / n,
  };
}
