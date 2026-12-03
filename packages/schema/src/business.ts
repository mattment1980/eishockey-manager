/**
 * Betrieb & Geschäftsstelle (S-02b): Abteilungen der Geschäftsstelle, Medienteam, Fanshop-Verkaufsstellen, Sicherheitsdienst,
 * Reise-Leitlinie, Ausrüstung, Vorfälle und Sanktionen. Regeln in `core/business/`, Stellschrauben `core/config/business.ts`,
 * Konzept Projekt `betrieb-geschaeftsstelle.md`.
 */
import { z } from 'zod';

/** Stufe einer Abteilung bzw. Leitlinie: sparsam / normal / stark */
export const BizLevelSchema = z.enum(['low', 'normal', 'high']);
export type BizLevel = z.infer<typeof BizLevelSchema>;
export const BIZ_LEVELS = ['low', 'normal', 'high'] as const;

/** Abteilungen der Geschäftsstelle */
export const OFFICE_DEPTS = ['sales', 'marketing', 'fans', 'admin'] as const;
export type OfficeDept = (typeof OFFICE_DEPTS)[number];

export const MediaTeamSchema = z.enum(['none', 'small', 'pro']);
export type MediaTeam = z.infer<typeof MediaTeamSchema>;
export const CityShopSchema = z.enum(['none', 'small', 'flagship']);
export type CityShop = z.infer<typeof CityShopSchema>;
export const OnlineShopSchema = z.enum(['none', 'basic', 'pro']);
export type OnlineShop = z.infer<typeof OnlineShopSchema>;
export const KitLevelSchema = z.enum(['standard', 'good', 'top']);
export type KitLevel = z.infer<typeof KitLevelSchema>;

/** Vorfall bei einem Heimspiel (Pyro, Rangelei); `severe` = schwer (zählt für Sanktionen) */
export const IncidentSchema = z.object({
  date: z.string(),
  fixtureId: z.string(),
  severe: z.boolean(),
  fine: z.number().int().nonnegative(),
});
export type Incident = z.infer<typeof IncidentSchema>;

export const ClubBusinessSchema = z.object({
  office: z.object({
    sales: BizLevelSchema.default('normal'),
    marketing: BizLevelSchema.default('normal'),
    fans: BizLevelSchema.default('normal'),
    admin: BizLevelSchema.default('normal'),
  }).default({}),
  media: MediaTeamSchema.default('small'),
  shops: z.object({ city: CityShopSchema.default('none'), online: OnlineShopSchema.default('basic') }).default({}),
  security: BizLevelSchema.default('normal'),
  travel: BizLevelSchema.default('normal'),
  equipment: KitLevelSchema.default('good'),
  /** Vorfälle der letzten zwölf Monate (älteste fallen heraus) */
  incidents: z.array(IncidentSchema).default([]),
  /** Sanktion des Verbands für das nächste Heimspiel: Teilsperre der Stehplätze bzw. Geisterspiel */
  sanction: z.enum(['block', 'ghost']).nullable().default(null),
});
export type ClubBusiness = z.infer<typeof ClubBusinessSchema>;
