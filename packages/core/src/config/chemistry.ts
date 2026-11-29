/**
 * Stellschrauben: Chemie, Moral, Kapitänswahl.
 * Genutzt in: chemistry.ts.
 * Prüfen nach Änderung: pnpm sim calibrate 10.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const CHEM_START = 30;

/**
 * Kapitänswahl für die neue Saison (Kaderplanung in der Sommerpause): `null` = automatisch (bester Leader).
 * Ein neuer Kapitän freut sich (+6 Moral), ein abgesetzter Kapitän ist enttäuscht (−5, Teamplayer nur −2).
 */
export const CAPTAIN_PICK = { NEW: 6, DEPOSED: -5, DEPOSED_TEAMPLAYER: -2 };
