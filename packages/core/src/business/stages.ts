/**
 * P-09 E19: Tabellen der dreistufigen Betriebsbereiche in degressiver Form (`DEGRESSIVE`).
 * Blattdatei (nur Config). Jede Funktion liefert die gültige Tabelle zum Zeitpunkt des Aufrufs (Overrides der Simulationsumgebung wirken).
 */
import { DEGRESSIVE as N, OFFICE_COST } from '../config/business.ts';

export const officeCostT = () => N.OFFICE_COST;
export const salesSeasonT = () => N.SALES_SEASON;
export const salesSingleT = () => N.SALES_SINGLE;
export const salesBusinessT = () => N.SALES_BUSINESS;
export const marketingImageT = () => N.MARKETING_IMAGE;
export const marketingShopT = () => N.MARKETING_SHOP;
export const marketingLoyaltyT = () => N.MARKETING_LOYALTY;
export const marketingFanbaseT = () => N.MARKETING_FANBASE;
export const fancareMoodT = () => N.FANCARE_MOOD;
export const fancareAngerT = () => N.FANCARE_PRICE_ANGER;
export const fancareRiskT = () => N.FANCARE_RISK;
export const adminEfficiencyT = () => N.ADMIN_EFFICIENCY;
export const securityCostT = () => N.SECURITY_COST;
export const securityFamilyT = () => N.SECURITY_FAMILY;
export const mediaCostT = () => N.MEDIA_COST;
export const mediaIncomeT = () => N.MEDIA_INCOME;
export const mediaImageT = () => N.MEDIA_IMAGE;
export const citySizeT = () => N.CITY_SIZE;
export const cityRevT = () => N.CITY_REV;
export const cityFanbaseT = () => N.CITY_FANBASE;
export const onlineFixedT = () => N.ONLINE_FIXED;
export const onlineRevT = () => N.ONLINE_REV;
export const travelComfortT = () => N.TRAVEL_COMFORT;
export const travelMoraleT = () => N.TRAVEL_MORALE;
export const equipmentCostT = () => N.EQUIPMENT_COST;
export const equipmentInjuryT = () => N.EQUIPMENT_INJURY;
export const equipmentMoraleT = () => N.EQUIPMENT_MORALE;
export const equipmentOutfitterT = () => N.EQUIPMENT_OUTFITTER;
