/**
 * Stellschrauben: Vorstand (Saisonbilanz, Vorstandssitzung).
 * Genutzt in: board.ts, boardMeeting.ts.
 * Prüfen nach Änderung: pnpm check:params board.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

/** Gewichte der Kategorien für die Veränderung des Vertrauens (Punkte je Notenstufe) */
export const BOARD_WEIGHTS = { sport: 7, finance: 4, squad: 2, youth: 1, fans: 1 } as const;

export const BOARD = {
  /** Vertrauen, ab dem ein Ultimatum gestellt wird */
  ULTIMATUM_BELOW: 35,
  /** Vertrauen, ab dem der Vorstand mehr Geld freigibt */
  AMBITION_FROM: 45,
  /** Urlaub je Spieler (Z-6, Sommerpläne): Moral beim Saisonwechsel für „Entspannen“ bzw. Trainingsplan, Faktor des Trainingsplans auf den Leistungstest */
  REST_MORALE: 2,
  PLANS_MORALE: -1.5,
  PLANS_DEV: 1.03,
  /**
   * Finanznote der Saisonbilanz (P-06, Matthias 07.12.2026): Ergebnis gegen den Plan, Abweichung als Anteil der Einnahmen der Saison.
   * Ab GREAT über Plan sehr gut, ab KEPT (Plan eingehalten) gut, ab OK ausreichend, ab POOR schwach, darunter schlecht.
   * DEEP: Konto tiefer im Minus als dieser Anteil am Umsatz → Note höchstens GRADE_CAP_RESTRUCTURE. Spannen GREAT 0,01–0,05, OK −0,01 – −0,05
   */
  FINANCE: { GREAT: 0.02, KEPT: 0, OK: -0.03, POOR: -0.08, DEEP: 0.15 },
};
