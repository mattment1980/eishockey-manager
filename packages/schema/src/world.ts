/** Datenmodell: Welt */
import { z } from 'zod';
import { SeasonArchiveSchema } from './archive.ts';
import { SCHEMA_VERSION } from './basics.ts';
import { YouthLeaguesSchema } from './youth.ts';
import { ClubSchema, CountrySchema, LeagueSchema, ManagerSchema } from './club.ts';
import { CompetitionSchema } from './competition.ts';
import { EMPTY_MARKET, MarketSchema, ScoutingStateSchema } from './market.ts';
import { OffseasonSchema } from './offseason.ts';
import { PlayerSchema, StaffSchema } from './player.ts';

export const WorldSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id: z.string(),
  name: z.string(),
  seed: z.number().int(),
  season: z.number().int(),
  date: z.string(),
  countries: z.array(CountrySchema),
  leagues: z.array(LeagueSchema),
  clubs: z.array(ClubSchema),
  players: z.array(PlayerSchema),
  staff: z.array(StaffSchema),
  /** Spieler im Ausland (K-22): ohne Angebot gegangen am `since`, frühestens nach `years` Jahren zurück; nicht auf dem Markt */
  abroad: z.array(z.object({ player: PlayerSchema, since: z.string(), years: z.number().int() })).default([]),
  managers: z.array(ManagerSchema),
  /** Wettbewerbe der laufenden Saison, einer je Ligastufe (Staffeln innerhalb eines Wettbewerbs) */
  competitions: z.array(CompetitionSchema).default([]),
  /** Scouting-Stand je menschlich geführtem Verein */
  scouting: z.record(ScoutingStateSchema),
  market: MarketSchema.default(EMPTY_MARKET),
  /** Chemie zwischen zwei Spielern (Schlüssel "idA|idB", sortiert), 0–100 */
  chemistry: z.record(z.number()).default({}),
  /** P-12 Beziehungen: Abweichung vom Basiswert aus Erlebnissen je Paar (Schlüssel "idA|idB", sortiert; Spieler und Staff), −200 … +200 */
  relations: z.record(z.number()).default({}),
  /** P-12 a8: seit wann (Datum) ein Paar mindestens eng befreundet ist – Grundlage für „Bester Freund“ (R17) */
  closeSince: z.record(z.string()).default({}),
  /** Sommerpause in Phasen (null = keine Sommerpause, Saison läuft) */
  offseason: OffseasonSchema.nullable().default(null),
  /** Spieltag vorbereitet (Training, Heilung, Ereignisse der Woche gelaufen) für dieses Datum – nichts davon läuft doppelt (S-11/S-12) */
  prepared: z.string().nullable().default(null),
  /** Manager entlassen (Ultimatum verfehlt) */
  fired: z.object({ clubId: z.string(), season: z.number().int(), text: z.string(), final: z.boolean().default(false) }).nullable().default(null),
  /** Nachwuchsligen U17/U20 der laufenden Saison (S-01) */
  youth: YouthLeaguesSchema.nullable().default(null),
  /** Abgeschlossene Saisons (neueste zuletzt) */
  archive: z.array(SeasonArchiveSchema).default([]),
});
export type World = z.infer<typeof WorldSchema>;
