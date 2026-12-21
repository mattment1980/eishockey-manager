/**
 * Katalog der Events: die Einträge stehen als reine Daten in content/events/ (termine.ts, zufall.ts; dazu aktionen.ts,
 * camp.ts, gespraeche.ts – diese werden in arena/stadium/actions.ts, camp.ts, exitTalks.ts übersetzt),
 * Format und Kurzanleitung in eventFormat.ts, ausführlich in docs/events-anleitung.md.
 * Hier werden sie nur übersetzt; das Register in events.ts liest die Listen direkt.
 */
import { compileTermin, compileRandom } from './eventCompile.ts';
import { TERMINE_SPEC } from '../content/events/termine.ts';
import { ZUFALL_SPEC } from '../content/events/zufall.ts';
import { KABINE_SPEC, ZUEGE_SPEC, LAGE_SPEC, PRIVAT_SPEC, PRAEMIE_SPEC } from '../content/events/kabine.ts';
import { PRESSE_SPEC } from '../content/events/presse.ts';
import { SCHWERE_SPEC } from '../content/events/schwere.ts';
import { AKTIONEN_SPEC } from '../content/events/aktionen.ts';
import { CAMP_SPEC } from '../content/events/camp.ts';
import { GESPRAECHE_SPEC } from '../content/events/gespraeche.ts';

const TERMIN_LIST = TERMINE_SPEC.map(compileTermin);
// P-12 b3b: Anlässe aus der Lage hinter den vorhandenen Zufallsereignissen (nur mit Schalter im Topf, `only: 'p12'`)
const RANDOM_LIST = [...ZUFALL_SPEC, ...KABINE_SPEC, ...ZUEGE_SPEC, ...LAGE_SPEC, ...PRIVAT_SPEC, ...PRAEMIE_SPEC, ...PRESSE_SPEC, ...SCHWERE_SPEC].map(compileRandom);

export { TERMIN_LIST, RANDOM_LIST, TERMINE_SPEC, ZUFALL_SPEC, KABINE_SPEC, ZUEGE_SPEC, LAGE_SPEC, PRIVAT_SPEC, SCHWERE_SPEC, AKTIONEN_SPEC, CAMP_SPEC, GESPRAECHE_SPEC };
