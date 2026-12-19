/**
 * Wertprüfung für Eingaben des Managers (T-14 Schicht 1, E1.4): Jede Eingabe prüft ihre Angaben selbst und meldet Ungültiges,
 * statt es in den Spielstand zu schreiben. Die erlaubten Auswahlwerte kommen aus dem Datenformat (`@ehm/schema`, z. B.
 * `YouthFocusSchema.options`) – keine zweite Liste. Ungültig heißt: nicht im Datenformat vorgesehen (falscher Typ, erfundene
 * Auswahl, unmögliches Datum, Zahl außerhalb der Spanne). „Nichts zu tun“ bei gültigem Wert bleibt still.
 */
import type { World } from '@ehm/schema';

/** Ergebnis einer abgelehnten Eingabe: Welt unverändert, Meldung an den Manager */
export type Refused = { world: World; error: string };

export const INPUT_MSG = {
  choice: 'Diese Auswahl gibt es nicht.',
  date: 'Kein gültiges Datum.',
  number: 'Kein gültiger Wert.',
  termine: 'Zu viele Termine in dieser Woche: höchstens zwei, in einer Woche mit drei Spielen einer.',
  unknown: 'Nicht gefunden.',
  crash: 'Die Eingabe konnte nicht ausgeführt werden. Der Spielstand bleibt unverändert.',
} as const;

/** Eingabe ablehnen: Welt unverändert, mit Meldung */
export const refuseInput = (world: World, error: string = INPUT_MSG.choice): Refused => ({ world, error });

/** Wert ist einer der erlaubten Auswahlwerte (Liste aus dem Datenformat) */
export const isOneOf = <T extends string | number | boolean>(value: unknown, allowed: readonly T[]): value is T =>
  (allowed as readonly unknown[]).includes(value);

/** Kalendertag im Format JJJJ-MM-TT, den es wirklich gibt */
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Endliche Zahl, optional in einer Spanne (Grenzen eingeschlossen) */
export const isNum = (value: unknown, min = -Infinity, max = Infinity): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;

/** Ganze Zahl in einer Spanne */
export const isInt = (value: unknown, min = -Infinity, max = Infinity): value is number => isNum(value, min, max) && Number.isInteger(value);

/** Einfaches Objekt (kein Array, nicht null) */
export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Teilstück passt zu seinem Baustein im Datenformat (z. B. `TrainingSchema` nach einer Änderung) – geprüft wird nur dieses Teilstück */
export const fitsSchema = (schema: { safeParse: (v: unknown) => { success: boolean } }, value: unknown): boolean => schema.safeParse(value).success;
