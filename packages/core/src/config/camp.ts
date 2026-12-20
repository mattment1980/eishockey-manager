/**
 * Stellschrauben: Trainingslager (Sommer; mit P-25 auch Kurz-Trainingslager in der Saison).
 * Genutzt in: training/camp.ts. Namen und Texte der Lager stehen dort; hier nur die Zahlen.
 * Prüfen nach Änderung: pnpm check:params camp.
 */

/** Wirkung eines Lagers bei Stärke 1 (7 Tage im Sommer) */
export interface CampValues {
  /** Preis je Woche in Euro (Sommer: × Größe des Vereins); Spanne 0–40 000 */
  costPerWeek: number;
  /** Reihenchemie: Anteil der Lücke zu CAMP.CHEM_CAP; Spanne 0–0,5 */
  chem: number;
  /** Eingespieltheit: Faktor auf das Lerntempo (× CAMP.FAM_RATE); Spanne 0–0,5 */
  fam: number;
  /** Fitness bzw. Frische in Punkten; Spanne −5 bis +15 */
  fitness: number;
  /** Moral in Punkten; Spanne −2 bis +5 */
  morale: number;
  /** Chance auf eine Verletzung im Lager; Spanne 0–0,5 */
  injury: number;
}

/** Lager-Arten des Sommers (Kennung → Werte) */
export const CAMP_VALUES: Record<'home' | 'alps' | 'nordic' | 'team', CampValues> = {
  home: { costPerWeek: 0, chem: 0.05, fam: 0.08, fitness: 0, morale: 0.5, injury: 0 },
  alps: { costPerWeek: 22000, chem: 0.08, fam: 0.12, fitness: 4, morale: -0.5, injury: 0.35 },
  nordic: { costPerWeek: 16000, chem: 0.1, fam: 0.3, fitness: 1, morale: 0.5, injury: 0.15 },
  team: { costPerWeek: 11000, chem: 0.3, fam: 0.04, fitness: -1, morale: 3, injury: 0 },
};

export const CAMP = {
  /** Kosten: ab der zweiten Woche Faktor LONG_DISCOUNT, gerundet auf COST_STEP Euro */
  LONG_DISCOUNT: 0.9, COST_STEP: 500,
  /** Stärke nach Dauer: STRENGTH_BASE + STRENGTH_PER_WEEK × Tage / 7 (1–MAX_DAYS Tage) – 7 Tage = 1, 14 Tage = 1,5 */
  STRENGTH_BASE: 0.5, STRENGTH_PER_WEEK: 0.5, MAX_DAYS: 14,
  /** Reihenchemie wächst im Lager bis zu diesem Wert; Spanne 80–100 */
  CHEM_CAP: 90,
  /** Eingespieltheit: Lerntempo × FAM_RATE × Wert des Lagers × Stärke, höchstens FAM_MAX */
  FAM_RATE: 4, FAM_MAX: 0.6,
  /** Untergrenze von Fitness bzw. Frische und der Moral nach dem Lager */
  FITNESS_MIN: 60, MORALE_MIN: 5,
  /** Höhentraining: Chance je Spieler auf +1 Ausdauer (× Stärke); Spanne 0–1 */
  ALPS_STAMINA: 0.5,
  /** Verletzung im Lager trifft einen der besten … Spieler */
  INJURY_AMONG: 18,
  /**
   * KI bucht ein eigenes Sommerlager wie der Manager (T-14 S3 P4, E3.25; gleiche Arten, Werte, Kosten über `campImpact`). AI_ON: Schalter der
   * Variante `p4-ki-lager`. Wahl: Teambuilding, wenn die Ø Moral des Kaders unter AI_TEAM_BELOW liegt oder die Ruhe unter AI_CALM_BELOW;
   * sonst Turnier in Skandinavien bei Saisonziel in AI_NORDIC_GOALS; sonst zu Hause. Dauer AI_DAYS_LONG, wenn das Geld reicht (Platz im
   * Saisonplan über der Untergrenze des Kontokorridors, wie Kurz-Trainingslager), sonst AI_DAYS_SHORT; reicht es nicht, zu Hause.
   * Spannen AI_TEAM_BELOW 40–60 · AI_CALM_BELOW −20–20 · Tage 3–14
   */
  AI_ON: false, AI_TEAM_BELOW: 52, AI_CALM_BELOW: 0, AI_NORDIC_GOALS: ['title', 'semifinal'] as string[], AI_DAYS_LONG: 14, AI_DAYS_SHORT: 7,
};
