/** Datenmodell: Sponsoring */
import { z } from 'zod';

export const SPONSOR_SLOTS = ['main', 'sleeve', 'pants', 'helmet', 'ice', 'boards', 'naming', 'outfitter', 'business'] as const;
export const SponsorSlotSchema = z.enum(SPONSOR_SLOTS);
export type SponsorSlot = z.infer<typeof SponsorSlotSchema>;
export const SPONSOR_TYPES = ['mittelstand', 'konzern', 'brauerei', 'autohaus', 'bank', 'startup'] as const;
export const SponsorTypeSchema = z.enum(SPONSOR_TYPES);
export type SponsorType = z.infer<typeof SponsorTypeSchema>;
/**
 * Ligaklausel eines Sponsorvertrags (P-06, Matthias 07.12.2026): beim Ligawechsel folgt der Betrag dem Liganiveau (`adjust`),
 * der Vertrag endet (`leagueOnly`) oder der Betrag bleibt fest (`none` – wer die Klausel nicht verhandelt, hat Pech bzw. Glück).
 */
export const LeagueClauseSchema = z.enum(['adjust', 'leagueOnly', 'none']);
export type LeagueClause = z.infer<typeof LeagueClauseSchema>;
export const SponsorBonusSchema = z.object({
  kind: z.enum(['playoffs', 'semifinal', 'title', 'top6', 'attendance']),
  amount: z.number(),
  /** bei 'attendance': Zuschauerschnitt (Anteil der Halle) */
  threshold: z.number().optional(),
});
export type SponsorBonus = z.infer<typeof SponsorBonusSchema>;

/** Laufender Sponsorenvertrag */
export const SponsorDealSchema = z.object({
  id: z.string(),
  slot: SponsorSlotSchema,
  name: z.string(),
  type: SponsorTypeSchema,
  /** Grundbetrag pro Saison (€) */
  base: z.number(),
  bonuses: z.array(SponsorBonusSchema).default([]),
  /** Pflichttermine pro Saison und davon erledigt */
  termine: z.number().int().default(0),
  termineDone: z.number().int().default(0),
  /** läuft bis einschließlich dieser Saison (Startjahr) */
  untilSeason: z.number().int(),
  /** Zufriedenheit 0–100 */
  satisfaction: z.number().default(60),
  /** Ausstieg bei Abstieg */
  relegationExit: z.boolean().default(false),
  /** Ligaklausel (P-06) */
  leagueClause: LeagueClauseSchema.default('none'),
  /** Loyalität 0–100: wächst über die Jahre aus Zufriedenheit (Tempo je Typ) */
  loyalty: z.number().default(30),
  /** Partner seit (Startjahr der ersten Saison) */
  since: z.number().int().optional(),
  /** Dieser Vertrag gilt ab dieser Saison; im Sommer geschlossene sind schon für die neue Liga bemessen */
  from: z.number().int().optional(),
});
export type SponsorDeal = z.infer<typeof SponsorDealSchema>;

/** Angebot für eine freie Fläche (verhandelbar in bis zu 3 Runden) */
export const SponsorOfferSchema = z.object({
  id: z.string(),
  slot: SponsorSlotSchema,
  name: z.string(),
  type: SponsorTypeSchema,
  base: z.number(),
  bonuses: z.array(SponsorBonusSchema).default([]),
  termine: z.number().int(),
  years: z.number().int(),
  relegationExit: z.boolean().default(false),
  /** Ligaklausel (P-06): Vorschlag des Partners, verhandelbar */
  leagueClause: LeagueClauseSchema.default('none'),
  /** verdeckte Schmerzgrenze des Partners (Grundbetrag bei gleichen Terminen) */
  limit: z.number(),
  /** Verhandlungsrunde 0–3 */
  round: z.number().int().default(0),
  /** letzte Antwort des Partners */
  reply: z.string().optional(),
  /** gilt bis */
  until: z.string(),
  /** Verlängerung eines bisherigen Partners: dessen Loyalität und Partner-seit */
  loyalty: z.number().optional(),
  since: z.number().int().optional(),
});
export type SponsorOffer = z.infer<typeof SponsorOfferSchema>;

export const ClubSponsorsSchema = z.object({
  deals: z.array(SponsorDealSchema).default([]),
  offers: z.array(SponsorOfferSchema).default([]),
  /** Geschäftsführer verhandelt selbst */
  delegate: z.boolean().default(false),
  /** Leitlinie für den Geschäftsführer */
  strategy: z.enum(['safe', 'balanced', 'bonus']).default('balanced'),
  /** in dieser Saison ausgezahlte Boni (Anzeige) */
  paidBonus: z.number().default(0),
  /** Ruf nach Zwangsabstieg/Insolvenz: neue Angebote schwächer bis einschließlich dieser Saison */
  stainUntil: z.number().int().nullable().default(null),
});
export type ClubSponsors = z.infer<typeof ClubSponsorsSchema>;
