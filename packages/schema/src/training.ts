/** Datenmodell: Training */
import { z } from 'zod';

export const TRAINING_FOCI = ['athletics', 'offense', 'defense', 'mental', 'tactics', 'specialTeams', 'lines', 'goalies'] as const;
export const TrainingFocusSchema = z.enum(TRAINING_FOCI);
export type TrainingFocus = z.infer<typeof TrainingFocusSchema>;
export const TrainingIntensitySchema = z.enum(['hard', 'medium', 'light', 'recovery']);
export type TrainingIntensity = z.infer<typeof TrainingIntensitySchema>;
/** Einzeltraining: Bereiche der Entwicklung; `conditioning` baut stattdessen die Kondition (P-25) */
export const INDIVIDUAL_FOCI = ['athletics', 'offense', 'defense', 'mental', 'goalies', 'conditioning'] as const;
export const IndividualFocusSchema = z.enum(INDIVIDUAL_FOCI);
export type IndividualFocus = z.infer<typeof IndividualFocusSchema>;
export const TrainingUnitSchema = z.object({ focus: TrainingFocusSchema, intensity: TrainingIntensitySchema });
export type TrainingUnit = z.infer<typeof TrainingUnitSchema>;
/** Belastungsphase einer Woche (P-25): Aufbau, Halten, Zuspitzen, Erholen */
export const LOAD_PHASES = ['build', 'hold', 'peak', 'recover'] as const;
export const LoadPhaseSchema = z.enum(LOAD_PHASES);
export type LoadPhase = z.infer<typeof LoadPhaseSchema>;
/** Abschnitt des Saisonplans: ab diesem Montag gilt die Phase */
export const LoadPlanEntrySchema = z.object({ from: z.string(), phase: LoadPhaseSchema });
export type LoadPlanEntry = z.infer<typeof LoadPlanEntrySchema>;
/** Belastungsstufe eines Spielers (P-25): voll (Regel des Co-Trainers gilt), dosiert, Pause im nächsten Spiel, geschützt (nie automatisch rotiert) */
export const LOAD_LEVELS = ['full', 'dosed', 'rest', 'protected'] as const;
export const LoadLevelSchema = z.enum(LOAD_LEVELS);
export type LoadLevel = z.infer<typeof LoadLevelSchema>;
/** Rotationsregel eines Vereins (P-25): Frische in %, unter der ein Spieler Kandidat für „dosiert“ bzw. „Pause“ ist; `auto`: der Co-Trainer rotiert von selbst */
export const RotationSchema = z.object({ dose: z.number(), rest: z.number(), auto: z.boolean() });
export type Rotation = z.infer<typeof RotationSchema>;
/** Kurz-Trainingslager in der Saison (P-25): Art, erster Tag, Dauer in Tagen; `done` = gelaufen */
export const SHORT_CAMP_KINDS = ['alps', 'team', 'regen'] as const;
export const ShortCampSchema = z.object({ season: z.number().int(), kind: z.enum(SHORT_CAMP_KINDS), start: z.string(), days: z.number().int(), done: z.boolean().optional() });
export type ShortCamp = z.infer<typeof ShortCampSchema>;
export const AutoPickSchema = z.enum(['rotate', 'formweak', 'talent', 'young']);
export type AutoPick = z.infer<typeof AutoPickSchema>;

export const TrainingSchema = z.object({
  /** Wochenplan des Managers (3 Schwerpunkte); null = der Co-Trainer plant */
  plan: z.array(TrainingUnitSchema).length(3).nullable().default(null),
  /** Plan über die Woche hinaus beibehalten (sonst übernimmt danach wieder der Co-Trainer) */
  keep: z.boolean().default(true),
  /** Einzeltraining: bis zu 3 vom Manager festgelegte Spieler */
  individual: z.array(z.object({ playerId: z.string(), focus: IndividualFocusSchema })).max(3).default([]),
  /** Auswahlregel des Co-Trainers für freie Einzeltrainings-Plätze */
  autoPick: AutoPickSchema.default('rotate'),
  /** Zuletzt absolvierte Trainingswoche (Montag) */
  week: z.object({
    start: z.string(),
    units: z.array(TrainingUnitSchema),
    byCoach: z.boolean(),
    individual: z.array(z.object({ playerId: z.string(), focus: IndividualFocusSchema, auto: z.boolean() })),
    games: z.number().int(),
    /** Belastung 0–9 (Summe der Intensitäten) */
    load: z.number(),
    /** Kaderschnitt zu Wochenbeginn (für den Wochenrückblick) */
    before: z.object({ fitness: z.number(), morale: z.number(), form: z.number() }).optional(),
    /** Belastungsphase dieser Woche (P-25) */
    phase: LoadPhaseSchema.optional(),
    /** Der Co-Trainer hat die Woche eine Phase sanfter gesetzt (P-25): geplante und trainierte Phase */
    braked: z.object({ from: LoadPhaseSchema, to: LoadPhaseSchema }).optional(),
    /** Vorausschau der Leistungsdiagnostik (P-25): je aufgestelltem Spieler die niedrigste erwartete Frische vor einem Spiel im Blickfeld */
    outlook: z.record(z.number()).optional(),
    /** Eingriffe des Co-Trainers in den Spielen dieser Woche (P-25, nur Manager-Vereine): Stoff für die Sammelmeldung */
    rotated: z.array(z.object({ playerId: z.string(), kind: z.enum(['rest', 'dosed']) })).optional(),
  }).nullable().default(null),
  /** Trainingsumfang seit dem letzten Entwicklungsschritt („team:offense“, „<spielerId>:offense“) */
  log: z.record(z.number()).default({}),
  /** Anzahl Wochen im Log */
  weeks: z.number().default(0),
  /** Saisonplan des Managers (P-25): Belastungsphasen ab Montag, für diese Saison; fehlt = Vorschlag des Co-Trainers */
  loadPlan: z.object({ season: z.number().int(), entries: z.array(LoadPlanEntrySchema) }).optional(),
  /** Woche (Montag), für die der Manager die Bremse des Co-Trainers zurückgenommen hat (P-25) */
  brakeOff: z.string().optional(),
});
export type Training = z.infer<typeof TrainingSchema>;
