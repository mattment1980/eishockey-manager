/**
 * Stellschrauben für einen Lauf (Simulationsumgebung, Lieferung 1).
 *
 * Regel: **Ein Worker rechnet genau eine Variante.** Die Overrides werden beim Start gesetzt, bevor die Welt erzeugt oder
 * irgendetwas gerechnet wird, und nie zurückgenommen. Basis und Variante teilen sich so nie eine Modulinstanz – erzeugte
 * Welten und Zwischenspeicher (z. B. in `market/valuation.ts`) können nicht aus dem falschen Stand stammen.
 * Geprüft wird streng in `data/lab/params.ts` (Pfad vollständig vorhanden, gleiche Form des Werts).
 */
import { CONFIG } from '@ehm/core';
import * as DATA from '@ehm/data';

export type Overrides = Record<string, unknown>;

let applied = false;

/** Overrides setzen – genau einmal je Worker; ein zweiter Aufruf ist ein Programmierfehler */
export function applyOverrides(params: Overrides): void {
  if (applied) throw new Error('applyOverrides: In diesem Worker sind schon Stellschrauben gesetzt (eine Variante je Worker).');
  applied = true;
  DATA.LAB.applyParams(params);
}

/** Nur prüfen, ohne zu setzen (für den Befehl, bevor Worker starten) */
export function checkOverrides(params: Overrides): void {
  DATA.LAB.applyParams(params)();
}

/** FNV-1a über einen Text (32 Bit, hex) – ohne Node, damit der Kern auch im Browser läuft */
export function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Liga-Vorlagen, die der Weltgenerator liest und die überschreibbar sind */
const LEAGUE_KEYS = ['LEVEL_QUALITY', 'LEVEL_IMPORTS', 'FRESH_LEVELS', 'STRONG_IMPORTS', 'IMPORT_CURVE'] as const;

/** Prüfsumme der wirksamen Stellschrauben (alle Werte aus `core/config` plus die Liga-Vorlagen) */
export function configHash(): string {
  const leagues = Object.fromEntries(LEAGUE_KEYS.map((k) => [k, (DATA as unknown as Record<string, unknown>)[k]]));
  return fnv(JSON.stringify({ config: CONFIG, leagues }));
}
