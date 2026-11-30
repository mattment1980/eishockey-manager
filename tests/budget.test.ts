/** Saisonkalkulation und Folgen von Schulden (V1.1) */
import { describe, it, expect } from 'vitest';
import { seasonCalc, setSeasonPlan, budgetOverview, closeMonth, seasonEndDebt, creditLine, checkLimits, regularTable, humanClub, DEFAULT_ASSUMPTIONS, monthKey } from '@ehm/core';
import type { World } from '@ehm/schema';
import { human60 } from './fixtures.ts';

const setBalance = (w: World, id: string, balance: number): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance } } : c)) });

describe('Saisonkalkulation', () => {
  it('rechnet Einnahmen und Ausgaben, Annahmen wirken in die richtige Richtung', () => {
    const w = human60();
    const me = humanClub(w)!;
    const base = seasonCalc(w, me.id, DEFAULT_ASSUMPTIONS);
    expect(base.lines.tickets!).toBeGreaterThan(0);
    expect(base.lines.salaries!).toBeLessThan(0);
    expect(base.result).toBe(base.income + base.expense);
    const opt = seasonCalc(w, me.id, { ...DEFAULT_ASSUMPTIONS, attendance: 'veryOptimistic', playoffs: 'semifinal' });
    expect(opt.income).toBeGreaterThan(base.income);
    const res = seasonCalc(w, me.id, { ...DEFAULT_ASSUMPTIONS, reserve: 'large' });
    expect(res.result).toBeLessThan(base.result);
  });

  it('Festschreiben speichert die Planwerte, danach keine Änderung mehr', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setSeasonPlan(w, me.id, { ...DEFAULT_ASSUMPTIONS, playoffs: 'quarterfinal' }, true);
    const plan = w.clubs.find((c) => c.id === me.id)!.finances.plan!;
    expect(plan.fixedOn).toBe(w.date);
    expect(plan.lines.tickets).toBeGreaterThan(0);
    const again = setSeasonPlan(w, me.id, DEFAULT_ASSUMPTIONS, false);
    expect(again.clubs.find((c) => c.id === me.id)!.finances.plan!.playoffs).toBe('quarterfinal');
    const ov = budgetOverview(w, me.id);
    expect(ov.fixed).toBe(true);
    expect(ov.rows.find((r) => r.cat === 'tickets')!.projection).toBeGreaterThanOrEqual(ov.rows.find((r) => r.cat === 'tickets')!.actual);
  });
});

describe('Schulden', () => {
  it('Minus kostet Zinsen, unter der Kreditlinie gilt eine Transfersperre', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setBalance(w, me.id, -creditLine(me) - 100_000);
    const month = monthKey(w.date);
    w = closeMonth(w, month, () => null);
    const c = w.clubs.find((x) => x.id === me.id)!;
    expect(c.finances.ledger.find((m) => m.month === month)!.items.interest).toBeLessThan(0);
    expect(c.finances.frozen).toBe(true);
    const free = w.players.find((p) => !p.contract)!;
    expect(checkLimits(w, free, me.id, w.season)).toMatch(/Transfersperre/);
  });

  it('Saisonende im Minus: Etat gekürzt; tief im Minus: Punktabzug; Wiederholung: Entlassung', () => {
    let w = human60();
    const me = humanClub(w)!;
    const budget = me.finances.budget;
    let x = seasonEndDebt(setBalance(w, me.id, -100_000), w.season + 1);
    let c = x.clubs.find((k) => k.id === me.id)!;
    expect(c.finances.carry).toBe(100_000);
    expect(c.finances.penalty).toBeNull();
    x = seasonEndDebt(setBalance(w, me.id, -Math.round(budget * 0.3)), w.season + 1);
    c = x.clubs.find((k) => k.id === me.id)!;
    expect(c.finances.penalty?.points).toBe(4);
    expect(x.fired).toBeNull();
    x = seasonEndDebt({ ...x, season: w.season + 2 }, w.season + 2);
    c = x.clubs.find((k) => k.id === me.id)!;
    expect(c.finances.penalty?.points).toBe(8);
    expect(x.fired?.clubId).toBe(me.id);
  });

  it('Punktabzug steht in der Tabelle', () => {
    const w = human60();
    const me = humanClub(w)!;
    const before = regularTable(w).find((r) => r.clubId === me.id)!.pts;
    const comp = w.competitions.find((k) => k.fixtures.some((f) => f.home === me.id))!;
    const x = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, penalty: { season: comp.year, points: 4 } } } : c)) };
    const row = regularTable(x).find((r) => r.clubId === me.id)!;
    expect(row.pts).toBe(before - 4);
    expect(row.penalty).toBe(4);
  });
});
