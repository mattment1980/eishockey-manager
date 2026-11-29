/**
 * Stellschrauben: Wirtschaft (Grundwerte).
 * Genutzt in: economy.ts.
 * Prüfen nach Änderung: pnpm check:params economy (zusätzlich: npx tsx scripts/econ-check.ts 4 2026).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const E = {
  MEDIA_PER_CLUB: 240_000,
  ARENA_PER_SEAT: 3.2,
  TRAVEL_PER_GAME: 5_500,
  /** Erwarteter Zusatzerlös (Playoffs, Zuschauerschwankung), um den die Sponsoren niedriger geplant werden */
  EXPECTED_PLAYOFF_SHARE: 150_000,
};

/** Saisonplanung der Finanzen und monatliches Vorstandsvertrauen (economy.ts) */
export const PLAN = {
  /** Verwaltung mindestens dieser Anteil am Etat */
  ADMIN_MIN: 0.08,
  /** Sponsoreneinnahmen (Planwert) mindestens dieser Anteil am Etat */
  SPONSORS_MIN: 0.15,
  /** Gehaltsrahmen mindestens dieser Anteil am Etat (sonst aktuelle Gehälter) */
  SALARY_BUDGET_MIN: 0.6,
  /** Zielplatz je Saisonziel – Abweichung wirkt monatlich auf das Vorstandsvertrauen */
  GOAL_PLACE: { title: 2, semifinal: 3, quarterfinal: 6, prePlayoffs: 10, survival: 12 } as const,
  /** Vertrauen je Platz über/unter dem Ziel und Monat, höchstens ± */
  TRUST_PER_PLACE: 0.5, TRUST_PLACE_MAX: 3,
  /** Gehaltsrahmen überzogen: Abzug je 100 % Überziehung (× Anteil), höchstens */
  TRUST_OVERSPEND: 40, TRUST_OVERSPEND_MAX: 4,
};
