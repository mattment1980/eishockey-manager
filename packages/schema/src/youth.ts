/**
 * Jugendarbeit (S-01): Akademie eines Vereins, Jugendspieler, Nachwuchsligen.
 * Regeln in `core/academy.ts` und `core/youthLeague.ts`, Stellschrauben `core/config/youth.ts`, Konzept Projekt `jugendarbeit.md`.
 */
import { z } from 'zod';

export const HousingSchema = z.enum(['none', 'families', 'smallBoarding', 'largeBoarding']);
export type Housing = z.infer<typeof HousingSchema>;
export const EquipmentLevelSchema = z.enum(['basic', 'good', 'top']);
export type EquipmentLevel = z.infer<typeof EquipmentLevelSchema>;
export const YouthTeamSchema = z.enum(['u17', 'u20']);
export type YouthTeam = z.infer<typeof YouthTeamSchema>;
/** Basis-Altersklassen (S-01b): nur Teamstärken, nur das erste Team spielt sichtbar in einer Liga */
export const BasisTeamSchema = z.enum(['u9', 'u11', 'u13', 'u15']);
export type BasisTeam = z.infer<typeof BasisTeamSchema>;
/** Alle Teams mit Nachwuchsliga */
export const LeagueTeamSchema = z.enum(['u9', 'u11', 'u13', 'u15', 'u17', 'u20']);
export type LeagueTeam = z.infer<typeof LeagueTeamSchema>;
/** Ausbildungsphilosophie (S-01b): Schwerpunkt und Breite/Spitze */
export const YouthFocusSchema = z.enum(['balanced', 'offense', 'defense', 'goalies', 'athletics']);
export type YouthFocus = z.infer<typeof YouthFocusSchema>;
export const YouthBreadthSchema = z.enum(['wide', 'mixed', 'top']);
export type YouthBreadth = z.infer<typeof YouthBreadthSchema>;

/** Bauauftrag: fertig zum Datum `ready` (nächster Saisonstart) */
export const AcademyBuildSchema = z.object({
  kind: z.enum(['rink', 'housing', 'center']),
  /** Zielstufe (Eisflächen 2–3, Wohnraum als Index von HousingSchema, Leistungszentrum 1–3) */
  to: z.number().int(),
  ready: z.string(),
  /** P-09 E21: Wiedereröffnung stillgelegter Stufen statt Neubau (optional) */
  reopen: z.boolean().optional(),
});
export type AcademyBuild = z.infer<typeof AcademyBuildSchema>;

/** Abzahlung eines Baus: `perYear` bis einschließlich Saison `untilSeason` */
export const AcademyLoanSchema = z.object({
  kind: z.enum(['rink', 'housing', 'center']),
  perYear: z.number().int().nonnegative(),
  untilSeason: z.number().int(),
});

/** Stärke eines Jugendteams ohne einzelne Spieler (KI-Vereine; intern 1–200 wie Spielerstärke) */
export const TeamStrengthSchema = z.object({ off: z.number(), def: z.number(), g: z.number() });
export type TeamStrength = z.infer<typeof TeamStrengthSchema>;

export const ClubAcademySchema = z.object({
  /** Eisflächen inkl. Haupthalle (1–3): je Fläche ein Basis-Team je Altersklasse */
  rinks: z.number().int().min(1).max(3).default(1),
  housing: HousingSchema.default('none'),
  /** Leistungszentrum 0–3 */
  center: z.number().int().min(0).max(3).default(0),
  equipment: EquipmentLevelSchema.default('good'),
  /** Übungsleiter/Co-Trainer (Anzahl, ohne Einzelpersonen); Bedarf = Basis-Teams + U17 + U20 */
  helpers: z.number().int().min(0).max(20).default(6),
  builds: z.array(AcademyBuildSchema).default([]),
  loans: z.array(AcademyLoanSchema).default([]),
  /**
   * P-09 E21: stillgelegte Stufen (gebaut = aktiv + stillgelegt; Wohnraum in Stufen des Internats: kleines = 1, großes = 2).
   * Optional (fehlt = nichts stillgelegt), damit alte Spielstände gültig bleiben.
   */
  dormant: z.object({ rinks: z.number().int().min(0).max(2).default(0), center: z.number().int().min(0).max(3).default(0), housing: z.number().int().min(0).max(2).default(0) }).optional(),
  /**
   * K-18 1k: Frist für den Mindeststandard nach einem Aufstieg – bis einschließlich Saison `until` gilt die Schwelle der alten
   * Ligaebene `level`. Optional (fehlt = keine Frist).
   */
  standardGrace: z.object({ until: z.number().int(), level: z.number().int() }).optional(),
  /** Ruf der Akademie 1–20 (läuft dem Schnitt der drei Größen langsam hinterher) */
  reputation: z.number().min(1).max(20).default(8),
  /** Stufe der Nachwuchsliga je Team (1 = höchste) */
  tiers: z.object({ u17: z.number().int().min(1).max(3).default(3), u20: z.number().int().min(1).max(3).default(3) }).default({}),
  /** Teamstärken ohne Spieler (nur KI-Vereine; Manager-Vereine rechnen aus dem Kader) */
  strength: z.object({ u17: TeamStrengthSchema.nullable().default(null), u20: TeamStrengthSchema.nullable().default(null) }).default({}),
  /** Basis-Teams (erstes Team je Altersklasse; weitere Teams nur intern über den Pool) */
  basis: z.object({ u9: TeamStrengthSchema.nullable().default(null), u11: TeamStrengthSchema.nullable().default(null), u13: TeamStrengthSchema.nullable().default(null), u15: TeamStrengthSchema.nullable().default(null) }).default({}),
  /** Ausbildungsphilosophie; ein Wechsel wirkt über zwei Jahre (alter Schwerpunkt bis zur vollen Umstellung) */
  focus: YouthFocusSchema.default('balanced'),
  focusPrev: YouthFocusSchema.default('balanced'),
  /** Saison, in der der Schwerpunkt gewechselt wurde */
  focusSince: z.number().int().nullable().default(null),
  breadth: YouthBreadthSchema.default('mixed'),
  /** Saison, für die zuletzt der Jahrgang gezogen wurde (nichts doppelt) */
  intake: z.number().int().nullable().default(null),
  /** Abwerbung gegen den Manager (S-01b): offene Anfrage eines anderen Vereins für ein Talent */
  approach: z.object({ playerId: z.string(), fromClubId: z.string(), date: z.string(), fee: z.number().int() }).nullable().default(null),
  /** zuletzt gewürfeltes Anfragefenster (z. B. „2026-W“ Winter, „2027-S“ Sommer) */
  approachWindow: z.string().nullable().default(null),
  /** Abwerbung durch den Manager: in dieser Saison schon angesprochene Talente (je Spieler ein Versuch je Saison) */
  tried: z.array(z.string()).default([]),
});
export type ClubAcademy = z.infer<typeof ClubAcademySchema>;

/** Jugendspieler eines Manager-Vereins (Player.youth): Team, Plan für die nächste Saison, temporär hochgezogen bis */
export const PlayerYouthSchema = z.object({
  /** cand = Kandidat aus dem Pool (nur in der Sommerpause) */
  team: z.enum(['cand', 'u17', 'u20']),
  /** Kaderplanung im Sommer: übernehmen (true) oder nicht; null = noch keine Planung */
  keep: z.boolean().nullable().default(null),
  /** temporär bei den Profis bis zu diesem Datum */
  upUntil: z.string().nullable().default(null),
  /** Statistik der laufenden Saison in der Nachwuchsliga */
  gp: z.number().int().default(0),
  g: z.number().int().default(0),
  a: z.number().int().default(0),
  /** Fördergeld bezahlt: vor Anfragen geschützt bis zu diesem Datum */
  boundUntil: z.string().nullable().default(null),
  /** Perspektive versprochen (Abwerbung): bis `until` einmal hochziehen, sonst geht er zu `clubId` */
  promise: z.object({ since: z.string(), until: z.string(), clubId: z.string() }).nullable().default(null),
  /** zuletzt temporär hochgezogen am */
  upAt: z.string().nullable().default(null),
  /** belegt einen Internatsplatz (beim Abwerben versprochen); frei, sobald er den Nachwuchs verlässt */
  boarding: z.boolean().default(false),
});
export type PlayerYouth = z.infer<typeof PlayerYouthSchema>;

export const YouthRowSchema = z.object({ clubId: z.string(), gp: z.number().int(), w: z.number().int(), l: z.number().int(), gf: z.number().int(), ga: z.number().int(), pts: z.number().int() });
export type YouthRow = z.infer<typeof YouthRowSchema>;

/** Eine Nachwuchsliga (Team, Stufe, Staffel) mit Tabelle; Spiele werden nur als Spieltagszähler geführt */
export const YouthLeagueSchema = z.object({
  team: LeagueTeamSchema,
  tier: z.number().int(),
  /** Staffel (leer = eingleisig) */
  group: z.string().default(''),
  rows: z.array(YouthRowSchema),
  /** gespielte Spieltage / alle Spieltage (Doppelrunde) */
  played: z.number().int().default(0),
  rounds: z.number().int(),
  /** letzte Ergebnisse des Manager-Vereins (Anzeige) */
  recent: z.array(z.object({ date: z.string(), opp: z.string(), home: z.boolean(), gf: z.number().int(), ga: z.number().int() })).default([]),
});
export type YouthLeague = z.infer<typeof YouthLeagueSchema>;

export const YouthLeaguesSchema = z.object({
  season: z.number().int(),
  leagues: z.array(YouthLeagueSchema),
  /** Meister früherer Saisons (Anzeige, neueste zuletzt) */
  champions: z.array(z.object({ season: z.number().int(), team: LeagueTeamSchema, tier: z.number().int(), group: z.string(), clubId: z.string() })).default([]),
});
export type YouthLeagues = z.infer<typeof YouthLeaguesSchema>;
