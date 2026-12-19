/**
 * Charakter (P-12 Ruhe im Verein): Grundeigenschaften, Erzeugung, Züge. Konzept `docs/ruhe-im-verein.md`, Zugkatalog `docs/p12-zugkatalog.md`.
 * Alle Werte sind Startwerte für die Kalibrierung (T-07).
 */
export const PSYCHE = {
  /** Mitte der Skala 1–200: Durchschnitt; darunter geringe, darüber große Ausprägung (R24). Fester Bezugspunkt, keine Stellschraube */
  NEUTRAL: 100,
  /**
   * P-29 E1b: Kopplung Spielwert ← Grundeigenschaft beim Erzeugen eines Spielers: Spielwert + Anteil × (Grundeigenschaft − NEUTRAL).
   * Nervenstärke ← Nervenstärke, Disziplin ← Selbstbeherrschung, Führung ← Führungswille. Nur neue Spieler; Spanne 0–1 (0 = unabhängig wie vor P-29)
   */
  COUPLE: { composure: 0.5, discipline: 0.5, leadership: 0.5 } as Record<string, number>,
  /** Streuung je Grundeigenschaft um die Mitte (Standardabweichung, Skalenpunkte); 15–35 (R10). 22 statt 25: sonst hätte jeder Dritte einen extremen Wert (Rauchtest a3) */
  SD: 22,
  /**
   * Seltene Ausreißer (R10, „richtige Psychos“): Mit EXTREME_CHANCE je Grundeigenschaft liegt der Wert EXTREME_FROM–EXTREME_TO
   * Punkte über oder unter der Mitte statt normal verteilt. EXTREME_CHANCE 0–0,08 (0,01: gut jeder Achte hat einen extremen Wert); Abstand 50–99
   */
  EXTREME_CHANCE: 0.01, EXTREME_FROM: 55, EXTREME_TO: 95,
  /** Zusammenhänge (Korrelation der Zufallsanteile, R10): Ego ↔ Verträglichkeit gegenläufig, Professionalität ↔ Ehrgeiz gleichläufig; je 0–0,5 */
  CORR_EGO_AGREE: -0.25, CORR_PRO_AMBITION: 0.25,
  /**
   * Reife mit dem Alter (R10): ab MATURE_FROM Jahren je Jahr MATURE_PER_YEAR Punkte mehr Professionalität, Nervenstärke und
   * Selbstbeherrschung, höchstens MATURE_MAX. Spannen: 0–3 Punkte je Jahr, 0–30 gesamt
   */
  MATURE_FROM: 25, MATURE_PER_YEAR: 1.5, MATURE_MAX: 15,
  /** Formbarkeit sinkt mit dem Alter (R8): MALL_BASE − Alter × MALL_PER_YEAR + Rauschen (Streuung MALL_SD), begrenzt MALL_MIN–200 */
  MALL_BASE: 180, MALL_PER_YEAR: 4, MALL_SD: 15, MALL_MIN: 10,
};

/**
 * Veränderung der Grundeigenschaften durch Erlebnisse (P-12 a6, R8): einmal am Saisonende, Punkte je Saison
 * × Formbarkeit / 100 × Beweglichkeit der Grundeigenschaft. Klein und gerichtet, kein Hintrainieren. Startwerte (T-07).
 */
export const PSYCHE_SHIFT = {
  /** Beweglichkeit je Grundeigenschaft (0 = fest, 1 = voll formbar); nicht genannte 0,5 (R8: Ego und Ehrgeiz fast fest) */
  MOBILITY: { ego: 0.2, ambition: 0.2, composure: 1, selfControl: 1, professionalism: 1, adaptability: 1 } as Partial<Record<string, number>>,
  /** Erlebnisse (Punkte je Saison, vor Formbarkeit und Beweglichkeit) */
  CAPTAIN: { dominance: 6 },
  /** junger Spieler (bis YOUNG_UNTIL) mit einem Mentor im Kader */
  MENTOR: { professionalism: 3, selfControl: 2 },
  /** junger Spieler mit Spielerversteher oder Förderer im Trainerteam */
  COACH: { professionalism: 2, selfControl: 2 },
  /** große Spiele: mindestens PLAYOFF_GP Playoff-Spiele; Titel zusätzlich */
  PLAYOFFS: { composure: 3 }, TITLE: { composure: 4 }, PLAYOFF_GP: 4,
  /** lange Bank: weniger als BENCH_SHARE der Hauptrundenspiele des Vereins gespielt (ohne Verletzte) */
  BENCH: { composure: -4 }, BENCH_SHARE: 0.3,
  /** P-12 b5a: Psychologe im Verein – nervenschwache Spieler (Nervenstärke unter 100) werden etwas nervenstärker (× Qualität 0–1) */
  PSYCHOLOGIST: { composure: 3 },
  /** erstes Jahr als Import im Land */
  ABROAD: { adaptability: 6 },
  YOUNG_UNTIL: 23,
};


/** P-12 12c Anzeige der Grundeigenschaften (R9, keine Zahlen): Skala 0–200 in 5 Felder; Breite der Spanne je Charakterstufe (Index = Stufe 1–5,
 * 0 = nicht sichtbar); bei Stufe 2 nur die SHOW_FEW auffälligsten; Formbarkeit als Wort ab Stufe MALLEABLE_FROM (gefestigt bis MALLEABLE[0], formbar ab MALLEABLE[1]). */
export const PSYCHE_VIEW = { FIELDS: 5, WIDTH: [0, 0, 3, 2, 1, 1], SHOW_FEW: 3, MALLEABLE_FROM: 5, MALLEABLE: [80, 120] as [number, number] };
