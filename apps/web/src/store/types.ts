import type { World } from '@ehm/schema';
import { runCommand, type CommandArgs, type CommandName } from '@ehm/core';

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

/**
 * Eingabe aus der Liste aller Eingaben (`core/flow/commandList.ts`) als Aktion: `cmd('setTicketPrices')` ergibt eine Funktion mit den
 * Angaben dieser Eingabe. Der Store ruft Eingaben nur so auf, nie die Funktion aus `core` direkt (Test `tests/flow/eingaben.test.ts`).
 */
export const commander = (act: Act) => <K extends CommandName>(name: K) => (...args: CommandArgs<K>): void => act((w, clubId) => {
  const r = runCommand(w, clubId, name, ...args);
  // Abgelehnte Eingabe: Hinweis in der Oberfläche statt still verwerfen (A-02); die Welt bleibt unverändert
  if (r.error && errorSink) { const msg = r.error; queueMicrotask(() => errorSink?.(msg)); }
  return r.world;
});

let errorSink: ((message: string) => void) | null = null;
/** Der Store meldet hier an, wo Fehlermeldungen abgelehnter Eingaben angezeigt werden */
export function setCommandErrorSink(fn: ((message: string) => void) | null) { errorSink = fn; }
