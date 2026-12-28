import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { coverGap, leagueStrengths, moneyPlan, nextLeagueOf, overall, planClub, planClubs, planStrength, slotCost, strengthForGoal } from '@ehm/core';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const ORDER = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
/** Startwelt im Mai: Saison für beendet erklärt, je Liga steigt der Schwächste ab, der Stärkste ist Meister */
function may(seed: number): World {
  const w = startWorld(seed);
  const top = (id: string) => { const xs = w.players.filter((p) => p.contract?.clubId === id && !p.youth).map(overall).sort((a, b) => b - a).slice(0, 20); return xs.reduce((a, b) => a + b, 0) / xs.length; };
  return { ...w, date: `${w.season + 1}-05-11`, competitions: w.competitions.map((c) => {
    const ids = w.clubs.filter((x) => x.matchplan && x.leagueId === c.leagueId).map((x) => x.id).sort((a, b) => top(b) - top(a));
    return { ...c, finished: true, champion: ids[0], promoted: null, down: [ids.at(-1)!] };
  }) };
}
const m = may(2026), w = planClubs(m, 2, m.season + 1);

describe('K-22 Planziel passt zur geplanten Stärke (L55)', () => {
  const strengths = (id: string) => { const l = nextLeagueOf(w, id).id; return leagueStrengths(w, w.clubs.filter((c) => c.matchplan && nextLeagueOf(w, c.id).id === l).map((c) => c.id)); };
  const rating = (id: string) => overall(w.players.find((p) => p.id === id)!) / 10;
  it('kein Verein verkündet ein Ziel, für das der wirkliche Kader zu schwach ist, und keins über dem Wunschziel', () => {
    let weak = 0;
    for (const c of w.clubs.filter((x) => x.matchplan && x.plan)) {
      const p = c.plan!, S = strengths(c.id), real = planStrength(p.slots, rating);
      expect(p.announced, c.name).toBe(p.goal);
      if (real < strengthForGoal(S, 'survival') - 0.5) { weak++; expect(p.goal, c.name).toBe('survival'); }
      if (p.goal !== 'survival') expect(strengthForGoal(S, p.goal) - real, c.name).toBeLessThanOrEqual(0.5);
      expect(ORDER.indexOf(p.goal), c.name).toBeLessThanOrEqual(ORDER.indexOf(p.wish));
    }
    expect(weak).toBeGreaterThan(0);
  });
  it('gilt auch für den Manager', () => {
    const c = w.clubs.find((x) => x.matchplan && x.plan && x.plan.wish !== 'survival' && x.plan.goal === 'survival')!;
    expect(c).toBeDefined();
    const h = planClubs({ ...m, clubs: m.clubs.map((x) => (x.id === c.id ? { ...x, controller: { type: 'human' as const } } : x)) }, 2, m.season + 1);
    expect(h.clubs.find((x) => x.id === c.id)!.plan!.announced).toBe('survival');
  });
});

describe('K-22 Lücke im Plan (L59)', () => {
  const s0 = startWorld(2026), base = s0.clubs.filter((c) => c.matchplan);
  /** Kader steht (24 von 25 Plätzen), alle Gehälter mal `k`, Konto `balance` zu Saisonbeginn */
  const at = (id: string, k: number, balance: number): World => ({ ...s0,
    players: s0.players.map((p) => (p.contract?.clubId === id && !p.youth ? { ...p, contract: { ...p.contract, salary: Math.round(p.contract.salary * k) } } : p)),
    clubs: s0.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance, ledger: [] } } : c)) });
  const plan = (x: World, id: string) => planClub(x, id, 3, x.season);
  const real = (x: World, id: string) => planStrength(plan(x, id).slots, (pid) => overall(x.players.find((p) => p.id === pid)!) / 10);

  langsam('zu teurer Kader: Der Plan rechnet sich nicht schwächer als der Kader ist, das Ziel passt zur wirklichen Stärke', () => {
    let seen = 0;
    for (const c of base.slice(0, 24)) {
      const x = at(c.id, 1.4, 0), p = plan(x, c.id);
      if (slotCost(p.slots, 'from') <= p.players) continue;
      seen++;
      const S = leagueStrengths(x, x.clubs.filter((y) => y.matchplan && y.leagueId === c.leagueId).map((y) => y.id)), r = real(x, c.id);
      const best = [...ORDER].reverse().find((g) => strengthForGoal(S, g) <= r + 0.05 && ORDER.indexOf(g) <= ORDER.indexOf(p.wish)) ?? 'survival';
      expect(p.goal, c.name).toBe(best);
      expect(r - p.strength, c.name).toBeLessThan(2);
      // Unter der Untergrenze bleibt das Konto unangetastet, nur die Rücklage entfällt
      expect(p.money.build, c.name).toBe(0);
    }
    expect(seen).toBeGreaterThan(5);
  });
  it('Geld auf dem Konto schließt die Lücke, soweit es über der Untergrenze liegt', () => {
    const c = base.find((x) => { const p = plan(at(x.id, 1.25, 0), x.id); return slotCost(p.slots, 'from') > p.players; })!;
    const poor = plan(at(c.id, 1.25, 0), c.id), rich = plan(at(c.id, 1.25, 20_000_000), c.id);
    expect(slotCost(poor.slots, 'from') - poor.players).toBeGreaterThan(0);
    expect(slotCost(rich.slots, 'from') - rich.players).toBeLessThanOrEqual(0);
    expect(ORDER.indexOf(rich.goal)).toBeGreaterThanOrEqual(ORDER.indexOf(poor.goal));
  });
  it('Reihenfolge: zuerst weniger zurücklegen, dann Geld über der Untergrenze, nie mehr als da ist', () => {
    const c = base[0], money = moneyPlan(s0, c, 'quarterfinal', { balance: 0, open: 0, next: false });
    const m = { ...money, perks: 0, players: 1_000_000, oneYear: 0, cover: 100_000, money: { ...money.money, build: 40_000, withdrawal: 0 } };
    const small = coverGap(m, 16_000), big = coverGap(m, 1_000_000);
    expect(small.money).toMatchObject({ build: 20_000, withdrawal: 0 });
    expect(small.players).toBe(1_016_000);
    expect(big.money).toMatchObject({ build: 0, withdrawal: 60_000 });
    expect(big.players).toBe(1_080_000);
    expect(big.cover).toBe(0);
    expect(coverGap({ ...m, cover: 0 }, 5_000)).toMatchObject({ players: 1_000_000 });
  });
});
