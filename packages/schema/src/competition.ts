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
  /** Three Stars (bester zuerst): Spieler-ID und Kurzbegründung; fehlt bei älteren Spielständen */
  stars: z.array(z.object({ p: z.string(), r: z.string() })).max(3).optional(),
  // Spielbericht (L-06, ab 01.12.2026; fehlt bei älteren Spielen) – kurze Schlüssel, weil jede Partie der Saison gespeichert wird
  /** Tore je Drittel (ab 4 = Verlängerung) */
  periods: z.array(z.tuple([z.number().int(), z.number().int()])).optional(),
  /** Torfolge: Spielsekunde, Seite (0 Heim, 1 Gast), Torschütze, Vorlagen, Situation (EV/PP/SH) */
  goals: z.array(z.object({ t: z.number().int(), s: z.union([z.literal(0), z.literal(1)]), p: z.string(), a: z.array(z.string()), k: z.string() })).optional(),
  /** Strafen: Spielsekunde, Seite, Spieler, Grund */
  pens: z.array(z.object({ t: z.number().int(), s: z.union([z.literal(0), z.literal(1)]), p: z.string(), r: z.string() })).optional(),
  /** Torhüter mit Einsatz: Seite, Spieler, Schüsse gegen, Gegentore */
  gk: z.array(z.object({ s: z.union([z.literal(0), z.literal(1)]), p: z.string(), sa: z.number().int(), ga: z.number().int() })).optional(),
  /** Penaltyschießen: Seite, Schütze, getroffen */
  so: z.array(z.object({ s: z.union([z.literal(0), z.literal(1)]), p: z.string(), g: z.boolean() })).optional(),
  /** Nachwuchs-Platzhalter dieses Spiels (S-16, nicht im Kader): ID, Name, Position */
  nw: z.array(z.object({ id: z.string(), n: z.string(), pos: z.string() })).optional(),
  /** Spielernoten (L-02) je Seite (0 Heim, 1 Gast): Spieler-ID → Note ×2 (2 = 1,0 … 12 = 6,0); nur Spiele der Ligen mit Manager-Verein */
  grades: z.tuple([z.record(z.number().int()), z.record(z.number().int())]).optional(),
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


/**
 * Wettbewerb einer Ligastufe in einer Saison. Zweigleisige Ligen (Oberliga Nord/Süd) sind ein Wettbewerb
 * mit zwei Staffeln (`groups` = Liga-IDs): eigene Hauptrunden, gemeinsame Playoffs über Kreuz.
 */
export const CompetitionSchema = z.object({
  /** Hauptliga (bei Staffeln die erste) */
  leagueId: z.string(),
  /** Staffeln (Liga-IDs); leer = nur `leagueId` */
  groups: z.array(z.string()).default([]),
  year: z.number().int(),
  /** zuletzt gespielter Spieltag (0 = noch keiner) */
  day: z.number().int(),
  fixtures: z.array(FixtureSchema),
  series: z.array(SeriesSchema),
  /** Ende der Wechselfrist für Sofortwechsel (ISO-Datum) */
  transferDeadline: z.string(),
  /** Plätze nach der Hauptrunde (Vereins-IDs), gesetzt sobald diese beendet ist; bei Staffeln über Kreuz gemischt (N1, S1, N2, …) */
  finalStandings: z.array(z.string()).nullable(),
  /** Abschlusstabellen je Staffel (nur bei Staffeln) */
  groupStandings: z.record(z.array(z.string())).nullable().default(null),
  stats: z.object({
    regular: z.record(StatLineSchema),
    post: z.record(StatLineSchema),
  }),
  champion: z.string().nullable(),
  /** (erster) sportlicher Absteiger */
  relegated: z.string().nullable(),
  /** alle sportlichen Absteiger (z. B. Letzter je Staffel) */
  down: z.array(z.string()).default([]),
  /** Aufsteiger nach der Lizenzprüfung (S-18; null = Meister bzw. noch nicht geprüft) */
  promoted: z.string().nullable().default(null),
  /** Vereine, denen die Lizenz für die höhere Liga verweigert wurde (S-18) */
  licenceDenied: z.array(z.string()).default([]),
  finished: z.boolean(),
  /** O-36: Eiszeit (Sekunden) junger Deutscher (U23, Feldspieler) je Verein in der Hauptrunde – Grundlage der Nachwuchsförderung */
  youngToi: z.record(z.number()).default({}),
});
export type Competition = z.infer<typeof CompetitionSchema>;
