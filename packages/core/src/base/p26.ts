/** Schalter P-26 lesen (einziger Leser von `P26`; Abbau nach dem Deploy) */
import { P26 } from '../config/p26.ts';
import { K08 } from '../config/k08.ts';

export const p26On = (): boolean => P26.ON;
/** Faktor auf alle Schusschwellen: mit P-26 der kalibrierte Wert, sonst `K08.THR` (B21, B15) */
export const shotThr = (): number => (P26.ON ? P26.THR : K08.THR);
/** Schütze gegen Torhüter: mit P-26 der kalibrierte Wert, sonst `K08.K_G` (B21, O-51) */
export const shotKG = (): number => (P26.ON ? P26.K_G : K08.K_G);
