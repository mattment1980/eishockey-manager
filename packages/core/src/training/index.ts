/** Bereich `training`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  CAMPS, answerCampEvent, bookCamp, campAutoBook, campBlocked, campImpact, campCost, campDaysInWeek, campDef, campDefaults,
  campEventView, campWindow, plannedCampCost, inCamp, startCamp,
  SHORT_CAMPS, bookShortCamp, cancelShortCamp, nextShortCampSlot, shortCampBlocked, shortCampCost, shortCampDay, shortCampStrength,
} from './camp.ts';
export { fitnessLabel, formLabel, partyNights, recoverFitness, updateCondition } from './condition.ts';
export { conditioningPace, conditioningTarget, conditioningView, stepConditioning } from './conditioning.ts';
export { LOAD_PHASE_LABEL, coachLoadPlan, loadPlanView, phaseIntensities, plannedPhase, resetLoadPlanToCoach, setBrake, setLoadPlan, weekPhase } from './loadPlan.ts';
export { type GameExpectation, expectedGame, lineupDefense, winExpectation } from './expectation.ts';
export {
  type DevFactors, aboveLeagueCap, attrChange, buildTestDay, devCapOfClub, devFactors, developMonths, developSummer,
  developSummerPart, developSummerStep, ovrChange, resetDevRef, seedDevRef, summerDrive, talentSpeed,
} from './development.ts';
export {
  conditionRisk, coverInjuries, coverLineup, coverPlan, gameInjuries, healInjuries, injuredCount, injuryLabel, lineupIssues, lineupStuck,
  makeInjury, matchReady, medicalFactors, prognosisText, serveSuspensions, withInjury,
} from './injuries.ts';
export { type Grade2, type GradeExpect, gradeExpect, gradeMatch, gradePoints, gradeRelative, gradeSamples, gradeValue, gradeValues, toGrade2, winningGoalScorer } from './grades.ts';
export { loadWeekNews } from './loadNews.ts';
export { clearRest, noteRotation, rotatePlan, rotationOf, setLoadLevel, setRotationRule } from './rotation.ts';
export { chooseInjuryPlay, medicalRound, rehabCapacity, rehabExtension, rehabStopDate, rehabUsed, rehabView, startRehab, stopRehab } from './rehab.ts';
export { rolePerf } from './seasonScore.ts';
export {
  PLANS, PLAN_GROUPS, type PlanGroup, applyVacationMorale, cancelRetrain, coachPlans, isRestPlan, overallAt, planById,
  planOf, plansFor, progressRetrain, resetPlansToCoach, retrainMonthsLeft, retrainOptions, retrainPace, setGroupPlan,
  setPlan, startRetrain, suggestPlan, suggestTraining,
} from './summerPlans.ts';
export {
  AUTO_PICK, FOCUS, INTENSITIES, TRAINING_FOCUS_ORDER, type WeekStatus, clearTrainingLog, coachPlan, individualFor,
  loadLabel, nextMatchDate, nextTrainingWeek, rosterAverages, runTraining, trainingDev,
  weekStatus,
} from './training.ts';
export { recoveryFactor, weekEffect } from './weekLoad.ts';
export { diagnosticsCost, diagnosticsLevel, freshnessOutlook, outlookWeeks, setDiagnostics } from './outlook.ts';
