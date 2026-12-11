/** Leere Statistik-Zeilen für ein Spiel (Mannschaft, Reihe bzw. Verteidigerpaar) – genutzt von K-08 und vom gewürfelten Spiel */
import type { TeamStats, UnitStats } from './engineTypes.ts';

export const emptyTeamStats = (): TeamStats => ({
  goals: 0, shotsOnGoal: 0, shotAttempts: 0, xg: 0, shotsBlocked: 0, shotsMissed: 0, blocks: 0, hits: 0,
  giveaways: 0, takeaways: 0, pim: 0, powerPlays: 0, powerPlayGoals: 0, shortHandedGoals: 0, faceoffsWon: 0,
  breakouts: 0, breakoutsClean: 0, entriesControlled: 0, entriesControlledSuccess: 0, dumpIns: 0,
  dumpInsRecovered: 0, ozoneTime: 0, shotsByPeriod: [],
});
export const emptyUnit = (): UnitStats => ({ toi: 0, corsiFor: 0, corsiAgainst: 0, xgFor: 0, xgAgainst: 0, goalsFor: 0, goalsAgainst: 0, shotsFor: 0, shotsAgainst: 0 });
