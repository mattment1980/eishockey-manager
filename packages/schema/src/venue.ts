/**
 * Halle & Ausbau (S-02a): Besitzmodell, Blöcke (Unter-/Oberrang), Logen, VIP-Bereich, Komfort, Funktionsräume, Baustellen, Kredite.
 * Regeln in `core/venue/`, Stellschrauben `core/config/venue.ts`, Konzept Projekt `stadionausbau.md`.
 * Die Plätze der Halle (`Club.arena.capacity`, `arena.seats`) werden aus den offenen Blöcken abgeleitet.
 */
import { z } from 'zod';

/** Besitzmodell: städtische Halle (Mieter), Betreibergesellschaft (Mieter), eigene Halle */
export const OwnershipSchema = z.enum(['city', 'operator', 'own']);
export type Ownership = z.infer<typeof OwnershipSchema>;

/** Seite der Halle: Nord/Süd = Längsseiten (Gerade), West/Ost = Kurven */
export const VenueSideSchema = z.enum(['N', 'S', 'W', 'E']);
export type VenueSide = z.infer<typeof VenueSideSchema>;
export const VenueTierSchema = z.enum(['lower', 'upper']);
export type VenueTier = z.infer<typeof VenueTierSchema>;
export const BlockKindSchema = z.enum(['standing', 'seated']);
export type BlockKind = z.infer<typeof BlockKindSchema>;

/** Funktionsräume (Stufe 0–3) */
export const FACILITIES = ['vip', 'kiosks', 'press', 'homeLocker', 'awayLocker', 'medical', 'gym'] as const;
export const FacilitySchema = z.enum(FACILITIES);
export type Facility = z.infer<typeof FacilitySchema>;

/** Ein Block: Steckplatz `slot` (0…) auf Seite und Rang; Logenreihe nur auf Unterrang-Blöcken der Längsseiten */
export const VenueBlockSchema = z.object({
  side: VenueSideSchema,
  tier: VenueTierSchema,
  slot: z.number().int().min(0),
  kind: BlockKindSchema,
  seats: z.number().int().nonnegative(),
  /** Logen auf diesem Block (Anzahl; Plätze je Loge in VENUE.LOGE_SEATS) */
  loges: z.number().int().min(0).default(0),
});
export type VenueBlock = z.infer<typeof VenueBlockSchema>;

/** Bauauftrag. `key` beschreibt, was gebaut wird (z. B. "block:N:lower:2", "upper:N:2", "loges:N:1", "convert:W:lower:0", "comfort", "facility:gym", "buy", "newArena:L") */
export const VenueBuildSchema = z.object({
  key: z.string(),
  label: z.string(),
  /** Zielstufe bzw. neue Art (Umbau) */
  to: z.number().int().default(0),
  start: z.string(),
  ready: z.string(),
  /** Bausumme gesamt (Vereinsanteil) */
  cost: z.number().int().nonnegative(),
  /** Eigenmittel, Kredit oder Betreiber der Halle (S-02b: Betreiber baut und zahlt, Miete steigt dauerhaft) */
  funding: z.enum(['cash', 'loan', 'operator']),
  /** Z-5: Verzug in Tagen (bereits in `ready` enthalten) und Zahl der Baustellen-Ereignisse */
  delayDays: z.number().int().default(0),
  events: z.number().int().default(0),
});
export type VenueBuild = z.infer<typeof VenueBuildSchema>;

/** Kredit für einen Bau bzw. den Kauf der Halle: Rate je Saison bis einschließlich `untilSeason` */
export const VenueLoanSchema = z.object({
  label: z.string(),
  perYear: z.number().int().nonnegative(),
  fromSeason: z.number().int(),
  untilSeason: z.number().int(),
  /** Art des Baus: Tribüne, übrige Halle, Lizenzauflage (Grenzen der Kreditraten, T-14 E3); fehlt bei Krediten aus älteren Spielständen */
  kind: z.enum(['stand', 'hall', 'licence']).optional(),
});
export type VenueLoan = z.infer<typeof VenueLoanSchema>;

/** Z-5: Baustelle – offenes Ereignis mit Wahl, Verlauf, Meilensteine (Spatenstich, Eröffnung) für das Fenster */
export const SiteEventSchema = z.object({ defId: z.string(), buildKey: z.string(), date: z.string(), due: z.string() });
export const SiteNoticeSchema = z.object({
  key: z.string(),
  kind: z.enum(['spatenstich', 'eroeffnung']),
  label: z.string(),
  date: z.string(),
  seen: z.boolean().default(false),
});
export const ClubSiteSchema = z.object({
  pending: SiteEventSchema.nullable().default(null),
  log: z.array(z.object({ date: z.string(), defId: z.string(), title: z.string(), text: z.string(), tone: z.enum(['good', 'bad', 'mixed', 'neutral']), label: z.string() })).default([]),
  notices: z.array(SiteNoticeSchema).default([]),
});
export type ClubSite = z.infer<typeof ClubSiteSchema>;

export const ClubVenueSchema = z.object({
  ownership: OwnershipSchema.default('city'),
  blocks: z.array(VenueBlockSchema).default([]),
  /** Business-Plätze im VIP-Bereich (ohne Logen) */
  businessSeats: z.number().int().nonnegative().default(0),
  /** Komfort der Halle 0–3 (Videowürfel, Sitze, Beschallung, Klima …) */
  comfort: z.number().int().min(0).max(3).default(1),
  facilities: z.object({
    vip: z.number().int().min(0).max(3).default(0),
    kiosks: z.number().int().min(0).max(3).default(1),
    press: z.number().int().min(0).max(3).default(1),
    homeLocker: z.number().int().min(0).max(3).default(1),
    awayLocker: z.number().int().min(0).max(3).default(1),
    medical: z.number().int().min(0).max(3).default(1),
    gym: z.number().int().min(0).max(3).default(1),
  }).default({}),
  builds: z.array(VenueBuildSchema).default([]),
  loans: z.array(VenueLoanSchema).default([]),
  /** Betreiberhalle (S-02b): Mietaufschlag je Saison aus Ausbauten des Betreibers (dauerhaft) */
  operatorRent: z.number().int().nonnegative().default(0),
  /** Lizenzauflagen (S-02b): Frist – bis zum Ende dieser Saison müssen die Mindeststufen der Liga erreicht sein (null = wird beim Laden gesetzt) */
  licenceUntil: z.number().int().nullable().default(null),
  /**
   * P-09 E21: stillgelegte Stufen je Anlage (gebaut = aktive Stufe in `facilities`/`comfort` + stillgelegt). Stillgelegtes wirkt nicht,
   * kostet nur einen kleinen Erhalt; Wiedereröffnen über einen Bauauftrag `reopen:<anlage>` (Gebühr, Wartezeit).
   * Optional (fehlt = nichts stillgelegt), damit alte Spielstände gültig bleiben.
   */
  dormant: z.object({
    vip: z.number().int().min(0).max(3).default(0),
    kiosks: z.number().int().min(0).max(3).default(0),
    press: z.number().int().min(0).max(3).default(0),
    homeLocker: z.number().int().min(0).max(3).default(0),
    awayLocker: z.number().int().min(0).max(3).default(0),
    medical: z.number().int().min(0).max(3).default(0),
    gym: z.number().int().min(0).max(3).default(0),
    comfort: z.number().int().min(0).max(3).default(0),
  }).optional(),
  /** Z-5: Baustelle (Ereignisse, Meilensteine) */
  site: ClubSiteSchema.default({}),
});
export type ClubVenue = z.infer<typeof ClubVenueSchema>;
