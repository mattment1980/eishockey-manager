/**
 * Stellschrauben: Magazin „Eiszeit“ (L-02, magazine/). Rein darstellend – keine Wirkung auf Werte.
 * Prüfen nach Änderung: npx vitest run tests/magazine.test.ts und npx tsx scripts/magazin-check.ts (Wiederholungen je Saison).
 */
export const MAGAZINE_CFG = {
  /** Monate mit Monatsausgabe (Saison September bis April); Rest der Saison deckt die Playoff-/Abschlussausgabe ab */
  MONTHS: [9, 10, 11, 12, 1, 2, 3, 4],
  /** Wie viele zuletzt benutzte Bausteine gesperrt bleiben (≈ 4–6 Ausgaben); Spanne 200–1000 */
  LOCK: 450,
  /** Ausgaben der laufenden Saison, die vollständig gespeichert bleiben (ältere nur Titel im Archiv) */
  KEEP_SEASONS: 1,
  /** Team des Monats: mindestens so viele benotete Spiele im Monat */
  TEAM_MIN_GAMES: 3,
  /** Kolumne: Zeitraum für den Ton (Tage) */
  COLUMN_DAYS: 28,
  /** Ton der Kolumne: Punkte je Spiel gegen Erwartung (×TONE_PPG) + Trend (×TONE_TREND) + Notenschnitt (×TONE_GRADE), Schwellen für 1–5 */
  TONE_PPG: 1.6,
  TONE_TREND: 0.8,
  TONE_GRADE: 1.2,
  TONE_STEPS: [-1.1, -0.4, 0.4, 1.1],
  /** Erwartete Punkte je Spiel aus dem Platz der Saisonvorschau: Mitte ± Spreizung (1. bis Letzter) */
  EXPECT_MID: 1.5,
  EXPECT_SPREAD: 0.55,
  /** Power-Ranking: Punkte je Spiel im Monat, Tordifferenz je Spiel, xG-Anteil, Form (letzte 5), Tabellenplatz */
  RANK_W: { ppg: 1, gd: 0.35, xg: 2, form: 0.5, table: 0.06 },
  /** Leitartikel: Gewicht je Geschichte (größer = eher Titelgeschichte) */
  STORY_W: {
    leader: 9, dominance: 6, streak: 7, crash: 5, surprise: 6, coach: 6, goalie: 5, scorer: 5, derby: 4, crowd: 3, bottom: 5,
    tight: 5, month: 1, champion: 20, final: 12,
  } as Record<string, number>,
  /** Geschichte „Serie“ ab so vielen Siegen in Folge, „Absturz“ ab so vielen Niederlagen bzw. Plätzen */
  STREAK_MIN: 5,
  LOSING_MIN: 4,
  DROP_MIN: 4,
  /** Überraschungsteam: mindestens so viele Plätze besser als in der Saisonvorschau */
  SURPRISE_MIN: 4,
};
