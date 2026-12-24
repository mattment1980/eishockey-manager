/** T-14 Schicht 5: Messfühler Budget und Geld (`data/lab/money.ts`) – Zerlegung geht auf, Zeitpunkte stimmen, Zielzeilen rechnen richtig */
import { describe, expect, it } from 'vitest';
import { LAB } from '@ehm/data';
import type { Club, World } from '@ehm/schema';
import { aiSeason, startWorld } from './fixtures.ts';

const sum = (o: Record<string, number>) => Object.values(o).reduce((t, v) => t + v, 0);
type Details = NonNullable<Club['finances']['ledger'][number]['details']>;
/** Abschluss einer Saison aus dem Monatsbuch, wie ihn der Saisonwechsel ablegt */
function closed(w: World): World {
  const close = (c: Club): Club => {
    const items: Record<string, number> = {};
    const details: Details = {};
    for (const m of c.finances.ledger) {
      for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
      for (const [cat, parts] of Object.entries(m.details ?? {})) for (const [k, v] of Object.entries(parts)) (details[cat] ??= {})[k] = (details[cat][k] ?? 0) + v;
    }
    return { ...c, finances: { ...c.finances, history: [{ season: w.season, budget: c.finances.budget, salaryBudget: c.finances.salaryBudget, balance: c.finances.balance, items, details }] } };
  };
  return { ...w, clubs: w.clubs.map((c) => (c.matchplan ? close(c) : c)) };
}

describe('Messfühler Budget und Geld (K52)', () => {
  it('jede Buchung landet genau einmal: Posten und Quellen ergeben die Bilanz', () => {
    const w = closed(aiSeason());
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const h = c.finances.history[0], s = LAB.split(h), q = LAB.sources(h);
      expect(sum(s)).toBeCloseTo(sum(h.items), 0);
      expect(sum(q)).toBeCloseTo(['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'mediaOwn', 'youthFund', 'subsidy', 'loges', 'rental'].reduce((t, k) => t + (h.items[k] ?? 0), 0), 0);
      expect(s.players).toBeLessThan(0);
      expect(s.staff).toBeLessThan(0);
      expect(s.other).toBeLessThan(0);
      // Tickets sind nach Platzkategorie aufgeteilt, es bleibt höchstens Rundung
      expect(Math.abs(q.ticketsRest)).toBeLessThan(0.01 * h.items.tickets);
    }
  });

  it('misst am 1. September und zum Saisonwechsel; der Plan entspricht dem erwarteten Kontostand der Vereinsführung', () => {
    const w0 = startWorld(2026), c = LAB.moneyCollector();
    const sep = { ...w0, date: `${w0.season}-09-01` };
    c.step(w0, { ...w0, date: `${w0.season}-08-31` });
    c.step(w0, sep);
    c.end(sep);
    // Bilanz genau nach Plan: Abweichung null
    const plans = new Map(sep.clubs.filter((x) => x.matchplan).map((x) => [x.id, LAB.planSplit(sep, x)!]));
    const after = { ...sep, clubs: sep.clubs.map((x) => { const p = plans.get(x.id); return p ? { ...x, finances: { ...x.finances, history: [{ season: sep.season, budget: x.finances.budget, salaryBudget: x.finances.salaryBudget, balance: Math.round(x.finances.balance + sum(p)), items: { tickets: p.matchday, sponsors: p.sponsors, media: p.media, salaries: p.players } }] } } : x; }) } as World;
    const rows = c.closed(after, sep.season);
    expect(rows.length).toBe(plans.size);
    const gaps = rows.map((r) => (100 * (w0.clubs.find((x) => x.id === r.id)!.finances.balance + sum(r.plan!) - r.planEnd!)) / r.revenue).sort((a, b) => a - b);
    expect(Math.abs(gaps[gaps.length >> 1])).toBeLessThan(3);
    expect(c.closed(after, sep.season)).toEqual([]);
  });

  it('Zielzeilen: Nutzung als Summe über die Liga, vier Reichste nach Einnahmen, Zerlegung geht auf', () => {
    const split = (v: number): ReturnType<typeof LAB.split> => ({ matchday: v, sponsors: 0, media: 0, mediaOwn: 0, youthFund: 0, venue: 0, subsidy: 0, players: -v / 2, fees: 0, staff: 0, bonus: 0, other: 0 });
    const row = (i: number, season: number): LAB.MoneyRow => ({ id: `c${i}`, lv: 1, useJul: [80, 100], useSep: i < 4 ? [50, 100] : [110, 100], strGap: 0, lowered: i === 0, planEnd: 100, lower: 0, upper: 900, frameEnd: 1, plan: split(90), ist: split(100), src: {}, start: 0, end: 150, revenue: 1000 - i + season * 0, budget: 500 + 100 * i, salaries: 100, off: 0 });
    const runs = [{ data: [2026, 2027, 2028].map((season) => ({ season, clubs: [], leagues: [], money: Array.from({ length: 14 }, (_, i) => row(i, season)) })) }] as unknown as Parameters<typeof LAB.moneyValues>[0];
    const v = LAB.moneyValues(runs, 1);
    expect(v.kmUseSep).toBeCloseTo((4 * 50 + 10 * 110) / 14, 5);
    expect(v.kmRichUse).toBeCloseTo(50, 5);
    expect(v.kmOverSep).toBeCloseTo((100 * 10) / 14, 5);
    expect(v.kmLowered).toBeCloseTo(100 / 14, 5);
    expect(v.kmBudgetGap).toBeCloseTo(3.6, 5);
    const d = LAB.decompose(runs[0].data[1].money!)!;
    expect(d.planned + sum(d.dev)).toBeCloseTo(d.reached, 6);
    expect(LAB.moneyValues([{ data: [{ season: 1, clubs: [], leagues: [] }] }] as never, 1)).toEqual({});
  });
});
