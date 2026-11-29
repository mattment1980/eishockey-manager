import { hash01, ageOn } from '@ehm/core';
import type { Player } from '@ehm/schema';

/**
 * Spielerporträts (Bilder in public/portraits, Herkunft der Datenbank: Matthias).
 * Jedes Gesicht gibt es in 5 Altersstufen. Die Zuordnung ist fest über die Spieler-ID:
 * Aus der Nationalität wird eine Herkunftsgruppe gewichtet gewählt, darin ein Gesicht.
 * Neue Gesichter (face_101 …) einfach in eine Gruppe eintragen – Achtung: das mischt
 * die Zuordnung in dieser Gruppe neu.
 */
type Group = 'nord' | 'eur' | 'asia' | 'black' | 'mixed';

/** Gesichter je Gruppe, einmal von Hand gesichtet (Altersstufe 26–30) */
const FACES: Record<Group, number[]> = {
  nord: [1, 7, 9, 13, 18, 23, 24, 27, 32, 35, 39, 43, 46, 53, 57, 60, 61, 71, 74, 77, 81, 86, 92, 97],
  eur: [4, 8, 11, 14, 15, 19, 29, 37, 40, 44, 48, 49, 54, 62, 65, 68, 69, 75, 79, 84, 85, 87, 89, 93, 99],
  asia: [3, 5, 17, 21, 26, 31, 33, 45, 52, 67, 72, 83, 91, 96, 100],
  black: [2, 6, 12, 16, 22, 25, 30, 34, 47, 55, 58, 63, 66, 70, 76, 78, 82, 88, 90, 95, 98],
  mixed: [10, 20, 28, 36, 38, 41, 42, 50, 51, 56, 59, 64, 73, 80, 94],
};

type Weights = Partial<Record<Group, number>>;
const NORDIC: Weights = { nord: 0.85, eur: 0.15 };
const CENTRAL: Weights = { eur: 0.5, nord: 0.4, mixed: 0.05, black: 0.05 };
const EASTERN: Weights = { eur: 0.55, nord: 0.45 };
const NORTH_AMERICA: Weights = { nord: 0.45, eur: 0.32, black: 0.12, mixed: 0.11 };
const SOUTH: Weights = { eur: 0.85, mixed: 0.1, black: 0.05 };
const EAST_ASIA: Weights = { asia: 1 };
const OTHER: Weights = { eur: 0.4, nord: 0.3, mixed: 0.15, black: 0.1, asia: 0.05 };

const BY_NATION: Record<string, Weights> = {
  FI: NORDIC, SE: NORDIC, NO: NORDIC, DK: NORDIC, IS: NORDIC,
  DE: CENTRAL, AT: CENTRAL, CH: CENTRAL, NL: CENTRAL, BE: CENTRAL, FR: CENTRAL, GB: CENTRAL, LU: CENTRAL,
  CZ: EASTERN, SK: EASTERN, SI: EASTERN, PL: EASTERN, LV: EASTERN, LT: EASTERN, EE: EASTERN, RU: EASTERN,
  BY: EASTERN, UA: EASTERN, HU: EASTERN, KZ: EASTERN, HR: EASTERN,
  CA: NORTH_AMERICA, US: NORTH_AMERICA,
  IT: SOUTH, ES: SOUTH, PT: SOUTH,
  JP: EAST_ASIA, KR: EAST_ASIA, CN: EAST_ASIA,
};

/** Altersstufen wie in der Porträtdatenbank (Grenzen inklusive) */
const BANDS: [number, string][] = [[20, 'age_16_20'], [25, 'age_21_25'], [30, 'age_26_30'], [35, 'age_31_35'], [Infinity, 'age_36_45']];

const cache = new Map<string, number>();

/** Fest zugeordnetes Gesicht (1–100) eines Spielers */
export function faceOf(p: Pick<Player, 'id' | 'nationalities'>): number {
  const hit = cache.get(p.id);
  if (hit) return hit;
  const weights = BY_NATION[p.nationalities[0]] ?? OTHER;
  const entries = Object.entries(weights) as [Group, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = hash01(`${p.id}:group`) * total;
  let group = entries[entries.length - 1][0];
  for (const [g, w] of entries) { if ((r -= w) < 0) { group = g; break; } }
  const list = FACES[group];
  const face = list[Math.floor(hash01(`${p.id}:face`) * list.length)];
  cache.set(p.id, face);
  return face;
}

/** Bildadresse des Porträts passend zum Alter am Spieldatum */
export function portraitUrl(p: Pick<Player, 'id' | 'nationalities' | 'birthDate'>, date: string): string {
  const age = ageOn(p.birthDate, date);
  const band = BANDS.find(([max]) => age <= max)![1];
  return `${import.meta.env.BASE_URL}portraits/face_${String(faceOf(p)).padStart(3, '0')}/${band}.webp`;
}
