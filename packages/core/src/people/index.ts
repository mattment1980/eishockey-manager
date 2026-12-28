/** Bereich `people`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export {
  type AttrView, CATEGORY, type PlayerView, REGIONS, REGION_LABEL, type Region, aiPerceived, directorOf, estimateOf,
  characterStage, formatView, initScouting, knownOwn, levelOf, playerView, regionOf, scoutsOf, seenPotential, toggleScoutLeague,
  updateScouting,
} from './scouting.ts';
export { businessManager, sponsorManager, sponsorWork } from './sponsorPeople.ts';
export {
  ROLE_MAIN, STAFF_ROLE_LABEL, aiMoneyTight, coachRefuses, coachSkill, leagueCoachSkill, CORE_STAFF_ROLES, askingSalary, expiringStaff, extendStaff, droppableStaff, extendStaffContracts, hireStaff,
  recentCoachChanges, releaseStaff, setStaffLeave, severance, staffDemand, staffLevel, staffQualityAt, staffQualityFor, FIT_ROLES, oversizedStaff, staffSalary, wantedStaff, EXTRA_ROLES,
} from './staff.ts';
export { type PsycheSeen, coupleToPsyche, neutralPsyche, psycheView, rollPsyche } from './psyche.ts';
export { type TraitHolder, deriveTraits, playerTraitIds, initialTraits, newImport, traitCount, traitFits, traitScore } from './traits.ts';
