/** Schalter P-25 lesen (einziger Leser von `P25.ON`; Abbau nach dem Deploy) */
import { P25 } from '../config/p25.ts';

export const p25On = (): boolean => P25.ON;
