/**
 * P-09 E19 (Schalter `P09.B1`): Tabellen der dreistufigen Betriebsbereiche – neue degressive Form (`DEGRESSIVE`) oder wie bisher.
 * Blattdatei (nur Config). Jede Funktion liefert die gültige Tabelle zum Zeitpunkt des Aufrufs (Overrides der Simulationsumgebung wirken).
 */
import { P09 } from '../config/p09.ts';
import { DEGRESSIVE as N, OFFICE_COST, SALES, MARKETING, FANCARE, ADMIN, SECURITY, MEDIA_TEAM, SHOPS, TRAVEL, EQUIPMENT } from '../config/business.ts';
import { INVEST } from '../config/economy.ts';

const d = <T>(neu: T, alt: T): T => (P09.B1 ? neu : alt);

export const officeCostT = () => d(N.OFFICE_COST, OFFICE_COST);
export const salesSeasonT = () => d(N.SALES_SEASON, SALES.SEASON);
export const salesSingleT = () => d(N.SALES_SINGLE, SALES.SINGLE);
export const salesBusinessT = () => d(N.SALES_BUSINESS, SALES.BUSINESS);
export const marketingImageT = () => d(N.MARKETING_IMAGE, MARKETING.IMAGE);
export const marketingShopT = () => d(N.MARKETING_SHOP, MARKETING.SHOP);
export const marketingLoyaltyT = () => d(N.MARKETING_LOYALTY, INVEST.MARKETING_LOYALTY);
export const marketingFanbaseT = () => d(N.MARKETING_FANBASE, INVEST.MARKETING_FANBASE);
export const fancareMoodT = () => d(N.FANCARE_MOOD, FANCARE.MOOD);
export const fancareAngerT = () => d(N.FANCARE_PRICE_ANGER, FANCARE.PRICE_ANGER);
export const fancareRiskT = () => d(N.FANCARE_RISK, FANCARE.RISK);
export const adminEfficiencyT = () => d(N.ADMIN_EFFICIENCY, ADMIN.EFFICIENCY);
export const securityCostT = () => d(N.SECURITY_COST, SECURITY.COST);
export const securityFamilyT = () => d(N.SECURITY_FAMILY, SECURITY.FAMILY);
export const mediaCostT = () => d(N.MEDIA_COST, MEDIA_TEAM.COST);
export const mediaIncomeT = () => d(N.MEDIA_INCOME, MEDIA_TEAM.INCOME_PER_POINT);
export const mediaImageT = () => d(N.MEDIA_IMAGE, MEDIA_TEAM.IMAGE);
export const citySizeT = () => d(N.CITY_SIZE, SHOPS.CITY_SIZE);
export const cityRevT = () => d(N.CITY_REV, SHOPS.CITY_REV);
export const cityFanbaseT = () => d(N.CITY_FANBASE, SHOPS.CITY_FANBASE);
export const onlineFixedT = () => d(N.ONLINE_FIXED, SHOPS.ONLINE_FIXED);
export const onlineRevT = () => d(N.ONLINE_REV, SHOPS.ONLINE_REV);
export const travelComfortT = () => d(N.TRAVEL_COMFORT, TRAVEL.COMFORT);
export const travelMoraleT = () => d(N.TRAVEL_MORALE, TRAVEL.MORALE);
export const equipmentCostT = () => d(N.EQUIPMENT_COST, EQUIPMENT.COST);
export const equipmentInjuryT = () => d(N.EQUIPMENT_INJURY, EQUIPMENT.INJURY);
export const equipmentMoraleT = () => d(N.EQUIPMENT_MORALE, EQUIPMENT.MORALE);
export const equipmentOutfitterT = () => d(N.EQUIPMENT_OUTFITTER, EQUIPMENT.OUTFITTER);
