/** Rücklage für Anträge und Kurz-Trainingslager (K-22 L68): lernen aus den Büchern, planen, in der Saison ausgeben können */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, aiCampChoice, beginSeasonFinances, closeMonth, contractedTo, inSeasonCost, loadBudgetFor, moneyPlan, planClubs, revenueOf } from '@ehm/core';
import { human60, startWorld } from '../fixtures.ts';

const w: World = startWorld(2026), ai = w.clubs.find((c) => c.matchplan && c.lead && c.lead.stage === 0)!;
const book = (season: number, revenue: number, inSeason?: number): Club['finances']['history'][number] => ({ season, budget: 1, salaryBudget: 1, balance: 0, items: { tickets: revenue, subsidy: 9e6, salaries: -5 }, details: {}, ...(inSeason === undefined ? {} : { inSeason }) });
const withBooks = (h: Club['finances']['history'], c: Club = ai): Club => ({ ...c, finances: { ...c.finances, history: h } });
const put = (c: Club, x: World = w): World => ({ ...x, clubs: x.clubs.map((y) => (y.id === c.id ? c : y)) });

describe('Rücklage für die Saison (L68)', () => {
  it('Schnitt der letzten drei Saisons im Verhältnis zum Umsatz; ohne Bücher und in einer Sparstufe 0', () => {
    expect(inSeasonCost(withBooks([]))).toBe(0);
    const c = withBooks([book(2022, 1e6, 9e5), book(2023, 1e6, 10_000), book(2024, 2e6, 20_000), book(2025, 5e6, 130_000)]);
    expect(inSeasonCost(c)).toBeCloseTo((160_000 / 8e6) * revenueOf(c), 6);
    expect(revenueOf(c)).toBe(5e6);
    expect(inSeasonCost(withBooks([book(2025, 5e6)]))).toBe(0);
    expect(inSeasonCost({ ...c, lead: { ...c.lead!, stage: 1 } })).toBe(0);
  });

  it('steht bei den übrigen Kosten und senkt das Spielerbudget um genau diesen Betrag', () => {
    const plan = (paid: number) => { const c = withBooks([book(2025, 5e6, paid)]); return moneyPlan(put(c), c, 'prePlayoffs', { balance: c.finances.balance, open: 0, next: false }); };
    const a = plan(0), b = plan(100_000);
    expect(b.money.inSeason).toBe(100_000);
    expect(b.money.otherCosts - a.money.otherCosts).toBe(100_000);
    expect((a.players - b.players) * (1 + a.perks) * (1 + CONFIG.COSTS.SOCIAL)).toBeCloseTo(100_000, -2);
  });

  it('ist in der Saison für Kurzlager frei, nicht für das Sommerlager', () => {
    const plan = planClubs(w, 3, w.season, new Set([ai.id])).clubs.find((c) => c.id === ai.id)!.plan!;
    const c = (reserve: number, over: number): Club => ({ ...ai, seasonGoal: 'quarterfinal', mood: ai.mood, plan: { ...plan, money: { ...plan.money, inSeason: reserve } }, lead: { ...ai.lead!, season: w.season, stage: 0, lower: 0, planEnd: over } });
    expect(loadBudgetFor(c(500_000, 500_000)).camps).toBeGreaterThan(0);
    expect(loadBudgetFor(c(0, 0)).camps).toBe(0);
    const low = { ...w, players: w.players.map((p) => (contractedTo(p, ai.id) ? { ...p, condition: { ...p.condition, morale: 5 } } : p)) };
    expect(aiCampChoice(low, c(500_000, 500_000)).id).toBe('home');
    expect(aiCampChoice(low, c(0, 500_000)).id).toBe('team');
  });

  it('gezählt wird, was bezahlt ist: Monate des unterschriebenen Spielers mit Sozialabgaben und gelaufene Lager', () => {
    const w0 = human60(), c0 = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead?.season === w0.season && c.finances.ledger.length)!;
    const mine = w0.players.find((p) => contractedTo(p, c0.id))!, other = w0.players.find((p) => p.contract && !contractedTo(p, c0.id))!;
    const c = { ...c0, lead: { ...c0.lead!, askedPaid: 0, asked: [{ p: mine.id, cost: 120_000 }, { p: other.id, cost: 990_000 }] }, shortCamps: [{ season: w0.season, kind: 'team' as const, start: `${w0.season}-11-02`, days: 4, done: true }, { season: w0.season, kind: 'team' as const, start: `${w0.season + 1}-02-02`, days: 4 }] };
    let x = put(c, w0);
    for (const m of ['01', '02']) x = closeMonth(x, `${w0.season + 1}-${m}`, () => 5);
    const paid = 2 * 10_000 * (1 + CONFIG.COSTS.SOCIAL);
    expect(x.clubs.find((y) => y.id === c.id)!.lead!.askedPaid).toBeCloseTo(paid, 6);
    const next = beginSeasonFinances({ ...x, season: w0.season + 1, date: `${w0.season + 1}-08-01` }).clubs.find((y) => y.id === c.id)!;
    expect(next.finances.history.at(-1)!.inSeason).toBe(Math.round(paid + 4 * CONFIG.LOAD.SHORT_CAMP.COST_PER_DAY));
    expect(next.lead!.askedPaid).toBeUndefined();
  });
});
