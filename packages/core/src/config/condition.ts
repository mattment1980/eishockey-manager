/**
 * Stellschrauben: Fitness und Form.
 * Genutzt in: condition.ts.
 * Prüfen nach Änderung: pnpm check:params condition (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const COND = {
  /** Fitnessverlust je Eiszeitminute (Feldspieler); 0,5 → 0,7 (M-01, 01.12.2026: Belastung soll spürbar sein) */
  DRAIN_PER_MIN: 0.7,
  /**
   * Überlastung (P-22 T-3, Matthias 12.12.2026): Zuschlag auf den Fitnessverlust nach dem Spiel für jede Eiszeitminute über der
   * normalen Eiszeit, je Position (Stammposition des Spielers). Zuschlag = OVERLOAD_PER_MIN × max(0, Minuten − Schwelle), mit demselben
   * Ausdauerfaktor wie DRAIN_PER_MIN; Torhüter nicht. Zweck: Wer seine Spieler über die normale Eiszeit hinaus spielen lässt (z. B. drei
   * Reihen: Sturm 1 ≈ 25 Min. statt 22), hat sie in den folgenden Spielen müder. Beispiel: Stürmer 25 Min. → +3 Punkte je Spiel (vor Ausdauer).
   * Nur mit Schalter P22 an. Spanne OVERLOAD_PER_MIN 0–4; Schwellen nach gemessener Eiszeit bei vier Reihen (Liga 1: Sturm 1 ≈ 22, Verteidigung 1 ≈ 25).
   */
  OVERLOAD_PER_MIN: 1.5,
  OVERLOAD_FROM_F: 23,
  OVERLOAD_FROM_D: 26,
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
