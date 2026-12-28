/**
 * P-23 Kennzahlen des Vereinsgeländes je Liga und Saison (für den Rauchtest und die Langzeitmessung in T-14 Schicht 6/7):
 * Erwartung, Prestige, Rückstand, Vertrauensabzug, Bausumme, Unterhalt, Statuen und Legenden. Liest die Welt nur.
 * Ohne Zielwerte – die setzt T-14 (`analyse.ts`).
 */
import type { Club } from '@ehm/schema';
import { CONFIG, clubPrestige, groundsUpkeep, prestigeClaimOf } from '@ehm/core';

export interface GroundsLg {
  clubs: number;
  claimSum: number; claimMax: number;
  prestigeSum: number;
  /** Vereine mit Rückstand über der Toleranz, Summe des Vertrauensabzugs dieser Saison */
  overTol: number; trustLoss: number;
  /** Vereine mit mindestens einem Bauwerk; Bausumme und Unterhalt (eingeschaltet) */
  built: number; valueSum: number; valueMax: number; upkeepSum: number; upkeepMax: number;
  /** höchster Unterhalt, Anteil am Gehaltsrahmen des Vereins */
  upkeepShare: number;
  statues: number; legends: number;
  /** drei Vereine mit der höchsten Erwartung: Kennung, Erwartung, Prestige, Bausumme */
  top: [string, number, number, number][];
}

/** Kennzahlen einer Liga am Saisonende */
export function groundsStats(clubs: Club[]): GroundsLg {
  const G = CONFIG.GROUNDS;
  const out: GroundsLg = { clubs: clubs.length, claimSum: 0, claimMax: 0, prestigeSum: 0, overTol: 0, trustLoss: 0, built: 0, valueSum: 0, valueMax: 0, upkeepSum: 0, upkeepMax: 0, upkeepShare: 0, statues: 0, legends: 0, top: [] };
  const rows: [string, number, number, number][] = [];
  for (const c of clubs) {
    const claim = prestigeClaimOf(c), have = clubPrestige(c), u = groundsUpkeep(c);
    out.claimSum += claim; out.claimMax = Math.max(out.claimMax, claim); out.prestigeSum += have;
    if (claim - have > G.TRUST_TOL) out.overTol++;
    const years = c.lead?.prestigeYears ?? 0;
    if (years) out.trustLoss += G.TRUST_PER_YEAR * Math.min(years, G.TRUST_MAX_YEARS);
    if (u.value) out.built++;
    out.valueSum += u.value; out.valueMax = Math.max(out.valueMax, u.value);
    out.upkeepSum += u.total; out.upkeepMax = Math.max(out.upkeepMax, u.total); out.upkeepShare = Math.max(out.upkeepShare, u.total / Math.max(1, c.finances.salaryBudget));
    out.statues += c.grounds?.statues.length ?? 0; out.legends += c.hall?.legends.length ?? 0;
    rows.push([c.id, Math.round(claim * 10) / 10, Math.round(have * 10) / 10, Math.round(u.value)]);
  }
  out.top = rows.sort((a, b) => b[1] - a[1]).slice(0, 3);
  return out;
}
