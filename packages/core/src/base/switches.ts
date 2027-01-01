/** Schalter der Pakete B-66 und O-151 lesen (einziger Leser; Abbau nach dem Deploy) */
import { BID_RULE, FINAL_ROOM, OWN_DEPTH, POWER_BONUS, SEATS } from '../config/k22.ts';

export const positionsOn = (): boolean => SEATS.ON;
export const bidRuleOn = (): boolean => BID_RULE.ON;
export const ownDepthOn = (): boolean => OWN_DEPTH.ON;
export const powerBonusOn = (): boolean => POWER_BONUS.ON;
/** Nur mit der neuen Bietregel: Den Spielraum gibt es erst seit ihr */
export const finalRoomOn = (): boolean => BID_RULE.ON && FINAL_ROOM.ON;
