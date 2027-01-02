/** Bereich `base`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { injuryStatus, isAvailable } from './availability.ts';
export { addDays, addMonths, daysBetween, formatDate, formatMonth, hash01, monthKey, monthsBetween, nextMonth, onOrAfter } from './calendar.ts';
export { aiPriceStrategy, boardCharacter, patienceLabel, riskLabel, stance } from './character.ts';
export { emptyTeamStats, emptyUnit } from './engineState.ts';
export type {
  EventType, LineMatrix, MatchEvent, MatchInput, MatchReplay, MatchResult, PlayerGameStats, ReplayIce, ReplayStep,
  RuleReport, SceneEntry, ShotLocation, Side, TeamInput, TeamLineStats, TeamStats, TickerLine, UnitStats,
} from './engineTypes.ts';
export { dedupeRosterFaces, fitFace } from './faceFit.ts';
export { FACES, LEGACY_FACES, dedupeFaces, faceOf, freeFace, newFace } from './faces.ts';
export { fmtK, fmtNum, r1, round10k, seasonLabel } from './format.ts';
export { INPUT_MSG, type Refused, fitsSchema, isDay, isInt, isNum, isOneOf, isRecord, refuseInput } from './input.ts';
export { ensureJerseyNumbers } from './jersey.ts';
export { estimate, estimateRelSd, hitChance, knowledgeSd } from './knowledge.ts';
export { PROBE, type ProbeEntry, probe } from './labProbe.ts';
export { plannedEnd, seasonReserve } from './plannedEnd.ts';
export {
  type Rules, compOf, compOfLeague, finalPlaceOf, fixturesOfClub, groupsOf, losingStreak, winStreak, homeNation, humanComp, humanLeague, isImport,
  contractAfterMove, seasonClosed, endsWithSeason, leavesAfter, firstYearYouth, nextSeasonContract, waiverEnded, movesKey, rosterCount, importSurplus, leagueById, leagueFor, leagueMoves, leagueOfClub, leagueShort, leaguesByLevel, leaguesOfLevel,
  levelOfClub, levels, playedLevel, nextLeagueOf, optionFor, optionOpen, settledNext, payFactorOf, ROUND_NAMES, goalName, isRelegated, relegatedClubs, rulesOf, rulesOfFor, rulesOfLeague, seasonRunning,
  setComp, toggleImportRelease,
} from './leagues.ts';
export {
  CATEGORY_HINT, CATEGORY_LABEL, EXPENSE, INCOME, type LedgerCategory, book, bookExpense, bookRevenue, moneyScale, revenueOf,
  splitAmount, subLabel, sumDetails,
} from './ledger.ts';
export { academyRates, buildRates, loanRates } from './loans.ts';
export { loanPartnerThisSeason, loanSalaryShare, partnerShare, seasonClubOf } from './loanStats.ts';
export { hasPatron, humanClub, humanClubIds, isHuman } from './managers.ts';
export { PERK_COST, PERK_LABEL, PROMISE_LABEL, ROLE_LABEL, contractCost, group, isImportDE, perkCost, roleIdx } from './marketLabels.ts';
export { NEWS_MAX, addNews, myNews } from './news.ts';
export { chancePositive, expectedPositive } from './normal.ts';
export { type Flag, type StateInput, blankState, coachGrid, coarsestGrid, conditionFlags, conditioningBase, fitnessOf, freshOf, goalieShift, leagueDemand, fitnessDemand, readiness, refFitness, startCondition, stateFactor, stateOf, tempoOf, withFitness, withFresh } from './playerState.ts';
export { profileGoalie, profileSkater } from './playerTypes.ts';
export { MIN_STAFF_ROLES, policyOf } from './policy.ts';
export { GROUP_POSITIONS, type PosGroup, groupOf, thinnest, isDefensePos, isDefenseman, isForwardPos, posGroup, rolePromiseFor } from './positions.ts';
export {
  W, ageOn, defenseRating, effectiveRating, estimatedRating, offenseRating, overall, positionFit, slotFit, slotRating,
  talentStars, toDisplay, toDisplay1, weightedSkater,
} from './ratings.ts';
export { type Niveau, niveauOf, setNiveau, talentsOn } from './niveau.ts';
export { Rng, clamp } from './rng.ts';
export { EMPTY_SUMMER, setSummer, summerClubOfTalk, summerClubs, summerOf } from './summerState.ts';
export {
  type CheckContext, type CheckRules, type RuleCheck, type YoungSlots, ageClass, checkDressed, checkPlan, dressedSkaterIds,
  dropsOutNext, marketAge, seasonAge, seasonOfDate, threeLinesCost, youngClass,
} from './u23.ts';
export {
  clubOf, contractSquadOf, contractedTo, mergeTable, playClubId, playerIndex, playsFor, rosterOf, squadOf,
  clubsKey, staffOfClub, updateClub, updatePlan, updatePlayer,
} from './update.ts';
export {
  ATHLETIC_ATTRS, amplified, athleticsGain, awayBelowMin, awayEdge, awayMin, cateringLevelOf, comfortImage, kioskAllows,
  kioskLease, kioskWait, lockerMarket, lockerMorale, medicalCostFactor, pressImage, pressMedia, roomAmp, roomLevel,
  vipAction, vipMood, vipSpend,
} from './venueEffects.ts';
export { gameDatesInWeek, gamesInWeek, mondayOf, terminCostsUnit, trainingDays, unitsDropped, weekDays } from './week.ts';
export { p12On } from './p12.ts';
export { fillVars } from './fillVars.ts';
