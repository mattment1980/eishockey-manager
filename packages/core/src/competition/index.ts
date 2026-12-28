/** Bereich `competition`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { createCompetition, fixturesOfDay, needed, nextFixtureOf, prepareNextDay, regularDays, seriesGames, stageLabel, stageName } from './competition.ts';
export { postseasonOver, postseasonReached } from './postseason.ts';
export { phasedByLevel } from './promotion.ts';
export { type StandingRow, roundRobinSchedule, standings } from './season.ts';
export { type FormCode, type TeamSeasonStats, lastResults, leagueOf, regularTable, regularTableOf, teamSeasonStats } from './standings.ts';
