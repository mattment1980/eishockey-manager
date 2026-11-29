import type { World } from '@ehm/schema';

/**
 * Eine Änderung des Managers an der Welt. Alle Eingaben laufen als Aktion über `act`:
 * Läuft gerade eine Simulation (im Web Worker, auf einer Kopie der Welt), werden die Aktionen
 * gemerkt und auf das Ergebnis der Simulation erneut angewendet – so geht keine Eingabe verloren.
 */
export type Action = (world: World, clubId: string | null) => World;
export type Act = (a: Action) => void;

export interface SaveGame {
  world: World;
  clubId: string | null;
}
