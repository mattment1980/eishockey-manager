/** Datenmodell: Stadionbetrieb & Zuschauer */
import { z } from 'zod';

/** Platzbereiche der Halle */
export const STANDS = ['standing', 'seated', 'business'] as const;
export const StandSchema = z.enum(STANDS);
export type Stand = z.infer<typeof StandSchema>;
export const StandValuesSchema = z.object({ standing: z.number(), seated: z.number(), business: z.number() });
export type StandValues = z.infer<typeof StandValuesSchema>;

/** Abrechnung eines Heimspiels */
export const HomeGameReportSchema = z.object({
  fixtureId: z.string(),
  date: z.string(),
  opponent: z.string(),
  playoffs: z.boolean().default(false),
  derby: z.boolean().default(false),
  /** Zuschauer je Bereich (inkl. Gästefans im Stehplatzbereich) */
  attendance: StandValuesSchema,
  /** Nachfrage je Bereich (kann größer sein als die Plätze) */
  demand: StandValuesSchema,
  /** davon Gästefans */
  away: z.number().int().default(0),
  /** Abgewiesene (keine Karte mehr bekommen) */
  turnedAway: z.number().int().default(0),
  /** Freikarten (zahlen keinen Eintritt) */
  free: z.number().int().default(0),
  /** Stimmung in der Halle 0–100 */
  atmosphere: z.number(),
  /** Heimvorteil in der Engine */
  homeEdge: z.number(),
  tickets: z.number(),
  catering: z.number(),
  /** Kosten des Spieltags (Wareneinsatz, Personal, Aktion) */
  costs: z.number(),
  actionId: z.string().nullable().default(null),
});
export type HomeGameReport = z.infer<typeof HomeGameReportSchema>;

export const ClubStadiumSchema = z.object({
  /** K-13 1e: Lernfaktor der Ticketplanung = tatsächlicher ÷ rechnerischer Ticketerlös je Heimspiel der Vorsaison (Hauptrunde); 1 = ohne Erfahrung */
  planUplift: z.number().default(1),
  /** K-13 1e: rechnerischer Ticketerlös je Heimspiel der laufenden Saison (ohne Lernfaktor) – Vergleichswert zum Saisonende */
  planDemand: z.number().default(0),
  /** O-30 (D): Lernfaktor der Catering-Planung = tatsächlicher ÷ rechnerischer Catering-Erlös der Hauptrunde der Vorsaison; 1 = ohne Erfahrung */
  planCatering: z.number().default(1),
  /** O-30 (D): rechnerischer Catering-Erlös der Heimspiele der laufenden Saison (ohne Lernfaktor) – Vergleichswert zum Saisonende */
  planCateringDemand: z.number().default(0),
  /** Lernfaktor der Zuschauerzahl = tatsächliche ÷ gerechnete Zuschauer der Hauptrunden-Heimspiele der Vorsaison; 1 = ohne Erfahrung (A-105) */
  planFans: z.number().default(1),
  /** Gerechnete Zuschauer der Heimspiele der laufenden Saison (ohne Lernfaktor) – Vergleichswert zum Saisonende (A-105) */
  planFansDemand: z.number().default(0),
  /** Hauptrunden-Heimspiele der laufenden Saison, die in den Vergleichswerten der Lernfaktoren stecken (L71) */
  planGames: z.number().int().default(0),
  /** Wirkung von Tabellenplatz und Form auf die Zuschauer, Summe der Hauptrunden-Heimspiele der laufenden Saison (Anteile) */
  sportDemand: z.number().default(0),
  /** Zuschauerprognose: Nachfrage beim erwarteten Erfolg dieser Saison ÷ Nachfrage beim Erfolg der Vorsaison, die im Lernfaktor steckt; 1 = gleicher Erfolg (L71) */
  planSport: z.number().default(1),
  /** Nachfrage am Spieltag ÷ gerechnete Grundnachfrage je Bereich, Summe der Hauptrunden-Heimspiele der laufenden Saison (L71) */
  demandSum: StandValuesSchema.default({ standing: 0, seated: 0, business: 0 }),
  /** Lernfaktor der Nachfrage je Bereich: Schnitt daraus in der Vorsaison, auch wer keine Karte mehr bekam; Grundlage der Ticketpreise (L71) */
  planWant: StandValuesSchema.default({ standing: 1, seated: 1, business: 1 }),
  /** Tageskartenpreise je Bereich (null = Standard nach Vereinsprofil) */
  prices: StandValuesSchema.nullable().default(null),
  /** Aufschlag in den Playoffs (Anteil) */
  playoffSurcharge: z.number().default(0.25),
  /** Aufschlag bei Topspielen und Derbys (Anteil) */
  topSurcharge: z.number().default(0),
  catering: z.object({
    /** Eigenbetrieb (Risiko, Ertrag) oder Pächter (feste Pacht); null = Standard nach Profil */
    mode: z.enum(['own', 'lease']).nullable().default(null),
    /** Wechsel des Betriebsmodells zur nächsten Saison */
    nextMode: z.enum(['own', 'lease']).nullable().default(null),
    level: z.enum(['basic', 'standard', 'premium']).default('standard'),
    pricing: z.enum(['low', 'normal', 'high']).default('normal'),
  }).default({}),
  /** Fanshop */
  shop: z.enum(['small', 'standard', 'large']).default('standard'),
  /** Geschäftsführer setzt Preise nach Leitlinie */
  delegate: z.boolean().default(false),
  strategy: z.enum(['fans', 'balanced', 'profit']).default('balanced'),
  /** Geschäftsführer plant Spieltagsaktionen */
  autoActions: z.boolean().default(false),
  /** geplante Spieltagsaktionen: Spiel-ID → Aktion */
  actions: z.record(z.string()).default({}),
  /** Spieltagsaktion mit Sponsor-Pflichttermin: Spiel-ID → Vertrag (ID), für den der Termin zählt */
  actionSponsors: z.record(z.string()).default({}),
  /** Heimspiele der laufenden Saison */
  games: z.array(HomeGameReportSchema).default([]),
  /** Dauerkarten (Verkauf beim Medientag der Sommerpause) */
  seasonTickets: z.object({
    /** Rabatt gegenüber dem Einzelkauf aller Hauptrunden-Heimspiele */
    discount: z.number().default(0.2),
    campaign: z.enum(['none', 'early', 'family']).default('none'),
    /** verkaufte Dauerkarten je Bereich (null = noch nicht verkauft) */
    holders: StandValuesSchema.nullable().default(null),
    /** Saison des Verkaufs */
    season: z.number().int().default(0),
    revenue: z.number().default(0),
  }).default({}),
});
export type ClubStadium = z.infer<typeof ClubStadiumSchema>;
