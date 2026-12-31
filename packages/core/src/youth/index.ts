/** Bereich `youth`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { academyYield } from './academyYield.ts';
export {
  type CombineRow, DISCIPLINES, type Discipline, combineDelta, combineLeaders, combineRiser, combineRows, disciplineFor,
  runCombine, talentReport,
} from './combine.ts';
export {
  aiAssignLoans, aiCoopRound, answerCoop, coopDown, coopSeasonChange, coopUp, coopValueForPartner, coopWindowOpen,
  endLoansAtSeasonEnd, loanDay, loanEligible, loanProblem, loanedIn, loanedOut, longOutYoung, offerCoop, partnerProblem,
  recallFreeUntil, recallLoan, recallProblem, sendOnLoan, trackLoans,
} from './coop.ts';
export { ageTopTalents, applyYouthPlans, fillFromU20, minusGate, recommend } from './plans.ts';
export { aiYouthDecisions, releaseRemainingYouth, releaseYouth, signYouth, youthOf } from './youth.ts';
