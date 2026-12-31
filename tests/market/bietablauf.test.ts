import { describe, expect, it } from 'vitest';
import type { Offer, World } from '@ehm/schema';
import { advanceSummerToNext, offseasonDay } from '@ehm/data';
import { CONFIG, advanceToNextEvent, fixturesOfClub, newDecision, academyCost, addDays, decisionDateFor, nextDecision, warnFinals, availability, firstJointRound, marketDay, marketSupply, mondayOf, offerUtility, openDecisions, openFinals, submitOffer, tendency } from '@ehm/core';
import { human60, startWorld, summer, summerDays } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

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
  langsam('klar vorne zählt nur mit zweitem Angebot und nie vor der ersten gemeinsamen Marktrunde', () => {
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
    const before = summer('beforePlan'), s = before.season, have = marketSupply(before, s + 1); let bids = 0, checked = 0;
    for (const d of summerDays().filter((x) => x.date <= `${s + 1}-07-30`)) for (const f of Object.values(d.finals)) bids += Object.keys(f.bids).length;
    for (const c of summer('plan').clubs) for (const g of ['F', 'D', 'G'] as const) {
      const open = (c.plan?.slots ?? []).filter((x) => !x.playerId && x.line[0] === g && !['FX', 'DX', 'G2'].includes(x.line)).sort((a, b) => b.q - a.q);
      open.forEach((x, i) => { expect(x.q).toBeLessThanOrEqual(((have[g] as number[])[i] ?? 1) + 0.051); checked++; });
    }
    expect(checked).toBeGreaterThan(20);
    expect(bids).toBeGreaterThan(0);
  });
});

describe('K-22 Prüfbericht 2: Fristen, Warnung, Ausstieg (L33, L49, L56)', () => {
  const july = (d: string, raises: number[], human = false) => {
    const t = table(raises, human), date = `${t.w.season + 1}-${d}`;
    return { ...t, date, w: { ...t.w, date, market: { ...t.w.market, offers: t.w.market.offers.map((o) => ({ ...o, date })), decideBy: { [t.p.id]: addDays(date, 1) } } } as World };
  };
  it('im Juli liegt zwischen erstem Angebot und letzter Runde eine Marktrunde; keine Frist reicht über den Saisonwechsel', () => {
    const { w, p } = table([1.5]), s = w.season;
    for (const d of ['07-05', '07-12', '07-19', '07-21']) {
      const x: World = { ...w, date: `${s + 1}-${d}`, market: { ...w.market, offers: [], decideBy: {} } };
      const by = decisionDateFor(x, p), next = addDays(mondayOf(x.date), 7);
      expect(by > next, d).toBe(true);
      expect(by <= `${s + 1}-07-31`, d).toBe(true);
    }
    for (const d of ['07-01', '07-10', '07-23', '07-24', '07-29']) { const n = nextDecision({ ...w, date: `${s + 1}-${d}` }); expect(n > `${s + 1}-${d}` && n <= `${s + 1}-07-31`, d).toBe(true); }
    expect(nextDecision({ ...w, date: `${s}-12-01` })).toBe(addDays(`${s}-12-01`, CONFIG.DECISION.AGAIN));
  });
  it('überzeugt am Stichtag im Juli keines, bleibt die neue Frist vor dem 1. August', () => {
    const { w, p, date } = july('07-20', [0.2]);
    const x = marketDay({ ...w, date: addDays(date, 1), market: { ...w.market, lastAiRun: addDays(date, 1) } }, date);
    if (!x.players.find((q) => q.id === p.id)!.nextContract) expect(x.market.decideBy[p.id] <= `${w.season + 1}-07-31`).toBe(true);
  });
  it('Manager ohne Angebot: Warnung eine Woche vor der letzten Runde, weg mit dem eigenen Angebot', () => {
    const { w, p, home, date } = table([2, 2], true);
    const rival = w.market.offers.filter((o) => o.clubId !== home), at = (days: number, offers = rival): World => ({ ...w, market: { ...w.market, offers, decideBy: { [p.id]: addDays(date, days) } } });
    const warns = (x: World) => openDecisions(x, home).filter((d) => d.kind === 'finalWarn');
    expect(warns(at(10))).toHaveLength(1);
    expect(warns(at(10))[0].due).toBe(addDays(date, 7));
    expect(warns(at(20))).toHaveLength(0);
    expect(warns(at(10, w.market.offers))).toHaveLength(0);
    expect(warns(at(10, []))).toHaveLength(0);
    const told = warnFinals(at(10));
    expect(told.market.news[0]).toMatchObject({ topic: 'market.final.warn', mine: true });
    expect(warnFinals(told).market.news).toHaveLength(told.market.news.length);
    // Kein anderer Verein ist gemeint: fremde Spieler lösen nichts aus
    expect(openDecisions(at(10), rival[0].clubId).filter((d) => d.kind === 'finalWarn')).toHaveLength(0);
  });
  it('Sommer: Kein Verein steigt beim Ersatzmann aus und behält den Austausch auf ihn', () => {
    const days = summerDays(), last = `${days.at(-1)!.season}-07-31`;
    for (const d of days.filter((x) => x.date <= last.replace('31', '30'))) {
      for (const [pid, f] of Object.entries(d.finals)) for (const [clubId, bid] of Object.entries(f.bids)) if (!bid) expect((d.swaps[clubId] ?? []).some((x) => x.in === pid)).toBe(false);
      for (const [pid, by] of Object.entries(d.decideBy)) if (d.open.some((o) => o.playerId === pid)) expect(by <= last).toBe(true);
    }
  });
});

describe('K-22 Austausch im Sommer (L30, L36, B-46)', () => {
  it('kein Austausch zeigt auf einen Spieler, für den der Verein kein Gebot mehr hat', () => {
    let linked = 0;
    const days = summerDays();
    for (const d of days.filter((x) => x.season === days[0].season)) for (const [clubId, swaps] of Object.entries(d.swaps)) for (const x of swaps) if (x.in) {
      linked++;
      expect(d.open.some((o) => o.playerId === x.in && o.clubId === clubId), `${d.date} ${clubId}: ${x.in} für ${x.out}`).toBe(true);
    }
    expect(linked).toBeGreaterThan(20);
  });
  it('am 31. Juli hat kein Verein mehr als 25 Spieler für die neue Saison', () => {
    const w = summer('0731'), next = w.season + 1;
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const n = w.players.filter((p) => !p.youth && (p.nextContract ? p.nextContract.clubId === c.id : p.contract?.clubId === c.id && p.contract.untilSeason >= next)).length;
      expect(n, c.name).toBeLessThanOrEqual(25);
    }
  });
});

describe('K-22 zweite Verteilung Mitte August (L53)', () => {
  it('Geld, das nach Mai dazukommt, geht an Halle, Nachwuchs und Betrieb; Mindestkader und Konto bleiben heil, Eskalation bekommt nichts', () => {
    let w = summer('0814'), before = w;
    const s = w.season - 1;
    // Geld nach Mai: Das Konto liegt am Tag vor dem endgültigen Plan deutlich über der Obergrenze
    before = { ...w, clubs: w.clubs.map((c) => (c.lead ? { ...c, finances: { ...c.finances, balance: c.finances.balance + 3 * Math.max(500_000, c.lead.upper) } } : c)) };
    w = offseasonDay(before);
    expect(w.date).toBe(`${s + 1}-08-15`);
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

describe('„Weiter“ hält bei jeder neuen Entscheidung (B-56)', () => {
  /**
   * Sonntag vor der Marktrunde, zwei eigene Spieler mit Stichtag in der neuen Woche: Für A bieten nur Rivalen (Warnung, endet am Montag), für B auch
   * der eigene Verein (letzte Runde ab Montag). Die Anzahl offener Entscheidungen bleibt bei eins.
   */
  const scene = (w0: World, me: string, monday: string, second = 1): { w: World; a: string; b: string } => {
    const forSeason = w0.season + 1, own = w0.players.filter((p) => p.contract?.clubId === me && !p.youth && !p.loan && p.position !== 'G').filter((_, i) => i === 0 || i === second);
    // die reichsten Rivalen: Sie können ihr Gebot halten
    const rivals = w0.clubs.filter((c) => c.matchplan && c.id !== me).sort((x, y) => (y.plan?.spare ?? 0) - (x.plan?.spare ?? 0) || y.finances.salaryBudget - x.finances.salaryBudget).slice(0, 2).map((c) => c.id), sunday = addDays(monday, -1);
    const offer = (playerId: string, clubId: string): Offer => ({ id: `${playerId}-${clubId}`, playerId, clubId, forSeason, date: sunday, status: 'open', raises: 0,
      terms: { salary: 200_000, years: 1, role: 'regular', perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] } as unknown as Offer['terms'] });
    const [a, b] = own.map((p) => p.id), due = addDays(monday, 3);
    return { a, b, w: { ...w0, date: sunday, players: w0.players.map((p) => (p.id === a || p.id === b ? { ...p, nextContract: null, contract: { ...p.contract!, untilSeason: w0.season } } : p)),
      market: { ...w0.market, lastAiRun: sunday, finals: {}, offers: [...rivals.map((c) => offer(a, c)), offer(b, me), ...rivals.map((c) => offer(b, c))], decideBy: { [a]: due, [b]: due } } } };
  };
  const kinds = (w: World, id: string) => openDecisions(w, id).filter((d) => d.kind === 'final' || d.kind === 'finalWarn').map((d) => d.kind);

  it('Saison: Warnung für A endet am selben Tag, an dem die letzte Runde um B beginnt', () => {
    const w0 = human60(), me = w0.clubs.find((c) => c.controller.type === 'human')!.id;
    let start = addDays(mondayOf(w0.date), 7);
    // eine Woche ohne eigenes Spiel am Montag
    while (fixturesOfClub(w0, me).some((f) => f.date === start)) start = addDays(start, 7);
    // B muss in den Kaderplan der Rivalen passen, sonst ziehen sie am Montag zurück und es gibt keine letzte Runde
    const held = (i: number) => { const c = scene(w0, me, start, i), y = advanceToNextEvent(c.w, me); return y.market.offers.some((o) => o.playerId === c.b && o.clubId !== me && o.status === 'open') && !!y.market.finals[c.b]; };
    const n = Array.from({ length: 15 }, (_, i) => i + 1).find(held)!;
    const { w, b } = scene(w0, me, start, n);
    expect(kinds(w, me)).toEqual(['finalWarn']);
    const x = advanceToNextEvent(w, me);
    expect(x.date).toBe(start);
    expect(kinds(x, me)).toEqual(['final']);
    expect(x.market.finals[b]).toBeDefined();
  });
  it('Sommer: ebenso', () => {
    const w0 = summer('0710'), me = w0.clubs.find((c) => c.matchplan)!.id, start = `${w0.season + 1}-07-12`;
    expect(mondayOf(start)).toBe(start);
    const human: World = { ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, controller: { ...c.controller, type: 'human' } as typeof c.controller } : c)) };
    // B muss in den Kaderplan der Rivalen passen, sonst ziehen sie am Montag zurück und es gibt keine letzte Runde
    const held = (n: number) => { const { w, b } = scene(human, me, start, n), y = offseasonDay(w); return y.market.offers.some((o) => o.playerId === b && o.clubId !== me && o.status === 'open') && !!y.market.finals[b]; };
    const n = Array.from({ length: 15 }, (_, i) => i + 1).find(held)!;
    const { w, a, b } = scene(human, me, start, n), x = advanceSummerToNext(w, me);
    expect(kinds(w, me)).toEqual(['finalWarn']);
    expect(x.date).toBe(start);
    // nur die beiden Spieler der Szene: Am selben Tag können Vereine auch um andere eigene Spieler bieten
    expect(openDecisions(x, me).filter((d) => d.kind.startsWith('final') && [a, b].includes(d.key.split(':')[1])).map((d) => d.kind)).toEqual(['final']);
  });
  it('unverändert offene oder nur weggefallene Entscheidungen halten nicht an', () => {
    const w0 = human60(), me = w0.clubs.find((c) => c.controller.type === 'human')!.id, { w } = scene(w0, me, addDays(mondayOf(w0.date), 7));
    expect(newDecision(w, w, me)).toBe(false);
    expect(newDecision(w, { ...w, market: { ...w.market, offers: [] } }, me)).toBe(false);
    expect(newDecision({ ...w, market: { ...w.market, offers: [] } }, w, me)).toBe(true);
  });
});
