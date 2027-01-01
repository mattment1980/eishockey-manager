/** T-14 Schicht 5: Messfühler Budget und Geld (`data/lab/money.ts`) – Zerlegung geht auf, Zeitpunkte stimmen, Zielzeilen rechnen richtig */
import { describe, expect, it } from 'vitest';
import { PROBE, aiPerceived, contractedTo, levelOfClub, marketDay, nextLeagueWorld, overall, planClubs, regularTable, sign, standardTerms, toDisplay1 } from '@ehm/core';
import { LAB, seasonTransition } from '@ehm/data';
import type { Club, World } from '@ehm/schema';
import { moneyReport } from '../../scripts/simlab-k22.ts';
import { squadReport } from '../../scripts/simlab-k22-markt.ts';
import { aiSeason, human60, startWorld } from '../fixtures.ts';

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

/** Ein deutscher Feldspieler ohne Verein – in der Testwelt steht im April oft keiner mehr frei */
const withFree = (w: World): World => {
  const club = w.clubs.filter((c) => c.matchplan && c.controller.type === 'ai')[5].id;
  const p = w.players.find((x) => x.contract?.clubId === club && !x.nextContract && !x.youth && !x.loan && x.position !== 'G' && x.nationalities[0] === 'DE')!;
  // ohne offene Angebote der Testwelt: Die Bieter gibt jeder Test selbst vor
  return { ...w, market: { ...w.market, offers: [] }, players: w.players.map((x) => (x.id === p.id ? { ...x, contract: null } : x)) };
};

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
      // Tickets sind nach Platzkategorie aufgeteilt, daneben stehen nur Buchungen aus Ereignissen; sonst bleibt höchstens Rundung
      expect(Math.abs(q.ticketsRest - (h.details?.tickets?.event ?? 0))).toBeLessThan(0.01 * h.items.tickets);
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
    const row = (i: number, season: number): LAB.MoneyRow => ({ id: `c${i}`, lv: 1, useJul: [80, 100], useSep: i < 4 ? [50, 100] : [110, 100], strGap: 0, lowered: i === 0, planEnd: 100, lower: 0, upper: 900, frameEnd: 1, plan: split(90), ist: split(100), src: {}, start: 0, end: 150, revenue: 1000 - i + season * 0, budget: 500 + 100 * i, salaries: 100, off: 0, open: 0 });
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
    const s = c.take(w.season), n = w.clubs.filter((x) => x.matchplan).length;
    expect(s.clubs.length).toBe(n);
    for (const r of s.clubs) {
      expect(r.squad!.F + r.squad!.D + r.squad!.G).toBe(r.squad!.n);
      expect(r.squad!.years.reduce((a, b) => a + b, 0)).toBe(r.squad!.n + r.squad!.loaned);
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
    const w0 = withFree(human60()), A = w0.clubs.filter((x) => x.matchplan && x.controller.type === 'ai');
    const p = w0.players.find((x) => !x.contract && !x.nextContract && !x.youth && !x.tryout && x.position !== 'G' && x.nationalities[0] === 'DE')!;
    const c = LAB.squadCollector(w0);
    logged(() => {
      const offer = (w: World, club: Club, k: number) => { const t = standardTerms(w, p, club, 1); return { id: `o-${club.id}`, playerId: p.id, clubId: club.id, terms: { ...t, salary: Math.round(t.salary * k), years: 1 }, forSeason: w.season, date: w.date, status: 'open' as const, raises: 0 }; };
      const mine = offer(w0, A[0], 2), open = { ...w0, market: { ...w0.market, offers: [...w0.market.offers, mine, offer(w0, A[0 + 1], 1)] } };
      const next = sign(open, mine);
      const gone = next.players.find((x) => !x.contract && x.id !== p.id && !x.youth)!;
      const after = { ...next, players: [...next.players.filter((x) => x.id !== gone.id), { ...gone, id: 'neu-1', contract: null }], abroad: [...(next.abroad ?? []), { player: gone, since: next.date, years: 1 }] };
      c.step(open, after);
      const s = c.take(w0.season);
      expect(s.deals).toHaveLength(1);
      expect(s.deals[0]).toMatchObject({ club: A[0].id, p: p.id, n: 2, years: 1, ext: 0, now: 1, sal: mine.terms.salary, auto: 0 });
      expect(s.deals[0].why).toBeTruthy();
      expect(s.deals[0].ratio).toBeGreaterThan(1.3);
      expect(s.world.out).toEqual({ Ausland: 1 });
      expect(Object.values(s.world.in)).toEqual([1]);
    });
  });

  it('Saisonwechsel: auslaufende Verträge, Zu- und Abgänge der Welt ohne unbekannte Art, Jugendspieler statt Zuteilungen', () => {
    const w = aiSeason(), c = LAB.squadCollector(w);
    const [next, assigned] = logged(() => { const x = seasonTransition(w); c.step(w, x); return [x, PROBE.log.filter((e) => e.kind === 'assign').length] as const; });
    const old = c.take(w.season), now = c.take(next.season);
    expect(old.clubs).toEqual([]); // ohne 1. September keine Zeile
    expect([assigned, now.deals.filter((d) => d.auto).length]).toEqual([0, 0]);
    expect(now.world.in['Notfall-Nachwuchs']).toBe(next.players.filter((p) => !w.players.some((q) => q.id === p.id) && p.contract?.youth === next.season && !p.youthClub).length);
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
    const s = c.take(on.season);
    const kinds = new Set(log.map((e) => e.kind));
    expect(kinds.has('offer') || kinds.has('slot')).toBe(true);
    expect(Object.values(s.world.reasons).reduce((a, b) => a + b, 0) + Object.values(s.world.offers).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });

  it('Zielzeilen und Weltzeilen: Werte aus gestellten Saisons', () => {
    const w = startWorld(2026), c = LAB.squadCollector(w), sep = { ...w, date: `${w.season}-09-01` };
    c.step(w, sep); c.end(sep);
    const squads = c.take(w.season);
    const deal = (n: number, ratio: number, q = 12.5): LAB.Deal => ({ date: '2027-01-10', club: squads.clubs[0].id, lv: 1, p: 'x', g: 'F', q, age: 27, imp: 0, ext: 0, season: 2028, now: 0, sal: 100_000, ratio, years: 2, n, final: 0, type: 1, why: n > 1 ? 'money' : null, over: 1, long: 0, ask: 1, auto: 0, noSlot: 0, all: n, seen: null });
    const data = [0, 1, 2, 3].map((i) => ({ season: 2026 + i, clubs: squads.clubs.map((r, k) => ({ id: r.id, place: (k % 14) + 1 })), leagues: [], moves: [], squads: { ...squads, deals: [deal(1, 0.75), deal(2, 1), deal(3, 1.25), deal(2, 1)], world: { ...squads.world, reasons: { Budget: 3, 'kein Passender': 1 }, undecided: 1 } } }));
    const runs = [{ data }] as unknown as Parameters<typeof LAB.squadValues>[0];
    const v = LAB.squadValues(runs, 1);
    expect(v.ksBidders).toBeCloseTo(75, 5);
    expect(v.ksBiddersExt).toBeNaN();
    // A-109: Neuzugänge und Verlängerungen getrennt, Ausgestiegene zählen mit: 1 von 2 Neuzugängen, 1 von 1 Verlängerung
    const mixed = LAB.squadValues([{ data: data.map((s) => ({ ...s, squads: { ...s.squads, deals: [deal(1, 1), { ...deal(1, 1), all: 2 }, { ...deal(1, 1), all: 3, ext: 1 as const }] } })) }] as unknown as Parameters<typeof LAB.squadValues>[0], 1);
    expect([mixed.ksBidders, mixed.ksBiddersExt]).toEqual([50, 100]);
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
    expect(e10.map((r) => r.ok)).toEqual([null, false, null]);
    // jede Zielzeile der Schicht 5 hat einen Wert in der Auswertung
    const keys = new Set([...Object.keys(v), ...Object.keys(LAB.moneyValues([{ data: [{ season: 1, clubs: [], leagues: [], money: [] }] }] as never, 1))]);
    for (const t of LAB.T.filter((x) => x.key.startsWith('ks'))) expect(keys.has(t.key), t.key).toBe(true);
  });
});

describe('Messfühler nach der Gegenprüfung (abdeckung-schicht5-pruefung.md)', () => {
  type Runs = Parameters<typeof LAB.squadValues>[0];
  const logged = <R>(f: () => R): R => { PROBE.on = true; PROBE.log = []; try { return f(); } finally { PROBE.on = false; PROBE.log = []; } };
  const base = startWorld(2026), S = base.season, sept = { ...base, date: `${S}-09-01` };
  const measured = () => { const c = LAB.squadCollector(base); c.step(base, sept); c.end(sept); return c.take(S); };
  const first = measured(), ids = first.clubs.filter((r) => r.lv === 1).map((r) => r.id), A = ids[0];
  type Row = LAB.SquadRow;
  const deal = (d: Partial<LAB.Deal>): LAB.Deal => ({ date: `${S}-01-10`, club: A, lv: 1, p: 'x', g: 'F', q: 12.5, age: 27, imp: 0, ext: 0, season: S, now: 0, sal: 100_000, ratio: 1, years: 2, n: 1, final: 0, type: 1, why: null, over: 1, long: 0, ask: 1, auto: 0, noSlot: 0, all: 1, seen: null, ...d });
  /** gestellte Saisons: `edit` ändert je Saison und Verein die Zeile, `more` die Saison */
  const runsOf = (n: number, o: { edit?: (r: Row, i: number, k: number) => Row; deals?: (i: number) => LAB.Deal[]; world?: (i: number) => Partial<LAB.WorldRow>; money?: (i: number) => LAB.MoneyRow[]; extra?: (i: number) => object } = {}) => ({
    data: Array.from({ length: n }, (_, i) => ({ season: S + i, clubs: first.clubs.map((r, k) => ({ id: r.id, place: (k % 14) + 1 })), leagues: [], moves: [], money: o.money?.(i) ?? [],
      squads: { clubs: first.clubs.map((r, k) => (o.edit ? o.edit(structuredClone(r), i, k) : r)), deals: o.deals?.(i) ?? [], world: { ...first.world, ...o.world?.(i) } }, ...o.extra?.(i) })),
  }) as unknown as Runs[number];
  const empty = LAB.split({ items: {} }), money = (id: string, o: Partial<LAB.MoneyRow> = {}): LAB.MoneyRow => ({ id, lv: 1, useJul: null, useSep: [90, 100], strGap: 0, lowered: false, planEnd: 0, lower: 0, upper: 1, frameEnd: 1, plan: null, ist: empty, src: {}, start: 0, end: 10, revenue: 100, budget: 100, salaries: 50, off: 0, open: 0, ...o });
  const world = (runs: Runs, t: string) => LAB.squadWorldRows(runs).find((r) => String(r[1]).startsWith(t))!;
  /** ein Protokolleintrag an einem Tag */
  const day = (w: World, date: string) => ({ ...w, date });

  it('Konto gegen Plan, Untergrenze, Boni: Vorzeichen und Bezug stimmen (ungleiche Zahlen, Sollwerte von Hand)', () => {
    // Abweichung vom Umsatz: −40, −20, +10 %. Unter der Untergrenze: nur der erste; unter der Obergrenze wären es zwei
    const rows = [money('a', { end: 100, planEnd: 500, lower: 300, upper: 900, revenue: 1000 }), money('b', { end: 250, planEnd: 450, lower: 200, upper: 800, revenue: 1000 }), money('c', { end: 700, planEnd: 600, lower: 100, upper: 650, revenue: 1000 })];
    const v = LAB.moneyMeasures([{ data: [{ season: S, clubs: [], leagues: [], money: rows }] }] as never, 1).v;
    expect([v.kmPlanMed, v.kmPlanLow]).toEqual([-20, -40]);
    expect(v.kmLower).toBeCloseTo(100 / 3, 6);
    // Boni: 60 geplant, 100 gebucht
    const bonus = runsOf(2, { edit: (r) => ({ ...r, upside: 60 }), money: () => ids.map((id) => money(id, { src: { sponsorBonus: 100 } })) });
    expect(LAB.squadValues([bonus], 1).ksBonus).toBeCloseTo(0.6, 6);
  });

  it('erwartetes Konto enthält die Rücklage der Saison, der Umsatz keine Zuschüsse (von Hand gerechnet)', () => {
    const w: World = { ...base, clubs: base.clubs.map((c) => (c.id === A ? { ...c, lead: { ...c.lead!, planEnd: 1_000_000 }, plan: { ...c.plan!, season: S, money: { ...c.plan!.money, inSeason: 100_000 } } } : c)) };
    const c = LAB.moneyCollector();
    c.step(w, { ...w, date: `${S}-09-01` }); c.end({ ...w, date: `${S}-09-01` });
    const items = { tickets: 700_000, subsidy: 300_000, salaries: -900_000 };
    const row = c.closed({ ...w, clubs: w.clubs.map((x) => ({ ...x, finances: { ...x.finances, history: [{ season: S, budget: 1, salaryBudget: 1, balance: 1, items, details: {} }] } })) } as World, S).find((r) => r.id === A)!;
    expect(row.planEnd).toBe(900_000);
    expect(row.revenue).toBe(700_000);
    // Überschuss 100.000 von 700.000; mit Zuschüssen im Umsatz wären es 10 %
    expect(LAB.moneyMeasures([{ data: [{ season: S, clubs: [], leagues: [], money: [row] }] }] as never, row.lv).v.kmSurplus).toBeCloseTo(14.2857, 3);
  });

  it('Fund 1: ein Vertrag aus dem Januar zählt am Spielerbudget der Saison, für die er gilt', () => {
    const edit = (r: Row, i: number): Row => (r.id === A ? { ...r, sep: { ...r.sep!, players: i === 2 ? 1_000_000 : 100_000_000 } } : { ...r, sep: { ...r.sep!, players: 1e9 } });
    const deals = (i: number) => (i === 1 ? Array.from({ length: 20 }, () => deal({ season: S + 2, sal: 600_000 })) : []);
    expect(LAB.squadValues([runsOf(4, { edit, deals })], 1).ksTopDeal).toBeCloseTo(60, 5);
    // Prüfbericht 3 Fund 4: das Urteil hängt am Anteil über 20 %, der größte Fall wird nur gemeldet
    const mixed = (i: number) => (i === 1 ? Array.from({ length: 200 }, (_, k) => deal({ season: S + 2, sal: k ? 100_000 : 600_000 })) : []);
    expect(LAB.squadValues([runsOf(4, { edit, deals: mixed })], 1)).toMatchObject({ ksTopShare: 0.5, ksTopDeal: 60 });
    expect(LAB.T.find((t) => t.key === 'ksTopDeal')!.free).toBe(true);
    // ein Vertrag für eine Saison nach dem Lauf hat kein Budget
    expect(LAB.squadValues([runsOf(3, { edit, deals: () => [deal({ season: S + 9, sal: 9e9 })] })], 1).ksTopDeal).toBeNaN();
  });

  it('K1, K2: Preis der Breite, frühe Verlängerungen, Gebotsgrenzen, reich gegen arm, Aufstellung (Sollwerte von Hand)', () => {
    // Stärke 9 (dritter Wert): 100 in Saison 3, 95 in Saison 8, 90 in Saison 12; Verteidiger bleiben stehen
    const price = (i: number) => (i <= 2 ? 100 : i <= 7 ? 95 : 90), rest = [1, 1, 1, 1, 1];
    const market = (i: number) => ({ market: { months: [{ m: `${S + i}-09`, base: { 'F:i:b': [1, 1, price(i), ...rest], 'D:i:b': [1, 1, 100, ...rest] } }], deals: [], budget: {}, gone: {} } });
    // reichstes Drittel zahlt 1,2 × Marktpreis und ist 14 stark, ärmstes 1,0 × und 12
    const n = ids.length, k = Math.round(n / 3), edit = (r: Row): Row => { const at = ids.indexOf(r.id); return at < 0 ? r : { ...r, strength: at < k ? 14 : 12, sep: { ...r.sep!, players: 1e6 * (n - at) }, squad: { ...r.squad!, lined: [at < k ? 3 : 0, 18] } }; };
    const deals = (i: number) => [deal({ club: ids[0], all: 2, ratio: 1.2 }), deal({ club: ids[n - 1], all: 2, ratio: 1 }), deal({ club: ids[n - 1], all: 1, ratio: 9 }),
      deal({ ext: 1, q: 9, date: `${S + i}-11-03` }), deal({ ext: 1, q: 9, date: `${S + i}-07-03`, lv: 3 }), deal({ ext: 1, q: 10.5, date: `${S + i}-11-03` }), deal({ q: 9, date: `${S + i}-12-03` }), deal({ ext: 1, q: 8.5, date: `${S + i + 1}-02-20`, lv: 3 })];
    const v = LAB.squadValues([runsOf(12, { edit, deals, extra: market, world: () => ({ limits: { '1|ab Marktpreis': 3, '1|Geldgrenze': 1, '2|Regel': 5 } }) })], 1);
    expect(v.ksBase9).toBeCloseTo(-10, 6); expect(v.ksLate9).toBeCloseTo(100 * (90 / 95 - 1), 6);
    expect([v.ksBase9D, v.ksLate9D]).toEqual([0, 0]);
    expect(v.ksEarly).toBeCloseTo(2, 6);
    // Drift: stetig +2 % im Jahr bei Stürmern, Verteidiger stehen → 1 %; vor Saison 5 zählt nichts. Schere: 2 Punkte Abstand, zuletzt 3
    const grow = (i: number) => (i < 4 ? 500 : 100 * 1.02 ** i), later = (r: Row, i: number): Row => { const x = edit(r); return ids.indexOf(r.id) >= 0 && ids.indexOf(r.id) < k && i >= 9 ? { ...x, strength: 15 } : x; };
    const d = LAB.squadValues([runsOf(12, { edit: (r, i) => ({ ...later(r, i), squad: { ...later(r, i).squad!, top: 300, mid: 100, low: 50 } }), extra: (i) => ({ market: { ...market(i).market, months: [{ m: `${S + i}-09`, base: { 'F:i:b': [1, 1, grow(i), ...rest], 'D:i:b': [1, 1, 100, ...rest] } }] } }) })], 1);
    expect(d.ksDrift9).toBeCloseTo(1, 6); expect(d.ksDriftMax).toBeCloseTo(2, 6); expect(d.ksGapOpen).toBeCloseTo(1, 6);
    expect(d.ksTopPay).toBeCloseTo((100 * 45) / 115, 6);
    expect(v.ksRichBid).toBeCloseTo(0.2, 6); expect(v.ksRichGap).toBeCloseTo(2, 6);
    expect([v.ksLimRule, v.ksLimMoney]).toEqual([0, 25]);
    expect(v.ksLined).toBeCloseTo((100 * 3 * k) / (18 * n), 6);
    // aus der Welt gemessen: ein Tausch von Center und Linksaußen der ersten Reihe sind zwei fremde Plätze
    const c = base.clubs.find((x) => x.id === A)!, [l, m, r] = c.matchplan!.forwardLines[0], byId = new Map(base.players.map((p) => [p.id, p]));
    const swapped = { ...c, matchplan: { ...c.matchplan!, forwardLines: [[m, l, r], ...c.matchplan!.forwardLines.slice(1)] as NonNullable<typeof c.matchplan>['forwardLines'] } };
    const own = new Map([[l, 'LW'], [m, 'C'], [r, 'RW']]), at = new Map([...byId].map(([id, p]) => [id, { position: own.get(id) ?? p.position }]));
    expect(LAB.foreignLined(swapped, at)[0] - LAB.foreignLined(c, at)[0]).toBe(2);
  });

  it('Fund 2: im Mai gelten die Stärken der Liga, in der der Verein dann spielt', () => {
    // Ein Verein der Liga 1 tauscht mit einem der Liga 2: Sein Bedarf kommt danach aus Liga 2
    const club = base.clubs.find((x) => x.id === A)!, swap = base.clubs.find((x) => x.matchplan && levelOfClub(base, x.id) === 2)!;
    const next = { ...base, clubs: base.clubs.map((x) => (x.id === A ? { ...x, leagueId: swap.leagueId } : x.id === swap.id ? { ...x, leagueId: club.leagueId } : x)) };
    expect(LAB.needsIn(next)(A, 'prePlayoffs')).toBeLessThan(LAB.needsIn(base)(A, 'prePlayoffs') - 1);
    // Der Fühler im Mai: Welt mit bekannten Absteigern gegen die Welt der nächsten Saison
    const may = { ...base, date: `${S + 1}-05-20` }, plan = club.plan!, phase = (n: 1 | 2) => ({ ...may, clubs: may.clubs.map((x) => (x.id === A ? { ...x, plan: { ...plan, phase: n, season: S + 1, announced: 'prePlayoffs' as const } } : x)) }) as World;
    const c = LAB.squadCollector(base);
    c.step(phase(1), phase(2));
    const after = { ...phase(2), season: S + 1, date: `${S + 1}-09-01` };
    c.step({ ...after, date: `${S + 1}-08-31` }, after);
    expect(c.take(S + 1).clubs.find((x) => x.id === A)!.may!.announcedNeed).toBe(LAB.needsIn(nextLeagueWorld(phase(2)))(A, 'prePlayoffs'));
  });

  it('Fund 3: wer nach der Saison die Ligen verlässt, behält eine Geldzeile vom letzten Spieltag', () => {
    const w = aiSeason(), c = LAB.moneyCollector(), playing = w.clubs.filter((x) => x.matchplan), out = playing[0].id;
    c.end(w);
    const after = closed({ ...w, clubs: w.clubs.map((x) => (x.id === out ? { ...x, matchplan: null } : x)) });
    const rows = c.closed(after, w.season), r = rows.find((x) => x.id === out)!, full = closed(w).clubs.find((x) => x.id === out)!.finances.history[0];
    expect(rows).toHaveLength(playing.length);
    expect(rows.filter((x) => x.open).map((x) => x.id)).toEqual([out]);
    expect(r.end).toBe(full.balance);
    expect(sum(r.ist)).toBeCloseTo(sum(full.items), 0);
    expect(r.revenue).toBeGreaterThan(0);
  });

  it('Fund 4, Entscheidung 1: Kadergeld, das woanders landet, zählt ohne die nach Lage gewollten Anteile und nicht doppelt', () => {
    const c = LAB.squadCollector(base);
    logged(() => {
      const say = (option: string, value: number, want: number, rest: number) => PROBE.log.push({ kind: 'surplus', club: A, option, chosen: true, value, data: { season: S, want, rest, gross: 2 } });
      say('Mai', 200, 1000, 300); say('August', 0, 400, 100); // Mai: 800 fehlen, 300 bleiben für den Sommer; August: 300 umgebucht, 100 aufs Konto
      c.step(base, sept);
    });
    const r = c.take(S).clubs.find((x) => x.id === A)!;
    expect(r.moved).toEqual({ out: (500 + 300) / 2, kept: 50 });
    const rich = [{ ...r, sep: { ...r.sep!, players: 9600 } }];
    expect(LAB.movedShare(rich)).toBeCloseTo((100 * 450) / 10_000, 5);
    const v = LAB.squadMeasures([runsOf(3, { edit: (x) => ({ ...x, moved: x.id === A ? { out: x.sep!.players, kept: 0 } : { out: 0, kept: 0 } }), money: () => ids.map((id, k) => money(id, { revenue: 1000 - k })) })], 1);
    expect(v.v.ksMoved).toBeGreaterThan(5);
    expect(v.n.ksMoved).toBe(4);
  });

  it('Fund 5, Entscheidung 2: gemeinsames Wachstum steht als eigene Zeile da, ohne Ziel', () => {
    const run = runsOf(12, { money: (i) => ids.map((id) => money(id, { revenue: 100 * (1 + Math.max(0, i - 2) / 15), useSep: [90, 100 * (1 + Math.max(0, i - 2) / 15)] })) });
    const v = LAB.moneyValues([run], 1);
    expect(v.kmIncomeGrow).toBeCloseTo(60, 5);
    expect(v.kmPlayersGrow).toBeCloseTo(60, 5);
    expect(v.kmUseSep).toBeLessThan(90);
    expect(LAB.T.find((t) => t.key === 'kmIncomeGrow')!.free).toBe(true);
  });

  it('Fund 6: ein Fehlbetrag im Plan bleibt negativ und hat eine eigene Zeile', () => {
    const w = { ...base, clubs: base.clubs.map((x) => (x.id === A ? { ...x, plan: { ...x.plan!, spare: -92_000 } } : x)) }, c = LAB.squadCollector(w);
    c.step(w, day(w, `${S}-09-01`));
    expect(c.take(S).clubs.find((x) => x.id === A)!.sep!.rest).toBe(-92_000);
    const v = LAB.squadValues([runsOf(3, { edit: (r, _i, k) => ({ ...r, sep: { ...r.sep!, players: 1000, rest: k % 2 ? -500 : 100 } }) })], 1);
    expect(v.ksShort).toBeCloseTo(50, 0);
    expect(v.ksRest).toBeCloseTo(5, 0); // der Fehlbetrag kürzt das übrige Geld der anderen nicht
  });

  it('Fund 7: das endgültige Ziel wird mit dem im Mai verkündeten verglichen', () => {
    const v = LAB.squadValues([runsOf(3, { edit: (r) => ({ ...r, announced: 4, goal: 3, final: 3 }) })], 1);
    expect(v.ksGoalDown).toBe(100);
  });

  it('Fund 8, A-126: nur am 1. September freie Plätze zählen, mit dem letzten Grund bis dahin; die Wochen stehen daneben', () => {
    // F1-LW und F1-C sind frei, F1-RW ist besetzt; für F1-C hat niemand gesucht
    const club = base.clubs.find((x) => x.id === A)!, mine = base.players.find((p) => p.contract?.clubId === A)!;
    const slot = (id: string, playerId: string | null) => ({ ...club.plan!.slots[0], id, playerId });
    const world: World = { ...base, clubs: base.clubs.map((x) => (x.id === A ? { ...x, plan: { ...x.plan!, season: S, slots: [slot('F1-LW', null), slot('F1-C', null), slot('F1-RW', mine.id)] } } : { ...x, plan: undefined })) } as World;
    const c = LAB.squadCollector(world), say = (reason: string, id: string, season = S) => PROBE.log.push({ kind: 'slot', club: A, option: 'F1', chosen: false, reason, slot: id, data: { season } });
    logged(() => {
      let w = day(world, `${S}-08-28`);
      for (const [d, reason] of [['08-29', 'kein Passender'], ['08-30', 'kein Passender'], ['09-01', 'Budget'], ['09-02', 'kein Passender']]) { say(reason, 'F1-LW'); if (d < '09') say('Budget', 'F1-RW'); const next = day(world, `${S}-${d}`); c.step(w, next); w = next; }
      say('kein Passender', 'F2-LW', S + 1); c.step(w, day(world, `${S}-09-05`));
    });
    const x = c.take(S).world;
    expect(x.reasons).toEqual({ Budget: 1, 'nicht gesucht': 1 });
    // F1-LW viermal, F1-RW zweimal vergeblich
    expect([x.slots, x.waits]).toEqual([2, 6]);
  });

  it('Fund 9, Entscheidung 4: Gründe gelten je Abgang; nach Wechselschluss und in der Sparstufe zählt er nicht in die Quote', () => {
    const clubs = base.clubs.filter((x) => ids.includes(x.id)), [B, C] = [ids[1], ids[2]], deadline = base.competitions.find((x) => x.leagueId === clubs[0].leagueId)?.transferDeadline ?? `${S + 1}-01-15`;
    const lost = (date: string, group: 'F' | 'D' | 'G') => ({ date, group, q: 120, cost: 1 }), x1 = lost(`${S}-10-05`, 'F'), x2 = lost(`${S}-10-06`, 'D'), x3 = lost(`${S + 1}-02-10`, 'F');
    const w = { ...base, clubs: base.clubs.map((x) => (x.id === A ? { ...x, lead: { ...x.lead!, stage: 0, left: [x1, x2] } } : x.id === B ? { ...x, lead: { ...x.lead!, stage: 1, left: [x1] } } : x.id === C ? { ...x, lead: { ...x.lead!, stage: 0, left: [x3] } } : x)) } as World;
    expect(deadline < x3.date).toBe(true);
    const c = LAB.squadCollector(w);
    c.step(w, day(w, `${S}-09-01`));
    logged(() => { PROBE.log.push({ kind: 'offer', club: A, option: 'Ersatz Abgang', chosen: false, reason: 'kein Passender', slot: `${x1.date}|F|120` }); c.step(day(w, `${S}-10-11`), day(w, `${S}-10-12`)); });
    c.end(day(w, `${S + 1}-04-01`));
    const rows = c.take(S).clubs, left = (id: string) => rows.find((r) => r.id === id)!.left;
    expect(left(A)).toEqual({ 'kein Passender': 1, 'kein Versuch': 1 });
    expect(left(B)).toEqual({ Sparstufe: 1 });
    expect(left(C)).toEqual({ 'nach Wechselschluss': 1 });
    const m = LAB.squadMeasures([runsOf(3, { edit: (r) => ({ ...r, left: { ersetzt: 4, 'kein Versuch': 1, Sparstufe: 5, 'nach Wechselschluss': 5, 'kein Passender': 5 } }) })], 1);
    expect(m.v.ksReplace).toBeCloseTo(80, 5);
    expect(m.n.ksReplace).toBe(2 * 14 * 5);
  });

  it('Fund 10: nur Gebote für die neue Saison zählen, der Platz gilt am Tag des Gebots', () => {
    const v = LAB.squadMeasures([runsOf(3, { edit: (r) => ({ ...r, nov: { low: [2, 1], rest: [4, 4] } }) })], 1);
    expect(v.v.ksThreat).toBeCloseTo(0.5, 5);
    expect(v.n.ksThreat).toBe(2 * 14 * 2);
    const w0 = human60(), w = { ...w0, competitions: w0.competitions.map((x) => ({ ...x, finalStandings: null })) } as World, club = w.clubs.find((x) => x.matchplan && x.controller.type === 'ai')!, p = w.players.find((x) => !x.contract && !x.youth)!, c = LAB.squadCollector(w), d = `${w.season}-12-06`;
    c.step(day(w, `${w.season}-08-31`), day(w, `${w.season}-09-01`));
    const bid = (season: number) => PROBE.log.push({ kind: 'offer', club: club.id, option: 'Neuzugang', chosen: true, ref: p.id, data: { season } });
    logged(() => { bid(w.season); c.step(day(w, d), day(w, d)); bid(w.season + 1); PROBE.log.push({ kind: 'deal', club: club.id, option: 'Neuzugang', chosen: true, ref: p.id, value: 1, cost: 1000, data: { season: w.season + 1, years: 1, bidders: 1, all: 2 } }); c.step(day(w, d), day(w, d)); });
    const nov = c.take(w.season).clubs.find((r) => r.id === club.id)!.nov;
    expect([nov.low[0] + nov.rest[0], nov.low[1] + nov.rest[1]]).toEqual([1, 1]);
  });

  it('Fund 11 und 12: Preis und Budget vom selben September, auch für Verteidiger, Torhüter und Ausländer', () => {
    const at = (k: number) => Object.fromEntries(Object.keys(LAB.PRICE_GROUPS).map((f) => [f, LAB.PRICE_POINTS.map(() => (f === 'D:i:b' ? 100 : 100 * k))]));
    // Budget und Stürmerpreis verdoppeln sich von Saison 3 bis zuletzt; der September jeder Saison steht in den Daten der Saison davor
    const grow = (i: number) => (i <= 2 ? 1 : i === 3 ? 1.5 : i === 4 ? 2 : 9);
    const run = runsOf(5, { edit: (r, i) => ({ ...r, sep: { ...r.sep!, players: 1000 * grow(i) } }), deals: () => ['F', 'D', 'G'].flatMap((g) => [deal({ g: g as 'F', q: 11 }), ...(g === 'F' ? [deal({ q: 11, imp: 1 })] : [])]), extra: (i) => ({ market: { months: [{ m: `${S + i + 1}-09`, base: at(grow(i + 1)) }], deals: [], budget: {}, gone: {} } }) });
    const v = LAB.squadValues([run], 1);
    expect(v.ksPrice11).toBeCloseTo(1, 5);
    expect(v.ksPrice11D).toBeCloseTo(0.5, 5);
    expect(v.ksPrice11G).toBeCloseTo(1, 5);
    expect(v.ksPrice11A).toBeCloseTo(1, 5);
    expect(v.ksPrice13).toBeNaN(); // in der Liga nicht gehandelt
  });

  it('S5-L1: Zuteilungen an Absteiger stehen für sich, Überzahlen misst am Marktpreis des Spielers', () => {
    const edit = (r: Row): Row => ({ ...r, prev: r.id === A ? 1 : r.lv, lv: r.id === A ? 2 : r.lv });
    const deals = () => [...Array.from({ length: 9 }, () => deal({ auto: 1, over: null })), ...[1, 1, 1.3, 2.4].map((ratio) => deal({ ratio, over: 1.5, club: ids[1] }))];
    const v = LAB.squadValues([runsOf(3, { edit, deals })], 2), one = LAB.squadValues([runsOf(3, { edit, deals })], 1);
    expect(v.ksDownAuto).toBe(9);
    expect([one.ksOver, one.ksOver25, one.ksOver100]).toEqual([100, 50, 25]);
  });

  it('S5-L1: Talente, die beim Verlassen des Nachwuchses aufhören, zählen; Anträge stehen neben den Plätzen', () => {
    const c = LAB.squadCollector(base), one = base.players.find((p) => !p.contract && !p.youth)!, t = { ...one, id: 'talent-1', birthDate: `${S - 18}-03-01`, youth: null };
    logged(() => {
      PROBE.log.push({ kind: 'offer', club: A, option: 'Neuzugang', chosen: false, reason: 'Budget' });
      c.step({ ...base, players: [...base.players, t] }, { ...base, date: `${S}-09-01` });
    });
    const x = c.take(S).world;
    expect(x.talents.aufgehört).toBe(1);
    expect(x.reasons.Budget).toBeUndefined();
    expect(x.asked).toEqual({ Budget: 1 });
  });

  it('S5-L1: Trainingslager, Strafen, Prämien und Abfindungen je Liga vom Umsatz', () => {
    const v = LAB.moneyMeasures([runsOf(1, { money: () => ids.map((id) => money(id, { revenue: 1000, ist: { ...empty, bonus: -10, fees: -4 }, end: -1, extra: { camp: -5, fines: -2, act: 40, season: 20 }, exp: { po: 90, act: 60, season: 25 }, src: { playoffs: 100 } })) })], 1).v;
    // L65, L66: geplant ÷ gebucht
    expect([v.kmPoPlan, v.kmActPlan]).toEqual([0.9, 1.5]);
    // L68: Rücklage ÷ bezahlt, bezahlt vom Umsatz; Konto im Minus
    expect([v.kmSeasonPlan, v.kmSeason, v.kmMinus]).toEqual([1.25, 2, 100]);
    expect([v.kmBonus, v.kmFees, v.kmCamp, v.kmFines].map((x) => Math.round(x * 100) / 100)).toEqual([1, 0.4, 0.5, 0.2]);
  });

  it('Fund 13: ohne geprüfte Fälle gibt es kein Urteil über eine feste Regel', () => {
    const none = [runsOf(3, { edit: (r) => ({ ...r, may: null, tooMany: 0, release: { n: 0, gain: 0, fee: 0 } }), deals: () => [deal({ long: null })] })];
    for (const t of ['Zuteilung am Saisonwechsel über', 'Mehrjahresverträge über', 'Planziel mehr als', 'Austausch: alter und neuer']) expect(world(none, t)[6], t).toBe('keine Daten');
    const some = [runsOf(3, { edit: (r) => ({ ...r, tooMany: 0, release: { n: 1, gain: 1, fee: 0 } }), deals: () => [deal({ long: 0 }), deal({ long: 1 })] })];
    expect(world(some, 'Austausch: alter und neuer').slice(6, 9)).toEqual(['grün', 'K48', 2 * first.clubs.length]);
    expect(world(some, 'Mehrjahresverträge über').slice(4, 9)).toMatchObject([2, '0 Verstöße', 'rot', 'K32 f', 4]);
  });

  it('Fund 14: Zuteilung ohne offenen Platz und Notfall-Nachwuchs zählen eigens', () => {
    const runs = [runsOf(3, { deals: () => [deal({ auto: 1, over: null, noSlot: 1 }), deal({ auto: 1, over: 0.9 })], world: () => ({ in: { 'Notfall-Nachwuchs': 3 } }) })], n = first.clubs.length;
    expect(world(runs, 'Zuteilung am Saisonwechsel über')[8]).toBe(2);
    expect(world(runs, 'Zugeteilt ohne offenen Platz')[4]).toBeCloseTo(1 / n, 5);
    expect(world(runs, 'Notfall-Nachwuchs')[4]).toBeCloseTo(3 / n, 5);
  });

  it('A-98, A-100: ersetzte Lückenfüller, volle Kader mit Jugendspielern, Vereinslose und Dauer im Minus, von Hand gezählt', () => {
    // a steht drei Saisons in Folge mit 10 % vom Umsatz im Minus, b nur zwei; Saison 1 zählt nicht
    const deep: Record<string, number[]> = { a: [0, 1, 1, 1], b: [0, 1, 0, 1] };
    const runs = [runsOf(4, { money: (i) => Object.keys(deep).map((id) => money(id, { revenue: 1000, end: deep[id][i] ? -100 : 0 })),
      world: () => ({ in: { 'Notfall-Nachwuchs': 8 }, fill: { sep: 6, swapped: 2, stay: 1, many: 1 }, free: { sep: 90, dec: 4 } }) })];
    expect(world(runs, 'Davon in der Saison durch')[4]).toBeCloseTo(25, 6);
    expect(world(runs, 'Vereine mit mehr als fünf Lückenfüllern')[4]).toBeCloseTo(100 / first.clubs.length, 6);
    expect([world(runs, 'Vereinslose am 1. September')[4], world(runs, 'Vereinslose Anfang Dezember')[4]]).toEqual([90, 4]);
    expect(world(runs, 'Vereine länger als zwei Saisons').slice(4, 5)).toEqual([1]);
  });

  it('Fund 15, N1: Abschluss kennt auch ausgestiegene Bieter und den Blick des Käufers', () => {
    const w0 = withFree(human60()), cs = w0.clubs.filter((x) => x.matchplan && x.controller.type === 'ai');
    const p = w0.players.find((x) => !x.contract && !x.nextContract && !x.youth && !x.tryout && x.position !== 'G' && x.nationalities[0] === 'DE')!, c = LAB.squadCollector(w0);
    const offer = (club: Club, status: 'open' | 'withdrawn') => ({ id: `o-${club.id}`, playerId: p.id, clubId: club.id, terms: { ...standardTerms(w0, p, club, 1), years: 1 }, forSeason: w0.season, date: w0.date, status, raises: 0 });
    const mine = offer(cs[0], 'open'), open = { ...w0, market: { ...w0.market, offers: [...w0.market.offers, mine, offer(cs[1], 'withdrawn')] } };
    const d = logged(() => { c.step(open, sign(open, mine)); return c.take(w0.season).deals[0]; });
    expect([d.n, d.all]).toEqual([1, 2]);
    expect(d.seen).toBeCloseTo((aiPerceived(open, cs[0].id, p) - overall(p)) / 10, 1);
  });

  it('Fund 16, Entscheidung 5: K51 hat kein Ziel, Abgänge ohne Angebot stehen daneben', () => {
    expect(LAB.T.find((t) => t.key === 'ksDeal')!.free).toBe(true);
    const runs = [runsOf(3, { extra: () => ({ market: { months: [], deals: [], budget: {}, gone: { 9: 4, 11: 2 } } }) })];
    expect(world(runs, 'Abgänge ohne Angebot').slice(4, 7)).toEqual([6, 'ohne Ziel', 'Info']);
  });

  it('A-111: Ein Abstieg ist kein Ausbau – beide Jahre nach dem Maßstab der heutigen Liga', () => {
    // dieselbe Akademie: Grad 0,24 in Liga 1, 0,60 in Liga 2; im ersten Jahr Liga 1, danach Liga 2 mit einer Kürzung
    const runs = (deg: number[][]) => runsOf(3, { edit: (r, i) => (r.id === A ? { ...r, lv: i ? 2 : 1, academy: deg[i][i ? 1 : 0], academyLv: deg[i], youthCut: i === 2 ? 1 : 0 } : { ...r, academyLv: undefined, academy: 0.5, youthCut: 0 }) });
    expect(LAB.youthFlips(runs([[0.24, 0.6, 1], [0.24, 0.6, 1], [0.2, 0.5, 0.9]]), 2)).toBe(0);
    // wirklich gebaut im Jahr des Wechsels
    expect(LAB.youthFlips(runs([[0.24, 0.6, 1], [0.3, 0.7, 1], [0.2, 0.5, 0.9]]), 2)).toBe(1);
  });

  it('A-107: 15 % mehr Budget in Punkten auf 52 Spiele', () => {
    // Punkte je Spiel steigen um 1 je Verdopplung des Budgets → 52 × log2(1,15) = 10,48
    const r = runsOf(3, { edit: (x, _i, k) => ({ ...x, sep: { ...x.sep!, players: 1000 * 2 ** (k / 14) } }), extra: () => ({ clubs: first.clubs.map((x, k) => ({ id: x.id, place: 1, ppg: 0.5 + k / 14 })) }) });
    expect(LAB.squadValues([r], 1).ksPoints).toBeCloseTo(10.48, 2);
  });

  it('A-127: Trend der Schere, Platz 2–5 gegen die letzten fünf vor dem Letzten, je Staffel; der Reichste und der Ärmste zählen nicht', () => {
    // 14 Vereine: Platz 2–5 mit 200, ab Saison 5 mit 300, Platz 9–13 mit 100 → 2 : 1 wird 3 : 1, +50 %. Reichster und Ärmster springen wild
    const rows = (i: number, up = 300, id = 'n') => Array.from({ length: 14 }, (_, k) => money(`${id}${k}`, { budget: k === 0 ? 1000 * (i + 1) : k < 5 ? (i < 4 ? 200 : up) : k < 8 ? 150 : k < 13 ? 100 : 50 / (i + 1) }));
    expect(LAB.moneyValues([runsOf(8, { money: (i) => rows(i) })], 1).kmBudgetTrend).toBeCloseTo(50, 5);
    expect(LAB.moneyValues([runsOf(6, { money: (i) => rows(i) })], 1).kmBudgetTrend).toBeNaN();
    // Zweite Staffel ohne Änderung: Mittel aus +50 und 0
    const two = runsOf(8, { money: (i) => [...rows(i), ...rows(i, 200, 's')] });
    two.data.forEach((x, i) => { x.clubs = [...rows(i), ...rows(i, 200, 's')].map((m) => ({ id: m.id, lid: m.id[0] })) as never; });
    expect(LAB.moneyValues([two], 1).kmBudgetTrend).toBeCloseTo(25, 5);
  });

  it('A-128: abgehängt ist, wer 1,0 unter dem Schnitt der fünf schwächsten anderen liegt', () => {
    expect(LAB.lagOfLast([9, 10, 10, 10, 10, 10, 14, 15])).toBe(1);
    expect(LAB.lagOfLast([9.2, 10, 10, 10, 10, 10, 14, 15])).toBeCloseTo(0.8, 5);
    expect(LAB.lagOfLast([9, 10])).toBeNaN();
    // drei gezählte Saisons (die erste nicht), in einer davon ist der Letzte abgehängt
    const run = runsOf(4, { edit: (r, i) => ({ ...r, lid: 'x', strength: r.id !== A ? 10 : i === 0 || i === 2 ? 8 : 9.5 }) });
    expect(LAB.squadValues([run], 1).ksBehind).toBeCloseTo(100 / 3, 5);
  });

  it('A-129: Liga 3 wertet den Überschuss ab Saison 7, davor eigene Zeile; andere Ligen ab Saison 2', () => {
    const at = (lv: number, n = 8) => LAB.moneyValues([runsOf(n, { money: (i) => [money('a', { lv, revenue: 100, ist: { ...money('a').ist, matchday: i < 6 ? -10 : 20 } })] })], lv);
    const rest = LAB.total(money('a').ist) - money('a').ist.matchday;
    expect([at(3).kmSurplus, at(3).kmSurplusEarly]).toEqual([20 + rest, -10 + rest]);
    expect(at(1).kmSurplus).toBeCloseTo((5 * -10 + 2 * 20) / 7 + rest, 5);
    expect(at(1).kmSurplusEarly).toBeNaN();
    expect(at(3, 6).kmSurplus).toBeNaN();
  });

  it('A-124: Bauten der Mäzenvereine im Sommer', () => {
    const aug = (relief: number | null) => ({ fit: 0 as const, planned: 1, paid: 1, vacant: 0, relief });
    const run = runsOf(3, { money: () => [money('a', { august: aug(0) }), money('b', { august: aug(5) }), money('c', { august: aug(null) })] });
    run.data.forEach((x) => { (x as unknown as { venueOrders: { id: string }[] }).venueOrders = [{ id: 'a' }, { id: 'a' }, { id: 'c' }]; });
    expect(LAB.moneyValues([run], 1).kmPatronBuild).toBe(50);
  });

  it('A-119: Etat und Gehälter je Staffel, Neulinge nur in der Info-Zeile weg', () => {
    // Nord 300 : 100 = 3, Süd 100 : 50 = 2, Mittel 2,5 (zusammen wären es 6); ohne den Neuling im Süden (50) bleiben dort 100 : 80
    const rows = (i: number) => [['n1', 300], ['n2', 100], ['s1', 100], ['s2', 80], [`neu-${i}`, 50]].map(([id, x]) => money(id as string, { budget: x as number, salaries: x as number }));
    const clubs = (i: number) => ['n1', 'n2', 's1', 's2', `neu-${i}`].map((id) => ({ id, lid: id[0] === 'n' && id[1] !== 'e' ? 'nord' : 'sued' }));
    const run = runsOf(3, { money: rows }); run.data.forEach((s, i) => { s.clubs = clubs(i) as never; });
    const v = LAB.moneyValues([run], 1);
    expect([v.kmBudgetGap, v.kmSalaryGap]).toEqual([2.5, 2.5]);
    expect(v.kmSalaryGapOld).toBeCloseTo((3 + 1.25) / 2, 5);
  });
  it('A-118: Platz gegen Budget misst am üblichen Platz desselben Budgetrangs; stärkeres Team verliert', () => {
    // Drei Vereine: Der Dritte beim Geld wird einmal 1. und einmal 3., im Schnitt 2 – Abweichung −1 und +1, nicht −2 und 0
    const row = (id: string, players: number): LAB.SquadRow => ({ ...structuredClone(first.clubs[0]), id, lv: 1, lid: 'x', sep: { ...first.clubs[0].sep!, players } });
    const season = (place: [number, number, number]) => ({ squads: { clubs: [row('a', 3), row('b', 2), row('c', 1)] }, clubs: ['a', 'b', 'c'].map((id, i) => ({ id, place: place[i] })) });
    const gaps = LAB.rankGaps([season([2, 3, 1]), season([1, 2, 3])] as never, 1);
    expect(gaps.filter((g) => g.row.id === 'c').map((g) => g.gap)).toEqual([-1, 1]);
    expect([LAB.upset(12, 11, true), LAB.upset(12, 11, false), LAB.upset(10, 11, true), LAB.upset(11, 11, true)]).toEqual([[0], [1], [1], []]);
  });
  it('Fund 17: Ausbau nach Kürzung zählt wie Kürzung nach Ausbau', () => {
    const run = (academy: number[], cut: number[]) => runsOf(academy.length, { edit: (r, i) => ({ ...r, academyLv: undefined, academy: r.id === A ? academy[i] : 0.5, youthCut: r.id === A ? cut[i] : 0 }) });
    expect(LAB.youthFlips(run([0.5, 0.6, 0.4], [0, 0, 1]), 1)).toBe(1);
    expect(LAB.youthFlips(run([0.5, 0.3, 0.5], [0, 1, 0]), 1)).toBe(1);
    expect(LAB.youthFlips(run([0.5, 0.3, 0.3, 0.3, 0.5], [0, 1, 0, 0, 0]), 1)).toBe(0);
  });

  it('kleinere Punkte: belegte Plätze ohne offene Gebote, Steigung je Saison, Mäzene ohne Zuschuss, gemessenes Vertrauen, Förderspieler, dauerhaftes Geld vom Gebot', () => {
    const slots = base.clubs.find((x) => x.id === A)!.plan!.slots, free = slots.findIndex((s) => !s.playerId), stranger = base.players.find((p) => !p.contract)!;
    const at = free >= 0 ? free : 0;
    const w = { ...base, clubs: base.clubs.map((x) => (x.id === A ? { ...x, plan: { ...x.plan!, slots: slots.map((s, i) => (i === at ? { ...s, playerId: stranger.id } : s)) } } : x)) }, c = LAB.squadCollector(w);
    const own = w.players.find((p) => contractedTo(p, A) && !p.youth)!, lent = { ...w, players: w.players.map((p) => (p.id === own.id ? { ...p, loan: { clubId: ids[1], since: w.date } } : p)) } as World;
    logged(() => { PROBE.log.push({ kind: 'trust', club: A, option: 'title', chosen: true, value: -2 }); c.step(lent, day(lent, `${S}-09-01`)); });
    const r = c.take(S).clubs.find((x) => x.id === A)!, before = first.clubs.find((x) => x.id === A)!;
    // Ein verliehener Spieler belegt keinen Platz (O-111)
    expect(r.sep!.slots).toBe(before.sep!.slots - (free >= 0 ? 1 : 2));
    expect([r.squad!.n, r.squad!.loaned]).toEqual([before.squad!.n - 1, 1]);
    expect(r.trust).toBe(2);
    // A6: Budgets wachsen 10 % je Jahr, die Stärke hängt nur am Rang – die Steigung bleibt
    const slope = (g: number) => LAB.squadValues([runsOf(6, { edit: (x, i, k) => ({ ...x, strength: 10 + Math.log(1 + k), sep: { ...x.sep!, players: 1000 * (1 + k) * g ** i } }) })], 1).ksBuys;
    expect(slope(1.1)).toBeCloseTo(Math.log(1.15), 5);
    expect(slope(1.1)).toBeCloseTo(slope(1), 5);
    // K18: ein Mäzenverein mit Zuschuss zählt nicht
    const patrons = (subsidy: number) => LAB.squadMeasures([runsOf(3, { edit: (x) => ({ ...x, patron: 1 as const, months: { n: 10, ge1: 0, ge2: 5 } }), money: () => ids.map((id) => money(id, { src: { subsidy } })) })], 1).n.ksPatron;
    expect([patrons(0), patrons(1000)]).toEqual([28, 0]);
    // K32 f: Der Plan sank zwischen Gebot und Unterschrift
    const signed = { ...own, contract: { ...own.contract!, untilSeason: S + 2 } }, with1 = (oneYear: number) => ({ ...base, players: base.players.map((p) => (p.id === own.id ? signed : p)), clubs: base.clubs.map((x) => (x.id === A ? { ...x, plan: { ...x.plan!, players: 100_000_000, oneYear } } : x)) }) as World;
    const long = (bidAt: number) => logged(() => { const k = LAB.squadCollector(base), a = with1(bidAt), b = with1(99_999_999); PROBE.log.push({ kind: 'offer', club: A, option: 'Neuzugang', chosen: true, ref: own.id, data: { season: S } }); k.step(a, a); PROBE.log.push({ kind: 'deal', club: A, option: 'Neuzugang', chosen: true, ref: own.id, value: 1, cost: 1, data: { season: S, years: 3, bidders: 1, all: 1 } }); k.step(b, b); return k.take(S).deals[0].long; });
    expect([long(0), long(99_999_999)]).toEqual([0, 1]);
  });

  it('A-157: dauerhaftes Geld ohne Prämien; bei mehreren Zusagen am selben Tag zählt erst die, die darüber liegt', () => {
    // Topverein: Die Meisterprämie ist dort viel wert
    const club = base.clubs.find((x) => x.id === A)!, own = base.players.filter((p) => contractedTo(p, A) && !p.youth && !p.loan).slice(0, 3);
    const bonus = { ...own[0].contract!.bonus, final: 2_000_000, title: 2_000_000 }, deals3 = own.map((p) => p.id);
    const end = { ...base, players: base.players.map((p) => (contractedTo(p, A) ? { ...p, contract: { ...p.contract!, salary: 100_000, bonus, untilSeason: deals3.includes(p.id) ? S + 2 : S } } : p)) } as World;
    const at = (money: number) => logged(() => {
      const w = { ...end, clubs: end.clubs.map((x) => (x.id === A ? { ...x, plan: { ...club.plan!, season: S, players: money, oneYear: 0 } } : x)) } as World, k = LAB.squadCollector(base);
      for (const id of deals3) PROBE.log.push({ kind: 'deal', club: A, option: 'Neuzugang', chosen: true, ref: id, value: 1, cost: 1, data: { season: S, years: 3, bidders: 1, all: 1 } });
      k.step(w, w);
      return k.take(S).deals.map((d) => d.long);
    });
    expect(at(300_000)).toEqual([0, 0, 0]);
    expect(at(250_000)).toEqual([0, 0, 1]);
    expect(at(50_000)).toEqual([1, 1, 1]);
  });

  it('O-154: Talente der Liga 3 an der Entwicklungsgrenze mit auslaufendem Vertrag, wohin sie bis zum 1. September gehen', () => {
    const at = (lv: number) => base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === lv).map((c) => c.id), [low, other, rises] = at(3), up = at(2)[0];
    const free = base.players.filter((p) => p.contract && !p.youth && !p.loan && p.position !== 'G').slice(0, 9), young = `${S - 22}-01-01`;
    const rate = (p: World['players'][number], v: number) => ({ ...p, skater: Object.fromEntries(Object.keys(p.skater).map((k) => [k, v])) as typeof p.skater });
    type P = World['players'][number];
    const make = (p: P, club: string, o: { until?: number; v?: number; potential?: number; born?: string } = {}): P => ({ ...rate(p, o.v ?? 100), birthDate: o.born ?? young, hidden: { ...p.hidden, potential: o.potential ?? 120 }, contract: { ...p.contract!, clubId: club, untilSeason: o.until ?? S } });
    // 0 steigt auf, 1 anderer Drittligist, 2 bleibt, 3 ohne Verein, 4 steigt mit dem Verein auf; nicht gezählt: 5 Vertrag läuft weiter, 6 unter der Grenze, 7 ohne Luft, 8 zu alt
    const start = [make(free[0], low), make(free[1], low), make(free[2], low), make(free[3], low), make(free[4], rises), make(free[5], low, { until: S + 1 }), make(free[6], low, { v: 90 }), make(free[7], low, { potential: 102 }), make(free[8], low, { born: `${S - 35}-01-01` })];
    const goal = [up, other, low, null, rises, up, up, up, up], ids9 = free.map((p) => p.id), c = LAB.squadCollector(base);
    c.end({ ...base, date: `${S + 1}-04-01`, players: [...base.players.filter((p) => !ids9.includes(p.id) && p.contract?.untilSeason !== S), ...start] } as World);
    const l2 = base.clubs.find((x) => x.id === up)!.leagueId;
    const next = { ...base, season: S + 1, date: `${S + 1}-09-01`, clubs: base.clubs.map((x) => (x.id === rises ? { ...x, leagueId: l2 } : x)),
      players: [...base.players.filter((p) => !ids9.includes(p.id)), ...start.map((p, i) => ({ ...p, contract: goal[i] ? { ...p.contract!, clubId: goal[i]!, untilSeason: S + 2 } : null }))] } as World;
    c.step({ ...next, date: `${S + 1}-08-31` }, next);
    const capped = c.take(S + 1).world.capped;
    expect(capped).toEqual({ aufgestiegen: 1, 'anderer Drittligist': 1, geblieben: 1, 'ohne Verein hier': 1, 'mit dem Verein aufgestiegen': 1 });
    const m = LAB.squadMeasures([runsOf(3, { world: () => ({ capped }) })], 3);
    expect([m.v.ksCapUp, m.v.ksCapOther, m.n.ksCapUp]).toEqual([25, 25, 8]);
  });

  it('Verteilung des Reichtums: Vereine über 20 und 35 %, Anteil des reichsten, Jahre in Folge über 50 %, Schere zuletzt (von Hand)', () => {
    // Verein 0 steht sechs Jahre über 50 %, Verein 1 immer bei 40, Verein 2 bei 25, die übrigen elf bei 0
    const v = (n: number, at: (i: number, k: number) => Partial<LAB.MoneyRow>) => LAB.moneyValues([runsOf(n, { money: (i) => ids.map((id, k) => money(id, at(i, k))) })], 1);
    const x = v(9, (i, k) => ({ end: k === 0 ? (i >= 2 && i < 8 ? 60 : 10) : [0, 40, 25][k] ?? 0 }));
    expect(x.kmRich35Max).toBe(2); expect(x.kmRich20).toBeCloseTo((6 * 3 + 2) / 7, 6); expect(x.kmRich35).toBeCloseTo((6 * 2 + 1) / 7, 6);
    expect(x.kmTopHeld).toBeCloseTo((6 * (6000 / 125) + 4000 / 75) / 7, 6); expect(x.kmRichYears).toBe(6);
    // Reiche nehmen zuletzt doppelt so viel ein wie in den drei Jahren davor
    const gap = (n: number) => v(n, (i, k) => ({ budget: k < 5 ? (i >= n - 3 ? 400 : 200) : 100 })).kmBudgetLate;
    expect(gap(9)).toBeCloseTo(100, 6); expect(gap(7)).toBeNaN();
  });

  it('Sparstufen je Liga: Stufe 2 mit Höchstwert, Stufe 1 nur Information (A-140)', () => {
    const at = (ge1: number, ge2: number) => LAB.squadMeasures([runsOf(3, { edit: (r) => ({ ...r, months: { n: 100, ge1, ge2 } }) })], 1).v;
    expect([at(28, 3).ksStage1, at(28, 3).ksStage2]).toEqual([28, 3]);
    expect([LAB.watched('ksStage1'), LAB.watched('ksStage2'), LAB.targetRange('ksStage2', 2)]).toEqual([false, true, [0, 8]]);
  });

  it('Untergrenze: Saisons in Folge je Verein, von Hand gezählt', () => {
    // a: 2 Saisons darunter, dann eine darüber, dann 1 offen; b: 3 am Stück; c: nie. Saison 1 zählt nicht
    const low: Record<string, number[]> = { a: [1, 1, 1, 0, 1], b: [0, 1, 1, 1, 0], c: [0, 0, 0, 0, 0] };
    const run = runsOf(5, { money: (i) => Object.keys(low).map((id) => money(id, { lower: 50, end: low[id][i] ? 49 : 50 })) });
    expect(LAB.lowerSpells([run]).sort()).toEqual([1, 2, 3]);
    expect(world([run], 'Unter der Kontountergrenze').slice(4, 7)).toEqual([2, 'ohne Ziel (Richtwert höchstens 2)', 'Info']);
  });

  it('Rücklage zählt nur bei Vereinen, die eine geplant haben', () => {
    const rows = [money('a', { exp: { po: 0, act: 0, season: 90 }, extra: { camp: 0, fines: 0, act: 0, season: 100 } }), money('b', { exp: { po: 0, act: 0, season: 0 }, extra: { camp: 0, fines: 0, act: 0, season: 500 } })];
    expect(LAB.moneyMeasures([runsOf(2, { money: () => rows })], 1).v.kmSeasonPlan).toBeCloseTo(0.9, 6);
  });

  it('eine ganze Saison ohne Verein: zählt bei der Rückkehr, nicht bei Unterschrift in derselben Saison und nicht unter Stärke 9', () => {
    const q = (p: World['players'][number]) => overall(p) / 10;
    const strong = base.players.filter((p) => p.contract && !p.youth && q(p) >= 9.5).slice(0, 4), weak = base.players.find((p) => p.contract && !p.youth && q(p) < 8)!;
    expect(strong).toHaveLength(4);
    const free = (ids: string[], season: number, date: string, away: string[] = []): World => ({ ...base, season, date, clubs: [], // nur die Spieler zählen hier
      players: base.players.filter((p) => !away.includes(p.id)).map((p) => (ids.includes(p.id) ? { ...p, contract: null, nextContract: null } : p.contract ? { ...p, contract: { ...p.contract, untilSeason: S + 9 } } : p)),
      abroad: base.players.filter((p) => away.includes(p.id)).map((player) => ({ player: { ...player, contract: null }, since: date, years: 1 })) });
    const [soon, back, gone, winter] = strong.map((p) => p.id), others = base.players.filter((p) => !p.contract).map((p) => p.id);
    expect(others.length).toBeGreaterThan(0);
    const c = LAB.squadCollector(base), y0 = free([soon, back, winter, weak.id], S, `${S}-09-01`, [gone]);
    c.step(base, y0); c.end(free([back, winter, weak.id], S, `${S + 1}-04-01`, [gone]));
    // nächste Saison: `back` und der aus dem Ausland haben im Sommer unterschrieben, `winter` erst in der Saison
    const y1 = free([winter], S + 1, `${S + 1}-09-01`);
    c.step({ ...y1, date: `${S + 1}-08-31` }, y1); c.end(free([], S + 1, `${S + 2}-04-01`));
    expect([c.take(S).world.paused, c.take(S + 1).world.paused]).toEqual([0, 3]);
  });

  it('Austausch: Verstoß nur, wenn der alte Spieler neben seinem Ersatz bleibt; ein dritter Torhüter zählt nicht (Matthias 26.12.2026)', () => {
    const [old, fresh] = base.players.filter((p) => p.contract?.clubId === A && !p.youth);
    const both = (until: number, swaps: { out: string; in: string | null }[]) => {
      const long = { ...base, players: base.players.map((p) => (p.contract?.clubId === A && !p.youth ? { ...p, contract: { ...p.contract, untilSeason: p.id === old.id ? until : S + 1, clauses: { ...p.contract.clauses, league: null } } } : p)),
        clubs: base.clubs.map((c) => (c.id === A ? { ...c, plan: { ...c.plan!, swaps } } : c)) } as World;
      const c = LAB.squadCollector(long), next = { ...long, season: S + 1, date: `${S + 1}-08-01` };
      c.step(long, next); c.step(next, { ...next, date: `${S + 1}-09-01` });
      return c.take(S + 1).clubs.find((x) => x.id === A)!.tooMany;
    };
    expect(both(S + 1, [])).toBe(0); // der ganze Kader der Startwelt läuft weiter, mehr als 25
    expect(both(S + 1, [{ out: old.id, in: fresh.id }])).toBe(1);
    expect(both(S, [{ out: old.id, in: fresh.id }])).toBe(0);
    expect(both(S + 1, [{ out: old.id, in: null }])).toBe(0);
  });

  it('Rückkehr nach Aufhebung ist nur für die direkt folgende Saison ein Verstoß (L26)', () => {
    const back = (season: number) => logged(() => {
      const c = LAB.squadCollector(base), p = base.players.find((x) => x.contract?.clubId === A && !x.youth)!;
      PROBE.log.push({ kind: 'release', club: A, option: 'Aufhebung', chosen: true, ref: p.id, value: 1, cost: 1 });
      c.step(base, base);
      PROBE.log.push({ kind: 'deal', club: A, option: 'Neuzugang', chosen: true, ref: p.id, value: 1, cost: 1, data: { season, years: 1, bidders: 1, all: 1 } });
      c.step(base, base);
      return c.take(S).world.ruleBreaks['Rückkehr nach Aufhebung'] ?? 0;
    });
    expect([back(S + 1), back(S + 2)]).toEqual([1, 0]);
  });

  it('Entscheidung 3 und Fallzahl: Mittel im Band reicht nicht, wenn die Welten auseinanderliegen; unter 20 Fällen keine Ampel', () => {
    // Gemessen wird gegen Saison 3: der Übergang aus der Startwelt (40 → 100) zählt nicht
    const run = (last: number) => runsOf(4, { world: (i) => ({ bands: { '9–10': i === 3 ? last : i === 2 ? 100 : 40 } }) });
    expect(LAB.stockChange(runsOf(3, { world: () => ({ bands: { '9–10': 100 } }) }), 'bands', '9–10')).toBeNaN();
    expect(world([run(160), run(60), run(80)], 'Spieler der Stärke 9–10').slice(4, 10)).toMatchObject([1, 'ohne Ziel (Richtwert 0.9 bis 1.1)', 'Info', 'K4', null, 1.6]);
    expect(LAB.judge(1, 0.9, 1.1, 0.05, { worlds: [1.6, 0.6, 0.8] })).toBe('gelb');
    expect(LAB.judge(0.95, 0.9, 1.1, 0.05, { worlds: [1.05, 1, 0.95, 0.8] })).toBe('grün');
    expect(LAB.judge(50, 0, 100, 1, { n: 19 })).toBe('zu wenige Fälle');
    expect(LAB.judge(50, 0, 100, 1, { n: 20 })).toBe('grün');
    expect(LAB.judge(NaN, 0, 100, 1)).toBe('keine Daten');
    for (const k of LAB.PER_WORLD) expect(LAB.T.some((t) => t.key === k), k).toBe(true);
    const rows = LAB.stufe1([runsOf(3, { extra: (i) => ({ leagues: [1, 2, 3].map((lv) => ({ lv, games: 1, teams: 14, pairs: [], champions: [`c${i % 3}`] })), events: [], priceIndex: {}, faStart: {} }) })]).ziele, head = rows[0];
    expect(head.slice(8)).toEqual(['faelle', 'schlechteste_welt', 'mechanik']);
    expect(rows.find((r) => r[1] === 'Neuzugänge je Verein und Sommer')![8]).toBe(28);
  });

  it('N2, N4, N5: Höchstbetrag des Mäzens, Ausländer über dem Limit, Bestand nach Position, Herkunft und Alter', () => {
    const c = LAB.squadCollector(base), p = base.players.find((x) => contractedTo(x, A))!;
    logged(() => { PROBE.log.push({ kind: 'importCut', club: A, option: 'F', chosen: true, value: 120, ref: p.id }); c.step(base, sept); });
    const s = c.take(S), r = s.clubs.find((x) => x.id === A)!;
    expect(r.importCut).toEqual([1, toDisplay1(120)]);
    const n = Object.values(s.world.bands).reduce((a, b) => a + b, 0), k = s.world.stock;
    for (const keys of [LAB.STOCK.slice(0, 3), LAB.STOCK.slice(3, 5), LAB.STOCK.slice(5, 8)]) expect(keys.reduce((t, x) => t + k[x], 0)).toBe(n);
    expect(k['Deutsche bis 23 ab Stärke 10']).toBeGreaterThan(0); expect(k['Deutsche bis 23 ab Stärke 10']).toBeLessThan(k['bis 23']);
    for (const x of s.clubs) expect(x.sep!.backerMax > 0).toBe(x.patron === 1);
  });

  it('beide Berichte lassen sich aus gestellten Saisons bauen und nennen Fallzahl und Vereine ohne Bilanz', () => {
    const run = runsOf(4, { money: () => ids.map((id, k) => money(id, { open: k ? 0 : 1, plan: empty })), extra: (i) => ({ leagues: [1, 2, 3].map((lv) => ({ lv, games: 1, teams: 14, pairs: [], champions: [`c${i % 3}`] })), events: [], priceIndex: {}, faStart: { ge11: i, ge9: i }, market: { months: [], deals: [], budget: {}, gone: { 9: 1 } } }) });
    const stands = [{ key: 'Test', runs: [run] }], a = moneyReport(stands)!.join('\n'), b = squadReport(stands)!.join('\n');
    expect(a).toContain('gemessen am letzten Spieltag: 4 Vereinssaisons');
    expect(b).toContain('Kadergeld der vier Reichsten');
    expect(b).toMatch(/\d+ Fälle\)/);
    expect(a + b).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('K-22 Kennzahlen zu Personal und Abstiegsgefahr (A-94)', () => {
  const logged = <R>(f: () => R): R => { PROBE.on = true; PROBE.log = []; try { return f(); } finally { PROBE.on = false; PROBE.log = []; } };

  it('Zusatzpersonal: 31. Juli laut Plan gegen 1. August bezahlt; ein Plan, der zu wenig vorsieht, fällt auf', () => {
    const w = aiSeason(), planned = planClubs(w, 2, w.season + 1), next = seasonTransition(planned), id = planned.clubs.find((c) => c.matchplan && c.plan!.money.staffExtra > 50_000)!.id;
    // Umsatz 1 Mio. €: Ab 10.000 € Abweichung gilt das Personal als nicht getroffen (A-121)
    const measure = (before: World) => {
      const c = LAB.moneyCollector();
      c.step(before, next); c.end(next);
      const rows = c.closed({ ...next, clubs: next.clubs.map((x) => ({ ...x, finances: { ...x.finances, history: [...x.finances.history, { season: next.season, budget: 1, salaryBudget: 1, balance: 1, items: { tickets: 1_000_000 }, details: {} }] } })) } as World, next.season);
      return { rows, v: LAB.moneyMeasures([{ data: [{ season: 0, clubs: [], leagues: [], money: [] }, { season: next.season, clubs: [], leagues: [], money: rows }] }] as never, rows[0].lv).v };
    };
    const good = measure(planned);
    expect(good.rows.every((r) => r.staffExtra)).toBe(true);
    expect(good.v.kmStaff).toBe(0);
    expect(good.v.kmStaffSum).toBeCloseTo(1, 2);
    const off = (less: number) => measure({ ...planned, clubs: planned.clubs.map((c) => (c.id === id ? { ...c, plan: { ...c.plan!, money: { ...c.plan!.money, staffExtra: c.plan!.money.staffExtra - less } } } : c)) });
    expect(off(8_000).v.kmStaff).toBe(0);
    const wrong = off(12_000);
    expect(wrong.v.kmStaff).toBeCloseTo(100 / wrong.rows.length, 5);
    expect(wrong.v.kmStaffSum).toBeGreaterThan(1);
  });

  it('Abstiegsgefahr: zählt neue Gebote der letzten drei auch nach der Hauptrunde und meldet jedes ohne Ligavertrag', () => {
    const base = startWorld(2026), date = `${base.season + 1}-03-16`;
    const table = (id: string) => regularTable(base, id).map((r) => r.clubId);
    const w: World = { ...base, date, competitions: base.competitions.map((k) => ({ ...k, day: 40, finished: false, finalStandings: table(k.leagueId), ...(k.groups.length ? { groupStandings: Object.fromEntries(k.groups.map((g) => [g, table(g)])) } : {}) })) };
    const lid = base.competitions[0].leagueId, low = table(lid).at(-1)!, top = table(lid)[0], club = (id: string) => w.clubs.find((c) => c.id === id)!;
    const free = w.players.filter((p) => !p.contract && !p.youth && !p.nextContract).slice(0, 3);
    const run = (id: string, clause: boolean) => logged(() => {
      const c = LAB.squadCollector(w), offers = free.map((p, i) => { const t = standardTerms(w, p, club(id), 1, undefined, true); return { id: `x${i}`, playerId: p.id, clubId: id, forSeason: w.season + 1, date, status: 'open' as const, raises: 0, terms: { ...t, clauses: { ...t.clauses, league: clause ? t.clauses.league : null } } }; });
      for (const p of free) PROBE.log.push({ kind: 'offer', club: id, option: 'Neuzugang', chosen: true, cost: 1, ref: p.id, data: { season: w.season + 1 } });
      const after = { ...w, market: { ...w.market, offers: [...w.market.offers, ...offers] } };
      c.step(w, after);
      return c.take(w.season).world.danger;
    });
    expect(run(low, true)).toEqual({ n: 3, bad: 0, post: 3 });
    expect(run(low, false)).toEqual({ n: 3, bad: 3, post: 3 });
    expect(run(top, false)).toBeUndefined();
  });

  it('Mäzen steigt aus: zählt auch den Ausstieg am Saisonwechsel, frühere nicht noch einmal (B-54)', () => {
    const world = aiSeason(), [a, b, c] = world.clubs.filter((x) => x.profile === 'patron' && x.matchplan).map((x) => x.id);
    const before: World = { ...world, clubs: world.clubs.map((x) => (x.id === a ? { ...x, boardConfidence: 0, backer: { ...x.backer, mood: 10, gone: false } } : x.id === b ? { ...x, backer: { ...x.backer, gone: true } } : x.id === c ? { ...x, boardConfidence: 80, backer: { ...x.backer, mood: 80, gone: false } } : x)) };
    const quit = LAB.patronExits(before, seasonTransition(before));
    expect([quit.has(a), quit.has(b), quit.has(c)]).toEqual([true, false, false]);
  });
});
