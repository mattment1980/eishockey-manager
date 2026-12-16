/**
 * Vereinsgelände und Ruhmeshalle (P-23, Konzept `docs/p23-vereinsprestige.md`): Prestigebauten ohne Spielwirkung mit Unterhalt
 * und Verfall, Bauaufträge, Legenden und Bestenlisten des Vereins. Regeln in `core/arena/grounds/` und `core/season/`,
 * Stellschrauben `core/config/grounds.ts`. Alles optional am Verein: fehlt = noch nichts gebaut bzw. noch keine Geschichte.
 */
import { z } from 'zod';
import { PositionSchema } from './basics.ts';

/** Bauflächen des Vereinsgeländes (ohne Statuenallee, die als Liste geführt wird) */
export const PLOT_IDS = ['office', 'museum', 'lounge', 'forecourt', 'players', 'art', 'bus'] as const;
export const PlotIdSchema = z.enum(PLOT_IDS);
export type PlotId = z.infer<typeof PlotIdSchema>;

/**
 * Zustand eines Bauwerks: Unterhalt an/aus, Monate ohne Unterhalt (zählen weiter, heilen nur durch Renovieren; B3),
 * aufgelaufener Unterhalt (Grundlage der Renovierung), Datum der Fertigstellung der letzten Stufe (Anzeige „Neu“).
 */
export const GroundsUpkeepSchema = z.object({
  upkeep: z.boolean(),
  neglectMonths: z.number().int().min(0),
  owed: z.number().min(0),
  builtOn: z.string().nullable(),
});
export type GroundsUpkeep = z.infer<typeof GroundsUpkeepSchema>;

/** Baufläche: erreichte Stufe (0 = unbebaut) und Zustand */
export const GroundsPlotSchema = GroundsUpkeepSchema.extend({ level: z.number().int().min(0) });
export type GroundsPlot = z.infer<typeof GroundsPlotSchema>;

/** Statue einer Legende auf einem Sockel der Statuenallee */
export const GroundsStatueSchema = GroundsUpkeepSchema.extend({ legendId: z.string() });
export type GroundsStatue = z.infer<typeof GroundsStatueSchema>;

/**
 * Laufender Bauauftrag. `key`: Baufläche (`office` …), `statue:<legendId>` oder `renovate:<Baufläche>` bzw. `renovate:statue:<legendId>`;
 * `to` = Zielstufe (Statue/Renovierung: 0); `due` = Fertigstellung (ISO-Datum); `cost` = bezahlte Summe.
 */
export const GroundsBuildSchema = z.object({ key: z.string(), to: z.number().int().min(0), due: z.string(), cost: z.number().min(0) });
export type GroundsBuild = z.infer<typeof GroundsBuildSchema>;

/** Vereinsgelände eines Vereins */
export const ClubGroundsSchema = z.object({
  plots: z.record(PlotIdSchema, GroundsPlotSchema),
  statues: z.array(GroundsStatueSchema),
  builds: z.array(GroundsBuildSchema),
});
export type ClubGrounds = z.infer<typeof ClubGroundsSchema>;

/**
 * Legende: Spieler mit mehr als `GROUNDS.LEGEND_SEASONS` Saisons für den Verein, festgehalten beim Karriereende (N6).
 * Werte für den Verein, Hauptrunde und Playoffs zusammen; Torhüter mit Siegen und Shutouts (B9). Rückennummer, wenn er sie hier trug (N7).
 */
export const HallLegendSchema = z.object({
  playerId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  position: PositionSchema,
  number: z.number().int().nullable(),
  face: z.number().int().nullable(),
  /** für das Porträt (Altersstufe am Karriereende) */
  birthDate: z.string(),
  nationalities: z.array(z.string()),
  /** erste und letzte Saison für den Verein (Startjahr), Zahl der Saisons */
  from: z.number().int(),
  to: z.number().int(),
  seasons: z.number().int(),
  gp: z.number().int(), g: z.number().int(), a: z.number().int(), pim: z.number().int(),
  w: z.number().int(), so: z.number().int(),
  /** Saison der Aufnahme in die Ruhmeshalle */
  inducted: z.number().int(),
});
export type HallLegend = z.infer<typeof HallLegendSchema>;

/** Bestenlisten des Vereins (B8): Punkte, Tore, Spiele, Strafminuten, Torhüter-Siege, Torhüter-Shutouts */
export const RECORD_KINDS = ['points', 'goals', 'games', 'pim', 'gkWins', 'gkShutouts'] as const;
export const RecordKindSchema = z.enum(RECORD_KINDS);
export type RecordKind = z.infer<typeof RecordKindSchema>;

/** Eintrag einer Bestenliste; der Name bleibt, auch wenn der Spieler die Welt verlassen hat */
export const HallRecordSchema = z.object({ playerId: z.string(), name: z.string(), value: z.number().int() });
export type HallRecord = z.infer<typeof HallRecordSchema>;

/** Ruhmeshalle eines Vereins: Legenden in der Reihenfolge der Aufnahme, Bestenlisten (vordere `GROUNDS.RECORDS_KEEP` Plätze) */
export const ClubHallSchema = z.object({
  legends: z.array(HallLegendSchema),
  records: z.record(RecordKindSchema, z.array(HallRecordSchema)),
});
export type ClubHall = z.infer<typeof ClubHallSchema>;
