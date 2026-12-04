/**
 * Stellschrauben: Scouting (Kenntnispunkte 0–400, Stufe = 1 + Punkte/100).
 * Genutzt in: scouting.ts.
 * Prüfen nach Änderung: pnpm check:params scouting.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

/** Kenntnispunkte: eigener Spieler, Start für Liga-Spieler, vereinslose In-/Ausländer, je Spiel gegeneinander, je Besuch */
export const S = {
  OWN: 400,
  LEAGUE_START: 150,
  DOMESTIC_FREE: 120,
  FOREIGN_FREE: 40,
  PER_GAME_FACED: 20,
  PER_VISIT: 60,
  /** Anteil der Punkte bei Reisen außerhalb der Einsatzregion (nur beobachtete Spieler) */
  AWAY_FACTOR: 0.5,
  /** Punkte pro Woche und Scout bei Scouting-Wert 0; + Faktor × Wert */
  WEEKLY_BASE: 110,
  WEEKLY_PER_RATING: 0.6,
};

/**
 * Sportdirektor und Suchaufträge (Z-4, Matthias 04.12.2026). Genutzt in: director.ts, scouting.ts, market/ai.ts, data/generator.ts.
 */
export const DIRECTOR = {
  /** höchstens so viele Suchaufträge je Verein (Spanne 3–8) */
  MAX_SEARCHES: 5,
  /** so viele Kandidaten je Suchauftrag gibt der Sportdirektor gleichzeitig an die Scouts (Spanne 2–5) */
  PER_SEARCH: 3,
  /** Meldung, sobald ein Kandidat diese Kenntnisstufe erreicht (3 = gute Einschätzung, 4 = genaue Werte) */
  REPORT_LEVEL: 3,
  /** Schub für die Scouts: Scouting-Punkte je Woche × (1 + BOOST_MIN … BOOST_MAX nach Können des Sportdirektors) */
  BOOST_MIN: 0.15, BOOST_MAX: 0.5,
  /** Anteil der KI-Vereine mit Sportdirektor je Liga-Stufe (Matthias 04.12.2026: in der 1. Liga alle) */
  AI_SHARE: { 1: 1, 2: 0.5, 3: 0.2, 4: 0.1 } as Record<number, number>,
  /**
   * KI kennt fremde Spieler unscharf (Matthias 04.12.2026): wahrgenommene Stärke = echte × (1 + Fehler), Fehler bis ±AI_BLUR
   * (je Verein, Spieler und Saison fest). Ein Sportdirektor verkleinert ihn um bis zu AI_BLUR_CUT (bei Können 200) –
   * ohne ihn gibt es Fehlkäufe öfter. Eigene Spieler kennt die KI genau.
   */
  AI_BLUR: 0.15, AI_BLUR_CUT: 0.7,
};
