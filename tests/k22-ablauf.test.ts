import { describe, expect, it } from 'vitest';
import type { Offer, World } from '@ehm/schema';
import { offseasonDay } from '@ehm/data';
import { CONFIG, academyCost, addDays, availability, firstJointRound, marketDay, marketSupply, mondayOf, offerUtility, openDecisions, openFinals, submitOffer, tendency } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

const monday = (d: string) => { const m = mondayOf(d); return m === d ? d : addDays(m, 7); };
/** Welt an einem Montag im Winter: Ein Spieler mit auslaufendem Vertrag hat Angebote mehrerer Vereine, der Stichtag liegt in derselben Woche */
function table(raises: number[], human = false) {
  const w0 = startWorld(2026), date = monday(`${w0.season}-11-20`);
  const p0 = w0.players.find((p) => p.contract && !p.youth && p.contract.untilSeason === w0.season && p.youthClub !== p.contract.clubId && p.position === 'C' && w0.clubs.find((c) => c.id === p.contract!.clubId)!.controller.type === 'ai')!;
  const home = p0.contract!.clubId, league = w0.clubs.find((c) => c.id === home)!.leagueId;
  const clubs = [home, ...w0.clubs.filter((c) => c.matchplan && c.leagueId === league && c.id !== home).map((c) => c.id)].slice(0, raises.length);
  let w: World = { ...w0, date, market: { ...w0.market, offers: [], lastAiRun: date }, clubs: w0.clubs.map((c) => (c.id === home && human ? { ...c, controller: { ...c.controller, type: 'human' } as typeof c.controller } : c)) };
  const offers: Offer[] = clubs.map((clubId, i) => ({
    id: `t${i}`, playerId: p0.id, clubId, forSeason: w0.season + 1, date, status: 'open', raises: 0,
    terms: { salary: Math.round(p0.contract!.salary * raises[i]), years: 1, role: 'regular', perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] } as unknown as Offer['terms'],
  }));
  w = { ...w, market: { ...w.market, offers, decideBy: { [p0.id]: addDays(date, 3) } } };
  return { w, p: p0, clubs, home, date };
}

describe('K-22 letzte Runde (L49)', () => {
  it('die drei besten Angebote bleiben, neue Vereine kommen nicht mehr dazu', () => {
    const { w, p, clubs } = table([1.5, 2, 2, 2, 2]);
    const best = w.market.offers.map((o) => ({ c: o.clubId, u: offerUtility(w, p, o.clubId, o.terms, o.forSeason) })).sort((a, b) => b.u - a.u).slice(0, 3).map((x) => x.c);
    const { world, opened } = openFinals(w);
    expect(opened).toEqual([p.id]);
    expect([...world.market.finals[p.id].clubs].sort()).toEqual([...best].sort());
    expect(world.market.offers.filter((o) => o.status === 'open')).toHaveLength(3);
    const stranger = w.clubs.find((c) => c.matchplan && !clubs.includes(c.id))!.id, out = clubs.find((c) => !best.includes(c))!;
    for (const c of [stranger, out]) expect(availability(world, p, c).ok).toBe(false);
    for (const c of best) expect(availability(world, p, c).ok).toBe(true);
  });
  it('liegt der Stichtag erst nach der nächsten Marktrunde, beginnt sie noch nicht', () => {
    const { w, p, date } = table([2, 2]);
    expect(openFinals({ ...w, market: { ...w.market, decideBy: { [p.id]: addDays(date, 8) } } }).opened).toEqual([]);
    expect(openFinals({ ...w, market: { ...w.market, decideBy: { [p.id]: addDays(date, 7) } } }).opened).toEqual([p.id]);
  });
  it('letzte Gebote bleiben bis zum Stichtag verdeckt und gelten dann; Zusage nur an einen Verein der Runde', () => {
    const { w, p, clubs } = table([2, 2, 2]);
    let x = openFinals(w).world;
    const bidder = clubs[2], before = tendency(x, p, bidder).code;
    x = { ...x, market: { ...x.market, finals: { [p.id]: { ...x.market.finals[p.id], bids: { [bidder]: { salary: p.contract!.salary * 12, years: 1 }, [clubs[1]]: null } } } } };
    expect(tendency(x, p, bidder).code).toBe(before);
    for (let i = 0; i < 2; i++) { const prev = x.date; x = marketDay({ ...x, date: addDays(x.date, 1) }, prev); expect(x.players.find((q) => q.id === p.id)!.nextContract).toBeNull(); }
    const prev = x.date; x = marketDay({ ...x, date: addDays(x.date, 1) }, prev);
    expect(x.players.find((q) => q.id === p.id)!.nextContract).toMatchObject({ clubId: bidder, salary: p.contract!.salary * 12 });
    expect(x.market.offers.find((o) => o.playerId === p.id && o.clubId === clubs[1])!.status).toBe('withdrawn');
    expect(x.market.finals[p.id]).toBeUndefined();
  });
  it('überzeugt keines, ist der Markt für ihn wieder offen, mit neuer Frist', () => {
    const { w, p, clubs, date } = table([0.3, 0.3]);
    let x = openFinals(w).world;
    expect(x.market.finals[p.id]).toBeDefined();
    const prev = x.date; x = marketDay({ ...x, date: addDays(date, 3) }, prev);
    expect(x.players.find((q) => q.id === p.id)!.nextContract).toBeNull();
    expect(x.market.finals[p.id]).toBeUndefined();
    expect(x.market.decideBy[p.id]).toBe(addDays(date, 3 + CONFIG.DECISION.AGAIN));
    expect(availability(x, p, w.clubs.find((c) => c.matchplan && !clubs.includes(c.id))!.id).ok).toBe(true);
  });
  it('Manager: offene Entscheidung nur beim eigenen Spieler und nur mit einem Rivalen; er darf noch nachbessern', () => {
    const { w, p, home } = table([2, 2], true);
    const x = openFinals(w).world, mine = openDecisions(x, home).filter((d) => d.kind === 'final');
    expect(mine).toHaveLength(1);
    expect(mine[0].due).toBe(w.market.decideBy[p.id]);
    expect(x.market.news[0]).toMatchObject({ topic: 'market.final', mine: true });
    const o = x.market.offers.find((q) => q.clubId === home)!;
    expect(submitOffer(x, p.id, home, { ...o.terms, salary: o.terms.salary * 2 }).response.kind).toBe('interested');
    const alone = table([2], true), y = openFinals(alone.w).world;
    expect(openDecisions(y, alone.home).filter((d) => d.kind === 'final')).toHaveLength(0);
  });
});

describe('K-22 vorzeitige Zusage (L48)', () => {
  it('klar vorne zählt nur mit zweitem Angebot und nie vor der ersten gemeinsamen Marktrunde', () => {
    const run = (raises: number[], date?: string) => {
      const { w, p } = table(raises), d = date ?? w.date;
      const x = marketDay({ ...w, date: addDays(d, 1), market: { ...w.market, lastAiRun: addDays(d, 1), decideBy: { [p.id]: addDays(w.date, 40) } } }, d);
      return !!x.players.find((q) => q.id === p.id)!.nextContract;
    };
    const s = startWorld(2026).season;
    expect(run([12])).toBe(false);
    expect(run([12, 0.5])).toBe(true);
    expect(run([12, 0.5], `${s}-10-20`)).toBe(false);
  });
  it('erste gemeinsame Marktrunde = erster Montag ab 1. November', () => {
    for (const s of [2026, 2027, 2028, 2032]) { const d = firstJointRound(s); expect(mondayOf(d)).toBe(d); expect(d >= `${s}-11-01` && d <= `${s}-11-07`).toBe(true); }
  });
});

describe('K-22 letztes Gebot und Plan mit verfügbaren Spielern (L51, L52)', () => {
  it('Tabelle: höherer Bietertyp bietet auf jeder Stufe mindestens so viel', () => {
    const t = CONFIG.SLOT_PLAN.FINAL_RAISE;
    expect(t.map((r) => r.length)).toEqual([5, 5, 5]);
    for (let i = 0; i < 5; i++) for (const k of [1, 2]) expect(t[k][i] ?? -1).toBeGreaterThanOrEqual(t[k - 1][i] ?? -1);
  });
  it('nach der Saisonbilanz plant kein Verein mehr oder stärkere offene Plätze, als Spieler zu haben sind; im Sommer gibt es letzte Gebote', () => {
    let w: World = aiSeason(); const s = w.season; let bids = 0, checked = 0;
    while (w.date < `${s + 1}-07-30`) {
      const before = w;
      w = offseasonDay(w);
      for (const f of Object.values(w.market.finals)) bids += Object.keys(f.bids).length;
      if (checked || !w.clubs.some((c) => c.plan?.phase === 2)) continue;
      const have = marketSupply(before, s + 1);
      for (const c of w.clubs) for (const g of ['F', 'D', 'G'] as const) {
        const open = (c.plan?.slots ?? []).filter((x) => !x.playerId && x.line[0] === g && !['FX', 'DX', 'G2'].includes(x.line)).sort((a, b) => b.q - a.q);
        open.forEach((x, i) => { expect(x.q).toBeLessThanOrEqual(((have[g] as number[])[i] ?? 1) + 0.051); checked++; });
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(bids).toBeGreaterThan(0);
  });
});

describe('K-22 zweite Verteilung Mitte August (L53)', () => {
  it('Geld, das nach Mai dazukommt, geht an Halle, Nachwuchs und Betrieb; Mindestkader und Konto bleiben heil, Eskalation bekommt nichts', () => {
    let w: World = aiSeason(), before = w;
    const s = w.season;
    while (w.date < `${s + 1}-08-15`) { before = w; w = offseasonDay(w); }
    let spent = 0;
    for (const c of w.clubs.filter((x) => x.matchplan && x.controller.type === 'ai')) {
      const old = before.clubs.find((x) => x.id === c.id)!, was = old.plan!.invest, inv = c.plan!.invest!;
      expect(c.plan!.phase).toBe(3);
      const add = inv.items.reduce((t, x) => t + x.cost, 0) - (was?.items.reduce((t, x) => t + x.cost, 0) ?? 0);
      expect(add, c.name).toBeGreaterThanOrEqual(0);
      if (c.lead!.stage) expect(add, c.name).toBe(0);
      if (add > 0) expect(c.plan!.spare, c.name).toBeGreaterThanOrEqual(-5);
      expect(inv.items.filter((x) => x.venue).length, c.name).toBeLessThanOrEqual(CONFIG.AI_VENUE.MAX_ORDERS);
      expect(c.finances.salaryBudget, c.name).toBeLessThanOrEqual(c.plan!.frame + 5_000);
      if (inv.youth > (was?.youth ?? 0)) expect(academyCost(c, s + 1).total, c.name).toBeGreaterThan(academyCost(old, s + 1).total);
      spent += add;
    }
    expect(spent).toBeGreaterThan(0);
    // nur einmal
    const later = offseasonDay(w);
    expect(later.clubs.map((c) => c.plan?.invest?.items.length)).toEqual(w.clubs.map((c) => c.plan?.invest?.items.length));
  });
});
