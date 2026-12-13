/**
 * Stellschrauben: Spielerentwicklung und Nachwuchsjahrgang.
 * Genutzt in: development.ts, youth.ts.
 * Prüfen nach Änderung: pnpm check:params development (zusätzlich: pnpm sim seasons 10 (Ligastärke und Alter stabil) bzw. pnpm simlab --welten 3 --saisons 4 --spiele wuerfel).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const DEV = {
  /** Frust (Entscheidung Matthias 30.11.2026): Moral unter FRUST_BELOW kostet in der Saison Stärke – bis FRUST_RATE Punkte je Attribut und Saison bei Moral 0 (verteilt auf die Saisonmonate) */
  FRUST_BELOW: 35, FRUST_RATE: 8,
  /** Anteil der Lücke zum Potenzial, der pro Jahr geschlossen wird (vor allen Faktoren) */
  YEAR_RATE: 0.19,
  /** Anteil des Jahres, der auf die 8 Saisonmonate entfällt (Rest in den zwei Sommerschritten) */
  SEASON_SHARE: 0.3,
  /**
   * Z-3 – Entwicklung in zwei Schritten: Saisonbewertung (Exit-Gespräche, Eishockey-Werte) und Leistungstest am 01.08. (Athletik).
   * REVIEW_WEIGHT: Gewicht der Saisonbewertung gegenüber der natürlichen Verteilung nach Attributen (1 = wie früher im
   * gemeinsamen Sommerschritt). Der Leistungstest gleicht je Spieler aus, damit die Gesamtentwicklung je Jahr gleich bleibt.
   * Spanne 0,8–1,3 (über 1: die Saison zählt mehr, der Sommer weniger).
   */
  REVIEW_WEIGHT: 1,
  /** Grenzen des Ausgleichsfaktors im Leistungstest (Athletik), damit einzelne Werte nicht explodieren */
  ATHLETIC_K_MIN: 0, ATHLETIC_K_MAX: 2.5,
  /**
   * S-23 – Leistung wirkt auf die Saisonbewertung (Entscheidung Matthias 04.12.2026: das Potenzial bleibt, wo es ist).
   * Leistungswert = (Notenschnitt der Liga − eigener Schnitt) / GRADE_SPREAD (positiv = besser), höchstens ±GRADE_SCORE_MAX,
   * nur ab GRADE_MIN_GAMES benoteten Spielen. Ohne Noten (Ligen ohne Manager-Verein): Leistung gegenüber der Rolle aus der
   * Statistik ((Leistung − 1) × PERF_SCORE).
   */
  GRADE_MIN_GAMES: 15,
  /** Notenabstand, der einem Leistungswert von 1 entspricht (Spanne 0,3–0,6) */
  GRADE_SPREAD: 0.4,
  GRADE_SCORE_MAX: 2,
  PERF_SCORE: 1,
  /** Wachstum der Saisonbewertung × (1 + GRADE_GROWTH × Leistungswert), begrenzt auf [GROWTH_MIN, GROWTH_MAX] */
  GRADE_GROWTH: 0.25, GRADE_GROWTH_MIN: 0.5, GRADE_GROWTH_MAX: 1.5,
  /** Zusätzlicher Zuwachs bei guter Leistung (interne Punkte je Leistungswert, auch nahe am Potenzial – darüber nie) */
  GRADE_BONUS: 1.5,
  /** Abbau der Eishockey-Werte × (1 − GRADE_DECLINE × Leistungswert), begrenzt – gute Saison schützt vor Abwertung (außer bei hohem Alter) */
  GRADE_DECLINE: 0.35, GRADE_DECLINE_MIN: 0.3, GRADE_DECLINE_MAX: 1.5,
  /** Ab diesem Leistungswert „Limit verschoben“ bzw. ab −Wert „Leistung nicht gebracht“ (Anzeige) */
  VERDICT: 1.25,
  /**
   * Sommer-Motivation aus dem Exit-Gespräch (Matthias 04.12.2026): Moral aus Rückblick + Anliegen bestimmt, wie intensiv der
   * Spieler im Sommer trainiert. Faktor = Antwort-Faktoren × (1 + DRIVE_PER_MORALE × Moral), negativ verstärkt durch Diva
   * (× (1 + DRIVE_DIVA × Ausprägung)) und gedämpft durch Professionalität (× (DRIVE_PRO_BASE − DRIVE_PRO × Professionalität)).
   * Wirkt im Leistungstest wie die Sommerform (Wachstum und – umgekehrt – Abbau).
   */
  DRIVE_PER_MORALE: 0.012,
  DRIVE_DIVA: 1.5,
  DRIVE_PRO_BASE: 1.4, DRIVE_PRO: 0.8,
  DRIVE_MIN: 0.6, DRIVE_MAX: 1.35,
  /** Streuung der „Sommerform“ (log-normal, Mittelwert 1): wie gut ein Spieler den Sommer genutzt hat */
  SUMMER_FORM_SD: 0.55,
  SEASON_MONTHS: 8,
  /** Tempo nach Talent: 0,5 Sterne → 0,6 … 3 Sterne → 1,0 … 5 Sterne → 1,32 */
  TALENT_MIN: 0.6,
  TALENT_PER_STAR: 0.16,
  /** Abbau je Jahr ab Altersgrenze (interne Punkte je Jahr über der Grenze) */
  DECLINE_PHYSICAL_FROM: 29,
  DECLINE_PHYSICAL: 3,
  DECLINE_TECH_FROM: 31,
  DECLINE_TECH: 1.8,
  DECLINE_MENTAL_FROM: 35,
  DECLINE_MENTAL: 1,
  /** Torhüter reifen und altern etwa zwei Jahre später */
  GOALIE_AGE_SHIFT: 2,
  /** Chance auf einen Entwicklungssprung im Sommer (bei großer Lücke) */
  JUMP_CHANCE: 0.12,
  /**
   * Entwicklungsgrenze je Liga-Stufe (interne Punkte, 95 = Anzeige 9,5; Entscheidung Matthias 29.11.2026):
   * Oberliga ≈ 9,5, 2. Liga ≈ 13,5, 1. Liga ohne Grenze. Darüber stagniert der Spieler und will in eine höhere Liga.
   */
  LEVEL_CAP: { 2: 135, 3: 95, 4: 85 } as Record<number, number>,
  /** Anteil des normalen Wachstums oberhalb der Grenze */
  CAP_STALL: 0.1,
  /** Starke Spieler entwickeln sich in höheren Ligen schneller: ab Gesamtstärke `from` Faktor `factor` */
  LEVEL_BOOST: { 1: { from: 115, factor: 1.15 }, 2: { from: 110, factor: 1.05 } } as Record<number, { from: number; factor: number }>,
  /** Combine (Z-6): Anteil der festen Streuung je Spieler. Wirkung: höher = Veränderung zum Vorjahr folgt enger der Entwicklung im Sommer. Spanne 0 (jedes Jahr neu gewürfelt) … 1 (nur Attribute) */
  COMBINE_STABLE: 0.8,
  /**
   * Wachstum nach Alter je Attributklasse (0 … 1, `growthByAge`): bis zur ersten Altersgrenze voll (mental: erst Anstieg),
   * dann stufenweise weniger. Je Klasse [Alter, Faktor] aufsteigend; über der letzten Grenze gilt `rest`.
   */
  GROWTH_AGE: {
    physical: { steps: [[22, 1], [24, 0.6], [26, 0.25]], rest: 0 },
    technical: { steps: [[23, 1], [26, 0.65], [28, 0.3]], rest: 0.08 },
    mental: { steps: [[21, 0.7], [27, 1], [31, 0.55]], rest: 0.25 },
  },
  /** Eiszeitfaktor: Vereinslose (Eigentraining), Saisonbeginn (bis PLAY_START_GAMES Spiele: 1), ohne Einsatz */
  PLAY_FREE: 0.75, PLAY_START_GAMES: 4, PLAY_NONE: 0.7,
  /** Torhüter: Grundwert + Spanne × Anteil Starts an SHARE_GOALIE der Spiele */
  PLAY_GOALIE_BASE: 0.75, PLAY_GOALIE_SPAN: 0.5, PLAY_GOALIE_SHARE: 0.6,
  /** Feldspieler: (Grundwert + Spanne × Anteil Einsätze) × Faktor nach Eiszeit je Spiel (Minuten ab, Faktor) */
  PLAY_BASE: 0.75, PLAY_SPAN: 0.25,
  PLAY_MINUTES: [[16, 1.15], [11, 1.05], [7, 0.95]] as [number, number][], PLAY_MINUTES_REST: 0.85,
  /** Entwicklungstrainer: Anzeige-Wert, wenn keiner da ist; Faktor = BASE + (Wert / 20) × SPAN; Ausbilder (Eigenschaft ab TRAIT_MIN) für Spieler bis YOUNG_UNTIL */
  COACH_NONE: 8, COACH_BASE: 0.85, COACH_SPAN: 0.3, AUSBILDER_MIN: 50, AUSBILDER: 1.1, YOUNG_UNTIL: 23,
  /** Mentor im Verein (ab MENTOR_FROM Jahren) für Spieler bis YOUNG_UNTIL */
  MENTOR_FROM: 27, MENTOR: 1.08,
  /** Professionalität: Faktor = BASE + (Wert / 200) × SPAN; Perfektionist zusätzlich */
  PERSONALITY_BASE: 0.85, PERSONALITY_SPAN: 0.3, PERFEKTIONIST: 1.1,
  /** Streuung je Attribut: Faktor NOISE_MIN … NOISE_MIN + NOISE_SPAN */
  NOISE_MIN: 0.6, NOISE_SPAN: 0.8,
  /** Führung wächst je Jahr (ab LEADERSHIP_FROM mehr), Disziplin schwankt um ± DISCIPLINE_SWING / 2 */
  LEADERSHIP_FROM: 22, LEADERSHIP_OLD: 1.5, LEADERSHIP_YOUNG: 0.5, DISCIPLINE_SWING: 4,
  /** Sommer ohne Saisonbewertung: Abbau = (DECLINE_FORM_BASE − min(DECLINE_FORM_CAP, Form)) × Plan */
  DECLINE_FORM_BASE: 2, DECLINE_FORM_CAP: 1.6,
  /** Entwicklungssprung: nur bei Lücke über JUMP_GAP und bis JUMP_AGE; Zuwachs = Anteil der Lücke */
  JUMP_GAP: 12, JUMP_AGE: 23, JUMP_SHARE: 0.25,
  /** Abbau nach Professionalität: Faktor = PRO_DECLINE_BASE − Wert / PRO_DECLINE_DIV */
  PRO_DECLINE_BASE: 1.15, PRO_DECLINE_DIV: 400,
} as const;

export const YOUTH = {
  /** Jahresgehalt eines Fördervertrags */
  SALARY: 12_000,
  /** Laufzeit in Saisons */
  YEARS: 3,
  /** Wie viele Talente KI-Vereine höchstens übernehmen */
  AI_KEEP: 1,
  /** Größe des Jahrgangs */
  SIZE: 4,
} as const;

/**
 * Wirkungen von Charakterzügen auf Entwicklung und Abbau (P-12 a4b, Entscheidungen Matthias 13.12.2026 im Zugkatalog `docs/p12-zugkatalog.md`).
 * Startwerte für die Kalibrierung (T-07). Ein neuer Zug mit Wirkung in diesem Bereich bekommt hier seine Zeile.
 */
export const DEV_TRAITS = {
  /** Trainingsweltmeister: Trainingsanteil der Entwicklung × TRAIN_DEV (1–1,2) */
  trainingsweltmeister: { TRAIN_DEV: 1.05 },
  /** Schlendrian: Entwicklung × DEV (0,7–1), körperlicher Abbau DECLINE_EARLIER Jahre früher (0–4) */
  schlendrian: { DEV: 0.9, DECLINE_EARLIER: 2 },
  /** Spätzünder: Wachstum Technik/Mental GROWTH_LATER Jahre länger (0–4); ab JUMP_FROM Jahren Chance auf Entwicklungssprung × JUMP (1–4) */
  spaetzuender: { GROWTH_LATER: 2, JUMP_FROM: 22, JUMP: 2.5 },
  /** Athlet: körperlicher Abbau DECLINE_LATER Jahre später (0–4) */
  athlet: { DECLINE_LATER: 2 },
  /** Karrierist: Sommer-Antrieb × DRIVE (1–1,15). Markt: MARKET_TRAITS */
  karrierist: { DRIVE: 1.05 },
};
