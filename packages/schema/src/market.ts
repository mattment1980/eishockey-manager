/** Datenmodell: Scouting und Markt */
import { z } from 'zod';
import { BonusSchema, ClausesSchema, PerksSchema, PlayerRoleSchema, PositionSchema, PromiseTypeSchema } from './basics.ts';

/**
 * Suchauftrag an den Sportdirektor (Z-4): Position(en), Herkunft, Höchstalter, Mindeststärke, bis zu zwei Mindestwerte
 * (Anzeigeskala 1–20), Höchstgehalt (0 = egal), Laufzeit und Rolle als Angebot. Gilt in Saison und Sommer.
 */
export const SearchSchema = z.object({
  id: z.string(),
  positions: z.array(PositionSchema).default([]),
  origin: z.enum(['all', 'domestic', 'import']).default('all'),
  ageMax: z.number().int().default(40),
  overallMin: z.number().default(0),
  attrs: z.array(z.object({ key: z.string(), min: z.number() })).max(2).default([]),
  maxSalary: z.number().int().nonnegative().default(0),
  years: z.number().int().min(1).max(3).default(2),
  role: PlayerRoleSchema.default('regular'),
  active: z.boolean().default(true),
});
export type Search = z.infer<typeof SearchSchema>;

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
  /** Z-4: Suchaufträge an den Sportdirektor (Reihenfolge = Priorität) */
  searches: z.array(SearchSchema).default([]),
  /** Z-4: Spieler, die der Sportdirektor je Suchauftrag an die Scouts gegeben hat (Suchauftrag-ID → Spieler-IDs) */
  queue: z.record(z.array(z.string())).default({}),
  /** Z-4: Meldungen des Sportdirektors (fertig gescoutete Treffer); `seen` = vom Manager gesehen */
  reports: z.array(z.object({ playerId: z.string(), searchId: z.string(), date: z.string(), seen: z.boolean().default(false) })).default([]),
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
  /** B-12 (Matthias 11.12.2026): Vorvertrag mit einem Vereinslosen – gilt erst ab der nächsten Saison statt sofort (Entscheidung des Vereins) */
  fromNext: z.boolean().optional(),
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
  'market.bid', 'market.decision', 'market.promise', 'market.raise.threat', 'market.raise', 'market.pending', 'market.scarcity', 'market.league', 'market.window', 'market.final', 'market.final.warn', 'market.leave',
  'finance.crisis', 'finance.restructuring', 'finance.licence', 'backer.exit', 'backer.reply', 'backer.relief', 'stadium.incident', 'stadium.build', 'office.mishap', 'security.incident', 'security.sanction',
  'sponsor.exit', 'sponsor.deal', 'staff', 'director', 'summer', 'youth', 'youth.big', 'other', 'calm.warning',
  'load.week', 'load.low', 'load.physio',
  'prestige', 'prestige.note', 'hall', 'board.dynasty',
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
  /**
   * Letzte Runde je Spieler (K-22 L49): Beginn, zugelassene Vereine, verdeckte letzte Gebote der KI je Verein (null = steigt aus). Die Gebote gelten erst
   * am Stichtag (`decideBy`)
   */
  finals: z.record(z.object({ from: z.string(), clubs: z.array(z.string()), bids: z.record(z.object({ salary: z.number().int().nonnegative(), years: z.number().int().min(1).max(3) }).nullable()) })).default({}),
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
  /**
   * Gehaltsmarkt (P-08, Matthias 07.12.2026): Marktpreis je Segment „stärke:gruppe:i|a:j|b|a“ (Stärke-Untergrenze in 0,5er Schritten,
   * Positionsgruppe, Inland/Ausland, Alter jung/beste Jahre/alt) als Jahresgehalt; leer = noch nicht gebildet (Startwerte aus der Tabelle)
   */
  salaryPrices: z.record(z.number()).default({}),
  /** Laufender Monat je Segment: Angebote, Abschlüsse und Summe der Abschlüsse im Verhältnis zum Marktpreis */
  salaryStats: z.record(z.object({ offers: z.number(), deals: z.number(), ratio: z.number() })).default({}),
  /** Monat, in dem die Preise zuletzt gebildet wurden (JJJJ-MM) */
  priceMonth: z.string().default(''),
  /** Forderung Vereinsloser ohne Angebot als Anteil am Marktpreis (fehlt = 1), sinkt monatlich bis zum Bodenwert */
  asking: z.record(z.number()).default({}),
  /** Auslandspreis der Ausländer: Schnittpunkt mit dem deutschen Marktpreis (Anzeige-Stärke, Jahresgehalt), beim ersten Preisbilden fest */
  abroadAnchor: z.object({ q: z.number(), salary: z.number() }).nullable().default(null),
  /**
   * Abschlüsse der letzten 12 Monate (Monat, Positionsgruppe, Anzeige-Stärke) – Maßstab „hat noch einen Markt“ (Hebel 2a). Dazu Familie `f` und
   * der Basispreis `v`, den das Ergebnis der Verhandlung bedeutet (ohne Rabatte und Potenzial); `x` = ohne Angebot gegangen, kein Abschluss (K-22)
   */
  recentDeals: z.array(z.object({ m: z.string(), g: z.string(), q: z.number(), f: z.string().optional(), v: z.number().optional(), x: z.boolean().optional() })).default([]),
});
export type Market = z.infer<typeof MarketSchema>;
export const EMPTY_MARKET: Market = { offers: [], decideBy: {}, finals: {}, patience: {}, blocked: [], news: [], lastAiRun: '1900-01-01', credibility: {}, priceIndex: {}, scarcity: {}, scarcityWindow: '', salaryPrices: {}, salaryStats: {}, priceMonth: '', asking: {}, abroadAnchor: null, recentDeals: [] };

/**
 * Z-5: Berater-Anruf. `gem` = ausländischer Geheimtipp (nur im Sommer; Tryout oder Vertrag), `free` = deutscher Vereinsloser.
 * `tier` (echte Qualität, nur intern): Schnäppchen, solide, Flop. Status: offen, abgesagt/abgelaufen, verpflichtet, im Tryout,
 * im Tryout abgeworben, Tryout beendet.
 */
export const AgentCallSchema = z.object({
  id: z.string(),
  kind: z.enum(['gem', 'free']),
  playerId: z.string(),
  agent: z.string(),
  date: z.string(),
  due: z.string(),
  tier: z.enum(['gem', 'solid', 'flop']).nullable().default(null),
  /** Forderung je Saison und Laufzeit des Beraters */
  ask: z.number().int().nonnegative(),
  years: z.number().int().min(1).max(3).default(1),
  status: z.enum(['open', 'declined', 'expired', 'signed', 'tryout', 'snapped', 'ended']),
  tryoutUntil: z.string().nullable().default(null),
  fee: z.number().int().nonnegative().default(0),
  /** Tryout-Ende gesehen (Fenster) */
  seen: z.boolean().default(false),
});
export type AgentCall = z.infer<typeof AgentCallSchema>;
export const ClubAgentsSchema = z.object({ calls: z.array(AgentCallSchema).default([]) });
