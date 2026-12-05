/** Datenmodell: Training */
import { z } from 'zod';

export const TRAINING_FOCI = ['athletics', 'offense', 'defense', 'mental', 'tactics', 'specialTeams', 'lines', 'goalies'] as const;
export const TrainingFocusSchema = z.enum(TRAINING_FOCI);
export type TrainingFocus = z.infer<typeof TrainingFocusSchema>;
export const TrainingIntensitySchema = z.enum(['hard', 'medium', 'light', 'recovery']);
export type TrainingIntensity = z.infer<typeof TrainingIntensitySchema>;
export const INDIVIDUAL_FOCI = ['athletics', 'offense', 'defense', 'mental', 'goalies'] as const;
export const IndividualFocusSchema = z.enum(INDIVIDUAL_FOCI);
export type IndividualFocus = z.infer<typeof IndividualFocusSchema>;
export const TrainingUnitSchema = z.object({ focus: TrainingFocusSchema, intensity: TrainingIntensitySchema });
export type TrainingUnit = z.infer<typeof TrainingUnitSchema>;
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
  }).nullable().default(null),
  /** Trainingsumfang seit dem letzten Entwicklungsschritt („team:offense“, „<spielerId>:offense“) */
  log: z.record(z.number()).default({}),
  /** Anzahl Wochen im Log */
  weeks: z.number().default(0),
  /** Taktik-Übungen (K-06): zusätzlich zur Spieltagstaktik geübte Einstellungen („entry:dump“, „defensiveZone:swarm“ …);
   *  je Lern-Gruppe (Einstieg, Angriff, Defensive) teilt sich die Taktik-Trainingszeit auf alle geübten Einstellungen auf */
  drills: z.array(z.string()).max(9).default([]),
});
export type Training = z.infer<typeof TrainingSchema>;
