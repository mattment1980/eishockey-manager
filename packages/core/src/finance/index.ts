/** Bereich `finance`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  ASSUMPTION_LABEL, type CalcResult, DEFAULT_ASSUMPTIONS, type PlanAssumptions, budgetOverview, defaultAssumptions,
  seasonCalc, seasonOutlook, setSeasonPlan,
} from './budget.ts';
export { type MoneyPlan, accountCover, coverGap, moneyPlan, payDebt, paydownOf, playerBonuses } from './moneyPlan.ts';
export {
  arenaPerGame, costSplits, equipmentPerSeason, expectedMedical, fixedMonth, gamedayCost, medicalMonth, refereePerGame, securityCost,
  socialOf, ticketFee, travelPerGame,
} from './costs.ts';
export { assumedPostRounds, expectedPostRounds, postPlan, roundChance } from './postseason.ts';
export {
  actionShare, baseFill, debtRate, inSeasonCost, creditLine, expectedFrameNext, expectedIncome, expectedOtherCosts, liquidityForecast,
  nextSeasonOutlook, startBalance, payrollOf, securePlayoffs, successRoom, frameUse, restructureTargetPlanned, seasonEndDebt,
} from './forecast.ts';
