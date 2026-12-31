/** Bereich `academy`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  BREADTH_LABEL, type BuildKind, CENTER_LABEL, EQUIPMENT_LABEL, FOCUS_LABEL, HOUSING_LABEL, RINK_LABEL, TEAM_LABEL,
  YOUTH_NOTE_IDS, academyCost, academyCostBuilt, academyDormant, academyIndices, academyReopenFee, basisStrength, basisYear, buildReady,
  backToYouth, coachOf, dropoutChance, exceptionalChance, expireTempUps, extendUp, warnTempUpEnd, finishBuilds, focusBlend, focusShare, helperFactor,
  helpersNeeded, indexLabel, initBasis, loanPerYear, mothballAcademy, nextBuild, nextYouthTeam, noteYouth, orderBuild,
  poolPerYear, reopenAcademy, sendDown, setBreadth, setEquipment, setFocus, setHelpers, setHousing, setYouthKeep,
  talentIndex, teamDevFactor, tempUp, u15Bonus, upCount, updateReputation, youthAge, youthBelowMinimum, youthCoaches,
  youthDevFactors, youthMinimum, youthPlayers, youthScouts, youthStars, youthTarget,
} from './academy.ts';
export {
  HOUSING, UPGRADES, academyAtStandard, aiStrength, keepStandard, raiseToStandard, saveOnAcademy, trimAcademyToMin, trimToTarget, withAc,
} from './equipment.ts';
export { academyDegree, countsYoungToi, expectedYouthFund, sampleYouthWork, youthFundSettlement, youthWorkStars } from './youthFund.ts';
export {
  buildYouthLeagues, ensureBasisLeagues, finishYouthSeason, playYouthRounds, seedTiers, sortRows, youthLeagueName,
  youthLeagueOf, youthRoundDate,
} from './youthLeague.ts';
export {
  type ApproachChoice, type PoachOffer, boardingPlaces, canOfferHousing, checkPromises, decideDueApproaches,
  pendingApproach, poachChance, poachTalent, realStars, resetTried, resolveApproach, rollApproaches, topTalents,
  trainingFee, youthPoachTick,
} from './youthPoach.ts';
export {
  belowYouthLicence, fillStrength, meetsStandard, standardGraceRunning, standardItems, standardLevelOf, standardPenalty, youthFillStrength,
} from './youthStandard.ts';
