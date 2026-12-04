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
};
