/**
 * Stellschrauben: Fitness und Form.
 * Genutzt in: condition.ts.
 * Prüfen nach Änderung: pnpm check:params condition (zusätzlich: pnpm sim calibrate 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const COND = {
  /** Untergrenze der Fitness (0–100) nach Spiel, Training, Ereignis und Verletzung; der Tank im Spiel startet bei der Fitness, daher fällt er praktisch nie auf 0. Spanne 20–60 (T-12 B9) */
  FITNESS_MIN: 40,
  /** Fitnessverlust je Eiszeitminute (Feldspieler); 0,5 → 0,7 (M-01, 01.12.2026: Belastung soll spürbar sein) */
  DRAIN_PER_MIN: 1,
  /**
   * Überlastung (P-22 T-3, Matthias 12.12.2026): Zuschlag auf den Fitnessverlust nach dem Spiel für jede Eiszeitminute über der
   * normalen Eiszeit, je Position (Stammposition des Spielers). Zuschlag = OVERLOAD_PER_MIN × max(0, Minuten − Schwelle), mit demselben
   * Ausdauerfaktor wie DRAIN_PER_MIN; Torhüter nicht. Zweck: Wer seine Spieler über die normale Eiszeit hinaus spielen lässt (z. B. drei
   * Reihen: Sturm 1 ≈ 25 Min. statt 22), hat sie in den folgenden Spielen müder. Beispiel: Stürmer 25 Min. → +3 Punkte je Spiel (vor Ausdauer).
   * Spanne OVERLOAD_PER_MIN 0–4; Schwellen nach gemessener Eiszeit bei vier Reihen (Liga 1: Sturm 1 ≈ 22, Verteidigung 1 ≈ 25).
   */
  OVERLOAD_PER_MIN: 1.5,
  OVERLOAD_FROM_F: 23,
  OVERLOAD_FROM_D: 26,
  /** Fitnessverlust Torhüter je 60 Minuten */
  DRAIN_GOALIE: 9,
  /** Rückkehr der Form zur Mitte je Spiel */
  FORM_REVERT: 0.04,
  /** Rückkehr zur Mitte je Spieltag ohne Einsatz */
  FORM_REVERT_IDLE: 0.04,
  /**
   * Beständigkeit (verdeckter Wert 0–200) → Schwankung: steady = STEADY_MAX − Beständigkeit / STEADY_DIV (1,4 launisch … 0,4 sehr beständig).
   * Die Note wirkt mit (STEADY_PERF_BASE + steady × (1 − STEADY_PERF_BASE)), der Zufall voll mit steady.
   */
  STEADY_MAX: 1.4, STEADY_DIV: 200, STEADY_PERF_BASE: 0.6,
  /**
   * Note gegen die Erwartung (T-14 S3 P3): Formpunkte je Note Abstand zur Mittelnote `GRADES.REL.BASE`, linear;
   * kein eigener Zufall (die Note trägt die Schwankung des Spiels), Beständigkeit über STEADY_*. Geeicht auf Streuung der Form ≈ 11 (E3.18; Näherung aus `scripts/t14/noten-erwartung.ts`: Streuung je Spiel 0,90 → 5,3; Probelauf 1 Welt × 1 Saison ergab Streuung 13–14, daher × 11/13,8 → 4,2). Spanne 2–10.
   */
  FORM_GRADE_K: 2.7,
  /** Grenzen der Form nach einem Spiel; Spanne FORM_MIN 0–20, FORM_MAX 80–100 */
  FORM_MIN: 10, FORM_MAX: 90,
};

/**
 * Wirkungen von Charakterzügen auf Form, Fitness und Erholung (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const COND_TRAITS = {
  /** Trainingsweltmeister: Formausschlag nach Spielen × FORM_SWING (1–2) */
  trainingsweltmeister: { FORM_SWING: 1.5 },
  /** Athlet: Fitness-Erholung × RECOVER (1–1,3). Abbau: DEV_TRAITS */
  athlet: { RECOVER: 1.15 },
  /** Partylöwe: am FREE_DAYS-ten spielfreien Tag in Folge einmal Fitness FITNESS und Moral MORALE (Feier); FITNESS −8–0, MORALE 0–5 */
  partyloewe: { FREE_DAYS: 2, FITNESS: -3, MORALE: 2 },
  /** Stiller Arbeiter: Formausschlag nach Spielen × FORM_SWING (0,4–1) */
  stillerArbeiter: { FORM_SWING: 0.6 },
};
