/** Bereich `effects`: was andere Bereiche und die Außenseite (@ehm/core) brauchen. Importe zwischen Bereichen nur hierüber, innerhalb direkt. (P-10 C) */
export { check, outcome, textOf } from './eventCompile.ts';
export type {
  ActionSpec, CampEventSpec, CampPick, Cond, GameCond, Num, OutcomeSpec, Pick, SiteEventSpec, TalkCond, TalkFactor,
  TalkTopicSpec, TextSpec, Lean, Source, Direction, Display, Trigger,
} from './eventFormat.ts';
export { HOOKS, out } from './eventHooks.ts';
export {
  EVT, type Effect, type EventCategory, type EventCtx, MOOD_LABEL, type Outcome, RANDOM_EVENTS, type RandomDef,
  SPONSOR_LABEL, TERMINE, type TerminDef, applyEffects, eventCtx, isGameOfSeason, logEvent, randomDef, terminActive, terminBlocked,
  terminDef, terminSlots,
} from './events.ts';
export { checkPledges } from './pledges.ts';
export { type RoundChance, bonusFactor, bonusMax, bonusPayout, bonusStance, teamBonusCost } from './teamBonus.ts';
export { wear } from './eventWear.ts';
