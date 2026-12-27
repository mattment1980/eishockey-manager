/** Bereich `flow`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { COMMANDS, COMMAND_NAMES, type CommandArgs, type CommandName, NOT_YOURS, ownsPlayer, ownsStaff, runCommand } from './commandList.ts';
export {
  type BusinessPatch, type StadiumPatch, markTerminSeen, readAwayPost, setBusiness, setInjuryPlay,
  setScoutRegion, ticketPricesLocked,
} from './commands.ts';
export { newDecision, openDecisions } from './decisions.ts';
export { beginSeason, beginSeasonFinances, closeMonth, closeMonthsBetween } from './economy.ts';
export { fanGoal, goalMid, pendingCtx, planAiTermine, resolvePending, runWeekEvents, updateMoods } from './eventWeek.ts';
export { psychAdvice } from './psychologist.ts';
export { PERSONNEL_FEED_EVENTS } from './personnel.ts';
export { aiCaptains } from './captainAi.ts';
export {
  type MatchPlayer, advanceDay, advanceDays, advanceToNextEvent, lineupQuestion, matchInputFor, nextMatchDay, playDay,
  playDays, prepareMatchday, shortageFor, shortageYouth, youngRuleFor,
} from './matchday.ts';
export { coachPlanTests, playDueTests, playTest, scheduleTest, testBlocked, testInput, testSlots } from './testGames.ts';
export { rollLage } from './lageEvents.ts';
