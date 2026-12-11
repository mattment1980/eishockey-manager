/**
 * Nachwuchsjahrgang (Sommerpause, Phase „Sommertraining“) – seit S-01 über die Akademie (`academy.ts`, `youthYear`):
 * Manager-Vereine bekommen Kandidaten für die U17 und eine vorbelegte Kaderplanung, KI-Vereine übernehmen
 * Talente wie bisher direkt (Größe und Qualität aus der Akademie, ohne Ligabonus).
 */
import type { World } from '@ehm/schema';
import { youthYear } from './academyYear.ts';

/** Jahrgang für alle Vereine (Name bleibt für ältere Aufrufer) */
export const youthIntake = (world: World, year: number): World => youthYear(world, year);
