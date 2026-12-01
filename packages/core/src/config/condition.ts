/**
 * Stellschrauben: Fitness und Form.
 * Genutzt in: condition.ts.
 * Prüfen nach Änderung: pnpm check:params condition (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const COND = {
  /** Fitnessverlust je Eiszeitminute (Feldspieler); 0,5 → 0,7 (M-01, 01.12.2026: Belastung soll spürbar sein) */
  DRAIN_PER_MIN: 0.7,
  /** Fitnessverlust Torhüter je 60 Minuten */
  DRAIN_GOALIE: 9,
  /** Erholung je Tag als Anteil des Rückstands auf 100 (Basis + Ausdauer je Anzeigepunkt) */
  // M-01 (01.12.2026): 0,2 + 0,008 → 0,15 + 0,006 – Topspieler bei 2 Spielen/Woche ≈ 87–92, bei 3 Spielen in 5 Tagen ≈ 80–84
  RECOVER_BASE: 0.15,
  RECOVER_STAMINA: 0.006,
  /** Rückkehr der Form zur Mitte je Spiel */
  FORM_REVERT: 0.1,
  /** Rückkehr zur Mitte je Spieltag ohne Einsatz */
  FORM_REVERT_IDLE: 0.04,
};
