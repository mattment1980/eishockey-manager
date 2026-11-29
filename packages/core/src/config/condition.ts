/**
 * Stellschrauben: Fitness und Form.
 * Genutzt in: condition.ts.
 * Prüfen nach Änderung: pnpm check:params condition (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const COND = {
  /** Fitnessverlust je Eiszeitminute (Feldspieler) */
  DRAIN_PER_MIN: 0.5,
  /** Fitnessverlust Torhüter je 60 Minuten */
  DRAIN_GOALIE: 9,
  /** Erholung je Tag als Anteil des Rückstands auf 100 (Basis + Ausdauer je Anzeigepunkt) */
  RECOVER_BASE: 0.2,
  RECOVER_STAMINA: 0.008,
  /** Rückkehr der Form zur Mitte je Spiel */
  FORM_REVERT: 0.1,
  /** Rückkehr zur Mitte je Spieltag ohne Einsatz */
  FORM_REVERT_IDLE: 0.04,
};
