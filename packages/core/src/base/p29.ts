/** Schalter P-29 lesen (einziger Leser von `P29.ON`; Abbau nach dem Deploy) */
import { P29 } from '../config/p29.ts';

export const p29On = (): boolean => P29.ON;
