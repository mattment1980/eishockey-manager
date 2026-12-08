/**
 * W-14 Einzugsgebiet (Entscheidung Matthias 02.12.2026): Die Stadtgröße legt das Zuschauerpotenzial fest (degressiv),
 * die Fanbasis (0–100) bestimmt, wie viel davon der Verein erreicht. Grundnachfrage = Potenzial × Ligaebene × Kurve(Fanbasis).
 * Stellschrauben: config/stadium.ts CATCHMENT, DEMAND.LEVEL.
 */
import type { CityClass, Club, World } from '@ehm/schema';
import { CATCHMENT, DEMAND, FAN_POTENTIAL as FP } from '../config/stadium.ts';
import { leagueById, levelOfClub } from '../leagues.ts';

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

/**
 * K-13 1a: Grundniveau und Potenzial der Fanbasis eines Vereins (Fanbasis-Punkte).
 * Historie aus dem Saisonarchiv (Ligaebene und Titel der letzten Saisons); fehlende Saisons zählen mit der aktuellen Liga.
 */
export function fanBaseline(world: World, club: Club): { base: number; potential: number; history: number } {
  const now = levelOfClub(world, club.id);
  const lv = (l: number) => FP.HISTORY[l] ?? FP.HISTORY[Math.max(...Object.keys(FP.HISTORY).map(Number))];
  let titles = 0, sum = 0, weight = 0;
  // Alter 0 = laufende Saison (aktuelle Liga), danach die archivierten Saisons; fehlende zählen mit der aktuellen Liga
  for (let age = 0; age < FP.HISTORY_SEASONS; age++) {
    const a = age === 0 ? null : world.archive.find((x) => x.season === world.season - age && x.table.some((r) => r.clubId === club.id));
    const level = a ? leagueById(world, a.leagueId)?.level ?? now : now;
    const wgt = FP.HISTORY_DECAY ** age;
    sum += lv(level) * wgt; weight += wgt;
    if (a && a.champion === club.id) titles++;
  }
  const history = sum / weight + Math.min(FP.TITLE_MAX, titles * FP.TITLE);
  const base = FP.BASE[cityClassOf(club)] + history + (FP.TYPE[club.profile as keyof typeof FP.TYPE] ?? 0);
  return { base, potential: base + FP.HEADROOM, history };
}
