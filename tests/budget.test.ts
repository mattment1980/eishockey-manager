/** Saisonkalkulation und Folgen von Schulden (V1.1) */
import { describe, it, expect } from 'vitest';
import { seasonCalc, setSeasonPlan, budgetOverview, closeMonth, seasonEndDebt, creditLine, checkLimits, humanClub, DEFAULT_ASSUMPTIONS, monthKey, openRestructuring, restructureStatus, terminationCandidates, offerTermination, restructureFailures } from '@ehm/core';
import { leagueAssignment, generateWorld } from '@ehm/data';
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

  it('Saisonende im Minus kürzt den Etat, ein Überschuss wird reinvestiert', () => {
    const w = human60();
    const me = humanClub(w)!;
    const x = seasonEndDebt(setBalance(w, me.id, -100_000), w.season + 1);
    expect(x.clubs.find((k) => k.id === me.id)!.finances.carry).toBe(100_000);
  });

  it('Sanierungsfall: Auflage, kostenlose Auflösung, Ziel verfehlt = Zwangsabstieg', () => {
    let w = human60();
    const me = humanClub(w)!;
    w = setBalance(w, me.id, -Math.round(me.finances.budget * 0.3));
    w = openRestructuring(w, w.season + 1);
    expect(restructureStatus(w, me.id)!.target).toBeLessThan(me.finances.salaryBudget);
    // Ziel für den Test unter die laufenden Gehälter legen
    const now = restructureStatus(w, me.id)!.payroll;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, restructuring: { ...c.finances.restructuring!, target: Math.round(now * 0.8) } } } : c)) };
    const st = restructureStatus(w, me.id)!;
    expect(st.ok).toBe(false);
    // alle fragen: wer zusagt, ist vereinslos; jeder nur einmal
    let accepted = 0;
    for (const p of terminationCandidates(w, me.id)) {
      const r = offerTermination(w, me.id, p.id);
      w = r.world;
      if (r.accepted) { accepted++; expect(w.players.find((x) => x.id === p.id)!.contract).toBeNull(); }
    }
    expect(terminationCandidates(w, me.id)).toHaveLength(0);
    expect(accepted).toBeGreaterThan(0);
    expect(restructureStatus(w, me.id)!.payroll).toBeLessThan(st.payroll);
    // Ziel künstlich unerreichbar: gilt als gescheitert
    const hard = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, finances: { ...c.finances, restructuring: { ...c.finances.restructuring!, target: 0 } } } : c)) };
    expect(restructureFailures(hard, w.season + 1)).toContain(me.id);
  });

  it('Zwangsabstieg: eine Liga tiefer, Nachrücker aus der Liga darunter', () => {
    const full = generateWorld(2026);
    const lvl = (id: string | undefined) => full.leagues.find((l) => l.id === id)!.level;
    const club = full.clubs.find((c) => c.matchplan && lvl(c.leagueId) === 1)!;
    const lg = leagueAssignment(full, [club.id]);
    expect(lvl(lg.league.get(club.id))).toBe(2);
    const l1 = full.leagues.find((l) => l.id === club.leagueId)!;
    expect(full.clubs.filter((c) => lg.league.get(c.id) === l1.id)).toHaveLength(l1.format.teams!);
  });
});
