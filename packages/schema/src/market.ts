/** Datenmodell: Scouting und Markt */
import { z } from 'zod';
import { BonusSchema, ClausesSchema, PerksSchema, PlayerRoleSchema, PromiseTypeSchema } from './basics.ts';

export const ScoutingStateSchema = z.object({
  /** Kenntnispunkte je Spieler (0–400 → Stufe 1–4) */
  knowledge: z.record(z.number()),
  /** Beobachtungsliste (werden von Scouts bevorzugt) */
  watch: z.array(z.string()),
  /** beobachtete Ligen (Scouts arbeiten deren Spieler nach der Beobachtungsliste ab) */
  leagues: z.array(z.string()).default([]),
  /** angesparte Scouting-Punkte je Scout */
  bank: z.record(z.number()),
  /** letztes Datum der Aktualisierung */
  lastUpdate: z.string(),
});
export type ScoutingState = z.infer<typeof ScoutingStateSchema>;

// ---------- Markt ----------

export const TermsSchema = z.object({
  salary: z.number().int().nonnegative(),
  years: z.number().int().min(1).max(3),
  role: PlayerRoleSchema,
  perks: PerksSchema,
  bonus: BonusSchema,
  clauses: ClausesSchema,
  promises: z.array(PromiseTypeSchema),
});
export type Terms = z.infer<typeof TermsSchema>;

export const OfferSchema = z.object({
  id: z.string(),
  playerId: z.string(),
  clubId: z.string(),
  terms: TermsSchema,
  /** Saison (Startjahr), ab der der Vertrag gelten soll */
  forSeason: z.number().int(),
  date: z.string(),
  status: z.enum(['open', 'accepted', 'rejected', 'withdrawn']),
  /** wie oft nachgebessert */
  raises: z.number().int(),
});
export type Offer = z.infer<typeof OfferSchema>;

/**
 * Art einer Meldung (E-03/E-05). Jede neue Meldung bekommt eine Art; ob sie im Info-Fenster erscheint,
 * steht im Katalog `NEWS_TOPIC` (`core/src/config/news.ts`). Neue Art = hier ergänzen + dort einsortieren.
 */
export const NEWS_TOPICS = [
  'injury', 'injury.back', 'lineup.cover', 'event',
  'market.bid', 'market.decision', 'market.promise', 'market.raise.threat', 'market.raise', 'market.pending', 'market.scarcity', 'market.league',
  'finance.crisis', 'finance.restructuring', 'finance.licence', 'backer.exit', 'backer.reply', 'stadium.incident', 'stadium.build', 'office.mishap', 'security.incident', 'security.sanction',
  'sponsor.exit', 'sponsor.deal', 'staff', 'summer', 'youth', 'youth.big', 'other',
] as const;
export const NewsTopicSchema = z.enum(NEWS_TOPICS);
export type NewsTopic = z.infer<typeof NewsTopicSchema>;

export const NewsSchema = z.object({
  date: z.string(),
  text: z.string(),
  kind: z.enum(['signing', 'offer', 'decision', 'promise', 'info']),
  /** betrifft den Verein des Managers */
  mine: z.boolean(),
  /** Art der Meldung (Katalog `NEWS_TOPIC`); alte Spielstände: 'other' */
  topic: NewsTopicSchema.default('other'),
});
export type News = z.infer<typeof NewsSchema>;

export const MarketSchema = z.object({
  offers: z.array(OfferSchema),
  /** Entscheidungsfrist je Spieler (ISO-Datum) */
  decideBy: z.record(z.string()),
  /** Geduld je Spieler und Verein ("spieler:verein") */
  patience: z.record(z.number()),
  /** Gespräche abgebrochen ("spieler:verein") */
  blocked: z.array(z.string()),
  news: z.array(NewsSchema),
  lastAiRun: z.string(),
  /** Glaubwürdigkeit je Verein (0–1) */
  credibility: z.record(z.number()),
  /** Marktpreis je Leistungsklasse (Ligaebene des Gehaltsniveaus 1–3), passt sich jeden Sommer dem verfügbaren Geld an; fehlt = 1 */
  priceIndex: z.record(z.number()).default({}),
  /** Knappheitsmarkt: Zuschlag/Abschlag je Zelle „band:gruppe:de|imp“ (−0,15 bis +0,6), fehlt = 0 */
  scarcity: z.record(z.number()).default({}),
  /** Fenster, für das der Knappheitsmarkt zuletzt berechnet wurde ("2026-planung", "2027-saison") */
  scarcityWindow: z.string().default(''),
});
export type Market = z.infer<typeof MarketSchema>;
export const EMPTY_MARKET: Market = { offers: [], decideBy: {}, patience: {}, blocked: [], news: [], lastAiRun: '1900-01-01', credibility: {}, priceIndex: {}, scarcity: {}, scarcityWindow: '' };
