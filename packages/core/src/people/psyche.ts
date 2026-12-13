/**
 * Grundeigenschaften des Charakters (P-12 R5): Grundregeln, die Erzeugung und Veränderung nutzen.
 */
import { PSYCHE_KEYS, type Psyche } from '@ehm/schema';
import { PSYCHE } from '../config/psyche.ts';

/** Charakter in der Mitte der Skala, einzelne Werte überschreibbar (z. B. aus dem bisherigen Weltaufbau) */
export function neutralPsyche(over: Partial<Psyche> = {}): Psyche {
  return { ...(Object.fromEntries(PSYCHE_KEYS.map((k) => [k, PSYCHE.NEUTRAL])) as Psyche), ...over };
}
