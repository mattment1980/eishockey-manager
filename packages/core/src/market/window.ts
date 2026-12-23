/**
 * Transferfenster des Gehaltsmarkts: Ab dem Start der Kaderplanung (`TRANSFER_WINDOW.PLANNING_MONTH`) gilt der Markt für die nächste
 * Saison, davor für die laufende. Früher Teil des Knappheitsmarkts (scarcity.ts, mit dem Gehaltsmarkt P-08 entfallen).
 */
import type { World } from '@ehm/schema';
import { TRANSFER_WINDOW } from '../config/market.ts';

/** Beginn der Kaderplanung für die nächste Saison: ab hier darf mit Spielern anderer Vereine verhandelt werden */
export const planningStart = (season: number): string => `${season}-${String(TRANSFER_WINDOW.PLANNING_MONTH).padStart(2, '0')}-01`;

export function transferWindowOf(world: World): { id: string; forSeason: number } {
  const planning = world.date >= planningStart(world.season);
  return planning ? { id: `${world.season}-planung`, forSeason: world.season + 1 } : { id: `${world.season}-saison`, forSeason: world.season };
}
