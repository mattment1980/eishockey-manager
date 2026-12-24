/**
 * T-14 Schicht 5 „Kader und Markt“: Messfühler für K-22 (Abdeckungsliste `docs/t14-daten/abdeckung-schicht5.md`). Liest die Welt nur.
 * Bisher: Preisverlauf je Stärkepunkt auf Monatsscheiben (K53). Der Basispreis gilt für alle Ligen gemeinsam.
 */
import type { World } from '@ehm/schema';
import { levelOfClub, priceAt } from '@ehm/core';
import type { Run } from './analyse.ts';

/** Stärkepunkte der Kurven (Anzeige) */
export const PRICE_POINTS = [7, 8, 9, 10, 11, 12, 13, 14];
/** Spielergruppen der Kurven, alle in den besten Jahren (24–30); die erste ist die Leitgruppe */
export const PRICE_GROUPS: Record<string, string> = {
  'F:i:b': 'Stürmer, deutsch', 'D:i:b': 'Verteidiger, deutsch', 'G:i:b': 'Torhüter, deutsch',
  'F:a:b': 'Stürmer, Ausland', 'D:a:b': 'Verteidiger, Ausland', 'G:a:b': 'Torhüter, Ausland',
};

/** Ein Monat: Basispreis (€) je Gruppe in der Reihenfolge von PRICE_POINTS */
export type PriceMonth = { m: string; base: Record<string, number[]> };
/** Abschlüsse je Monat, Gruppe und Stärkepunkt: Anzahl und Summe (€, ohne Rabatte, wie sie den Basispreis bewegen) */
export type DealCell = { m: string; f: string; q: number; n: number; sum: number };
export type MarketSeason = {
  months: PriceMonth[]; deals: DealCell[];
  /** Ø Spielerbudget (€) je Ligaebene zum Saisonstart */
  budget: Record<number, number>;
  /** Abgänge ohne Angebot je Stärkepunkt: Sie senken den Basispreis (L5), stehen aber in keinem Abschluss */
  gone: Record<number, number>;
};

export function marketCollector() {
  let months: PriceMonth[] = [], deals: DealCell[] = [], budget: Record<number, number> = {}, gone: Record<number, number> = {};
  let last = '', counted = '';
  return {
    /** nach jedem Schritt der Welt: hält den Stand fest, sobald der Markt einen neuen Monat begonnen hat */
    step(w: World): void {
      const m = w.market.priceMonth;
      if (!m || m === last) return;
      last = m;
      months.push({ m, base: Object.fromEntries(Object.keys(PRICE_GROUPS).map((f) => [f, PRICE_POINTS.map((q) => Math.round(priceAt(w.market.salaryPrices, q, f) ?? 0))])) });
      // nur abgeschlossene Monate zählen – im laufenden kommen noch Abschlüsse dazu
      const cells = new Map<string, DealCell>();
      let upTo = counted;
      for (const d of w.market.recentDeals ?? []) {
        if (d.m <= counted || d.m >= m) continue;
        if (d.m > upTo) upTo = d.m;
        const q = Math.round(d.q);
        if (d.x) gone[q] = (gone[q] ?? 0) + 1;
        if (d.x || d.v === undefined || !d.f || !(d.f in PRICE_GROUPS) || !PRICE_POINTS.includes(q)) continue;
        const k = `${d.m}|${d.f}|${q}`, c = cells.get(k) ?? { m: d.m, f: d.f, q, n: 0, sum: 0 };
        cells.set(k, { ...c, n: c.n + 1, sum: c.sum + d.v });
      }
      counted = upTo;
      deals.push(...cells.values());
    },
    /** Saisonstart: Spielerbudget aus dem Vereinsplan */
    start(w: World): void {
      const sum: Record<number, [number, number]> = {};
      for (const c of w.clubs) {
        if (!c.matchplan || !c.plan) continue;
        const x = (sum[levelOfClub(w, c.id)] ??= [0, 0]);
        x[0] += c.plan.players; x[1]++;
      }
      budget = Object.fromEntries(Object.entries(sum).map(([lv, [t, n]]) => [lv, Math.round(t / n)]));
    },
    /** Werte seit dem letzten Aufruf übergeben (nach der Sommerpause) */
    take(): MarketSeason {
      const out = { months, deals, budget, gone };
      months = []; deals = []; budget = {}; gone = {};
      return out;
    },
  };
}

export type PriceCurves = {
  x: string[];
  /** Basispreis (€) je Gruppe → je Stärkepunkt → Monate, Mittel über die Welten */
  base: Record<string, (number | null)[][]>;
  /** gezahlt (€), Leitgruppe: je Stärkepunkt → Monate, alle Welten zusammen; null = kein Abschluss */
  paid: (number | null)[][]; paidN: number[][];
  /** Spielerbudget je Ligaebene → Monate (Stand des Saisonstarts) */
  budget: Record<number, (number | null)[]>;
};

const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : null);

/** Kurven aus den Läufen; null, wenn nichts gemessen wurde */
export function priceCurves(runs: Run[]): PriceCurves | null {
  const seasons = runs.flatMap((r) => r.data.flatMap((s) => (s.market ? [{ season: s.season, k: s.market }] : [])));
  const x = [...new Set(seasons.flatMap((s) => s.k.months.map((m) => m.m)))].sort();
  if (!x.length) return null;
  const at = new Map<string, PriceMonth[]>();
  const cells = new Map<string, { n: number; sum: number }>();
  for (const { k } of seasons) {
    for (const m of k.months) at.set(m.m, [...(at.get(m.m) ?? []), m]);
    for (const d of k.deals) { const key = `${d.m}|${d.f}|${d.q}`, c = cells.get(key) ?? { n: 0, sum: 0 }; cells.set(key, { n: c.n + d.n, sum: c.sum + d.sum }); }
  }
  const lead = Object.keys(PRICE_GROUPS)[0];
  const cell = (m: string, q: number) => cells.get(`${m}|${lead}|${q}`);
  // eine Saison reicht von August bis Juli
  const seasonOf = (m: string) => Number(m.slice(0, 4)) - (Number(m.slice(5, 7)) >= 8 ? 0 : 1);
  return {
    x,
    base: Object.fromEntries(Object.keys(PRICE_GROUPS).map((f) => [f, PRICE_POINTS.map((_, i) => x.map((m) => mean((at.get(m) ?? []).map((p) => p.base[f][i]))))])),
    paid: PRICE_POINTS.map((q) => x.map((m) => { const c = cell(m, q); return c ? c.sum / c.n : null; })),
    paidN: PRICE_POINTS.map((q) => x.map((m) => cell(m, q)?.n ?? 0)),
    budget: Object.fromEntries([1, 2, 3].map((lv) => [lv, x.map((m) => mean(seasons.filter((s) => s.season === seasonOf(m) && s.k.budget[lv]).map((s) => s.k.budget[lv])))])),
  };
}

/** Reihe auf ihren ersten Wert bezogen (erster Wert = 100) */
export function indexed(values: (number | null)[]): (number | null)[] {
  const first = values.find((v): v is number => v !== null && v > 0);
  return values.map((v) => (v === null || !first ? null : (100 * v) / first));
}
