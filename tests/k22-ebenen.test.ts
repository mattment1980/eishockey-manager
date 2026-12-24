import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { AI_MONEY, CONFIG, bidderOf, contractCost, marketAdvance, addDays, posGroup } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

describe('K-22 Bietertypen (L41)', () => {
  const w = startWorld(2026), clubs = w.clubs.filter((c) => c.matchplan && c.lead);
  const set = (c: Club, trust: number, stage = 0): Club => ({ ...c, boardConfidence: trust, lead: { ...c.lead!, stage } });
  it('unter Druck eine Stufe höher, in der Eskalation immer nüchtern', () => {
    for (const c of clubs) {
      const calm = bidderOf(set(c, 60)), hot = bidderOf(set(c, 30));
      expect(hot).toBe(Math.min(2, calm + 1));
      expect(bidderOf(set(c, 30, 1))).toBe(0);
    }
    expect(new Set(clubs.map((c) => bidderOf(set(c, 60)))).size).toBe(3);
  });
  it('höchstens so viele Spieler über „bis“, wie der Typ erlaubt', () => {
    for (const c of aiSeason().clubs.filter((x) => x.plan)) expect(c.plan!.over.length).toBeLessThanOrEqual(Math.max(...CONFIG.SLOT_PLAN.BID_COUNT));
  });
});

describe('K-22 Vereinsführung gibt Geld, Kaderplanung wählt Spieler (L40)', () => {
  it('Austausche kosten nie mehr als freigegeben, und die Freigabe ist vom Konto über der Reserve gedeckt', () => {
    let w = aiSeason(); const s = w.season;
    while (!w.clubs.some((c) => c.plan?.season === s + 1 && c.plan.phase === 2)) w = offseasonDay(w);
    for (const c of w.clubs.filter((x) => x.plan)) {
      const p = c.plan!;
      if (!p.swaps.length) expect(p.severance).toBe(0);
      else { expect(p.severance).toBeGreaterThan(0); expect(p.severance).toBeLessThanOrEqual(c.finances.balance - p.money.reserve + 1); }
    }
  });
});

describe('K-22 Ersatz bei langem Ausfall neben der Planung (L39)', () => {
  // Startwelt im November: Die Planung der nächsten Saison läuft, beim ersten Verein fällt der beste Torhüter lange aus
  const base = startWorld(2026, { singleLeague: true });
  const run = (hurt: boolean) => {
    const date = `${base.season}-11-09`;
    const club = base.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
    const keep = base.players.filter((p) => p.contract?.clubId === club.id && p.position === 'G');
    let w: World = {
      ...base, date, market: { ...base.market, lastAiRun: `${base.season}-11-01` },
      clubs: base.clubs.map((c) => (c.lead ? { ...c, finances: { ...c.finances, balance: 20_000_000, salaryBudget: c.finances.salaryBudget * 1.3 }, lead: { ...c.lead, stage: 0, lower: 0, dates: { autumn: '9999-12-31', winter: '9999-12-31', pre: `${base.season}-10-10` } } } : c)),
      players: base.players.map((p) => (hurt && keep.some((k) => k.id === p.id) ? { ...p, injury: { ...(p.injury ?? {}), out: addDays(date, 90) } as never } : p)),
    };
    const had = new Set(w.players.filter((p) => p.contract?.clubId === club.id).map((p) => p.id));
    w = marketAdvance(w, 42);
    return w.players.filter((p) => p.contract?.clubId === club.id && !had.has(p.id) && posGroup(p.position) === 'G');
  };
  it('ein Ersatz mit Vertrag bis Saisonende, nicht jede Woche ein neuer; ohne Ausfall keiner', () => {
    const got = run(true);
    expect(got.length).toBeGreaterThan(0);
    expect(got.length).toBeLessThanOrEqual(2);
    for (const p of got) expect(p.contract!.untilSeason).toBe(base.season);
    expect(run(false)).toHaveLength(0);
  });
});

describe('K-22 Pflichtplätze vor dem Saisonwechsel (L38)', () => {
  it('der Saisonwechsel teilt nur noch wenige Spieler zu, und nie teurer als geplant', () => {
    let w = aiSeason(), last = w; const s = w.season;
    while (w.season === s) { last = w; w = offseasonDay(w); }
    const before = new Map(last.players.map((p) => [p.id, p]));
    const auto = w.players.filter((p) => { const o = before.get(p.id); return o && p.contract && !p.youth && !o.nextContract && !(o.contract && o.contract.untilSeason > s) && !o.youth; });
    expect(auto.length).toBeLessThanOrEqual(w.clubs.filter((c) => c.matchplan).length);
    for (const p of auto) expect(contractCost(p.contract!)).toBeGreaterThan(0);
    expect(AI_MONEY.CUT_KEEP.G).toBe(2);
  });
});
