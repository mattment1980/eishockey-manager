/** Zusatztilgung und Nachwuchs in der Krise (A-149) */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, academyCost, applyFrame, clubOf, fitAcademies, moneyPlan, payDebt, paydownOf, planClub, planFloor, revenueOf, withAc, youthTarget } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w: World = startWorld(2026);
const put = (c: Club, x: World = w): World => ({ ...x, clubs: x.clubs.map((y) => (y.id === c.id ? c : y)) });
const level = (c: Club) => w.leagues.find((l) => l.id === c.leagueId)!.level;
const ai = w.clubs.filter((c) => c.matchplan && c.controller.type === 'ai' && c.profile !== 'patron' && level(c) >= 2);
/** Verein mit Schulden in Höhe des Anteils `share` am Umsatz */
const owing = (c: Club, share: number): Club => ({ ...c, finances: { ...c.finances, balance: Math.round(-share * revenueOf(c)) } });
/** Plan für die kommende Saison: Verträge laufen aus, das Geld ist noch nicht verteilt */
const plan = (c: Club) => planClub(put(c), c.id, 2, w.season + 1);

describe('Zusatztilgung (A-149)', () => {
  const m = { ...moneyPlan(w, ai[0], 'prePlayoffs', { balance: 0, open: 0, next: false }), players: 1_000_000, oneYear: 50_000, perks: 0 };
  const at = (debt: number, keep = 800_000) => paydownOf({ ...m, money: { ...m.money, carry: debt * 0.34 } }, { debt, line: 400_000, keep });
  const room = 200_000 * (1 + CONFIG.COSTS.SOCIAL);
  it('Anteil nach verbleibenden Schulden ÷ Kreditlinie, höchstens alles über dem Schutzkader und nie mehr als die Schulden', () => {
    expect(at(0)).toBe(0);
    expect(at(200_000)).toBeCloseTo(room * (132_000 / 400_000), -1);
    expect(at(2_000_000)).toBe(Math.floor(room));
    expect(at(100_000, 0)).toBeLessThanOrEqual(66_000);
    expect(at(2_000_000, 1_000_000)).toBe(0);
  });
  it('nimmt zuerst das Geld für Einjahresverträge', () => {
    const x = payDebt(m, 30_000 * (1 + CONFIG.COSTS.SOCIAL));
    expect(x.players).toBeCloseTo(970_000, -1);
    expect(x.oneYear).toBeCloseTo(20_000, -1);
    expect(x.money.paydown).toBeGreaterThan(0);
  });
  it('KI mit hohen Schulden plant sie ein, ohne Schulden nicht; laufende Verträge bleiben bezahlt', () => {
    const plans = ai.map((c) => ({ c, p: plan(owing(c, 0.15)) }));
    expect(plans.filter((x) => (x.p.money.paydown ?? 0) > 0).length).toBeGreaterThan(5);
    expect(ai.every((c) => !plan(owing(c, -0.1)).money.paydown)).toBe(true);
    for (const { p } of plans.filter((x) => (x.p.money.paydown ?? 0) > 0)) expect(p.players).toBeGreaterThanOrEqual(p.slots.reduce((t, s) => t + (s.playerId ? s.salary : 0), 0));
  });
  it('beim Manager nur Empfehlung: Budget wie ohne; in der Saison ist die Zusatztilgung der KI tabu, das Vertrauen misst nur die Pflichtrate', () => {
    const c = ai.find((x) => (plan(owing(x, 0.15)).money.paydown ?? 0) > 0)!, debt = owing(c, 0.15), p = plan(debt);
    const human = plan({ ...debt, controller: { type: 'human', managerId: 'x' } as Club['controller'] });
    expect(human.players).toBeGreaterThan(p.players);
    const lead = { ...c.lead!, path: 100_000, lower: 0 };
    const framed = applyFrame({ ...debt, lead, plan: p }).lead!;
    expect(framed.path).toBe(100_000);
    expect(planFloor(framed)).toBe(100_000 + p.money.paydown!);
    expect(applyFrame({ ...debt, controller: { type: 'human', managerId: 'x' } as Club['controller'], lead, plan: human }).lead!.paydown).toBe(0);
  });
});

describe('Nachwuchs in der Krise (A-149)', () => {
  const c = ai.find((x) => level(x) === 3)!;
  const big = (stage: number): Club => ({ ...withAc(c, { equipment: 'top', housing: 'families', center: 2, rinks: 3, helpers: 14, builds: [], loans: [], dormant: undefined }), lead: { ...c.lead!, stage } });
  it('ab Sparstufe 2 in einem Schritt bis zum Kostenziel oder bis nichts mehr stillzulegen ist; der erwartete Kontostand steigt um das Gesparte', () => {
    const before = big(2), after = clubOf(fitAcademies(put(before)), c.id)!;
    const saved = academyCost(before, w.season).total - academyCost(after, w.season).total;
    expect(saved).toBeGreaterThan(50_000);
    expect(after.academy.center).toBe(0);
    expect(academyCost(after, w.season).total <= youthTarget(after) || after.academy.rinks === 1).toBe(true);
    expect(after.lead!.planEnd - before.lead!.planEnd).toBe(Math.round(saved));
  });
  it('in Sparstufe 1 bleibt alles', () => {
    expect(clubOf(fitAcademies(put(big(1))), c.id)!.academy).toEqual(big(1).academy);
  });
});
