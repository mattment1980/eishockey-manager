/** Bereich `flow`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  type BusinessPatch, type StadiumPatch, markDevReportSeen, markMagazine, markTerminSeen, readAwayPost, setActionSponsor,
  setBusiness, setInjuryPlay, setMatchdayAction, setMatchplan, setScoutRegion, setSponsorPolicy, setStadiumOptions,
  setTermine, setTicketPrices, setTraining, ticketPricesLocked, toggleWatch,
} from './commands.ts';
export { haltCount, openDecisions } from './decisions.ts';
export { beginSeason, beginSeasonFinances, closeMonth, closeMonthsBetween } from './economy.ts';
export { pendingCtx, resolvePending, runWeekEvents } from './eventWeek.ts';
export {
  type MatchPlayer, advanceDay, advanceDays, advanceToNextEvent, lineupQuestion, matchInputFor, nextMatchDay, playDay,
  playDays, prepareMatchday, shortageFor, shortageYouth, youngRuleFor,
} from './matchday.ts';
export { coachPlanTests, playDueTests, playTest, removeTest, scheduleTest, testBlocked, testInput, testSlots } from './testGames.ts';
