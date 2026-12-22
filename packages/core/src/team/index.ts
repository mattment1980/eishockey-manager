/** Bereich `team` (P-12 Ruhe im Verein): Mannschaft und Umfeld – Beziehungen, Kabine, Moral-Mitte, Ruhe im Verein. Importe zwischen Bereichen nur hierüber, innerhalb direkt. */
export { hasTrait, pairKey } from './pairs.ts';
export { expectedIce, moraleMiddle } from './morale.ts';
export { type FitReport, psychFit } from './scoutFit.ts';
export { type CabinMap, type CabinPair, type Camp, cabinCamps, cabinMap, cabinHubs, standingSeen, cabinMood, cabinPairs, friendCounts, relationsSeen, troublemakers } from './cabin.ts';
export { baseRelation, psycheRelation, relationLabel, relationOf, seesRelation, streakWear, summerRelations, touchiness, unclearRoles, updateRelations } from './relations.ts';
export { CALM_LABEL, calmOf, damperOf, calmTrend, logCalm, leadershipMood, outsidePressure, outsidePressures, rollEnvironment } from './calm.ts';
