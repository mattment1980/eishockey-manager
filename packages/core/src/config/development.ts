/**
 * Stellschrauben: Spielerentwicklung und Nachwuchsjahrgang.
 * Genutzt in: development.ts, youth.ts.
 * Prüfen nach Änderung: pnpm check:params development (zusätzlich: pnpm sim seasons 10 (Ligastärke und Alter stabil) bzw. npx tsx scripts/league-check.ts 2).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const DEV = {
  /** Frust (Entscheidung Matthias 30.11.2026): Moral unter FRUST_BELOW kostet in der Saison Stärke – bis FRUST_RATE Punkte je Attribut und Saison bei Moral 0 (verteilt auf die Saisonmonate) */
  FRUST_BELOW: 35, FRUST_RATE: 8,
  /** Anteil der Lücke zum Potenzial, der pro Jahr geschlossen wird (vor allen Faktoren) */
  YEAR_RATE: 0.19,
  /** Anteil des Jahres, der auf die 8 Saisonmonate entfällt (Rest im Sommer) */
  SEASON_SHARE: 0.3,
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
