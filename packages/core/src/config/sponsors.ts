/**
 * Stellschrauben: Sponsoring.
 * Genutzt in: sponsors/catalog.ts.
 * Prüfen nach Änderung: pnpm check:params sponsors (zusätzlich: npx tsx scripts/econ-check.ts 4 2026).
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */

export const SPON = {
  /** Wert eines Pflichttermins (Anteil am Grundbetrag) beim Verhandeln */
  TERMIN_VALUE: 0.07,
  /** Zufriedenheit: Abzug je fehlendem Pflichttermin am Saisonende */
  MISSED_TERMIN: 12,
  /** Ausstieg bei Zufriedenheit unter */
  QUIT_BELOW: 15,
  /** Insolvenzrisiko eines Start-ups pro Monat */
  STARTUP_BANKRUPT: 0.012,
  /** Chance je Monat und freier Fläche auf ein Angebot während der Saison */
  MIDSEASON_OFFER: 0.35,
  /** Angebote während der Saison sind weniger wert */
  MIDSEASON_VALUE: 0.75,
  MAX_ROUNDS: 3,
};
