/** T-14 Schicht 6: Messfühler der Wirtschaft (`economy.ts`) und ihre Auswertung (`economyValues.ts`) */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { LAB } from '@ehm/data';
import { CONFIG, levelOfClub, orderVenueBuild, revenueOf, venueOptions } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w: World = startWorld(2026), id = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 1 && c.venue.ownership !== 'operator')!.id;
const edit = (x: World, f: (c: Club) => Club, date = x.date): World => ({ ...x, date, clubs: x.clubs.map((c) => (c.id === id ? f(c) : c)) });

describe('Messfühler', () => {
  it('neue Kredite nach Art mit Raten vom Umsatz, Stufenwechsel und Teilsperren', () => {
    const eco = LAB.economyCollector(), o = venueOptions(w.clubs.find((c) => c.id === id)!).find((x) => !x.blocked && x.key.startsWith('block:'))!;
    const a = edit(w, (c) => c, `${w.season}-09-02`);
    eco.step(w, a);
    const b = orderVenueBuild(a, id, o.key, 'loan');
    expect(b.error).toBeUndefined();
    eco.step(a, b.world);
    const at = (stage: number) => (c: Club) => ({ ...c, lead: { ...c.lead!, stage } });
    let x = edit(b.world, at(1));
    for (const s of [2, 1, 2]) { const y = edit(x, at(s)); eco.step(x, y); x = y; }
    const y = edit(x, (c) => ({ ...c, business: { ...c.business, sanction: 'block' as const } }));
    eco.step(x, y); eco.end(y);
    const r = eco.closed({ ...y, season: w.season + 1 }, w.season).find((e) => e.id === id)!;
    expect(r.loans.map((l) => l.kind)).toEqual(['stand']);
    expect(r.loans[0].hall).toBeCloseTo(r.rates[0] / revenueOf(y.clubs.find((c) => c.id === id)!), 6);
    expect([r.flap, r.sanctions.block, r.sep!.slots[1]]).toEqual([3, 1, 9]);
    expect(r.sep!.gate).toBeGreaterThan(0);
  });
});

describe('Auswertung', () => {
  const book = { gate: 1000, fines: 4, release: 2, severance: 1, admin: 1, medical: 10, clinic: 0, capital: 0, playoffs: 0, fund: 0, fixed: 200, grounds: 0, revenue: 1000 };
  const sep = { stage: 0, goal: 'survival', price: 1, step: 0, slots: [0, 9], gate: 1000, fans: 100, medical: 10, build: 0, planEnd: 0, lower: 0 };
  /** eine Welt mit `n` Saisons, ein Verein je Eintrag in `of` */
  const run = (n: number, of: { id: string; lv?: number; e?: (i: number) => object; b?: (i: number) => object; m?: (i: number) => object; c?: (i: number) => object }[], orders: object[][] = []) => ({ seed: 1, names: {}, data: Array.from({ length: n }, (_, i) => ({
    season: 2026 + i, leagues: [], venueOrders: orders[i] ?? [],
    clubs: of.map((x) => ({ id: x.id, lv: x.lv ?? 1, strength: 10, ...x.c?.(i) })),
    economy: of.map((x) => ({ id: x.id, lv: x.lv ?? 1, prev: x.lv ?? 1, sep, jan: null, quits: 0, loans: [], rates: [0, 0], debt: 0, flap: 0, sanctions: { block: 0, ghost: 0 }, waiver: 0, rescue: 0, dormant: 0, came: 100, ...x.e?.(i), book: { ...book, ...x.b?.(i) } })),
    money: of.map((x) => ({ id: x.id, lv: x.lv ?? 1, start: 0, end: 0, revenue: 1000, planEnd: 0, lower: 0, plan: null, open: 0, ...x.m?.(i) })) })) }) as never;

  it('Unvorhergesehenes: Strafen, Abfindungen, Ereignisse und Medizin über Plan gegen die Pauschale (A74)', () => {
    const v = LAB.economyMeasures([run(2, [{ id: 'a', b: () => ({ medical: 14 }) }])], 1).v;
    expect(v.keUnplanned).toBeCloseTo((4 + 2 + 1 + 1 + 4) / (1000 * CONFIG.EVT.PLAN_SHARE), 6);
    expect(v.keMedical).toBeCloseTo(1.4, 6);
  });
  it('tiefes Minus: nach drei Jahren heraus; wer verschwunden ist, zählt als nicht geschafft (A17)', () => {
    const deep = (out: boolean) => ({ m: (i: number) => ({ end: i === 0 ? -200 : out && i >= 2 ? 0 : -200 }) });
    expect(LAB.economyMeasures([run(5, [{ id: 'a', ...deep(true) }, { id: 'b', ...deep(false) }])], 1).v.keOut).toBe(50);
  });
  it('Schulden: getilgt nach drei Jahren, Abstieg mit und ohne Schulden (A-149)', () => {
    const m = (end: number[]) => (i: number) => ({ start: i ? end[i - 1] : 0, end: end[i] }), quick = m([0, -100, -50, 0, 0, 0]), slow = m([0, -100, -90, -80, -70, -60]);
    const r = [run(6, [{ id: 'a', m: quick }, { id: 'b', m: slow }, { id: 'c' }])], v = LAB.economyMeasures(r, 1).v;
    expect(v.keDebtFree).toBe(50);
    expect([v.keDownDebt, v.keDownFree]).toEqual([0, 0]);
  });
  it('durchgereicht: hoch verschuldet aus der höheren Liga bis zum Verschwinden (O-131)', () => {
    const debt = () => ({ end: -100 }), r = run(4, [{ id: 'a', m: debt }, { id: 'b' }, { id: 'c', m: debt }]) as unknown as { data: { clubs: { id: string; lv: number }[]; money: { id: string; lv: number }[]; economy: { id: string }[] }[] };
    // a und b steigen von Liga 2 ab und fehlen in der letzten Saison, c bleibt
    r.data.forEach((s, i) => { for (const x of [...s.clubs, ...s.money]) x.lv = i ? 3 : 2; if (i === 3) for (const k of ['clubs', 'money', 'economy'] as const) (s[k] as { id: string }[]) = (s[k] as { id: string }[]).filter((x) => x.id === 'c'); });
    const { v, n } = LAB.economyMeasures([r as never], 3);
    expect([v.keFallen, n.keFallen]).toEqual([1, 2]);
    expect(v.keGoneCalm).toBeCloseTo(100 * 2 / 6, 6);
  });
  it('Tribüne: Mehreinnahme über dem Ligatrend gegen die Rate (A24)', () => {
    const gate = (i: number) => ({ gate: i === 0 ? 1000 : 1500 }), order = { id: 'a', lv: 1, key: 'block:N:lower:1:seated', cost: 1000, funding: 'loan' };
    const y = LAB.standYields([run(3, [{ id: 'a', b: gate }, { id: 'b' }, { id: 'c' }, { id: 'd' }], [[order]])]);
    // Trend der Liga 4500 ÷ 4000, danach 1
    expect(y[0].gain).toBeCloseTo(375, 6);
    expect(y[0].ratio).toBeCloseTo(375 / ((1000 * 0.05) / (1 - 1.05 ** -15)), 6);
  });
  it('Tribüne: ein Folgebau zählt nicht doppelt, alle Raten des Vereins zusammen (F4)', () => {
    const gate = (i: number) => ({ gate: [1000, 1500, 2000, 2000][i] }), order = { id: 'a', lv: 1, key: 'block:N:lower:1:seated', cost: 1000, funding: 'loan' }, rate = (1000 * 0.05) / (1 - 1.05 ** -15);
    const y = LAB.standYields([run(4, [{ id: 'a', b: gate }, { id: 'b' }, { id: 'c' }, { id: 'd' }], [[order], [order]])]);
    expect(y.map((x) => x.i)).toEqual([0, 1]);
    expect(y[0].ratio).toBeCloseTo(y[0].gain / (1.5 * rate), 6);
    expect(y[1].ratio).toBeCloseTo(y[1].gain / rate, 6);
    // zwei Blöcke im selben Jahr sind ein Bau
    expect(LAB.standYields([run(4, [{ id: 'a', b: gate }, { id: 'b' }], [[order, order]])])).toHaveLength(1);
  });
  it('Tribüne auf Kredit und Abstieg binnen drei Jahren (F3)', () => {
    const order = { id: 'a', lv: 1, key: 'block:N:lower:1:seated', cost: 1000, funding: 'loan' }, r = run(5, [{ id: 'a' }, { id: 'b' }], [[order]]) as unknown as { data: { clubs: { id: string; lv: number }[]; money: { id: string; lv: number }[] }[] };
    expect(LAB.standFalls([r as never])).toHaveLength(0);
    r.data.forEach((s, i) => { for (const x of [...s.clubs, ...s.money]) if (x.id === 'a' && i >= 2) x.lv = 2; });
    const f = LAB.standFalls([r as never]);
    expect(f).toHaveLength(1);
    expect([f[0].i, f[0].lv, f[0].crisis]).toEqual([2, 1, false]);
    expect(f[0].share).toBeCloseTo((1000 * 0.05) / (1 - 1.05 ** -15) / 1000, 6);
  });
  it('Finanzkrisen: Pendeln zwischen Stufe 1 und 2 zählt als eine (F7)', () => {
    const r = run(3, [{ id: 'a' }, { id: 'b' }]) as unknown as { data: { t10?: object }[] }, log = (club: string, ...steps: string[]) => steps.map((option) => ({ kind: 'stage', club, option, chosen: true, lv: 1 }));
    r.data[0].t10 = { raw: [...log('a', '0→1', '1→2', '2→1', '1→2'), ...log('b', '0→1')] };
    r.data[1].t10 = { raw: [...log('a', '2→1', '1→0'), ...log('b', '1→2')] };
    expect(LAB.crisisCounts([r as never], 1)).toEqual({ begun: 2, ended: 1, open: 1 });
  });
  it('Kreditregel: Tribüne bei Klassenerhalt über dem Abstiegs-Check fällt auf, Lizenzauflagen nicht (A25)', () => {
    const l = { label: 'x', perYear: 1, hall: 0.03, all: 0.03, down: 0.03, goal: 'survival', stage: 0, wrong: 0 }, bad = (x: object) => LAB.economyMeasures([run(2, [{ id: 'a', e: () => ({ loans: [{ ...l, ...x }] }) }])], 1).v.keLoanBad;
    expect([bad({ kind: 'stand' }), bad({ kind: 'stand', goal: 'title' }), bad({ kind: 'licence', hall: 0.2 }), bad({ kind: 'hall', hall: 0.05 }), bad({ kind: 'academy', label: 'rink', all: 0.09 })]).toEqual([1, 0, 0, 1, 1]);
  });
  it('jede Zeile hat ein Ziel oder „ohne Ziel“, der Bericht zeigt alle', () => {
    const r = run(3, [{ id: 'a' }, { id: 'b', lv: 2 }, { id: 'c', lv: 3 }]), have = new Set([1, 2, 3].flatMap((lv) => Object.keys(LAB.economyMeasures([r], lv).v))), rows = LAB.T.filter((t) => t.key.startsWith('ke'));
    expect(rows.map((t) => t.key).sort()).toEqual([...have].sort());
    for (const t of rows) expect(t.free || t.hi >= t.lo, t.key).toBe(true);
    const md = LAB.economyReport([{ key: 'Basis', runs: [r] }], LAB.T)!.md;
    for (const t of rows) expect(md).toContain(t.label);
  });
});
