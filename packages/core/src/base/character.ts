/**
 * P-09 E2, E46: Charakter des Vorstands (beim Mäzen-Club: des Mäzens, E3). Tabelle je Vereinstyp plus feste kleine Eigenart je Verein,
 * bestimmt aus der Vereinskennung (wiederholbar, kein Zustand). Der Wert ändert sich nicht von selbst; das Vertrauen verschiebt die
 * Haltung zur Sommerplanung (E5, E40c) – das rechnet `stance`.
 * Blattdatei (nur Schema, Config, calendar).
 */
import type { Club, ClubStadium } from '@ehm/schema';
import { CHARACTER, LEAD, type Risk } from '../config/lead.ts';
import { hash01 } from './calendar.ts';

export interface Character { patience: number; risk: Risk; floorShare: number }

const RISK_LABEL: Record<Risk, string> = { careful: 'vorsichtig', mid: 'abwägend', bold: 'risikofreudig' };
export const patienceLabel = (years: number) => (years <= 2.5 ? 'ungeduldig' : years <= 5 ? 'abwartend' : years <= 7 ? 'geduldig' : 'sehr geduldig');
export const riskLabel = (r: Risk) => RISK_LABEL[r];

/** fester Charakter des Vorstands (Typ + Eigenart) */
export function boardCharacter(club: Club): Character {
  const own = CHARACTER[club.profile] ?? CHARACTER.tradition;
  // Ohne den Mäzen fehlt das Geld im Rücken: Der Vorstand wägt ab, statt zu wagen (A-122)
  const base = club.profile === 'patron' && club.backer.gone && own.risk === 'bold' ? { ...own, risk: 'mid' as const } : own;
  const e1 = hash01(`charakter-geduld:${club.id}`) * 2 - 1, e2 = hash01(`charakter-risiko:${club.id}`) * 2 - 1;
  const patience = Math.max(1, base.patience + e1 * LEAD.EIGEN_PATIENCE);
  const floorShare = Math.min(1, Math.max(0, LEAD.RISK_FLOOR[base.risk] + e2 * LEAD.EIGEN_FLOOR));
  return { patience, risk: base.risk, floorShare };
}

/**
 * Haltung zur Sommerplanung: Charakter, verschoben durch das Vertrauen (E5; Baustein 4). Niedriges Vertrauen macht ungeduldiger und
 * risikofreudiger, hohes gelassener; begrenzt. Ab Eskalationsstufe 1 schiebt das Vertrauen nicht Richtung mehr Ausgaben (E40c).
 */
export function stance(club: Club): Character {
  const ch = boardCharacter(club);
  
  const d = (club.boardConfidence - 50) / 10;
  const stage = club.lead?.stage ?? 0;
  let dp = Math.max(-LEAD.MAX_SHIFT_PATIENCE, Math.min(LEAD.MAX_SHIFT_PATIENCE, d * LEAD.TRUST_PATIENCE));
  let df = Math.max(-LEAD.MAX_SHIFT_FLOOR, Math.min(LEAD.MAX_SHIFT_FLOOR, -d * LEAD.TRUST_FLOOR));
  if (stage >= 1) { dp = Math.max(0, dp); df = Math.min(0, df); }
  return { ...ch, patience: Math.max(1, ch.patience + dp), floorShare: Math.min(1, Math.max(0, ch.floorShare + df)) };
}

/** E26/E39: Preishaltung nach Charakter (geduldig und vorsichtig: fanfreundlich; ungeduldig oder risikofreudig: gewinnorientiert) */
export function aiPriceStrategy(club: Club): ClubStadium['strategy'] {
  const st = stance(club);
  if (st.patience >= 6 && st.risk === 'careful') return 'fans';
  if (st.patience <= 3 || st.risk === 'bold') return 'profit';
  return 'balanced';
}
