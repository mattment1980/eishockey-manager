/** Schalter P-26 lesen (einziger Leser von `P26.ON`; Abbau nach dem Deploy) */
import { P26 } from '../config/p26.ts';

export const p26On = (): boolean => P26.ON;
