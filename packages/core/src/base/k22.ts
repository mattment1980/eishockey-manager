/** Schalter K-22 lesen (einziger Leser von `K22`; Abbau nach dem Deploy) */
import { K22 } from '../config/k22.ts';

/** Schritt 1: Preise aus einzelnen Verhandlungen */
export const k22Prices = (): boolean => K22.PRICES;
/** Schritt 2: Finanz- und Platzplan je Verein */
export const k22Plan = (): boolean => K22.PLAN;
/** Schritt 3: Einnahmen */
export const k22Income = (): boolean => K22.INCOME;
/** Schritt 4: Aufhebungsverträge und Talente ohne Vertrag */
export const k22Market = (): boolean => K22.MARKET;
