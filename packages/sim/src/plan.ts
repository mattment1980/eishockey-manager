/**
 * Vereins-Rechner, oberste Ebene (Simulationsumgebung, Lieferung 5): **Plan gegen Ist** je Buchungsart.
 * Plan = Saisonkalkulation zum Saisonstart (`seasonCalc` mit den Standardannahmen des Vereins, wie sie der Manager sieht),
 * Ist = Abschlussbilanz der Saison (`finances.history`, alle zwölf Monate). Ergebnis Ist = Ergebnis Plan + Summe der Abweichungen.
 */
import { CATEGORY_LABEL, EXPENSE, INCOME, defaultAssumptions, levelOfClub, payrollOf, seasonCalc, type LedgerCategory } from '@ehm/core';
import { LAB } from '@ehm/data';
import type { World } from '@ehm/schema';
import { applyOverrides, configHash, type Overrides } from './overrides.ts';
import { quickPlayer, type Calibration } from './match/quick.ts';
import { interval, mean } from './stats.ts';

export interface PlanClub {
  id: string; level: number; season: number;
  plan: Record<string, number>; actual: Record<string, number>;
  /** Etat, Gehaltsrahmen und Gehaltssumme (Spieler und Staff) zum Saisonstart */
  budget: number; frame: number; payroll: number;
}
export interface PlanJob { kind: 'plan'; seed: number; seasons: number; cal: Calibration | null; params: Overrides }
export interface PlanResult { configHash: string; seconds: number; seed: number; clubs: PlanClub[] }

export function runPlanJob(job: PlanJob, onSeason?: (done: number, seconds: number) => void): PlanResult {
  const t0 = Date.now();
  applyOverrides(job.params);
  const hash = configHash();
  const clubs: PlanClub[] = [];
  let open: PlanClub[] = [];
  const start = (w: World, season: number) => {
    open = w.clubs.filter((c) => c.matchplan && c.controller.type === 'ai').map((c) => {
      const calc = seasonCalc(w, c.id, defaultAssumptions(c));
      const pay = payrollOf(w, c.id);
      return { id: c.id, level: levelOfClub(w, c.id), season, plan: { ...calc.lines } as Record<string, number>, actual: {}, budget: c.finances.budget, frame: c.finances.salaryBudget, payroll: pay.players + pay.staff };
    });
  };
  const closed = (w: World, season: number) => {
    for (const pc of open) {
      const h = w.clubs.find((c) => c.id === pc.id)?.finances.history.find((x) => x.season === season);
      if (!h) continue; // Verein ausgeschieden (Insolvenz, Zwangsabstieg aus den drei Ligen)
      clubs.push({ ...pc, actual: { ...h.items } });
    }
    open = [];
  };
  LAB.simulateLab('basis', job.seed, job.seasons, (_r, done, seconds) => onSeason?.(done, seconds), { play: job.cal ? quickPlayer(job.cal) : undefined, onSeasonStart: start, onSeasonClosed: closed });
  return { configHash: hash, seconds: Math.round((Date.now() - t0) / 100) / 10, seed: job.seed, clubs };
}

export interface PlanRow {
  key: string; label: string; kind: 'summe' | 'ertrag' | 'kosten';
  /** je Verein und Saison in Tsd. € (Ertrag positiv, Kosten negativ) */
  plan: number; actual: number;
  /** Abweichung Ist − Plan: positiv verbessert das Ergebnis */
  diff: number; lo: number; hi: number;
  /** Abweichung in Prozent des Ertrags (Ist) */
  share: number;
}
export interface PlanTable {
  level: number; clubSeasons: number; worlds: number;
  rows: PlanRow[];
  /** Jahresüberschuss in Prozent vom Ertrag: Plan und Ist; Anteil der Vereine mit Verlust */
  marginPlan: number; marginActual: number; lossShare: number;
  /** Gehaltsrahmen: Anteil, den die Gehaltssumme zum Saisonstart nutzt, und nicht genutzter Rahmen in Tsd. € */
  frameUse: number; frameFree: number;
}

const ALL: LedgerCategory[] = [...INCOME, ...EXPENSE];
const sum = (items: Record<string, number>, keys: readonly string[]) => keys.reduce((t, k) => t + (items[k] ?? 0), 0);
/** Posten, die nicht in `INCOME`/`EXPENSE` stehen (z. B. Sonderbuchungen), zählen im Ist als „Sonstiges“ */
const rest = (items: Record<string, number>) => Object.entries(items).filter(([k]) => !(ALL as string[]).includes(k)).reduce((t, [, v]) => t + v, 0);

/** Auswertung je Ligaebene; Einheit für das Intervall ist die Welt. `from` = erste Saison, die zählt (1 = alle). */
export function planTables(results: PlanResult[], from = 1): PlanTable[] {
  const first = Math.min(...results.flatMap((r) => r.clubs.map((c) => c.season)));
  return [1, 2, 3].flatMap((level) => {
    const perWorld = results.map((r) => r.clubs.filter((c) => c.level === level && c.season - first + 1 >= from)).filter((cs) => cs.length);
    if (!perWorld.length) return [];
    const all = perWorld.flat();
    const avg = (f: (c: PlanClub) => number, cs = all) => mean(cs.map(f)) / 1000;
    const income = avg((c) => sum(c.actual, INCOME));
    const row = (key: string, label: string, kind: PlanRow['kind'], p: (c: PlanClub) => number, a: (c: PlanClub) => number): PlanRow => {
      const iv = interval(perWorld.map((cs) => avg((c) => a(c) - p(c), cs)));
      const plan = avg(p), actual = avg(a);
      return { key, label, kind, plan, actual, diff: actual - plan, lo: iv.lo, hi: iv.hi, share: income ? (100 * (actual - plan)) / income : NaN };
    };
    const cats = (keys: LedgerCategory[], kind: PlanRow['kind']) => keys.map((k) => row(k, CATEGORY_LABEL[k] ?? k, kind, (c) => c.plan[k] ?? 0, (c) => c.actual[k] ?? 0)).filter((r) => r.plan !== 0 || r.actual !== 0);
    const pRes = (c: PlanClub) => sum(c.plan, ALL), aRes = (c: PlanClub) => sum(c.actual, ALL) + rest(c.actual);
    const rows: PlanRow[] = [
      row('income', 'Ertrag', 'summe', (c) => sum(c.plan, INCOME), (c) => sum(c.actual, INCOME)),
      row('expense', 'Kosten', 'summe', (c) => sum(c.plan, EXPENSE), (c) => sum(c.actual, EXPENSE) + rest(c.actual)),
      row('result', 'Jahresüberschuss', 'summe', pRes, aRes),
      ...cats(INCOME, 'ertrag').sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)),
      ...[...cats(EXPENSE, 'kosten'), row('other', 'Sonstiges (nicht geplant)', 'kosten', () => 0, (c) => rest(c.actual))].filter((r) => r.plan !== 0 || r.actual !== 0).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)),
    ];
    return [{
      level, clubSeasons: all.length, worlds: perWorld.length, rows,
      marginPlan: (100 * avg(pRes)) / avg((c) => sum(c.plan, INCOME)), marginActual: (100 * avg(aRes)) / income,
      lossShare: (100 * all.filter((c) => aRes(c) < 0).length) / all.length,
      frameUse: (100 * avg((c) => c.payroll)) / avg((c) => c.frame), frameFree: avg((c) => c.frame - c.payroll),
    }];
  });
}
