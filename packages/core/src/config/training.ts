/**
 * Stellschrauben: Training und Taktik-Eingespieltheit.
 * Genutzt in: familiarity.ts, training.ts.
 * Prüfen nach Änderung: pnpm check:params training (zusätzlich: pnpm sim seasons 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const TRAIN = {
  /** Entwicklungsumfang einer typischen Woche (Bezugsgröße für Faktor 1,0) */
  DEV_REF: 1.65,
  /** Wirkung des Umfangs auf das Entwicklungstempo: 0,85 + 0,15 × Umfang/Bezug, begrenzt */
  DEV_MIN: 0.82,
  DEV_MAX: 1.15,
  /** Gewicht des Schwerpunkts bei der Verteilung auf die Attribute (Anteil 1,0 → Gewicht 1 + FOCUS_WEIGHT) */
  FOCUS_WEIGHT: 2.2,
  /** Einzeltraining: Tempo-Bonus bei durchgehendem Einzeltraining und Gewicht des Schwerpunkts */
  INDIV_BOOST: 0.22,
  INDIV_WEIGHT: 3,
  /** Eingespieltheit je Einheit (Anteil des Lerntempos eines Spiels) */
  FAM: 0.55,
  /** Reihenchemie je Einheit (Anteil der Lücke zu 88) */
  CHEM: 0.035,
  /** Moralabzug bei 2 bzw. 3 harten Einheiten in einer Woche */
  HARD2: -1.2,
  HARD3: -3,
  /** Erholungstempo zwischen den Spielen: neutral bei Belastung 5 */
  RECOVERY_PER_LOAD: 0.04,
  RECOVERY_PER_REGEN: 0.05,
};

export const FAM_DEFAULT = 35;

export const FAM_NEUTRAL = 60;

export const FAM_FLOOR = 30;
