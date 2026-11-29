/**
 * Gemeinsame, vorgerechnete Testwelten (tests/globalSetup.ts → scripts/test-fixtures.ts).
 * Jeder Aufruf liefert eine frische Kopie – Tests dürfen sie verändern.
 * Eine eigene Saison nur dann simulieren, wenn der Test einen besonderen Ausgangszustand braucht.
 */
import { readFileSync } from 'node:fs';
import type { World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';

const load = (name: string): World => JSON.parse(readFileSync(new URL(`./.fixtures/${name}`, import.meta.url), 'utf8'));

/** Startwert 2026, eine Liga, nur KI-Vereine, Saison komplett gespielt (Sommerpause Phase 0) */
export const aiSeason = (): World => load('ai-season.json');
/** Startwert 2027, eine Liga, Manager = erster Verein, nach 60 Spieltagen (erstes Heimspiel: Aktion „sponsorenabend“) */
export const human60 = (): World => load('human-60.json');
/** wie human60, Saison komplett gespielt (Sommerpause Phase 0) */
export const humanSeason = (): World => load('human-season.json');
/** Die ungespielte Ausgangswelt der Manager-Testwelten (Startwert 2027, ohne Manager) */
export const humanStart = (): World => generateWorld(2027, { singleLeague: true });
