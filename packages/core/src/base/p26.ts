/** Schalter P-26 lesen (einziger Leser von `P26`; Abbau nach dem Deploy) */
import { P26, P26_OVERALL_W } from '../config/p26.ts';
import { K08 } from '../config/k08.ts';
import { OVERALL_W, TEAM_GOALIE_SHARE } from '../config/engine.ts';

export const p26On = (): boolean => P26.ON;
/** Werte der Engine, die P-26 neu setzt: mit Schalter an aus `P26`, sonst aus `K08` (THR, K_G: B21/B15; PULL*, EN_*: B1) */
export type P26Value = 'THR' | 'K_G' | 'PULL1' | 'PULL2' | 'EN_BO' | 'EN_CNT';
export const k08v = (key: P26Value): number => (P26.ON ? P26[key] : K08[key]);
/** Gewichte der Gesamtstärke je Position (B19) */
export const overallWeights = (): typeof OVERALL_W => (P26.ON ? P26_OVERALL_W : OVERALL_W);
/** Torhüteranteil der Mannschaftsstärke (B20) */
export const teamGoalieShare = (): number => (P26.ON ? P26.GOALIE_SHARE : TEAM_GOALIE_SHARE);
