import { ageOn, faceOf } from '@ehm/core';
import type { Player } from '@ehm/schema';

/**
 * Spielerporträts (Bilder in public/portraits, Herkunft der Datenbank: Matthias).
 * Jedes Gesicht gibt es in 5 Altersstufen. Welches Gesicht ein Spieler trägt, entscheidet `core/faces.ts`
 * (gespeichert in `Player.face`, bei alten Spielständen wie früher aus den ersten 100).
 */

/** Altersstufen wie in der Porträtdatenbank (Grenzen inklusive) */
const BANDS: [number, string][] = [[20, 'age_16_20'], [25, 'age_21_25'], [30, 'age_26_30'], [35, 'age_31_35'], [Infinity, 'age_36_45']];

/** Bildadresse des Porträts passend zum Alter am Spieldatum */
export function portraitUrl(p: Pick<Player, 'id' | 'nationalities' | 'birthDate' | 'face'>, date: string): string {
  const age = ageOn(p.birthDate, date);
  const band = BANDS.find(([max]) => age <= max)![1];
  return `${import.meta.env.BASE_URL}portraits/face_${String(faceOf(p)).padStart(3, '0')}/${band}.webp`;
}
