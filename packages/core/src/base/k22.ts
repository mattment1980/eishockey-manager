/** Schalter K-22 lesen (einziger Leser von `K22`; Abbau nach dem Deploy) */
import { K22 } from '../config/k22.ts';

/** Schritt 1: Preise aus einzelnen Verhandlungen */
export const k22Prices = (): boolean => K22.PRICES;
