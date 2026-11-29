/**
 * Katalog der Events: die Einträge stehen als reine Daten in content/events/ (termine.ts, zufall.ts; dazu aktionen.ts,
 * camp.ts, gespraeche.ts – diese werden in stadium/actions.ts, camp.ts, exitTalks.ts übersetzt),
 * Format und Kurzanleitung in content/events/format.ts, ausführlich in docs/events-anleitung.md.
 * Hier werden sie nur übersetzt und angemeldet.
 */
import { registerEvents } from './events.ts';
import { compileTermin, compileRandom } from './content/events/compile.ts';
import { TERMINE_SPEC } from './content/events/termine.ts';
import { ZUFALL_SPEC } from './content/events/zufall.ts';
import { AKTIONEN_SPEC } from './content/events/aktionen.ts';
import { CAMP_SPEC } from './content/events/camp.ts';
import { GESPRAECHE_SPEC } from './content/events/gespraeche.ts';

const TERMIN_LIST = TERMINE_SPEC.map(compileTermin);
const RANDOM_LIST = ZUFALL_SPEC.map(compileRandom);

registerEvents(TERMIN_LIST, RANDOM_LIST);
export { TERMIN_LIST, RANDOM_LIST, TERMINE_SPEC, ZUFALL_SPEC, AKTIONEN_SPEC, CAMP_SPEC, GESPRAECHE_SPEC };
