/** Datenmodell: Wettbewerb (Saison) */
import { z } from 'zod';
import { StatLineSchema } from './player.ts';

export const StageSchema = z.enum(['regular', 'prePlayoffs', 'playoffs', 'playdowns']);
export type Stage = z.infer<typeof StageSchema>;

/** Mannschaftsstatistik eines Spiels (für die Teamstatistik der Liga) */
export const TeamGameLineSchema = z.object({
  /** Schussversuche (Corsi) */
  att: z.number().int(),
  pim: z.number().int(),
  /** Überzahlspiele und Überzahltore */
  pp: z.number().int(),
  ppg: z.number().int(),
  /** Unterzahltore */
  shg: z.number().int(),
  /** gewonnene Bullys */
  fow: z.number().int(),
  hits: z.number().int(),
  blocks: z.number().int(),
  xg: z.number(),
});
export type TeamGameLine = z.infer<typeof TeamGameLineSchema>;

export const FixtureResultSchema = z.object({
  score: z.tuple([z.number().int(), z.number().int()]),
  decidedIn: z.enum(['REG', 'OT', 'SO']),
  shots: z.tuple([z.number().int(), z.number().int()]),
  team: z.tuple([TeamGameLineSchema, TeamGameLineSchema]).optional(),
});
export type FixtureResult = z.infer<typeof FixtureResultSchema>;

export const FixtureSchema = z.object({
  id: z.string(),
  stage: StageSchema,
  /** Spieltag (fortlaufend über die ganze Saison) */
  day: z.number().int(),
  home: z.string(),
  away: z.string(),
  /** Spieldatum (ISO yyyy-mm-dd) */
  date: z.string(),
  seriesId: z.string().optional(),
  gameNo: z.number().int().optional(),
  result: FixtureResultSchema.optional(),
});
export type Fixture = z.infer<typeof FixtureSchema>;

export const SeriesSchema = z.object({
  id: z.string(),
  stage: StageSchema,
  /** z. B. "Pre-Playoffs", "Viertelfinale", "Playdown-Finale" */
  roundName: z.string(),
  roundNo: z.number().int(),
  bestOf: z.number().int(),
  /** besser platzierter Verein (Heimrecht in Spiel 1, 3, 5, 7) */
  high: z.string(),
  low: z.string(),
  winsHigh: z.number().int(),
  winsLow: z.number().int(),
  winner: z.string().nullable(),
});
export type Series = z.infer<typeof SeriesSchema>;


export const CompetitionSchema = z.object({
  leagueId: z.string(),
  year: z.number().int(),
  /** zuletzt gespielter Spieltag (0 = noch keiner) */
  day: z.number().int(),
  fixtures: z.array(FixtureSchema),
  series: z.array(SeriesSchema),
  /** Ende der Wechselfrist für Sofortwechsel (ISO-Datum) */
  transferDeadline: z.string(),
  /** Plätze nach der Hauptrunde (Vereins-IDs), gesetzt sobald diese beendet ist */
  finalStandings: z.array(z.string()).nullable(),
  stats: z.object({
    regular: z.record(StatLineSchema),
    post: z.record(StatLineSchema),
  }),
  champion: z.string().nullable(),
  relegated: z.string().nullable(),
  finished: z.boolean(),
});
export type Competition = z.infer<typeof CompetitionSchema>;
