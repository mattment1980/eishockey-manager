/**
 * Betrieb & Geschäftsstelle (S-02b): Stufen und Wirkungen (Blattdatei, X-11 – nur Schema, Config und Blattdateien,
 * damit Stadion, Fans, Marktwert, Verletzungen und Spieltag sie ohne Import-Kreise nutzen können).
 * Grundprinzip wie bei den Räumen (S-02a): Der Geschäftsführer verstärkt die positiven Wirkungen aller Abteilungen.
 */
import type { Club, ClubBusiness, World } from '@ehm/schema';
import { ClubBusinessSchema } from '@ehm/schema';
import { GM_AMP, EQUIPMENT } from '../config/business.ts';
import { businessManager } from '../people/sponsorPeople.ts';
import { roomAmp } from '../base/venueEffects.ts';
import { toDisplay } from '../base/ratings.ts';
import { adminEfficiencyT, equipmentInjuryT, equipmentMoraleT, equipmentOutfitterT, fancareAngerT, fancareMoodT, fancareRiskT, marketingFanbaseT, marketingImageT, marketingLoyaltyT, marketingShopT, mediaImageT, salesBusinessT, salesSeasonT, salesSingleT, securityFamilyT, travelMoraleT } from './stages.ts';
import { contractedTo } from '../base/update.ts';

const DEFAULT: ClubBusiness = ClubBusinessSchema.parse({});
/** Betrieb eines Vereins (alte Vereine ohne Feld: Standardwerte) */
export const bizOf = (club: Club | undefined): ClubBusiness => club?.business ?? DEFAULT;

/** Verstärker des Geschäftsführers (ohne GF schwächer) */
export function gmAmp(world: World, clubId: string): number {
  const gm = businessManager(world, clubId);
  return gm ? GM_AMP.BASE + GM_AMP.PER * gm.skill : GM_AMP.NONE;
}
/** Positive Wirkung verstärken, negative bleiben */
const up = (x: number, amp: number) => (x > 0 ? x * amp : x);

/** Vertrieb: Dauerkarten, Einzelkarten, Firmen- und Gruppenkarten (Anteile, 0 = neutral) */
export const salesSeason = (world: World, club: Club) => up(salesSeasonT()[bizOf(club).office.sales], gmAmp(world, club.id));
export const salesSingle = (world: World, club: Club) => up(salesSingleT()[bizOf(club).office.sales], gmAmp(world, club.id));
export const salesBusiness = (world: World, club: Club) => up(salesBusinessT()[bizOf(club).office.sales], gmAmp(world, club.id));

/** Marketing: Presseraum verstärkt (S-02a), Geschäftsführer verstärkt */
const mkAmp = (world: World, club: Club) => gmAmp(world, club.id) * roomAmp(club, 'press');
export const marketingLoyalty = (world: World, club: Club) => up(marketingLoyaltyT()[bizOf(club).office.marketing], mkAmp(world, club));
export const marketingFanbase = (world: World, club: Club) => up(marketingFanbaseT()[bizOf(club).office.marketing], mkAmp(world, club));
export const marketingImage = (world: World, club: Club) => up(marketingImageT()[bizOf(club).office.marketing], mkAmp(world, club));
export const marketingShop = (world: World, club: Club) => up(marketingShopT()[bizOf(club).office.marketing], mkAmp(world, club));

/** Fanbetreuung: Ziel der Fanstimmung (Punkte über/unter 50), Ärger über Preiserhöhungen, Risiko von Vorfällen */
export const fanMoodShift = (world: World, club: Club) => up(fancareMoodT()[bizOf(club).office.fans], gmAmp(world, club.id));
export const priceAnger = (club: Club) => fancareAngerT()[bizOf(club).office.fans];
export const fanRisk = (club: Club) => fancareRiskT()[bizOf(club).office.fans];

/** Verwaltung: Einkauf (Spieltag, Ausrüstung, Reisen) */
export const adminEfficiency = (club: Club | undefined) => adminEfficiencyT()[bizOf(club).office.admin];

/** Sicherheitsdienst: Familien und Gelegenheitsfans (Nachfrage Sitzplatz) */
export const securityFamily = (club: Club) => securityFamilyT()[bizOf(club).security];

/** Medienteam: Image im Marktwert (Faktor) */
export const mediaImage = (club: Club) => 1 + mediaImageT()[bizOf(club).media] * (mediaImageT()[bizOf(club).media] > 0 ? roomAmp(club, 'press') : 1);
/** Image aus Marketing und Medienteam (Faktor im Marktwert) */
export const businessImage = (world: World, club: Club) => (1 + marketingImage(world, club)) * mediaImage(club);

/** Zeugwart (Sorgfalt 1–20) */
export function keeperAmp(world: World, clubId: string): number {
  const k = world.staff.find((s) => contractedTo(s, clubId) && s.role === 'equipmentManager');
  return k ? EQUIPMENT.KEEPER_BASE + EQUIPMENT.KEEPER_PER * toDisplay(k.ratings.discipline) : EQUIPMENT.KEEPER_NONE;
}
/** Ausrüstung: Verletzungsrisiko × (Zeugwart verstärkt den Nutzen) */
export const equipmentInjury = (world: World, club: Club) => equipmentInjuryT()[bizOf(club).equipment] * (1 - (keeperAmp(world, club.id) - 1) * 0.05);
/** Ausrüstung: Moral am Spieltag (klein) */
export const equipmentMorale = (world: World, club: Club) => up(equipmentMoraleT()[bizOf(club).equipment], keeperAmp(world, club.id));
/** Anteil der Ausrüstungskosten, den ein Ausrüster-Sponsor übernimmt */
export const outfitterCover = (club: Club) => equipmentOutfitterT()[bizOf(club).equipment];

/** Reise-Leitlinie: Moral am Spieltag (klein) */
export const travelMorale = (club: Club) => travelMoraleT()[bizOf(club).travel];

export const BIZ_LEVEL_LABEL = { low: 'sparsam', normal: 'normal', high: 'stark' } as const;
export const TRAVEL_LABEL = { low: 'sparsam', normal: 'normal', high: 'komfortabel' } as const;
export const MEDIA_LABEL = { none: 'keins', small: 'klein', pro: 'professionell' } as const;
export const CITY_SHOP_LABEL = { none: 'keiner', small: 'klein', flagship: 'Flagship-Store' } as const;
export const ONLINE_SHOP_LABEL = { none: 'keiner', basic: 'einfach', pro: 'professionell' } as const;
export const KIT_LABEL = { standard: 'Standard', good: 'gut', top: 'top' } as const;
export const DEPT_LABEL = { sales: 'Vertrieb & Ticketing', marketing: 'Marketing', fans: 'Fanbetreuung', admin: 'Verwaltung' } as const;
