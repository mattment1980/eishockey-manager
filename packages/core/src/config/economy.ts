/**
 * Stellschrauben: Wirtschaft (Grundwerte).
 * Genutzt in: economy.ts.
 * Prüfen nach Änderung: npx tsx scripts/econ-check.ts 4 2026.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const E = {
  MEDIA_PER_CLUB: 240_000,
  ARENA_PER_SEAT: 3.2,
  TRAVEL_PER_GAME: 5_500,
  /** Erwarteter Zusatzerlös (Playoffs, Zuschauerschwankung), um den die Sponsoren niedriger geplant werden */
  EXPECTED_PLAYOFF_SHARE: 150_000,
};
