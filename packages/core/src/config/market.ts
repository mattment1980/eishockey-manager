/**
 * Stellschrauben: Markt, Verträge, Gehälter, Staff.
 * Genutzt in: market/ai.ts, market/labels.ts, market/valuation.ts, staff.ts.
 * Prüfen nach Änderung: pnpm sim seasons 10 und npx tsx scripts/econ-check.ts 4 2026.
 * Reine Parameteränderung → eine Zeile im CHANGELOG.md (alter → neuer Wert, Anlass, Kennzahl).
 */
import type { Perks, StaffRole } from '@ehm/schema';

export const TARGET = { F: 13, D: 8, G: 2 } as const;

/** Abzug für Angebote aus einer Liga, deren Entwicklungsgrenze der Spieler schon erreicht hat */
export const CAP_WISH = 0.3;

export const PERK_COST: Record<keyof Perks, number[]> = {
  housing: [0, 9_000, 15_000, 24_000],
  car: [0, 4_000, 7_000, 12_000],
  flights: [0, 2_500, 5_000, 7_500],
  family: [0, 5_000, 10_000],
  extras: [0, 3_000, 6_000],
};

/** Höchstzahl je Rolle in einem Verein */
export const ROLE_LIMIT: Record<StaffRole, number> = {
  headCoach: 1, assistantCoach: 2, goalieCoach: 1, youthCoach: 1, scout: 3, manager: 1, doctor: 1, physio: 1, athleticsCoach: 1,
};

/** Rabatt je zusätzlichem Vertragsjahr (Sicherheit ist dem Staff etwas wert) */
export const STAFF_TERM_DISCOUNT = 0.03;
