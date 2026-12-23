import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { advanceOffseason, generateWorld } from '@ehm/data';
import { contractSquadOf, levelOfClub, lineTargets, offseasonPhase, planClub, slotCost } from '@ehm/core';
import { aiSeason } from './fixtures.ts';

const world: World = generateWorld(2026);
const clubs = world.clubs.filter((c) => c.matchplan);
const plans = new Map(clubs.map((c) => [c.id, planClub(world, c.id, 1, world.season + 1)]));

describe('K-22 Finanz- und Platzplan', () => {
  it('gibt nie mehr aus als das Spielerbudget, solange ein Ziel bezahlbar ist', () => {
    const over = clubs.filter((c) => { const p = plans.get(c.id)!; return p.goal !== 'survival' && slotCost(p.slots, 'from') > p.players + 1; });
    expect(over.map((c) => c.id)).toEqual([]);
  });

  it('hat für jeden Verein 25 Plätze; jeder Spieler sitzt höchstens auf einem', () => {
    for (const p of plans.values()) {
      expect(p.slots).toHaveLength(25);
      const ids = p.slots.flatMap((s) => (s.playerId ? [s.playerId] : []));
      expect(new Set(ids).size).toBe(ids.length);
      for (const s of p.slots) if (!s.playerId) expect(s.from).toBeLessThanOrEqual(s.to);
    }
  });

  it('Spieler unter Vertrag mit laufendem Vertrag zählen mit ihrem Gehalt', () => {
    const c = clubs[0], now = planClub(world, c.id, 3, world.season);
    const placed = now.slots.filter((s) => s.playerId).reduce((t, s) => t + s.salary, 0);
    const all = contractSquadOf(world, c.id).reduce((t, p) => t + p.contract!.salary, 0);
    expect(placed).toBeGreaterThan(0);
    expect(placed).toBeLessThanOrEqual(all + 1);
  });

  it('weniger Geld senkt Ziel oder Ausgaben, mehr Geld nie', () => {
    const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
    const c = clubs.find((x) => levelOfClub(world, x.id) === 1)!;
    const run = (balance: number) => planClub({ ...world, clubs: world.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance } } : x)) }, c.id, 3, world.season + 1);
    const poor = run(-6_000_000), rich = run(12_000_000);
    expect(poor.players).toBeLessThan(rich.players);
    expect(order.indexOf(poor.goal)).toBeLessThanOrEqual(order.indexOf(rich.goal));
  });

  it('schwächt offene Plätze nicht, solange Geld übrig ist', () => {
    for (const c of clubs) {
      const p = plans.get(c.id)!, open = p.slots.filter((s) => !s.playerId && s.line === 'G1');
      if (p.spare > 0 && p.goal !== 'survival') for (const s of open) expect(s.q).toBeGreaterThan(p.strength - 1);
    }
  });

  it('Stars statt Breite: Spreizung ändert die Verteilung, nicht die Mannschaftsstärke der Spitze', () => {
    const star = lineTargets(12, 1.3), broad = lineTargets(12, 0.7);
    expect(star.F1).toBeGreaterThan(broad.F1);
    expect(star.F4).toBeLessThan(broad.F4);
  });
});

describe('K-22 Markt führt den Plan aus', () => {
  // gespielte Saison (Testwelt), dann durch die Sommerpause bis zum ersten Spieltag
  let w = aiSeason();
  const spring = w;
  while (offseasonPhase(w) !== null) w = advanceOffseason(w);
  const ai = (x: World) => x.clubs.filter((c) => c.matchplan && c.controller.type === 'ai' && c.plan);
  const core = ['F1', 'F2', 'D1', 'D2', 'G1'];

  it('Phase I steht zum Saisonende für die kommende Saison, das Gerüst fast überall', () => {
    expect(ai(spring).every((c) => c.plan!.season === spring.season + 1 && c.plan!.phase === 1)).toBe(true);
    const open = ai(spring).reduce((t, c) => t + c.plan!.slots.filter((s) => core.includes(s.line) && !s.playerId).length, 0);
    expect(open / (ai(spring).length * 11)).toBeLessThan(0.15);
  });

  it('Phase III: Kader stehen im September und bleiben im Spielerbudget', () => {
    for (const c of ai(w)) {
      expect(c.plan!.season).toBe(w.season);
      expect(c.plan!.phase).toBe(3);
      const squad = contractSquadOf(w, c.id);
      expect(squad.length, c.name).toBeGreaterThanOrEqual(22);
      expect(c.plan!.slots.reduce((t, s) => t + s.salary, 0), c.name).toBeLessThanOrEqual(c.plan!.players * 1.02);
    }
  });

  it('verkaufte Dauerkarten erhöhen das Budget nicht (kein doppeltes Zählen)', () => {
    const c = ai(w)[0], month = `${w.season}-08`;
    const sold = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance: x.finances.balance + 500_000, ledger: [...x.finances.ledger, { month, items: { tickets: 500_000 }, details: {} }] } } : x)) } as World;
    expect(planClub(sold, c.id, 3, w.season).money.withdrawal).toBe(planClub(w, c.id, 3, w.season).money.withdrawal);
  });
});
