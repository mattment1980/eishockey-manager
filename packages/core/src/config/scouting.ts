/**
 * Stellschrauben: Scouting (Kenntnispunkte 0–400, Stufe = 1 + Punkte/100).
 * Genutzt in: scouting.ts.
 * Prüfen nach Änderung: pnpm check:params scouting.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

/** Kenntnispunkte: eigener Spieler, Start für Liga-Spieler, vereinslose In-/Ausländer, je Spiel gegeneinander, je Besuch */
export const S = {
  OWN: 400,
  LEAGUE_START: 150,
  DOMESTIC_FREE: 120,
  FOREIGN_FREE: 40,
  PER_GAME_FACED: 20,
  PER_VISIT: 60,
  /** Anteil der Punkte bei Reisen außerhalb der Einsatzregion (nur beobachtete Spieler) */
  AWAY_FACTOR: 0.5,
  /** Punkte pro Woche und Scout bei Scouting-Wert 0; + Faktor × Wert */
  WEEKLY_BASE: 110,
  WEEKLY_PER_RATING: 0.6,
};
