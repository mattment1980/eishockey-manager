/**
 * W-14 Einzugsgebiet (Entscheidung Matthias 02.12.2026): Die Stadtgröße legt das Zuschauerpotenzial fest (degressiv),
 * die Fanbasis (0–100) bestimmt, wie viel davon der Verein erreicht. Grundnachfrage = Potenzial × Ligaebene × Kurve(Fanbasis).
 * Stellschrauben: config/stadium.ts CATCHMENT, DEMAND.LEVEL.
 */
import type { CityClass, Club, World } from '@ehm/schema';
import { CATCHMENT, DEMAND } from '../config/stadium.ts';
import { levelOfClub } from '../leagues.ts';

/** Einwohnerklasse; alte Spielstände ohne Angabe: geschätzt aus der Hallengröße */
export function cityClassOf(club: Pick<Club, 'location' | 'arena'>): CityClass {
  if (club.location?.cityClass) return club.location.cityClass;
  const cap = club.arena.capacity;
  return cap >= 10_000 ? 'A' : cap >= 7_000 ? 'B' : cap >= 4_500 ? 'C' : cap >= 3_000 ? 'D' : 'E';
}

const byLevel = (t: Record<number, number>, level: number) => t[level] ?? t[Math.max(...Object.keys(t).map(Number).filter((k) => k <= level))] ?? 1;

/** Kurve der Fanbasis (0–1 → 0–1): leicht überproportional, wie bisher (0,5 + 0,4 × Anteil), auf 1 bei Fanbasis 100 normiert */
const curve = (x: number) => (x * (0.5 + 0.4 * x)) / 0.9;

/** Grundnachfrage eines Heimspiels vor allen Zu- und Abschlägen */
export function baseDemandOf(club: Pick<Club, 'location' | 'arena' | 'fanBase'>, level: number): number {
  return CATCHMENT.POTENTIAL[cityClassOf(club)] * byLevel(DEMAND.LEVEL, level) * curve(Math.max(0, club.fanBase) / 100);
}

export const baseDemand = (world: World, club: Club) => baseDemandOf(club, levelOfClub(world, club.id));

/** Weltgenerator: Fanbasis, mit der die Grundnachfrage (× Zuschlag `uplift`) den Startanteil der Halle füllt */
export function startFanBase(capacity: number, cityClass: CityClass, level: number, uplift: number): number {
  const want = (capacity * byLevel(CATCHMENT.START_FILL, level)) / (CATCHMENT.POTENTIAL[cityClass] * byLevel(DEMAND.LEVEL, level) * uplift);
  // curve(x) = want → 0,4x² + 0,5x − 0,9·want = 0
  const x = (-0.5 + Math.sqrt(0.25 + 1.6 * 0.9 * want)) / 0.8;
  return x * 100;
}
