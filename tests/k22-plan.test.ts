import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { advanceOffseason, generateWorld } from '@ehm/data';
import { CONFIG, academyCost, applyEffects, contractSquadOf, defaultAssumptions, eventCtx, frameUse, levelOfClub, lineTargets, offseasonPhase, planClub, seasonCalc, slotCost } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

const world: World = generateWorld(2026);
const clubs = world.clubs.filter((c) => c.matchplan);
const plans = new Map(clubs.map((c) => [c.id, planClub(world, c.id, 1, world.season + 1)]));

describe('K-22 Finanz- und Platzplan', () => {
  it('gibt nie mehr aus als das Spielerbudget, solange der Plan noch sparen kann', () => {
    // Einzige Ausnahme (L32, L59): Laufende Verträge sind zu teuer und jeder offene Platz steht schon auf dem Mindestgehalt; die Lücke bleibt offen im Plan
    const over = clubs.filter((c) => { const p = plans.get(c.id)!; return slotCost(p.slots, 'from') > p.players + 1; });
    for (const c of over) { const p = plans.get(c.id)!; expect(Math.max(0, ...p.slots.filter((s) => !s.playerId).map((s) => s.from)), c.name).toBeLessThanOrEqual(12_000); }
    // Die Startverträge stehen fest, das Budget folgt seit L65 den wirklichen Playoff-Einnahmen, und Co-Trainer und Scout lassen sich nicht wegplanen (L69):
    // rund jeder fünfte Verein muss im Oktober noch abbauen
    expect(over.length).toBeLessThanOrEqual(clubs.length * 0.22);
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
      // Verpflichtet wird bis Mitte August mit dem Budget aus Phase II (Mai, neu gerechnet am 1. August). Senkt der endgültige Plan danach das Ziel und damit die erwarteten Einnahmen, stehen die Verträge schon
      const signing = Math.max(...[may, august].map((x) => x.clubs.find((y) => y.id === c.id)!.plan!.players));
      expect(c.plan!.slots.reduce((t, s) => t + s.salary, 0), c.name).toBeLessThanOrEqual(Math.max(signing, c.plan!.players) * 1.03);
    }
  });

  it('Überschuss: jeder Euro genau einmal verteilt, jeder Topf höchstens mit seinem Anteil und dem, was der Kader nicht braucht (L44, L52)', () => {
    for (const c of ai(may)) {
      const inv = c.plan!.invest!, share = CONFIG.SURPLUS_SHARE[inv.situation];
      const pot = (p: string) => inv.items.filter((x) => x.pot === p).reduce((t, x) => t + x.cost, 0);
      expect(c.plan!.phase).toBe(2);
      // Halle und Nachwuchs zusammen: mehr als ihre Anteile nur aus dem, was der Kader nicht braucht (L52)
      const free = Math.max(0, inv.money * share.SQUAD - inv.squad);
      expect(pot('invest') + pot('youth'), c.name).toBeLessThanOrEqual(inv.money * (share.INVEST + share.YOUTH) + free + 5);
      expect(inv.items.reduce((t, x) => t + x.cost, 0) + inv.rest, c.name).toBeLessThanOrEqual(inv.money + 5);
      expect(['title', 'semifinal'].includes(c.plan!.goal) && !c.lead!.stage ? 'winNow' : inv.situation).toBe(inv.situation);
      if (c.lead!.stage >= 1) expect(inv.items).toEqual([]);
    }
    expect(ai(may).some((c) => c.plan!.invest!.items.length > 0)).toBe(true);
  });

  it('Maximum aus dem Geld (L45): Kadergeld wird zu Stärke, der Plan bleibt im Budget, das Ziel steigt nicht über das Wunschziel', () => {
    const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
    let used = 0, all = 0;
    for (const c of ai(may)) {
      const p = c.plan!;
      expect(order.indexOf(p.goal), c.name).toBeLessThanOrEqual(order.indexOf(p.wish));
      all += p.players; used += p.players - Math.max(0, p.spare);
      if (p.invest!.squad) expect(p.spare, c.name).toBeGreaterThanOrEqual(-5);
    }
    expect(used / all).toBeGreaterThan(0.85);
  });

  it('bezahlter Ausbau des Nachwuchses und der Geschäftsstelle kommt zum Saisonstart an – außer bei Eskalation', () => {
    let grown = 0;
    for (const c of ai(may)) {
      const inv = c.plan!.invest!, now = august.clubs.find((x) => x.id === c.id)!;
      // Fehlt am 1. August Geld im Plan, verzichtet der Verein zuerst auf den Ausbau (L54)
      if (inv.youth > 0 && !now.lead!.stage) { expect(academyCost(now, august.season).total, c.name).toBeGreaterThanOrEqual(academyCost(c, w.season).total); if (academyCost(now, august.season).total > academyCost(c, w.season).total) grown++; }
      if (inv.sport && !now.lead!.stage) expect(now.business.travel === 'high' || now.business.equipment === 'top', c.name).toBe(true);
    }
    expect(grown).toBeGreaterThan(0);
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

describe('K-22 Zielsuche und Hochrechnung (L32, Prüfbericht Fund 1 und 3)', () => {
  it('zu teure laufende Verträge senken das Ziel nicht, wenn das kein Geld spart: der Fehlbetrag bleibt offen', () => {
    const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
    // volle Kader, die ihr Wunschziel heute tragen; dann 40 % teurere Verträge (kleine Lücken deckt das Konto, L59)
    const full = clubs.filter((c) => { const p = planClub(world, c.id, 3, world.season); return p.slots.every((s) => s.playerId) && order.indexOf(p.wish) >= 2 && order.indexOf(p.goal) >= order.indexOf(p.wish) && p.spare >= 0; }).slice(0, 6);
    expect(full.length).toBeGreaterThan(2);
    for (const c of full) {
      const dear = { ...world, players: world.players.map((p) => (p.contract?.clubId === c.id ? { ...p, contract: { ...p.contract, salary: Math.round(p.contract.salary * 1.4) } } : p)) };
      const p = planClub(dear, c.id, 3, world.season);
      expect(p.goal, c.name).toBe(p.wish);
      expect(p.spare, c.name).toBeLessThan(0);
    }
  });

  it('Startwelt: höchstens jeder zwanzigste Verein liegt über 105 % seines Rahmens (vorher jeder sechste)', () => {
    const over = clubs.filter((c) => frameUse(world, c) > 1.05);
    expect(over.length).toBeLessThanOrEqual(clubs.length / 20);
  });

  it('nach dem letzten Spiel ist alles gebucht: Hochrechnung = Kontostand', () => {
    const w = aiSeason();
    for (const c of w.clubs.filter((x) => x.matchplan)) expect(Math.abs(seasonCalc(w, c.id, defaultAssumptions(c), 'rest').result)).toBe(0);
  });
});
