/** Tests: O-30 (D) – Catering-Planung lernt aus der Vorsaison wie die Ticketplanung */
import { describe, it, expect } from 'vitest';
import { expectedHomeGame, learnPlanUplift } from '@ehm/core';
import { world } from '../helpers.ts';

const club = world.clubs.find((c) => c.matchplan)!;
const game = (catering: number, playoffs = false) => ({ ...(club.stadium.games[0] ?? {}), fixtureId: `f${catering}`, playoffs, catering, attendance: { standing: 0, seated: 0, business: 0 }, tickets: 1000, costs: 0, actionId: null }) as never;

describe('O-30 D: Lernfaktor Catering', () => {
  it('Faktor = tatsächlicher ÷ rechnerischer Erlös der Hauptrunde (Pre-Playoffs, Playdowns und Playoffs zählen nicht, B-50)', () => {
    const c = { ...club, finances: { ...club.finances, ledger: [{ ...(club.finances.ledger[0] ?? { month: `${world.season}-09` }), items: { tickets: 50_000 } }] as never },
      stadium: { ...club.stadium, planGames: 2, planDemand: 40_000, planCateringDemand: 20_000, games: [game(12_000), game(13_000), game(50_000), game(99_000, true)] } };
    const x = learnPlanUplift(c as never);
    expect(x.stadium.planCatering).toBe(1.25);
  });
  it('ohne Vergleichswert bleibt der bisherige Faktor', () => {
    const c = { ...club, finances: { ...club.finances, ledger: [{ ...(club.finances.ledger[0] ?? { month: `${world.season}-09` }), items: { tickets: 50_000 } }] as never },
      stadium: { ...club.stadium, planGames: 1, planDemand: 40_000, planCateringDemand: 0, planCatering: 1.1, games: [game(12_000)] } };
    expect(learnPlanUplift(c as never).stadium.planCatering).toBe(1.1);
  });
  it('Planung: Erlös mit Faktor, Vergleichswert ohne; Personal bleibt fest', () => {
    const base = expectedHomeGame(world, club);
    const up = expectedHomeGame(world, { ...club, stadium: { ...club.stadium, planCatering: 1.3 } });
    expect(up.rawCatering).toBe(base.rawCatering);
    expect(up.cateringIncome).toBeCloseTo(base.cateringIncome * 1.3, 0);
    expect(up.cateringCosts).toBeGreaterThanOrEqual(base.cateringCosts);
    expect(up.cateringCosts).toBeLessThanOrEqual(base.cateringCosts * 1.3 + 1);
  });
});
