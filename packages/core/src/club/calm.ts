/**
 * Lagebild „Ruhe im Verein“ (P-12 b2, R18). Stellschrauben `config/calm.ts`.
 */
import type { ClubProfile } from '@ehm/schema';
import { CALM } from '../config/calm.ts';
import { hash01 } from '../base/index.ts';

/** Umfeldfaktor eines Vereins: Wert des Vereinstyps plus fester Zufall aus der Kennung (zieht keine Zufallszahl, Weltaufbau bleibt gleich) */
export function rollEnvironment(profile: ClubProfile, clubId: string): number {
  return Math.round((CALM.ENV[profile] + (hash01(`${clubId}:umfeld`) * 2 - 1) * CALM.ENV_SPREAD) * 100) / 100;
}
