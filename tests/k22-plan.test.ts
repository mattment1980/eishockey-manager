import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { advanceOffseason, generateWorld } from '@ehm/data';
import { academyCost, applyEffects, contractSquadOf, eventCtx, levelOfClub, lineTargets, offseasonPhase, planClub, slotCost } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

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
  const may = advanceOffseason(w);
  let august = may;
  while (offseasonPhase(w) !== null) { w = advanceOffseason(w); if (w.season > spring.season && august.season === spring.season) august = w; }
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
      // Verpflichtet wird bis Mitte August mit dem Budget aus Phase II. Senkt der endgültige Plan danach das Ziel und damit die erwarteten Einnahmen, stehen die Verträge schon
      const signing = august.clubs.find((x) => x.id === c.id)!.plan!.players;
      expect(c.plan!.slots.reduce((t, s) => t + s.salary, 0), c.name).toBeLessThanOrEqual(Math.max(signing, c.plan!.players) * 1.02);
    }
  });

  it('Überschuss: jeder Euro genau einmal verteilt, Reihenfolge nach der Lage', () => {
    const order = { winNow: ['squad', 'invest', 'youth'], winTomorrow: ['youth', 'invest', 'squad'], build: ['invest', 'youth', 'squad'], survive: ['squad', 'invest', 'youth'] };
    for (const c of ai(may)) {
      const inv = c.plan!.invest!;
      expect(c.plan!.phase).toBe(2);
      const pots = inv.items.map((x) => x.pot);
      const rank = pots.map((p) => [...order[inv.situation], 'prestige'].indexOf(p));
      expect(rank, `${c.name} ${pots}`).toEqual([...rank].sort((a, b) => a - b));
      expect(inv.items.reduce((t, x) => t + x.cost, 0) + inv.rest, c.name).toBeLessThanOrEqual(inv.money + 5);
      expect(['title', 'semifinal'].includes(c.plan!.goal) && !c.lead!.stage ? 'winNow' : inv.situation).toBe(inv.situation);
      if (c.lead!.stage >= 1) expect(inv.items).toEqual([]);
    }
    expect(ai(may).some((c) => c.plan!.invest!.items.length > 0)).toBe(true);
  });

  it('bezahlter Ausbau des Nachwuchses und der Geschäftsstelle kommt zum Saisonstart an – außer bei Eskalation', () => {
    for (const c of ai(may)) {
      const inv = c.plan!.invest!, now = august.clubs.find((x) => x.id === c.id)!;
      if (inv.youth > 0 && !now.lead!.stage) expect(academyCost(now, august.season).total, c.name).toBeGreaterThan(academyCost(c, w.season).total);
      if (inv.sport && !now.lead!.stage) expect(now.business.travel === 'high' || now.business.equipment === 'top', c.name).toBe(true);
    }
  });

  it('Gehaltsrahmen = Spieler- plus Personalbudget; Etat und erwarteter Kontostand rechnen mit demselben Rahmen', () => {
    const start = startWorld(2026);
    for (const c of ai(start)) {
      const f = c.finances;
      expect(Math.abs(f.salaryBudget - c.plan!.frame), c.name).toBeLessThanOrEqual(5_000);
      expect(f.staffBudget).toBe(c.plan!.money.staffCore + c.plan!.money.staffExtra);
      expect(f.staffBudget).toBeLessThan(f.salaryBudget);
    }
    const c = ai(start)[0], more = applyEffects(start, c.id, [{ kind: 'budget', pct: 0.04 }], eventCtx(start, c.id, start.date));
    const now = more.clubs.find((x) => x.id === c.id)!;
    expect(now.plan!.players - c.plan!.players).toBe(now.finances.salaryBudget - c.finances.salaryBudget);
    expect(now.finances.staffBudget).toBe(c.finances.staffBudget);
  });

  it('verkaufte Dauerkarten erhöhen das Budget nicht (kein doppeltes Zählen)', () => {
    const c = ai(w)[0], month = `${w.season}-08`;
    const sold = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance: x.finances.balance + 500_000, ledger: [...x.finances.ledger, { month, items: { tickets: 500_000 }, details: {} }] } } : x)) } as World;
    expect(planClub(sold, c.id, 3, w.season).money.withdrawal).toBe(planClub(w, c.id, 3, w.season).money.withdrawal);
  });
});
