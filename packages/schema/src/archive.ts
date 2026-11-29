/** Datenmodell: Saisonarchiv */
import { z } from 'zod';

export const StandingRowSchema = z.object({
  clubId: z.string(), gp: z.number().int(), w: z.number().int(), otw: z.number().int(), otl: z.number().int(), l: z.number().int(),
  gf: z.number().int(), ga: z.number().int(), pts: z.number().int(),
});
const n = z.number();
export const TeamSeasonStatsSchema = z.object({
  clubId: z.string(), gp: n, gf: n, ga: n, sog: n, sogA: n, att: n, attA: n, xg: n, xgA: n, pp: n, ppg: n, pk: n, ppgA: n,
  shg: n, shgA: n, pim: n, fow: n, fol: n, hits: n, blocks: n, detailed: n,
});
/** Zuschauer je Verein: Heimspiele (Anzahl, gesamt, Plätze) und Auswärtsspiele (Anzahl, gesamt) */
export const AttendanceRowSchema = z.object({ clubId: z.string(), hg: n, home: n, seats: n, ag: n, away: n });
export type AttendanceRow = z.infer<typeof AttendanceRowSchema>;
/** Abgeschlossene Saison einer Liga: Tabelle, Endplatzierung, Mannschaftsstatistik */
export const SeasonArchiveSchema = z.object({
  season: z.number().int(),
  leagueId: z.string(),
  champion: z.string().nullable(),
  relegated: z.string().nullable(),
  table: z.array(StandingRowSchema),
  finalStandings: z.array(z.string()).nullable(),
  teams: z.object({ regular: z.array(TeamSeasonStatsSchema), post: z.array(TeamSeasonStatsSchema) }),
  /** Namen der Vereine zu dieser Zeit */
  clubs: z.record(z.object({ name: z.string(), shortName: z.string() })),
  /** Zuschauerstatistik (Hauptrunde/Nachsaison) */
  attendance: z.object({ regular: z.array(AttendanceRowSchema), post: z.array(AttendanceRowSchema) }).default({ regular: [], post: [] }),
  /** Ligaehrungen der Saison */
  awards: z.array(z.object({ key: z.string(), label: z.string(), playerId: z.string().nullable(), clubId: z.string(), name: z.string(), value: z.string() })).default([]),
});
export type SeasonArchive = z.infer<typeof SeasonArchiveSchema>;
