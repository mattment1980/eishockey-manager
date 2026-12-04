/**
 * Spielerporträts: welches Gesicht ein Spieler trägt (Blattdatei ohne Abhängigkeiten außer `hash01`).
 * Bilder liegen in `web/public/portraits/face_<nr>/<altersstufe>.webp`; Anzeige `web/src/portraits.ts`.
 *
 * Das Gesicht wird beim Erzeugen eines Spielers einmal gewählt und in `Player.face` gespeichert.
 * Spieler ohne gespeichertes Gesicht (Spielstände vor der Erweiterung auf 400 Gesichter) bekommen es
 * wie bisher aus den ersten 100 Gesichtern (`LEGACY_FACES`) – so sieht niemand plötzlich anders aus.
 *
 * Neue Gesichter: Bilder ablegen, Nummer an die passende Gruppe in `FACES` anhängen. Das ändert nur
 * die Wahl für künftig erzeugte Spieler; `LEGACY_FACES` nie ändern.
 */
import { hash01 } from './calendar.ts';

export type FaceGroup = 'nord' | 'eur' | 'asia' | 'black' | 'mixed';

/** Die ersten 100 Gesichter, einmal von Hand gesichtet (Altersstufe 26–30). Nicht ändern (alte Spielstände). */
export const LEGACY_FACES: Readonly<Record<FaceGroup, readonly number[]>> = {
  nord: [1, 7, 9, 13, 18, 23, 24, 27, 32, 35, 39, 43, 46, 53, 57, 60, 61, 71, 74, 77, 81, 86, 92, 97],
  eur: [4, 8, 11, 14, 15, 19, 29, 37, 40, 44, 48, 49, 54, 62, 65, 68, 69, 75, 79, 84, 85, 87, 89, 93, 99],
  asia: [3, 5, 17, 21, 26, 31, 33, 45, 52, 67, 72, 83, 91, 96, 100],
  black: [2, 6, 12, 16, 22, 25, 30, 34, 47, 55, 58, 63, 66, 70, 76, 78, 82, 88, 90, 95, 98],
  mixed: [10, 20, 28, 36, 38, 41, 42, 50, 51, 56, 59, 64, 73, 80, 94],
};

/** Gesichter 101–400 (Lieferung 03.12.2026), gesichtet in Altersstufe 26–30 */
const ADDED_FACES: Readonly<Record<FaceGroup, readonly number[]>> = {
  nord: [
    104, 105, 111, 112, 115, 119, 124, 126, 129, 133, 138, 142, 145, 149, 156, 157, 164, 167, 169, 174, 177,
    183, 187, 190, 194, 196, 200, 203, 205, 216, 218, 222, 224, 225, 230, 236, 237, 241, 247, 250, 255, 257,
    268, 271, 276, 277, 279, 282, 288, 289, 295, 298, 301, 305, 308, 312, 319, 322, 328, 333, 336, 337,
    342, 345, 350, 355, 362, 363, 374, 380, 381, 388, 389, 390, 395, 400,
  ],
  eur: [
    102, 103, 106, 107, 110, 113, 114, 118, 121, 122, 123, 128, 131, 132, 136, 137, 140, 143, 144, 152, 153,
    154, 158, 159, 165, 171, 172, 178, 179, 180, 186, 188, 191, 195, 197, 198, 208, 209, 210, 211, 215, 217,
    219, 221, 226, 231, 233, 234, 235, 239, 240, 242, 243, 244, 245, 248, 251, 252, 261, 262, 263, 269, 270,
    275, 278, 281, 287, 290, 300, 302, 304, 306, 311, 313, 314, 320, 321, 323, 325, 326, 329, 330, 331, 339,
    341, 349, 352, 356, 357, 359, 365, 368, 371, 372, 373, 376, 377, 379, 383, 385, 386, 391, 394, 396, 397,
  ],
  asia: [134, 151, 166, 184, 206, 292, 299, 335, 347, 364],
  black: [
    108, 109, 116, 117, 120, 130, 141, 146, 148, 150, 162, 168, 173, 193, 207, 212, 214, 220, 223, 229, 232,
    238, 246, 258, 259, 272, 274, 286, 291, 294, 297, 303, 310, 316, 318, 324, 327, 334, 340, 343, 346, 353,
    367, 369, 378, 387, 392, 393, 398,
  ],
  mixed: [
    101, 125, 127, 135, 139, 147, 155, 160, 161, 163, 170, 175, 176, 181, 182, 185, 189, 192, 199, 201, 202,
    204, 213, 227, 228, 249, 253, 254, 256, 260, 264, 265, 266, 267, 273, 280, 283, 284, 285, 293, 296, 307,
    309, 315, 317, 332, 338, 344, 348, 351, 354, 358, 360, 361, 366, 370, 375, 382, 384, 399,
  ],
};

/** Alle Gesichter je Gruppe – Auswahl für neu erzeugte Spieler */
export const FACES: Readonly<Record<FaceGroup, readonly number[]>> = Object.fromEntries(
  (Object.keys(LEGACY_FACES) as FaceGroup[]).map((g) => [g, [...LEGACY_FACES[g], ...ADDED_FACES[g]]]),
) as Record<FaceGroup, number[]>;

type Weights = Partial<Record<FaceGroup, number>>;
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

function pick(id: string, nationality: string | undefined, table: Readonly<Record<FaceGroup, readonly number[]>>, salt: string): number {
  const weights = BY_NATION[nationality ?? ''] ?? OTHER;
  const entries = Object.entries(weights) as [FaceGroup, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = hash01(`${id}:group`) * total;
  let group = entries[entries.length - 1][0];
  for (const [g, w] of entries) { if ((r -= w) < 0) { group = g; break; } }
  const list = table[group];
  return list[Math.floor(hash01(`${id}:${salt}`) * list.length)];
}

/** Gesicht für einen neu erzeugten Spieler (fest über Spieler-ID und erste Nationalität, aus allen Gesichtern) */
export function newFace(id: string, nationality: string | undefined): number {
  return pick(id, nationality, FACES, 'face2');
}

/** Gesicht eines Spielers: gespeichert, sonst wie vor der Erweiterung aus den ersten 100 */
export function faceOf(p: { id: string; nationalities: readonly string[]; face?: number }): number {
  return p.face ?? pick(p.id, p.nationalities[0], LEGACY_FACES, 'face');
}

/**
 * G-08: Gesicht, das im Kader noch frei ist (`taken` = Gesichter der Mitspieler). Zieht mit neuen Schlüsseln nach,
 * bis eines frei ist; findet sich keins, bleibt das erste.
 */
export function freeFace(id: string, nationality: string | undefined, taken: ReadonlySet<number>): number {
  const first = newFace(id, nationality);
  if (!taken.has(first)) return first;
  for (let i = 1; i <= 40; i++) {
    const f = pick(`${id}:${i}`, nationality, FACES, 'face2');
    if (!taken.has(f)) return f;
  }
  return first;
}

/** G-08: doppelte Gesichter in einer Spielerliste (ein Kader) auflösen – der Erste behält sein Gesicht */
export function dedupeFaces<P extends { id: string; nationalities: readonly string[]; face?: number }>(list: P[]): P[] {
  const taken = new Set<number>();
  return list.map((p) => {
    const f = faceOf(p);
    if (!taken.has(f)) { taken.add(f); return p; }
    const g = freeFace(p.id, p.nationalities[0], taken);
    taken.add(g);
    return { ...p, face: g };
  });
}
