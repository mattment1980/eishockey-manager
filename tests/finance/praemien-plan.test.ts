import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, bonusStance, levelOfClub, moneyPlan, plannedCampCost, roundChance, seasonCalc, defaultAssumptions, teamBonusCost } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w: World = startWorld(2026), clubs = w.clubs.filter((c) => c.matchplan);
const at = (c: Club, lead: Partial<NonNullable<Club['lead']>>): Club => ({ ...c, lead: { ...c.lead!, ...lead } });
const plan = (c: Club, goal: 'title' | 'quarterfinal') => moneyPlan({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? c : x)) }, c, goal, { balance: c.finances.balance, open: 0, next: false });

describe('K-22 Prämie der Mannschaft und Trainingslager im Finanzplan (L60)', () => {
  it('Prämie: jede Runde mit ihrer Chance, im Erfolgsfall voll, nach Haltung des Vereins', () => {
    const c = at(clubs.find((x) => levelOfClub(w, x.id) === 1)!, { stage: 0, planEnd: 1e9 });
    const ch = roundChance(w, c, 'title'), all = { quarterfinal: 1, semifinal: 1, final: 1, title: 1 };
    expect(ch.quarterfinal).toBeGreaterThan(ch.semifinal);
    expect(ch.semifinal).toBeGreaterThan(ch.final);
    expect(ch.final).toBeGreaterThan(ch.title);
    expect(teamBonusCost(c, 'title', ch)).toBeLessThan(teamBonusCost(c, 'title', all));
    // In der Sparstufe sagt der Verein weniger zu
    expect(bonusStance(at(c, { stage: 2 }))).toBeLessThan(bonusStance(c));
    // Ausgehandelt ist ausgehandelt, aber nur für ihre Saison
    const deal = { ...c, events: { ...c.events, playoffBonus: { season: w.season, factor: 0 } } };
    expect(teamBonusCost(deal, 'title', all, w.season)).toBe(0);
    expect(teamBonusCost(deal, 'title', all, w.season + 1)).toBe(teamBonusCost(c, 'title', all));
  });
  it('Lager: nur ab Halbfinale und ohne Sparstufe, im Plan bei den übrigen Kosten', () => {
    const c = at(clubs[0], { stage: 0 }), cost = plannedCampCost(c, 'title');
    expect(cost).toBeGreaterThan(0);
    expect(plannedCampCost(c, 'quarterfinal')).toBe(0);
    expect(plannedCampCost(at(c, { stage: 1 }), 'title')).toBe(0);
    expect(plan(c, 'title').money.otherCosts - plan(at(c, { stage: 1 }), 'title').money.otherCosts).toBe(cost);
  });
  it('beides senkt das Spielerbudget', () => {
    const c = at(clubs.find((x) => levelOfClub(w, x.id) === 1)!, { stage: 0, planEnd: 1e9 });
    const S = CONFIG.EVT.PLAYOFF_BONUS.SHARE, old = { ...S }, withBonus = plan(c, 'title');
    for (const k of Object.keys(S)) S[k] = 0;
    const without = plan(c, 'title');
    Object.assign(S, old);
    expect(withBonus.players).toBeLessThan(without.players);
    expect(withBonus.money.bonuses - without.money.bonuses).toBeCloseTo(teamBonusCost(c, 'title', roundChance(w, c, 'title')), -1);
  });
  it('die Saisonkalkulation rechnet mit denselben Posten', () => {
    const c = clubs.find((x) => plannedCampCost(x, x.seasonGoal) > 0)!;
    const poor = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? at(x, { stage: 1 }) : x)) }, a = defaultAssumptions(c);
    expect(seasonCalc(poor, c.id, a).lines.travel! - seasonCalc(w, c.id, a).lines.travel!).toBeCloseTo(plannedCampCost(c, c.seasonGoal), -4);
  });
});
