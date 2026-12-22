/**
 * Stellschrauben: Training und Taktik-Eingespieltheit.
 * Genutzt in: familiarity.ts, training.ts.
 * Prüfen nach Änderung: pnpm check:params training (zusätzlich: pnpm sim seasons 10).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { TrainingFocus, TrainingIntensity } from '@ehm/schema';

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
  /**
   * Wochen ohne Pflichtspiel (Vorbereitung, Spielpause): Anteil der Strafe HARD2/HARD3 – harte Arbeit ist dort erwartet, Dauer-hart
   * kostet trotzdem etwas; ausgleichbar über Moral-Trainingslager und Team-Events (O-84, Matthias 20.12.2026). Spanne 0–1
   */
  HARD_IDLE: 0.5,
  /** Erholungstempo zwischen den Spielen: neutral bei Belastung 5 */
  RECOVERY_PER_LOAD: 0.04,
  RECOVERY_PER_REGEN: 0.05,
  /** Erholungsfaktor: neutral bei dieser Wochenbelastung, begrenzt MIN–MAX */
  RECOVERY_NEUTRAL_LOAD: 5, RECOVERY_MIN: 0.75, RECOVERY_MAX: 1.35,
  /** Wirkung des Umfangs: DEV_BASE + DEV_SPAN × Umfang/Bezug (dann begrenzt DEV_MIN–DEV_MAX); Torhüter: Teamtraining wirkt nur zum Teil GOALIE_TEAM */
  DEV_BASE: 0.85, DEV_SPAN: 0.15, GOALIE_TEAM: 0.5,
  /** Trainingslager: harte Einheiten zählen stärker für die Moral */
  CAMP_HARD: 1.5,
  /** Toleranz für harte Wochen: TOL_BASE − Professionalität / 200 × TOL_SPAN */
  TOL_BASE: 1.3, TOL_SPAN: 0.6,
  /** Volle Woche: ab CRAMMED_GAMES Spielen und einer harten Einheit zusätzlicher Abzug */
  CRAMMED_GAMES: 3, CRAMMED_FITNESS: 1.5, CRAMMED_MORALE: 0.5,
  /** Einzeltraining: Moral plus, Fitness minus */
  INDIV_MORALE: 0.5, INDIV_FITNESS: 0.6,
  /** Eingespieltheit Über-/Unterzahl je Einheit (× Lerntempo) */
  FAM_SPECIAL: 1.3,
  /** Reihenchemie wächst bis zu diesem Wert */
  CHEM_CAP: 88,
  /** Co-Trainer: unter dieser Ø-Fitness eine Stufe leichter; Baustellen ab Eingespieltheit Taktik / Special Teams / Chemie unter … */
  COACH_FIT_BELOW: 84, COACH_TACTICS_BELOW: 62, COACH_SPECIAL_BELOW: 58, COACH_CHEM_BELOW: 52,
  /** Co-Trainer: höchstens so viele Schwerpunkte aus Baustellen */
  COACH_NEEDS_MAX: 2,
  /** Einzeltraining „Talente“: Luft zum Potenzial (intern) größer als */
  AUTO_TALENT_GAP: 4,
};

/** Intensität einer Einheit: Belastung, Wirkung auf Entwicklung und Eingespieltheit, Fitness und Moral. Spanne load 0–4, dev/fam 0–1,5, fitness −5 bis +5, morale −2 bis +2 je Einheit */
export const INTENSITY: Record<TrainingIntensity, { label: string; load: number; dev: number; fam: number; fitness: number; morale: number }> = {
  hard: { label: 'Hart', load: 3, dev: 1, fam: 1, fitness: -2.6, morale: -0.4 },
  medium: { label: 'Mittel', load: 2, dev: 0.7, fam: 0.7, fitness: -1.2, morale: 0 },
  light: { label: 'Locker', load: 1, dev: 0.35, fam: 0.4, fitness: 0.3, morale: 0.7 },
  recovery: { label: 'Regeneration', load: 0, dev: 0, fam: 0, fitness: 3, morale: 0.4 },
};

/** Intensitäten des Co-Trainers nach Zahl der Spiele in der Woche (ab 3, 2, 1, 0) */
export const COACH_INTENSITIES: Record<number, TrainingIntensity[]> = {
  3: ['medium', 'light', 'recovery'], 2: ['hard', 'medium', 'recovery'], 1: ['hard', 'medium', 'light'], 0: ['hard', 'hard', 'medium'],
};

/** Anteil einer Einheit, der in die individuelle Entwicklung fließt (Feldspieler / Torhüter). Spanne je Anteil 0–1 */
export const DEV_SHARE: Record<TrainingFocus, [number, number]> = {
  athletics: [1, 0.8], offense: [1, 0.1], defense: [1, 0.1], mental: [0.8, 0.8],
  tactics: [0.4, 0.2], specialTeams: [0.5, 0.1], lines: [0.4, 0.1], goalies: [0.1, 1],
};

export const FAM_DEFAULT = 35;

export const FAM_NEUTRAL = 60;

export const FAM_FLOOR = 30;

/**
 * Wirkungen von Charakterzügen auf Training und Taktik-Lerntempo (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const TRAIN_TRAITS = {
  /** Trainingsweltmeister: Belastung harter Wochen × TOLERANCE (kleiner = verträgt mehr; 0,6–1). Weitere Wirkungen: DEV_TRAITS, COND_TRAITS */
  trainingsweltmeister: { TOLERANCE: 0.85 },
  /** Musterschüler: Taktik-Lerntempo des Vereins + LEARN je Musterschüler im Kader (0–0,01; Grundtempo ≈ 0,02–0,035). Chemie: CHEM_TRAITS */
  musterschueler: { LEARN: 0.003 },
  /** Tüftler (Kennung taktikfuchs): + SLOTS Plätze für Coaching-Regeln, + LEARN Taktik-Lerntempo (bisher im Code) */
  taktikfuchs: { SLOTS: 1, LEARN: 0.008 },
  /** Schleifer im Trainerteam: Trainingsanteil der Entwicklung × DEV (1–1,3), Fitnesskosten × FITNESS (1–1,4), in Wochen mit ≥ 2 harten Einheiten Moral − MORALE × (100 − Professionalität)/100 je Spieler (0–3) */
  schleifer: { DEV: 1.1, FITNESS: 1.15, MORALE: 1.5 },
};
