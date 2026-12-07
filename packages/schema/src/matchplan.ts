/** Datenmodell: Taktik, Matchplan, Special Teams, Coaching-Regeln */
import { z } from 'zod';

export const TacticsSchema = z.object({
  forecheck: z.enum(['1-2-2', '2-1-2', 'leftWingLock', '1-3-1']),
  forecheckIntensity: z.enum(['passive', 'normal', 'aggressive']),
  breakout: z.enum(['short', 'd2d', 'boards', 'stretch', 'carry']),
  entry: z.enum(['controlled', 'dump', 'auto']),
  offensiveZone: z.enum(['cycle', 'point', 'slot', 'netFront']),
  defensiveZone: z.enum(['zone', 'man', 'swarm']),
  gap: z.enum(['tight', 'medium', 'loose']),
  tempo: z.enum(['slow', 'normal', 'high']),
  physicality: z.enum(['fair', 'normal', 'hard']),
});
export type Tactics = z.infer<typeof TacticsSchema>;

export const DEFAULT_TACTICS: Tactics = {
  forecheck: '1-2-2',
  forecheckIntensity: 'normal',
  breakout: 'short',
  entry: 'auto',
  offensiveZone: 'cycle',
  defensiveZone: 'zone',
  gap: 'medium',
  tempo: 'normal',
  physicality: 'normal',
};

// ---------- Special Teams, Matchups, Coaching-Regeln ----------

export const SpecialTeamsSchema = z.object({
  /** Überzahl-Formation */
  ppFormation: z.enum(['umbrella', 'overload', 'spread']),
  /** Unterzahl-Formation */
  pkFormation: z.enum(['box', 'diamond', 'aggressive']),
});
export type SpecialTeams = z.infer<typeof SpecialTeamsSchema>;
export const DEFAULT_SPECIAL_TEAMS: SpecialTeams = { ppFormation: 'umbrella', pkFormation: 'box' };

export const MatchupSchema = z.object({
  /** eigene Einheit: Sturmreihe (0–3) oder Verteidigerpaar (0–2) */
  unit: z.enum(['line', 'pair']),
  mine: z.number().int().min(0).max(3),
  /** gegnerische Sturmreihe (0–3), gegen die gespielt werden soll */
  vs: z.number().int().min(0).max(3),
});
export type Matchup = z.infer<typeof MatchupSchema>;

export const RuleConditionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('score'), state: z.enum(['leading', 'trailing', 'tied']), min: z.number().int().min(1).max(5), max: z.number().int().min(1).max(9) }),
  z.object({ type: z.literal('time'), fromMinute: z.number().min(0).max(65) }),
  z.object({ type: z.literal('lastMinutes'), minutes: z.number().min(0.5).max(20) }),
  z.object({ type: z.literal('period'), period: z.enum(['1', '2', '3', 'OT']) }),
  z.object({ type: z.literal('situation'), situation: z.enum(['EV', 'PP', 'PK']) }),
  z.object({ type: z.literal('shots'), state: z.enum(['ahead', 'behind']), diff: z.number().int().min(1).max(30) }),
  z.object({ type: z.literal('goalieSave'), below: z.number().min(70).max(95), minShots: z.number().int().min(3).max(30) }),
  z.object({ type: z.literal('goalsAgainst'), goals: z.number().int().min(2).max(5), withinMinutes: z.number().min(2).max(20) }),
  z.object({ type: z.literal('playerPenalties'), count: z.number().int().min(1).max(4) }),
  z.object({ type: z.literal('playoffs') }),
]);
export type RuleCondition = z.infer<typeof RuleConditionSchema>;

export const RuleActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('tactic'), key: z.enum(['forecheck', 'forecheckIntensity', 'breakout', 'entry', 'offensiveZone', 'defensiveZone', 'gap', 'tempo', 'physicality']), value: z.string() }),
  z.object({ type: z.literal('shortBench') }),
  z.object({ type: z.literal('topLines') }),
  z.object({ type: z.literal('pullGoalie') }),
  z.object({ type: z.literal('switchGoalie') }),
  z.object({ type: z.literal('timeout') }),
  z.object({ type: z.literal('benchPenalized') }),
  z.object({ type: z.literal('matchups'), on: z.boolean() }),
]);
export type RuleAction = z.infer<typeof RuleActionSchema>;

export const CoachingRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  enabled: z.boolean(),
  conditions: z.array(RuleConditionSchema).min(1),
  actions: z.array(RuleActionSchema).min(1),
});
export type CoachingRule = z.infer<typeof CoachingRuleSchema>;

export const MatchplanSchema = z.object({
  tactics: TacticsSchema,
  /** 4 Sturmreihen: [LW, C, RW] */
  forwardLines: z.array(z.tuple([z.string(), z.string(), z.string()])).length(4),
  /** 3 Verteidigerpaare: [LD, RD] */
  defensePairs: z.array(z.tuple([z.string(), z.string()])).length(3),
  /** Eiszeitanteile der Sturmreihen (Summe 1) */
  forwardShares: z.array(z.number()).length(4),
  /** Eiszeitanteile der Verteidigerpaare (Summe 1) */
  defenseShares: z.array(z.number()).length(3),
  goalies: z.tuple([z.string(), z.string()]),
  /** Überzahl-Einheiten: 3 Stürmer + 2 Verteidiger */
  powerPlay: z.array(z.object({ forwards: z.array(z.string()).length(3), defense: z.array(z.string()).length(2) })).length(2),
  /** Unterzahl-Einheiten: 2 Stürmer + 2 Verteidiger */
  penaltyKill: z.array(z.object({ forwards: z.array(z.string()).length(2), defense: z.array(z.string()).length(2) })).length(2),
  shootout: z.array(z.string()).min(3),
  specialTeams: SpecialTeamsSchema.default(DEFAULT_SPECIAL_TEAMS),
  matchups: z.array(MatchupSchema).default([]),
  /** Coaching-Regeln in Prioritätsreihenfolge (oben = wichtiger) */
  rules: z.array(CoachingRuleSchema).default([]),
  /** Taktik je Sturmreihe (K-08): Angriffs- und Abwehrform; fehlt ein Eintrag, gilt die Mannschaftstaktik */
  lineTactics: z.array(z.object({ offensiveZone: TacticsSchema.shape.offensiveZone.optional(), defensiveZone: TacticsSchema.shape.defensiveZone.optional() }).nullable()).length(4).optional(),
  /** Kapitän (null = automatisch der Spieler mit der meisten Führungsstärke) */
  captain: z.string().nullable().default(null),
});
export type Matchplan = z.infer<typeof MatchplanSchema>;
