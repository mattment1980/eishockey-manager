/**
 * Stellschrauben: Verletzungen und medizinische Abteilung.
 * Genutzt in: injuries.ts.
 * Prüfen nach Änderung: pnpm check:params injuries (zusätzlich: pnpm sim seasons 10 (Ø 1–2 Verletzte je Team)).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { InjuryKind } from '@ehm/schema';

/** Verletzungsarten: Ausfall in Tagen [min, max], Rückfallrisiko (angeschlagen gespielt), relative Häufigkeit im Spiel und im Training (0 = nie) */
export const INJURY: Record<InjuryKind, { label: string; days: [number, number]; relapse: number; game: number; training: number }> = {
  prellung: { label: 'Prellung', days: [3, 9], relapse: 0.05, game: 38, training: 8 },
  zerrung: { label: 'Zerrung', days: [6, 18], relapse: 0.12, game: 14, training: 36 },
  leiste: { label: 'Leistenprobleme', days: [7, 24], relapse: 0.15, game: 6, training: 20 },
  ruecken: { label: 'Rückenprobleme', days: [4, 16], relapse: 0.1, game: 4, training: 18 },
  muskelfaser: { label: 'Muskelfaserriss', days: [14, 32], relapse: 0.15, game: 6, training: 18 },
  gehirnerschuetterung: { label: 'Gehirnerschütterung', days: [7, 38], relapse: 0.25, game: 10, training: 0 },
  baender: { label: 'Bänderverletzung', days: [21, 52], relapse: 0.1, game: 11, training: 0 },
  bruch: { label: 'Bruch', days: [28, 63], relapse: 0.05, game: 9, training: 0 },
  schwer: { label: 'Schwere Verletzung', days: [100, 190], relapse: 0.05, game: 2, training: 0 },
};

export const INJ = {
  /** Grundrisiko je Spiel für einen Feldspieler mit 16 Minuten Eiszeit */
  GAME_BASE: 0.011,
  /** P-12 Opferbereit (a4b): Verletzungsrisiko im Spiel × (1 + OPFER_PER_BLOCK × geblockte Schüsse), nur für Opferbereite (Ziel 0,08). Startwert 0. Spanne 0–0,2 */
  OPFER_PER_BLOCK: 0,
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
  /**
   * Medizinische Abteilung (`medicalFactors`, Staff-Wert 1–20, 0 = unbesetzt): Faktor = BASE − Wert × PER, unbesetzt NONE;
   * Räume verstärken den Abstand zu „unbesetzt“. Athletiktrainer → Risiko, Physio → Ausfalldauer, Arzt → Rückfall und Prognose-Ungenauigkeit.
   */
  MED: {
    ATHLETICS: { NONE: 1.3, BASE: 1.25, PER: 0.025 },
    PHYSIO: { NONE: 1.25, BASE: 1.2, PER: 0.02 },
    RELAPSE: { NONE: 1.4, BASE: 1.3, PER: 0.03 },
    ACCURACY: { NONE: 0.5, BASE: 0.45, PER: 0.018, MIN: 0.05 },
  },
  /** Anfälligkeit (verstecktes Merkmal, ≈ 90 im Schnitt) als Faktor: BASE + Wert / DIV, begrenzt MIN–MAX */
  PRONE_BASE: 0.5, PRONE_DIV: 180, PRONE_MIN: 0.55, PRONE_MAX: 1.7,
  /** Alter: ab AGE_OLD_FROM bzw. AGE_MID_FROM höheres Risiko */
  AGE_OLD_FROM: 33, AGE_OLD: 1.25, AGE_MID_FROM: 30, AGE_MID: 1.1,
  /**
   * Risiko mit Kondition und Frische (P-25): zwei Ursachen. Frische unter FRESH_MID_BELOW bzw. FRESH_LOW_BELOW (%) → Faktor
   * FRESH_MID bzw. FRESH_LOW; Kondition unter dem eigenen Grundniveau (nicht austrainiert, z. B. nach einer Verletzung ohne Aufbau)
   * → Faktor UNTRAINED. Spanne Schwellen 70–95, Faktoren 1–2 (P-25 F30, F31)
   */
  FRESH_LOW_BELOW: 78, FRESH_LOW: 1.45, FRESH_MID_BELOW: 85, FRESH_MID: 1.15,
  UNTRAINED: 1.2,
  /** Faktor auf die Grundraten (Spiel und Training) mit Kondition und Frische – so einstellen, dass im Schnitt 1–2 Verletzte je Team bleiben; Spanne 0,5–1,5 (P-25 Schritt 4) */
  LOAD_RATE: 1,
  /** Angeschlagen gespielt: Frische höchstens dieser Wert (%), nur im Spiel; Spanne 60–90 (P-25 F27 c) */
  KNOCK_FRESH_MAX: 80,
  /**
   * Aufbau mit dem Physio: Der Spieler kommt später zurück – Verlängerung = REHAB_EXTRA × Ausfallzeit, mindestens REHAB_EXTRA_MIN,
   * höchstens REHAB_EXTRA_MAX Tage; bei Abbruch anteilig. Spanne REHAB_EXTRA 0–0,4 (P-25 F26, F36)
   */
  REHAB_EXTRA: 0.15, REHAB_EXTRA_MIN: 2, REHAB_EXTRA_MAX: 10,
  /**
   * Plätze beim Physio: ein Platz, je einer mehr ab diesen Werten (1–20) – also 1–7 → 1, 8–12 → 2, 13–20 → 3.
   * Dritter Platz ab 13 statt 15 (Matthias 16.12.2026): Der beste Physio der Startwelt hat 14, Liga 1 liegt bei 10–14. (P-25 F17)
   */
  REHAB_SLOTS_FROM: [8, 13],
  /** Spezialklinik: Preis je Spieler und Tag in Euro, fest; Aufbau ohne Verlängerung; Spanne 500–3000 (P-25 F34 a) */
  CLINIC_PER_DAY: 1500,
  /** Fitness: unter FIT_LOW_BELOW bzw. FIT_MID_BELOW höheres Risiko */
  FIT_LOW_BELOW: 80, FIT_LOW: 1.45, FIT_MID_BELOW: 88, FIT_MID: 1.15,
  /** Torhüter: Bruch und Gehirnerschütterung werden mit dieser Wahrscheinlichkeit übersprungen */
  GOALIE_SKIP_HEAD: 0.5,
  /** Ausfalldauer: mindestens DAYS_MIN Tage; Verteilung innerhalb der Spanne (Exponent > 1 = eher kurz); bis KNOCK_FULL_UNTIL Tage kein „angeschlagen“ */
  DAYS_MIN: 2, DAYS_CURVE: 1.3, KNOCK_FULL_UNTIL: 5,
  /** Rückfall: Risiko × RELAPSE_PLAYED, zusätzliche Ausfallzeit = Anteil der ersten Verletzung (mindestens RELAPSE_MIN_DAYS Tage), Formabzug halb */
  RELAPSE_PLAYED: 1.5, RELAPSE_EXTRA: 0.5, RELAPSE_MIN_DAYS: 4, RELAPSE_FORM: 0.5,
  /** Härte des Gegners: harte bzw. faire Spielweise */
  PHYS_HARD: 1.25, PHYS_FAIR: 0.85,
  /** Eiszeit: Bezug EXPOSURE_REF Sekunden (16 Minuten) = 1, begrenzt MIN–MAX */
  EXPOSURE_REF: 960, EXPOSURE_MIN: 0.3, EXPOSURE_MAX: 1.6,
  /** Training: Belastung (0–9) bezogen auf LOAD_REF, mindestens LOAD_MIN; Risiko wächst mit Exponent LOAD_EXP; Torhüter seltener */
  LOAD_MIN: 0.5, LOAD_REF: 5, LOAD_EXP: 1.5, TRAINING_GOALIE: 0.6,
};
