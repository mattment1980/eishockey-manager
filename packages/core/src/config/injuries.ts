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
  /**
   * Verletzung senkt die Form (S-15, 01.12.2026): einmalig je erwarteter Ausfallwoche, begrenzt MIN–MAX (Form 10–90, Mitte 50);
   * Rückfall = halber Abzug. Spanne je Woche 1–5
   */
  FORM_HIT_PER_WEEK: 2.5, FORM_HIT_MIN: 4, FORM_HIT_MAX: 14,
  /** Solange verletzt, läuft die Form statt zur Mitte 50 auf diesen Wert zu (Trainingsrückstand). Spanne 35–50 */
  FORM_INJURED_TARGET: 42,
};
