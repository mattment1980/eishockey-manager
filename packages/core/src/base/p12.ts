/** Schalter P-12 lesen (einziger Leser von `P12.ON`; Abbau nach dem Deploy) */
import { P12 } from '../config/p12.ts';

export const p12On = (): boolean => P12.ON;
