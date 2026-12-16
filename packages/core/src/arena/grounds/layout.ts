/**
 * Vereinsgelände in Worten (P-23 V20): Zustand eines Bauwerks für die Anzeige. Keine Bilder, keine Lage (V28: Darstellung in der Oberfläche).
 */
import type { GroundsUpkeep } from '@ehm/schema';
import { addMonths } from '../../base/index.ts';
import { GROUNDS as G } from '../../config/grounds.ts';
import { decayStage } from './prestige.ts';

/** Zustandsstufen 0–4 (V20) */
export const CONDITION_LABEL = ['Gepflegt', 'Vernachlässigt', 'Verfällt', 'Baufällig', 'Ruine'] as const;

/** Zustand in Worten: im ersten Jahr nach dem letzten Bauschritt „Neu“, solange nichts verfallen ist */
export function conditionLabel(e: GroundsUpkeep, date: string): string {
  const stage = decayStage(e.neglectMonths);
  if (stage === 0 && e.builtOn && date < addMonths(e.builtOn, G.NEW_MONTHS)) return 'Neu';
  return CONDITION_LABEL[stage];
}
