/**
 * Stellschrauben: Verletzungen und medizinische Abteilung.
 * Genutzt in: injuries.ts.
 * Prüfen nach Änderung: pnpm check:params injuries (zusätzlich: pnpm sim seasons 10 (Ø 1–2 Verletzte je Team)).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const INJ = {
  /** Grundrisiko je Spiel für einen Feldspieler mit 16 Minuten Eiszeit */
  GAME_BASE: 0.011,
  /** Grundrisiko je Trainingswoche bei mittlerer Belastung (5) */
  TRAINING_BASE: 0.0042,
  /** Torhüter verletzen sich seltener */
  GOALIE: 0.35,
  /** Anteil der Ausfallzeit, nach dem ein Spieler angeschlagen einsetzbar ist */
  KNOCK_SHARE: 0.72,
  /** Fitnessabzug (Punkte) für angeschlagene Spieler im Spiel */
  KNOCK_FITNESS: 15,
};
