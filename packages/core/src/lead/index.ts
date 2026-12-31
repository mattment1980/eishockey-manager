/** Bereich `lead`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  type BackerAction, aiBackerMonth, askBacker, backerOptions, backerSeason, corpTrustCost, patronGrant, patronRelief, patronRoom, payRelief,
  patronLimits, patronMoodLabel, patronWealth, patronWealthLabel,
} from './backers.ts';
export { type Goal, bestRanks, boardGoal, goalOfRank, shiftGoal } from './goal.ts';
export { finalGoals, goalRanks } from './goalRank.ts';
export { LEAD_FEED_EVENTS, leadLog } from './log.ts';
export {
  GUIDE_LABEL, type Guide, bidderOf, contractYears, deriveGuide, groupRoom, inReach, longOut, longOutStarters, planDates, prePlanning,
  noteLeaver, openLeavers, requestRoom, starters, wantsRelegationClause,
} from './squad.ts';
export { creditLineOf, holderShare, newcomerLead, planFloor, stressTest, structuralRisk } from './stress.ts';
export { TASK_LABEL, initialClaims, leadReview, taskMet, trustResetMonth } from './trust.ts';
export { horizonValue } from './value.ts';
export { PLAN_SLOTS, type SeatSupply, assignSlots, fixedPos, seatStrength, seatSupply, balanceSlots, cheapStrength, emptySlots, groupWeights, leagueBest, leagueStrengths, localPrice, markSwaps, marketSupply, type SlotCeiling, lineTargets, planStrength, slotCost, slotGroup, slotShare, strengthForGoal, topPrice } from './slotPlan.ts';
export { basePrestige, clubPrestige, prestigeClaimOf, prestigeQuote, prestigeReview, prestigeStand, seasonValue } from './prestige.ts';
export { fundCost, teamFundLeft } from './teamFund.ts';
