/** Schalter P-23 lesen (einziger Leser von `P23.ON`; Abbau nach dem Deploy) */
import { P23 } from '../config/p23.ts';

export const p23On = (): boolean => P23.ON;
