/** Bereich `club`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { academySpend, academySteps, aiAcademy, youthCeiling } from './academyAi.ts';
export {
  type GemTier, addAgentCall, agentDay, answerAgent, leagueMean, markTryoutSeen, openAgentCalls, tryoutFee, tryoutsEnding,
} from './agents.ts';
export { aiBusinessChoice } from './businessAi.ts';
export { aiClinic, aiLoadWeek, loadBudgetFor } from './loadAi.ts';
export { aiCampChoice, aiSummerCamps } from './campAi.ts';
export {
  activeSearches, addSearch, directorReports, directorWeek, markReportsSeen, matchesSearch, moveSearch, openReports,
  removeSearch, scoutingRound, uncoveredNeeds, updateSearch,
} from './director.ts';
export { emergencyRelease, forcedReleaseFee, relegationRelease, reviewStages, stageOf } from './leadEscalation.ts';
export { endContract, endContractFee } from './endContract.ts';
export { settledValue } from './settled.ts';
export { aiInvest, investAdviceAll } from './leadInvest.ts';
export { replanGuide } from './leadPoints.ts';
export { calcSpread, marketTrendWords, perceivedDemand } from './leadView.ts';
export { checkContractPromises, marketAdvance, marketDay } from './marketAi.ts';
export { relegationDanger, standardTerms } from './terms.ts';
export { bonusCost, loanedPay, signedFor } from './squadPlan.ts';
export { replaceYouth } from './replaceYouth.ts';
export { forSuccess } from './terms.ts';
export { replaceLeavers } from './leavers.ts';
export { releaseFee, releasePlayer, restCost } from './marketRelease.ts';
export { aiCoverMinimum, mayReleaseAuto } from './squadMinimum.ts';
export { askWaiver, crisisWaiver, reserveOf, savingsProgram } from './rescue.ts';
export {
  aiRestructure, offerTermination, openRestructuring, payrollFor, restructureFailures, restructureStatus,
  terminationCandidates, terminationChance,
} from './restructuring.ts';
export { newStadiumSeason, seasonPriceStep } from './stadiumPricing.ts';
export { aiVenueSummer, aiVenueWishes, loanAllowed, missedFans, standLoanSafe, venuePayback } from './venueAi.ts';
export { aiGroundsClub } from './groundsAi.ts';
export { aiCoachChanges, aiCoachSummer, coachCandidates, coachCase } from './coachChange.ts';
export { aiReleaseTroublemakers, protectedTop, troubleCheck } from './troubleRelease.ts';
export { finalBids, planRound, reviewOffers } from './planMarket.ts';
export { applyFrame, nextLeagueWorld, planClub, planClubs, planPoints, plansToGoal, replanSeason } from './clubPlan.ts';
export { costElsewhere, lineupGain, maxBid } from './bid.ts';
export { type PlanB, bidLimit, bidRoom, financialPower, roomPay, surcharge } from './bidLimit.ts';
export { spendSurplus } from './surplus.ts';
export { dynastyCost, dynastyReview, titlesOf } from './dynasty.ts';
export { settleRequests } from './requests.ts';
