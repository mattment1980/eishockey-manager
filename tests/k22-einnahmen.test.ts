import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { backerOptions, expectedIncome, levelOfClub, marketValue, planClub, slotCost } from '@ehm/core';
import { aiSeason, startWorld, summer } from './fixtures.ts';

const set = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

describe('K-22 Mäzen nach Bedarf (L21, L31)', () => {
  const w = startWorld(2026);
  const c = w.clubs.find((x) => x.profile === 'patron' && x.matchplan && levelOfClub(w, x.id) === 1 && planClub(set(w, x.id, (y) => ({ ...y, finances: { ...y.finances, balance: -8_000_000, ledger: [] } })), x.id, 3, w.season).money.backer > 0)!;
  const withMoney = (balance: number) => set(w, c.id, (x) => ({ ...x, finances: { ...x.finances, balance, ledger: [] } }));

  it('volles Konto: kein Zuschuss, und auf Bitten auch nichts', () => {
    const rich = withMoney(14_000_000);
    expect(planClub(rich, c.id, 3, w.season).money.backer).toBe(0);
    expect(backerOptions(rich, rich.clubs.find((x) => x.id === c.id)!).find((o) => o.action === 'patron')!.available).toBe(false);
  });
  it('je voller das Konto, desto weniger – nie mehr als sein Höchstbetrag', () => {
    const g = [-8_000_000, -4_000_000, 0, 8_000_000].map((b) => planClub(withMoney(b), c.id, 3, w.season).money.backer);
    expect(g).toEqual([...g].sort((a, b) => b - a));
    expect(g[0]).toBeGreaterThan(0);
  });
  it('überteuerte Verträge erhöhen den Zuschuss nicht (L24)', () => {
    // Gehälter weit über jedem „bis“: Zusätzlich fällt nur noch die Berufsgenossenschaft an (Betriebskosten, unter 3 % des Gehalts), nicht das Gehalt selbst
    const base = withMoney(-8_000_000);
    const raise = (k: number): World => ({ ...base, players: base.players.map((p) => (p.contract?.clubId === c.id ? { ...p, contract: { ...p.contract, salary: Math.round(p.contract.salary * k) } } : p)) });
    const pay = base.players.reduce((s, p) => s + (p.contract?.clubId === c.id ? p.contract.salary : 0), 0);
    const [x, y] = [raise(3), raise(6)].map((v) => planClub(v, c.id, 3, w.season).money.backer);
    expect(y - x).toBeLessThanOrEqual(0.03 * 3 * pay);
  });
  it('zahlt nur bis eine Stufe unter dem Wunschziel und nur, wenn das Ziel sonst um zwei Stufen oder auf Klassenerhalt fiele', () => {
    const order = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
    let paid = 0, reached = 0;
    for (const x of w.clubs.filter((y) => y.matchplan && y.profile === 'patron')) for (const b of [-8_000_000, -2_000_000, 0, 2_000_000]) {
      const p = planClub(set(w, x.id, (y) => ({ ...y, finances: { ...y.finances, balance: b, ledger: [] } })), x.id, 3, w.season);
      if (!p.money.backer) continue;
      paid++;
      expect(p.wish).not.toBe('survival');
      expect(order.indexOf(p.goal)).toBeLessThanOrEqual(order.indexOf(p.wish));
      // Mit offener Lücke nennt der Plan das Ziel nach der wirklichen Stärke (L59) – das hat der Mäzen nicht bezahlt
      if (p.goal === p.wish && p.wish !== 'prePlayoffs' && slotCost(p.slots, 'from') <= p.players) reached++;
    }
    expect(paid).toBeGreaterThan(0);
    // Das Wunschziel selbst nur im Ausnahmefall, dass es nicht mehr kostet als die Stufe darunter
    expect(reached).toBeLessThan(paid / 2);
  });
  it('andere Vereinstypen bekommen keinen Zuschuss', () => {
    for (const x of w.clubs.filter((y) => y.matchplan && y.profile !== 'patron')) expect(x.plan!.money.backer).toBe(0);
  });
});

describe('K-22 Erfolg bei Sponsoren gegen das Saisonziel (L22)', () => {
  const w = startWorld(2026), c = w.clubs.find((x) => x.matchplan)!;
  const f = (...diffs: number[]) => marketValue(w, { ...c, goalRecord: diffs.map((diff, i) => ({ season: 2025 - i, diff })) }).success;
  it('Ziel erreicht = 1, darüber mehr, darunter weniger, gedeckelt', () => {
    expect(f()).toBe(1);
    expect(f(0, 0, 0)).toBe(1);
    expect(f(2)).toBeCloseTo(1.045, 5);
    expect(f(2, 2, 2)).toBeCloseTo(1.09, 5);
    // Gewichte 50, 30 und 20 %: Die jüngste Saison zählt am meisten
    expect(f(2, 0, 0)).toBeCloseTo(1.045, 5);
    expect(f(0, 0, 2)).toBeCloseTo(1.018, 5);
    expect(f(-1)).toBeLessThan(1);
    expect(f(9, 9, 9)).toBeCloseTo(1.18, 5);
  });
  it('die Saisonbilanz schreibt das Ergebnis fort; der Meister liegt immer über dem Ziel', () => {
    const before = aiSeason(), after = summer('phase1');
    const champion = before.competitions[0].champion!;
    const clubs = after.clubs.filter((x) => x.matchplan);
    expect(clubs.every((x) => x.goalRecord.length === 1 && x.goalRecord[0].season === before.season)).toBe(true);
    expect(clubs.find((x) => x.id === champion)!.goalRecord[0].diff).toBeGreaterThanOrEqual(1);
  });
});

describe('K-22 Sponsorenboni nach den Verträgen (L23)', () => {
  it('alter und neuer Vertrag derselben Fläche zählen im Sommer nicht doppelt', () => {
    let s = summer('phase1');
    const may = new Map(s.clubs.filter((x) => x.matchplan).map((c) => [c.id, expectedIncome(s, c, 'prePlayoffs').sponsors]));
    s = summer('phase2'); // Exit-Gespräche: neue Verträge unterschrieben
    for (const c of s.clubs.filter((x) => x.matchplan)) expect(expectedIncome(s, c, 'prePlayoffs').sponsors / may.get(c.id)!, c.name).toBeLessThan(1.35);
  });

  const w = startWorld(2026);
  it('plant nie mehr Boni, als in den Verträgen stehen; ein höheres Ziel plant nie weniger', () => {
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const max = c.sponsors.deals.reduce((t, d) => t + d.bonuses.reduce((a, b) => a + b.amount, 0), 0);
      const up = (['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const).map((g) => expectedIncome(w, c, g).sponsorUpside);
      expect(Math.max(...up)).toBeLessThanOrEqual(max);
      expect(up).toEqual([...up].sort((a, b) => a - b));
    }
  });
});
