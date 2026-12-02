/** Stadionbetrieb & Zuschauer (Meilenstein 12a).
 *
 * - Nachfrage je Heimspiel und Platzbereich (Steh, Sitz, Business); Zuschauer = min(Plätze, Nachfrage).
 *   Überhang = ausverkauft, Abgewiesene werden gezählt.
 * - Einflüsse: Fanbasis, Tabellenplatz, Form, Gegner, Derby, Wettbewerb, Wochentag, Saisonphase,
 *   Fanstimmung, Identifikationsfiguren, Event-Boni, Spieltagsaktion, Preis (je Bereich eigene Preisempfindlichkeit).
 * - Catering: Eigenbetrieb (Risiko und Ertrag) oder Pächter (feste Pacht + kleine Umsatzbeteiligung). Fanshop monatlich.
 * - Heimvorteil der Engine aus Menge (Auslastung) und Art (Stimmung in der Halle) der Zuschauer.
 *
 * Dateien: constants (ST), prices, demand (Prognose, Heimvorteil), seasonTickets, catering (inkl. Fanshop),
 * settle (Abrechnung eines Heimspiels), planning (Planung, Geschäftsführer, KI, Saisonwechsel), actions (Spieltagsaktionen) */
export * from './constants.ts';
export * from './catchment.ts';
export * from './prices.ts';
export * from './demand.ts';
export * from './seasonTickets.ts';
export * from './catering.ts';
export * from './settle.ts';
export * from './planning.ts';
export * from './actions.ts';
export * from './stats.ts';
