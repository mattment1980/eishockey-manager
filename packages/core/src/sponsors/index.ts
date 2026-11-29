/** Sponsoring (Meilenstein 11, Konzept „sponsoring“):
 * - 7 Werbeflächen (9 Plätze): Hauptsponsor, Trikot (Ärmel, Hose, Helm), Eisfläche, Bande, Hallenname, Ausrüster, Business-Club.
 * - 6 Partner-Typen mit eigenen Vorlieben (Erfolg, Zuschauer, Fannähe, Image, Termine) und eigener Zufriedenheit.
 * - Angebote kommen in der Sommerpause (Vertragsgespräche) und für freie Flächen auch während der Saison.
 *   Der Manager nimmt an, lehnt ab oder verhandelt (bis zu 3 Runden: Grundbetrag und Pflichttermine).
 * - Der Geschäftsführer kann die Verhandlungen nach einer Leitlinie übernehmen (sicheres Geld / ausgewogen / hohe Boni).
 * - Pflichttermine erfüllen die Spieltagsaktion „Business-Spieltag“ (stadium/actions.ts) und der Termin „Werbedreh“ (Events). Fehlende Termine kosten Zufriedenheit.
 * Die Summe aller Flächen entspricht im Schnitt dem bisherigen Sponsorenwert der Saisonplanung (`finances.sponsorIncome`).
 *
 * Dateien: catalog (Flächen, Typen, SPON, Namen), offers (Werte, Angebote), negotiate (Verhandeln, Abschließen), season (Saisonablauf) */
export * from './catalog.ts';
export * from './offers.ts';
export * from './negotiate.ts';
export * from './season.ts';
