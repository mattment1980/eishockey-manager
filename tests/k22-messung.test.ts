/** T-14 Schicht 5: Messfühler Budget und Geld (`data/lab/money.ts`) – Zerlegung geht auf, Zeitpunkte stimmen, Zielzeilen rechnen richtig */
import { describe, expect, it } from 'vitest';
import { PROBE, marketDay, sign, standardTerms } from '@ehm/core';
import { LAB, seasonTransition } from '@ehm/data';
import type { Club, World } from '@ehm/schema';
import { aiSeason, human60, startWorld } from './fixtures.ts';

const sum = (o: Record<string, number>) => Object.values(o).reduce((t, v) => t + v, 0);
type Details = NonNullable<Club['finances']['ledger'][number]['details']>;
/** Abschluss einer Saison aus dem Monatsbuch, wie ihn der Saisonwechsel ablegt */
function closed(w: World): World {
  const close = (c: Club): Club => {
    const items: Record<string, number> = {};
    const details: Details = {};
    for (const m of c.finances.ledger) {
      for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
      for (const [cat, parts] of Object.entries(m.details ?? {})) for (const [k, v] of Object.entries(parts)) (details[cat] ??= {})[k] = (details[cat][k] ?? 0) + v;
    }
    return { ...c, finances: { ...c.finances, history: [{ season: w.season, budget: c.finances.budget, salaryBudget: c.finances.salaryBudget, balance: c.finances.balance, items, details }] } };
  };
  return { ...w, clubs: w.clubs.map((c) => (c.matchplan ? close(c) : c)) };
}

describe('Messfühler Budget und Geld (K52)', () => {
  it('jede Buchung landet genau einmal: Posten und Quellen ergeben die Bilanz', () => {
    const w = closed(aiSeason());
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      const h = c.finances.history[0], s = LAB.split(h), q = LAB.sources(h);
      expect(sum(s)).toBeCloseTo(sum(h.items), 0);
      expect(sum(q)).toBeCloseTo(['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'mediaOwn', 'youthFund', 'subsidy', 'loges', 'rental'].reduce((t, k) => t + (h.items[k] ?? 0), 0), 0);
      expect(s.players).toBeLessThan(0);
      expect(s.staff).toBeLessThan(0);
      expect(s.other).toBeLessThan(0);
      // Tickets sind nach Platzkategorie aufgeteilt, es bleibt höchstens Rundung
      expect(Math.abs(q.ticketsRest)).toBeLessThan(0.01 * h.items.tickets);
    }
  });

  it('misst am 1. September und zum Saisonwechsel; der Plan entspricht dem erwarteten Kontostand der Vereinsführung', () => {
    const w0 = startWorld(2026), c = LAB.moneyCollector();
    const sep = { ...w0, date: `${w0.season}-09-01` };
    c.step(w0, { ...w0, date: `${w0.season}-08-31` });
    c.step(w0, sep);
    c.end(sep);
    // Bilanz genau nach Plan: Abweichung null
    const plans = new Map(sep.clubs.filter((x) => x.matchplan).map((x) => [x.id, LAB.planSplit(sep, x)!]));
    const after = { ...sep, clubs: sep.clubs.map((x) => { const p = plans.get(x.id); return p ? { ...x, finances: { ...x.finances, history: [{ season: sep.season, budget: x.finances.budget, salaryBudget: x.finances.salaryBudget, balance: Math.round(x.finances.balance + sum(p)), items: { tickets: p.matchday, sponsors: p.sponsors, media: p.media, salaries: p.players } }] } } : x; }) } as World;
    const rows = c.closed(after, sep.season);
    expect(rows.length).toBe(plans.size);
    const gaps = rows.map((r) => (100 * (w0.clubs.find((x) => x.id === r.id)!.finances.balance + sum(r.plan!) - r.planEnd!)) / r.revenue).sort((a, b) => a - b);
    expect(Math.abs(gaps[gaps.length >> 1])).toBeLessThan(3);
    expect(c.closed(after, sep.season)).toEqual([]);
  });

  it('Zielzeilen: Nutzung als Summe über die Liga, vier Reichste nach Einnahmen, Zerlegung geht auf', () => {
    const split = (v: number): ReturnType<typeof LAB.split> => ({ matchday: v, sponsors: 0, media: 0, mediaOwn: 0, youthFund: 0, venue: 0, subsidy: 0, players: -v / 2, fees: 0, staff: 0, bonus: 0, other: 0 });
    const row = (i: number, season: number): LAB.MoneyRow => ({ id: `c${i}`, lv: 1, useJul: [80, 100], useSep: i < 4 ? [50, 100] : [110, 100], strGap: 0, lowered: i === 0, planEnd: 100, lower: 0, upper: 900, frameEnd: 1, plan: split(90), ist: split(100), src: {}, start: 0, end: 150, revenue: 1000 - i + season * 0, budget: 500 + 100 * i, salaries: 100, off: 0 });
    const runs = [{ data: [2026, 2027, 2028].map((season) => ({ season, clubs: [], leagues: [], money: Array.from({ length: 14 }, (_, i) => row(i, season)) })) }] as unknown as Parameters<typeof LAB.moneyValues>[0];
    const v = LAB.moneyValues(runs, 1);
    expect(v.kmUseSep).toBeCloseTo((4 * 50 + 10 * 110) / 14, 5);
    expect(v.kmRichUse).toBeCloseTo(50, 5);
    expect(v.kmOverSep).toBeCloseTo((100 * 10) / 14, 5);
    expect(v.kmLowered).toBeCloseTo(100 / 14, 5);
    expect(v.kmBudgetGap).toBeCloseTo(3.6, 5);
    const d = LAB.decompose(runs[0].data[1].money!)!;
    expect(d.planned + sum(d.dev)).toBeCloseTo(d.reached, 6);
    expect(LAB.moneyValues([{ data: [{ season: 1, clubs: [], leagues: [] }] }] as never, 1)).toEqual({});
  });
});

describe('Messfühler Markt, Kader, Verein', () => {
  /** ein Schritt mit eingeschaltetem Protokoll */
  const logged = <R>(f: () => R): R => { PROBE.on = true; PROBE.log = []; try { return f(); } finally { PROBE.on = false; PROBE.log = []; } };

  it('misst am 1. September jeden Verein; Startwelt hält die festen Regeln', () => {
    const w = startWorld(2026), c = LAB.squadCollector(w), sep = { ...w, date: `${w.season}-09-01` };
    c.step(w, sep); c.end(sep);
    const s = c.take(sep, w.season), n = w.clubs.filter((x) => x.matchplan).length;
    expect(s.clubs.length).toBe(n);
    for (const r of s.clubs) {
      expect(r.squad!.F + r.squad!.D + r.squad!.G).toBe(r.squad!.n);
      expect(r.squad!.years.reduce((a, b) => a + b, 0)).toBe(r.squad!.n);
      expect(r.squad!.newcomers).toBe(0);
      expect(r.squad!.top).toBeGreaterThanOrEqual(r.squad!.low);
      expect(r.sep!.slots).toBeGreaterThan(15);
      expect(r.sponsor).toBeGreaterThan(0.5);
    }
    expect(s.world.ruleBreaks).toEqual({});
    expect(s.world.out).toEqual({});
    expect(s.world.bands['9–10']).toBeGreaterThan(50);
  });

  it('hält einen Abschluss mit Bietern, Preis und ausschlaggebendem Grund fest, Abgang ins Ausland und Nachschub in der Welt', () => {
    const w0 = human60(), A = w0.clubs.filter((x) => x.matchplan && x.controller.type === 'ai');
    const p = w0.players.find((x) => !x.contract && !x.nextContract && !x.youth && !x.tryout && x.position !== 'G' && x.nationalities[0] === 'DE')!;
    const c = LAB.squadCollector(w0);
    logged(() => {
      const offer = (w: World, club: Club, k: number) => { const t = standardTerms(w, p, club, 1); return { id: `o-${club.id}`, playerId: p.id, clubId: club.id, terms: { ...t, salary: Math.round(t.salary * k), years: 1 }, forSeason: w.season, date: w.date, status: 'open' as const, raises: 0 }; };
      const mine = offer(w0, A[0], 2), open = { ...w0, market: { ...w0.market, offers: [...w0.market.offers, mine, offer(w0, A[0 + 1], 1)] } };
      const next = sign(open, mine);
      const gone = next.players.find((x) => !x.contract && x.id !== p.id && !x.youth)!;
      const after = { ...next, players: [...next.players.filter((x) => x.id !== gone.id), { ...gone, id: 'neu-1', contract: null }], abroad: [...(next.abroad ?? []), { player: gone, since: next.date, years: 1 }] };
      c.step(open, after);
      const s = c.take(after, w0.season);
      expect(s.deals).toHaveLength(1);
      expect(s.deals[0]).toMatchObject({ club: A[0].id, p: p.id, n: 2, years: 1, ext: 0, now: 1, sal: mine.terms.salary, auto: 0 });
      expect(s.deals[0].why).toBeTruthy();
      expect(s.deals[0].ratio).toBeGreaterThan(1.3);
      expect(s.world.out).toEqual({ Ausland: 1 });
      expect(Object.values(s.world.in)).toEqual([1]);
    });
  });

  it('Saisonwechsel: auslaufende Verträge, Zu- und Abgänge der Welt ohne unbekannte Art, automatische Zuteilungen', () => {
    const w = aiSeason(), c = LAB.squadCollector(w);
    const [next, assigned] = logged(() => { const x = seasonTransition(w); c.step(w, x); return [x, PROBE.log.filter((e) => e.kind === 'assign').length] as const; });
    const old = c.take(next, w.season), now = c.take(next, next.season);
    expect(old.clubs).toEqual([]); // ohne 1. September keine Zeile
    expect(now.deals.filter((d) => d.auto)).toHaveLength(assigned);
    expect(Object.values(now.world.in).reduce((a, b) => a + b, 0)).toBe(next.players.filter((p) => !w.players.some((q) => q.id === p.id)).length);
    expect(Object.values(now.world.out).reduce((a, b) => a + b, 0)).toBe(w.players.filter((p) => !next.players.some((q) => q.id === p.id)).length);
  });

  it('Marktrunde der KI meldet, warum Plätze offen bleiben; das Protokoll ändert das Spiel nicht', () => {
    const w = human60(), date = '2027-12-06', from = { ...w, date: '2027-12-05' };
    const off = marketDay({ ...from, date }, from.date);
    const [on, log] = logged(() => { const x = marketDay({ ...from, date }, from.date); return [x, [...PROBE.log]] as const; });
    expect(JSON.stringify(on)).toBe(JSON.stringify(off));
    const c = LAB.squadCollector(from);
    logged(() => { PROBE.log = [...log]; c.step(from, on); });
    const s = c.take(on, on.season);
    const kinds = new Set(log.map((e) => e.kind));
    expect(kinds.has('offer') || kinds.has('slot')).toBe(true);
    expect(Object.values(s.world.reasons).reduce((a, b) => a + b, 0) + Object.values(s.world.offers).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });

  it('Zielzeilen und Weltzeilen: Werte aus gestellten Saisons', () => {
    const w = startWorld(2026), c = LAB.squadCollector(w), sep = { ...w, date: `${w.season}-09-01` };
    c.step(w, sep); c.end(sep);
    const squads = c.take(sep, w.season);
    const deal = (n: number, ratio: number, q = 12.5): LAB.Deal => ({ date: '2027-01-10', club: squads.clubs[0].id, lv: 1, p: 'x', g: 'F', q, age: 27, imp: 0, ext: 0, season: 2028, now: 0, sal: 100_000, ratio, years: 2, n, final: 0, type: 1, why: n > 1 ? 'money' : null, over: 1, long: 0, ask: 1, auto: 0 });
    const data = [0, 1, 2, 3].map((i) => ({ season: 2026 + i, clubs: squads.clubs.map((r, k) => ({ id: r.id, place: (k % 14) + 1 })), leagues: [], moves: [], squads: { ...squads, deals: [deal(1, 0.75), deal(2, 1), deal(3, 1.25), deal(2, 1)], world: { ...squads.world, reasons: { Budget: 3, 'kein Passender': 1 }, undecided: 1 } } }));
    const runs = [{ data }] as unknown as Parameters<typeof LAB.squadValues>[0];
    const v = LAB.squadValues(runs, 1);
    expect(v.ksBidders).toBeCloseTo(75, 5);
    expect(v.ksFloor).toBeCloseTo(25, 5);
    expect(v.ksDeal).toBeCloseTo(1, 5);
    expect(v.ksRoster).toBeGreaterThan(20);
    expect(v.ksChamps).toBeNaN();
    const world = LAB.squadWorldRows(runs), row = (t: string) => world.find((r) => String(r[1]).startsWith(t))!;
    expect(row('Stichtage')[4]).toBeCloseTo(20, 5);
    expect(row('Ungültige')[6]).toBe('grün');
    expect(row('Spieler der Stärke 9–10')[4]).toBeCloseTo(1, 5);
    // Budget als häufigster Grund ist rot, Gehalt in allen umkämpften Fällen auch
    const e10 = LAB.e10Rows(runs);
    expect(e10.map((r) => r.ok)).toEqual([false, false, null]);
    // jede Zielzeile der Schicht 5 hat einen Wert in der Auswertung
    const keys = new Set([...Object.keys(v), ...Object.keys(LAB.moneyValues([{ data: [{ season: 1, clubs: [], leagues: [], money: [] }] }] as never, 1))]);
    for (const t of LAB.T.filter((x) => x.key.startsWith('ks'))) expect(keys.has(t.key), t.key).toBe(true);
  });
});
