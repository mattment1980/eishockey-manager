/**
 * Gemeinsame, vorgerechnete Testwelten (tests/globalSetup.ts → scripts/test-fixtures.ts).
 * Jeder Aufruf liefert eine frische Kopie – Tests dürfen sie verändern.
 * Eine eigene Saison nur dann simulieren, wenn der Test einen besonderen Ausgangszustand braucht.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { CONFIG, playDays } from '@ehm/core';
import { generateWorld } from '@ehm/data';

const load = (name: string): World => JSON.parse(readFileSync(new URL(`./.fixtures/${name}`, import.meta.url), 'utf8'));

/** Startwert 2026, eine Liga, nur KI-Vereine, Saison komplett gespielt (Sommerpause Phase 0) */
export const aiSeason = (): World => load('ai-season.json');
/**
 * Sommerpause von `aiSeason()`, einmal für alle Tests gespielt. Wer die Welt vorher verändert, muss selbst spielen.
 *   beforePlan / plan   letzter Tag vor und erster Tag mit dem Kaderplan nach der Saisonbilanz (Phase II)
 *   phase1 / phase2     nach dem ersten und zweiten `advanceOffseason`
 *   0710 / 0730 / 0814  dieser Tag
 *   0731 / 0801         letzter Tag der alten, erster der neuen Saison
 *   end                 vor dem ersten Spieltag
 */
export type SummerState = 'beforePlan' | 'plan' | 'phase1' | 'phase2' | '0710' | '0730' | '0731' | '0801' | '0814' | 'end';
export const summer = (state: SummerState): World => load(`summer-${state}.json`);
/** Markt am Ende jedes Tages derselben Sommerpause: offene Gebote, letzte Runden, Fristen, geplante Austausche je Verein */
export interface SummerDay {
  date: string; season: number; finals: World['market']['finals']; decideBy: World['market']['decideBy'];
  open: { playerId: string; clubId: string }[]; swaps: Record<string, NonNullable<World['clubs'][number]['plan']>['swaps']>;
}
export const summerDays = (): SummerDay[] => load('summer-days.json') as unknown as SummerDay[];
/** Startwert 2027, eine Liga, Manager = erster Verein, nach 60 Spieltagen (erstes Heimspiel: Aktion „sponsorenabend“) */
export const human60 = (): World => load('human-60.json');
/** wie human60, Saison komplett gespielt (Sommerpause Phase 0) */
export const humanSeason = (): World => load('human-season.json');
/** Stellschrauben beim Laden: Wer sie im Test verstellt hat, bekommt seine Welt frisch gerechnet statt aus der Datei */
const settings = JSON.stringify(CONFIG);
/** Erst beim ersten Aufruf rechnen, danach dasselbe Ergebnis: für teure Vorbereitungen, die sonst schon beim Laden der Testdatei liefen */
export function einmal<T>(make: () => T): () => T {
  let value: { v: T } | null = null;
  return () => (value ??= { v: make() }).v;
}
const made = new Map<string, World>();
/** Welt aus der Datei; fehlt sie, wird sie gerechnet und abgelegt. globalSetup.ts leert den Ordner, sobald sich der Spielcode ändert */
function stored(key: string, make: () => World): World {
  if (JSON.stringify(CONFIG) !== settings) return make();
  const file = new URL(`./.fixtures/${key}.json`, import.meta.url);
  let w = made.get(key);
  if (!w) {
    if (existsSync(file)) w = JSON.parse(readFileSync(file, 'utf8')) as World;
    else {
      w = make();
      // erst daneben schreiben, dann umbenennen: Mehrere Testprozesse lesen und schreiben gleichzeitig
      const tmp = new URL(`./.fixtures/${key}.${process.pid}.tmp`, import.meta.url);
      writeFileSync(tmp, JSON.stringify(w));
      renameSync(tmp, file);
    }
    made.set(key, w);
  }
  return structuredClone(w);
}
/** Ungespielte Startwelt, gleichwertig zu `generateWorld(seed, opts)` (dort rund 5 s für drei Ligen, 1 s für eine); jeder Aufruf liefert eine eigene Kopie */
export const startWorld = (seed: number, opts?: { singleLeague?: boolean }): World =>
  stored(`start-${seed}${opts?.singleLeague ? '-eine-liga' : ''}`, () => generateWorld(seed, opts));
/** Startwelt 2031 mit allen Ligen, eine komplette Saison gespielt (rund zwei Minuten): nur in langsamen Tests verwenden */
export const leagueSeason = (): World => stored('league-season-2031', () => playDays(startWorld(2031), 400));
/** Die ungespielte Ausgangswelt der Manager-Testwelten (Startwert 2027, ohne Manager) */
export const humanStart = (): World => startWorld(2027, { singleLeague: true });
