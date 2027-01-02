/** Bereich `market`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  type OfferResponse, availability, checkLimits, decisionDateFor, firstTalkUntil, longInjured, marketInfo, marketNews, nextDecision,
  STAGES, type Tendency, marketPlayers, refreshLineup, sign, submitOffer, tendency, trails, withdrawOffer,
} from './offers.ts';
export { closeFinal, finalOffer, finalWarnings, firstJointRound, openFinals, ownFinals, warnFinals } from './finalRound.ts';
export { initSalaryPrices, nextPrices, salaryMarketMonth } from './pricing.ts';
export { BANDS, FAMILIES, abroadPrice, familyKey, familyOf, priceAt, priceQ, segKey, segmentOf } from './segments.ts';
export { dealValue, recordDeal, recordOffer } from './stats.ts';
export { abroadYear, dealSignal, leaveMarket, minBasePrice } from './basePrice.ts';
export { feeAmount, feeDue, feeFor } from './trainingFee.ts';
export {
  askFrom, clauseValue, credibilityOf, expectedRole, expectedSalary, homegrownDiscount, leagueOutlook, marketPrice, marketSalary,
  offerUtility, relegationAgeFactor, reservation, salaryOn, strengthPayFactor, strengthRanking, successBonusValue,
  successChance,
} from './valuation.ts';
export { afterSigning, countingShare, fillsNeed, fourthLineLevel, slotAlternative, slotValue, youngNeed } from './youngPlan.ts';
export { BOND_LABEL, bondTarget, initBonds, updateBonds, wantsOut, yearsAtClub } from './bond.ts';
export { offerReasons, playerPriorities } from './offerTalk.ts';
export { planningStart, windowNews } from './window.ts';
export { dropVoided } from './voided.ts';
export { announceFarewells } from './farewell.ts';
