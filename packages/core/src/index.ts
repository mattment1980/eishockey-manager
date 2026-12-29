/**
 * @ehm/core – öffentliche Namen der Spiellogik: genau das, was außerhalb von core genutzt wird (data, sim, Oberfläche, Tests, Skripte).
 * Je Bereich ein benannter Export aus dessen index.ts; Stellschrauben als CONFIG und einzelne Namen aus config/, Daten aus content/.
 * Wächter: tests/struktur/architektur.test.ts (kein öffentlicher Name ohne Nutzer außerhalb, kein tiefer Import). (P-10 C)
 */
export { bookRevenue, buildRates, loanRates, plannedEnd, playedLevel, seasonReserve,
  CATEGORY_HINT, CATEGORY_LABEL, EXPENSE, FACES, INCOME, LEGACY_FACES, type LedgerCategory, MIN_STAFF_ROLES,
  type MatchEvent, type MatchInput, type MatchResult, PERK_LABEL, PROBE, PROMISE_LABEL, type PlayerGameStats,
  type ProbeEntry, ROLE_LABEL, type ReplayIce, type ReplayStep, Rng, type Side, type TeamInput, addDays, addNews, ageClass,
  ageOn, aiPriceStrategy, awayMin, boardCharacter, cateringLevelOf, checkDressed, checkPlan, clamp, clubOf, compOf,
  compOfLeague, contractCost, contractSquadOf, contractedTo, daysBetween, dedupeFaces, dedupeRosterFaces, defenseRating,
  dressedSkaterIds, dropsOutNext, effectiveRating, emptyTeamStats, ensureJerseyNumbers, estimate, faceOf, finalPlaceOf,
  fixturesOfClub, fmtK, fmtNum, formatDate, formatMonth, freeFace, gamesInWeek, groupOf, hash01, homeNation, humanClub,
  humanClubIds, humanComp, humanLeague, importSurplus, injuryStatus, isAvailable, isImport, isDefenseman, isHuman, losingStreak, winStreak, kioskAllows,
  knowledgeSd, contractAfterMove, firstYearYouth, endsWithSeason, leagueFor, leagueMoves, nextSeasonContract, waiverEnded, leagueOfClub, leagueShort, leaguesByLevel, leaguesOfLevel, levelOfClub,
  goalName, isRelegated, relegatedClubs, loanPartnerThisSeason, marketAge, mergeTable, mondayOf, moneyScale, monthKey, newFace, nextLeagueOf, offenseRating,
  onOrAfter, overall, partnerShare, patienceLabel, payFactorOf, perkCost, playClubId, playerIndex, isImportDE, policyOf, posGroup,
  positionFit, probe, profileGoalie, profileSkater, revenueOf, riskLabel, roomLevel, rosterCount, rosterOf, rulesOf,
  rulesOfFor, rulesOfLeague, seasonAge, seasonLabel, seasonOfDate, seasonRunning, setComp, setSummer, slotFit, slotRating,
  squadOf, staffOfClub, stance, readiness, stateFactor, coachGrid, estimatedRating, conditionFlags, goalieShift, subLabel, summerClubs, summerOf, talentStars, terminCostsUnit, threeLinesCost, toDisplay,
  toDisplay1, trainingDays, unitsDropped, updateClub, updatePlan, updatePlayer, weekDays, youngClass, hasPatron, p12On, p23On, k22Plan, k22Prices,
  conditioningBase, fitnessOf, freshOf, refFitness, startCondition, stateOf, withFitness, lockerMorale, leagueDemand, fitnessDemand,
} from './base/index.ts';
export {
  type FormCode, type TeamSeasonStats, fixturesOfDay, lastResults, nextFixtureOf, phasedByLevel, postseasonOver,
  postseasonReached, regularDays, regularTable, regularTableOf, roundRobinSchedule, seriesGames, stageLabel, stageName, standings,
  teamSeasonStats,
} from './competition/index.ts';
export {
  type AttrView, CATEGORY, type PlayerView, REGIONS, REGION_LABEL, ROLE_MAIN, type Region, STAFF_ROLE_LABEL, aiMoneyTight,
  CORE_STAFF_ROLES, aiPerceived, askingSalary, businessManager, directorOf, expiringStaff, extendStaff, extendStaffContracts, wantedStaff, EXTRA_ROLES, formatView,
  characterStage, coachRefuses, coachSkill, leagueCoachSkill, coupleToPsyche, hireStaff, initScouting, initialTraits, knownOwn, levelOf, playerView, regionOf, psycheView, type PsycheSeen, playerTraitIds, rollPsyche, releaseStaff, scoutsOf, seenPotential, setStaffLeave,
  severance, sponsorWork, staffDemand, staffLevel, staffQualityAt, staffQualityFor, FIT_ROLES, staffSalary, toggleScoutLeague, traitScore, updateScouting, newImport,
} from './people/index.ts';
export {
  BIZ_LEVEL_LABEL, CITY_SHOP_LABEL, DEPT_LABEL, KIT_LABEL, MEDIA_LABEL, ONLINE_SHOP_LABEL, TRAVEL_LABEL, adminPerSeason,
  airKm, bizOf, businessImage, cityClassOf, equipmentInjury, expectedTravel, fanCarePerSeason, fanMoodShift, gmAmp,
  incidentChance, keeperAmp, marketingCost, marketingFanbase, mediaOwnIncome, mediaTeamCost, officeCostT, priceAnger,
  salesPerSeason, salesSeason, salesSeasonT, securityAfterGame, securityCost, tripOf,
} from './business/index.ts';
export {
  type ApproachChoice, BREADTH_LABEL, type BuildKind, CENTER_LABEL, EQUIPMENT_LABEL, FOCUS_LABEL, HOUSING_LABEL,
  type PoachOffer, RINK_LABEL, TEAM_LABEL, UPGRADES, YOUTH_NOTE_IDS, academyAtStandard, academyCost, academyDegree,
  academyDormant, academyIndices, academyReopenFee, aiStrength, basisStrength, basisYear, belowYouthLicence,
  boardingPlaces, buildReady, buildYouthLeagues, canOfferHousing, checkPromises, decideDueApproaches, dropoutChance,
  ensureBasisLeagues, exceptionalChance, expireTempUps, warnTempUpEnd, fillStrength, youthFillStrength, finishBuilds, finishYouthSeason, focusBlend,
  focusShare, helperFactor, helpersNeeded, indexLabel, initBasis, loanPerYear, meetsStandard, mothballAcademy, nextBuild,
  nextYouthTeam, noteYouth, orderBuild, pendingApproach, playYouthRounds, poachChance, poachTalent, poolPerYear,
  raiseToStandard, realStars, reopenAcademy, resetTried, resolveApproach, rollApproaches, seedTiers, setFocus, setHelpers,
  setHousing, sortRows, standardGraceRunning, standardItems, standardLevelOf, standardPenalty, talentIndex, teamDevFactor,
  tempUp, topTalents, trainingFee, trimAcademyToMin, trimToTarget, u15Bonus, upCount, updateReputation, withAc,
  youthBelowMinimum, youthCoaches, youthFundSettlement, youthLeagueName, youthLeagueOf, youthMinimum, youthPlayers,
  youthRoundDate, youthScouts, youthStars, youthTarget, youthWorkStars,
} from './academy/index.ts';
export {
  D_SLOTS, F_SLOTS, RULE_TEMPLATES, TACTIC_KEY_LABEL, applyShortage, autoMatchplan, bestStrength, captainOf, chooseCaptain,
  climateIssues, coachingCapacity, describeAction, describeCondition, familiarityLabel, familiarityValue, isFillTemp, isTemp,
  lineupOptions, planCheck, pruneChemistry, ruleStrength, sanitizePlan, seedChemistry, seedFamiliarity, slotsOption,
  tacticValueLabel, teamClimate, teamFamiliarity, teamStrength, dayStrength, unitChemistry, updateAfterGames, youngOption,
} from './lineup/index.ts';
export {
  CALM_LABEL, cabinCamps, cabinHubs, cabinMap, type CabinMap, cabinMood, cabinPairs, calmOf, calmTrend, damperOf, relationLabel, relationsSeen, hasTrait, troublemakers, leadershipMood, moraleMiddle, expectedIce, outsidePressure, pairKey, psychFit, psycheRelation, relationOf, streakWear, summerRelations, unclearRoles, updateRelations,
  rollEnvironment, seesRelation,
} from './team/index.ts';
export { drainFactor, gameMorale, scoreEffect, simulateMatch, tankStep, traitShift } from './engine/index.ts';
export {
  type Cond, type EventCategory, HOOKS, MOOD_LABEL, type OutcomeSpec, type Pick, RANDOM_EVENTS, SPONSOR_LABEL, TERMINE, terminActive,
  type TerminDef, type TextSpec, applyEffects, bonusMax, bonusPayout, bonusStance, teamBonusCost, eventCtx, randomDef, terminBlocked, terminDef, terminSlots, wear,
} from './effects/index.ts';
export {
  AUTO_PICK, CAMPS, type DevFactors, FOCUS, INTENSITIES, PLANS, PLAN_GROUPS, type PlanGroup, TRAINING_FOCUS_ORDER,
  type WeekStatus, aboveLeagueCap, answerCampEvent, applyVacationMorale, attrChange, bookCamp, buildTestDay, campAutoBook,
  campBlocked, campCost, campDaysInWeek, campDef, campDefaults, campEventView, campWindow, clearTrainingLog, coachPlan,
  coachPlans, coverInjuries, coverLineup, coverPlan, devCapOfClub, devFactors, developSummer, developSummerPart,
  developSummerStep, fitnessLabel, formLabel, healInjuries, inCamp, individualFor, injuredCount, injuryLabel, isRestPlan,
  lineupIssues, lineupStuck, loadLabel, makeInjury, medicalFactors, nextMatchDate, nextTrainingWeek, overallAt, ovrChange,
  planById, planOf, plansFor, prognosisText, progressRetrain, recoverFitness, recoveryFactor, resetDevRef,
  retrainMonthsLeft, retrainOptions, retrainPace, rosterAverages, runTraining, seedDevRef, setGroupPlan, startCamp,
  startRetrain, suggestPlan, suggestTraining, summerDrive, talentSpeed, trainingDev, updateCondition, weekEffect, expectedGame, lineupDefense, winExpectation, gradeMatch, gradeExpect, gradeSamples, gradeValues, winningGoalScorer,
  weekStatus, withInjury, plannedCampCost,
  conditioningPace, conditioningTarget, stepConditioning, coachLoadPlan, phaseIntensities, plannedPhase, weekPhase,
  rotatePlan, rotationOf, noteRotation, loadWeekNews,
  conditionRisk, medicalRound, rehabCapacity, rehabExtension, rehabStopDate, rehabUsed,
  matchReady,
  freshnessOutlook,
  shortCampBlocked, shortCampCost, shortCampDay, shortCampStrength, diagnosticsCost,
  conditioningView, rehabView,
  LOAD_PHASE_LABEL, loadPlanView, nextShortCampSlot, SHORT_CAMPS, diagnosticsLevel,
} from './training/index.ts';
export {
  BANDS, FAMILIES, type OfferResponse, afterSigning, availability, chargeFee, checkLimits, clauseValue, countingShare,
  credibilityOf, expectedRole, expectedSalary, familyOf, feeAmount, feeDue, feeFor, fillsNeed, firstTalkUntil,
  fourthLineLevel, homegrownDiscount, initSalaryPrices, leagueOutlook, longInjured, marketInfo, marketPlayers, marketPrice,
  BOND_LABEL, bondTarget, initBonds, marketSalary, nextPrices, offerUtility, priceAt, recordDeal, recordOffer, refreshLineup, relegationAgeFactor,
  salaryMarketMonth, salaryOn, segKey, segmentOf, sign, slotAlternative, slotValue, strengthPayFactor, strengthRanking,
  submitOffer, successBonusValue, successChance, youngNeed, abroadYear, dealSignal, dealValue, leaveMarket,
} from './market/index.ts';
export { emptySlots, leagueStrengths, lineTargets, marketSupply, slotCost, strengthForGoal } from './lead/index.ts';
export { bonusCost, forSuccess, loanedPay, nextLeagueWorld, replaceLeavers, signedFor, settleRequests,
} from './club/index.ts';
export { openLeavers, starters } from './lead/index.ts';
export { academySpend, academySteps, youthCeiling } from './club/index.ts';
export { academyCostBuilt, saveOnAcademy } from './academy/index.ts';
export { applyFrame, planClub, planClubs, planPoints, plansToGoal, planRound, finalBids, reviewOffers, replanSeason, spendSurplus, costElsewhere, lineupGain, maxBid, dynastyCost, dynastyReview, titlesOf } from './club/index.ts';
export { decisionDateFor, dropVoided, finalWarnings, firstJointRound, nextDecision, offerReasons, openFinals, ownFinals, tendency, trails, type Tendency, planningStart, playerPriorities, warnFinals } from './market/index.ts';
export {
  BONUS_LABEL, CITY_CLASS_TEXT, FAN_SEGMENTS, FAN_SEGMENT_LABEL, FAN_SEGMENT_TEXT, SLOT, SLOT_ORDER, TYPE, activeDeals,
  creditSponsorTermin, dealOf, dealsAfterMove, ensureSponsors, fanLoyalty, fansOf, locationFactor, loyaltyAfterSeason, loyaltyLabel,
  loyaltyText, makeOffer, marketRating, marketValue, negotiateOffer, offerValue, openSponsorTermine, openTerminDeals,
  renewalFactor, sponsorAnnual, sponsorKickoff, sponsorRelegation, sponsorSummer,
} from './marketing/index.ts';
export {
  ACTIONS, ACTION_HOOKS, ATMOSPHERE_LABEL, COMFORT_HINT, COMFORT_LABEL, FACILITY_HINT, FACILITY_LABEL, type Funding,
  type GameForecast, KIND_LABEL, LEVEL_LABEL, type MothballKey, OWNERSHIP_HINT, OWNERSHIP_LABEL, SIDES, SIDE_LABEL,
  SITE_EVENTS, STAND_LABEL, TIERS, type VenueOption, actionBlocked, actionDef, actionFor, aiRoomsOnLeagueChange,
  aiUpgradeFacility, annuity, attendanceOutlook, attendanceStats, baseDemand, baseDemandOf, blockLabel, buildAt,
  cateringMode, cateringOf, cateringSwitchNow, changePrices, closedShare, dormantLevels, ensureStadium, ensureVenue,
  expectedHomeGame, expectedShopSeason, fanBaseChange, fanBaseline, fansChange, finishVenueBuilds, groundbreakingDate,
  hasGroundbreaking, aiAction, aiCrisisActions, homeGameForecast, layoutBlocks, learnPlanUplift, licenceFine, licenceGrace, logeIncome,
  mothballKeys, mothballVenue, openSeats, openSiteNotices, orderVenueBuild, priceDemandFactor, pricesOf, refPrices,
  reopenFee, reopenVenue, roundPrice, seasonTicketOffer, seatsOf, sellSeasonTickets, setCateringMode, setSeasonTicketTerms,
  siteDay, sitePending, siteProgress, stadiumSignals, startFanBase, totalSeats, venueOptions, venueRental, venueShortfalls,
  venueUpkeep, GROUNDS_PLOTS, plotDef, plotValue, statuePrice, stepMonths, stepPrice, conditionLabel, decayStage, finishGroundsBuilds,
  groundsMonth, groundsOptions, groundsPrestige, groundsUpkeep, renovateCost, GROUNDS_DECAY_IMAGE, type GroundsPlotView,
  groundsTotals, groundsView, decayNews,
} from './arena/index.ts';
export {
  type BackerAction, aiBackerMonth, planFloor, GUIDE_LABEL, LEAD_FEED_EVENTS, TASK_LABEL, askBacker, basePrestige, bidderOf, clubPrestige, prestigeClaimOf, prestigeReview, prestigeStand, seasonValue, backerOptions, contractYears, corpTrustCost, creditLineOf, deriveGuide, finalGoals, goalRanks, groupRoom, horizonValue, initialClaims, leadLog, leadReview, newcomerLead, patronGrant, patronLimits, patronMoodLabel, patronWealth, patronWealthLabel, payFactor, requestRoom, squadTarget, structuralRisk, taskMet, trustResetMonth,
} from './lead/index.ts';
export { planStrength, slotGroup, teamFundLeft } from './lead/index.ts';
export { placeOf } from './arena/index.ts';
export {
  ASSUMPTION_LABEL, DEFAULT_ASSUMPTIONS, type PlanAssumptions, arenaPerGame, budgetOverview, creditLine,
  defaultAssumptions, equipmentPerSeason, expectedMedical, expectedFrameNext, expectedIncome, expectedOtherCosts, fixedMonth,
  debtRate, liquidityForecast, nextSeasonOutlook, seasonOutlook, startBalance, payrollOf, frameUse, restructureTargetPlanned, seasonCalc, seasonEndDebt, setSeasonPlan, accountCover, coverGap, moneyPlan, payDebt, paydownOf, roundChance, successRoom, actionShare, inSeasonCost, assumedPostRounds, expectedPostRounds, postPlan,
} from './finance/index.ts';
export {
  GOALS, applyBoardMeeting, applySeasonReviews, boardNewSeason, boardAfterGames, boardDefaults, boardPackages, checkDropOut, checkUltimatum,
  choosePackage, lastChance, negotiateBoard, openBoardMeeting, seasonReview,
} from './board/index.ts';
export {
  type CombineRow, DISCIPLINES, type Discipline, academyYield, ageTopTalents, aiAssignLoans, aiCoopRound, aiYouthDecisions,
  answerCoop, applyYouthPlans, combineDelta, combineLeaders, combineRiser, combineRows, coopDown, coopSeasonChange, coopUp,
  coopValueForPartner, coopWindowOpen, disciplineFor, endLoansAtSeasonEnd, loanDay, loanEligible, loanProblem, loanedIn,
  loanedOut, longOutYoung, minusGate, offerCoop, partnerProblem, recallFreeUntil, recallLoan, recallProblem, recommend,
  releaseRemainingYouth, runCombine, sendOnLoan, talentReport, trackLoans, youthOf,
} from './youth/index.ts';
export {
  OFFSEASON_PHASES, TOPICS, allStarTeam, answerReview, answerTalk, applyAwardsMorale, applyTalkMorale, archiveSeason, characterYear, clubTitles, inductLegends, updateRecords,
  auctionCandidates, clubHonors, coachTalks, countFanVote, departures, fanVoteNominees, honorFarewell, kickoffReport,
  licenceCheck, offseasonPhase, openExitTalks, phaseDate, promotionOrder, promotionOrderByPoints, reviewLicences, reviewView,
  runAuction, seasonAwards, summerReport, talkDone, talkDrive, talkView, talksReport, topicDef, trainingCamp,
  trainingReport, transferReport, vacation, yearbook,
} from './season/index.ts';
export {
  CATALOG, type CommentaryContext, FEED_IMAGE_POOLS, FEED_POSTS, JERSEYS, MAGAZINE, type MatchPreview, Narrator,
  type PreviewTeam, SUMMER_FEED_EVENTS, type SlowBeat, type Star, answerPress, avgGrade, columnistOf, commentaryContext,
  fmtAvg, fmtGrade, friendlyContext, friendlyPreview, gradesOf, magazineOf, matchPreview, mediaDefaults,
  placeholders, presentJersey, pressQuestions, runFeed, seasonPreview, snapshotRosters, stadiumRubric, summerEcho,
  threeStars, withTempPlayers, youthRubric,
} from './media/index.ts';
export {
  type GemTier, activeSearches, addAgentCall, addSearch, agentDay, aiAcademy, fitAcademies, aiBusinessChoice, aiInvest, aiRestructure, aiVenueSummer, aiGroundsClub, aiGroundsSummer, aiVenueWishes, loanAllowed, missedFans, standLoanSafe, venuePayback, answerAgent, askWaiver, calcSpread, settledValue, checkContractPromises, directorReports, directorWeek, replaceYouth, endContract, endContractFee, emergencyRelease, forcedReleaseFee, investAdviceAll, leagueMean, markReportsSeen, marketAdvance, marketDay, marketTrendWords, matchesSearch, restCost, moveSearch, offerTermination, openAgentCalls, openReports, openRestructuring, payrollFor, perceivedDemand, releaseFee, releasePlayer, relegationDanger, relegationRelease, removeSearch, reserveOf, restructureFailures, restructureStatus, scoutingRound, seasonPriceStep, reviewStages, stageOf, standardTerms, summerSwapRelease, terminationCandidates, terminationChance, tryoutFee, tryoutsEnding, uncoveredNeeds,
  aiClinic, aiLoadWeek, loadBudgetFor, aiCampChoice, aiSummerCamps,
} from './club/index.ts';
export { aiCoachChanges, aiCoachSummer, aiReleaseTroublemakers, coachCandidates, coachCase, troubleCheck } from './club/index.ts';
export {
  type BusinessPatch, COMMANDS, COMMAND_NAMES, type CommandArgs, type CommandName, type MatchPlayer, NOT_YOURS,
  type StadiumPatch, advanceDay, advanceDays, advanceToNextEvent, beginSeason, beginSeasonFinances, closeMonth,
  closeMonthsBetween, coachPlanTests, lineupQuestion, markTerminSeen, matchInputFor, newDecision, nextMatchDay,
  openDecisions, ownsPlayer, ownsStaff, pendingCtx, playDay, playDays, playDueTests, playTest, prepareMatchday,
  aiCaptains, readAwayPost, resolvePending, runCommand, runWeekEvents, scheduleTest, setBusiness, setInjuryPlay,
  setScoutRegion, shortageFor, shortageYouth, testBlocked, testInput, testSlots, ticketPricesLocked, youngRuleFor,
} from './flow/index.ts';
export { PERSONNEL_FEED_EVENTS, fanGoal, goalMid, planAiTermine, psychAdvice, rollLage, updateMoods } from './flow/index.ts';
export { AGENTS } from './config/agents.ts';
export { BOARD, BOARD_T14 } from './config/board.ts';
export { OPERATOR } from './config/business.ts';
export { CAPTAIN_PICK, MORALE, MORALE_MIDDLE } from './config/chemistry.ts';
export { DEV, YOUTH } from './config/development.ts';
export { AI_MONEY, BACKER, DEBT, MARKET_VALUE, PROMOTION } from './config/economy.ts';
export { EVT } from './config/events.ts';
export { GRADES } from './config/grades.ts';
export { INJ } from './config/injuries.ts';
export { K08 } from './config/k08.ts';
export { SQUAD } from './config/lead.ts';
export { FREE_AGENTS, HOMEGROWN_DISCOUNT, PERK_COST, ROLE_LIMIT, SALARY, SALARY_MARKET, STAFF_POOL, STAFF_QUALITY, TARGET, ROSTER_MIN, PROMISE_MORALE } from './config/market.ts';
export { NEWS_GROUP, NEWS_TOPIC, type NewsGroup } from './config/news.ts';
export { DIRECTOR } from './config/scouting.ts';
export { LICENCE, SUMMER, TEST } from './config/season.ts';
export { SPON, SPON_LOYALTY } from './config/sponsors.ts';
export { CATCHMENT, FAN_POTENTIAL, ST } from './config/stadium.ts';
export { INTENSITY } from './config/training.ts';
export { ROOMS, SITE, VENUE } from './config/venue.ts';
export { GROUNDS } from './config/grounds.ts';
export { YOUNG } from './config/young.ts';
export { ACADEMY, BASIS, POACH, YOUTH_FOCUS } from './config/youth.ts';
export { AKTIONEN_SPEC } from './content/events/aktionen.ts';
export { CAMP_SPEC } from './content/events/camp.ts';
export { GESPRAECHE_SPEC } from './content/events/gespraeche.ts';
export { TERMINE_SPEC } from './content/events/termine.ts';
export { ZUFALL_SPEC } from './content/events/zufall.ts';
export { KABINE_SPEC, ZUEGE_SPEC, LAGE_SPEC, PRIVAT_SPEC, PRAEMIE_SPEC } from './content/events/kabine.ts';
export { SCHWERE_SPEC } from './content/events/schwere.ts';
export { PRESSE_SPEC } from './content/events/presse.ts';
export { COND_FIELDS } from './content/magazine/format.ts';
export { MAGAZINE_BLOCKS, MAGAZINE_PARTS } from './content/magazine/index.ts';
export { C as ENGINE_CONSTANTS } from './config/engine.ts';
export * as CONFIG from './config/index.ts';
