/** Messfühler für Talente, neue Ausländer und Superstars (T-14 Schicht 7, Paket A2), von Hand nachgerechnet */
import { describe, expect, it } from 'vitest';
import { LAB } from '@ehm/data';

type D = Partial<LAB.Deal>;
const S = 2026;
const clubs = (more: Record<string, number> = {}) => Object.entries({ a: 3, b: 3, c: 2, d: 2, ...more }).map(([id, lv]) => ({ id, lv, lid: `l${lv}`, prev: lv, strength: null }));
/** Saisons mit Verträgen; `gone` = aus der Welt verschwunden */
const run = (n: number, deals: Record<number, D[]>, o: { clubs?: Record<number, Record<string, number>>; gone?: Record<number, string[]>; stars?: LAB.StarRow[]; fresh?: LAB.A2Season['fresh'] } = {}): LAB.Run => ({
  mode: 'ki', seed: 1, seasons: n, strategies: {}, names: {},
  data: Array.from({ length: n }, (_, i) => ({ season: S + i, leagues: [], clubs: [], squads: {
    clubs: clubs(o.clubs?.[i]), deals: (deals[i] ?? []).map((d) => ({ auto: 0, imp: 0, ext: 0, age: 21, q: 9, pot: 11, lv: 3, season: S + i + 1, ...d })),
    world: { a2: { niveau: { 1: [11.7, 13], 2: [9.6, 10.6], 3: [8, 9] }, gone: o.gone?.[i] ?? [], stars: o.stars ?? [], fresh: o.fresh ?? {}, caps: {}, wish: {} } },
  } })) as unknown as LAB.Run['data'],
});
const first = (p: string, club = 'a'): D => ({ p, club, q: 8 });
const steps = (r: LAB.Run) => LAB.talentSteps(r).map((x) => [x.to, x.later, x.gone]);

describe('Talente: wohin führt der nächste Vertrag?', () => {
  it('zählt nur, wer jung genug ist, nahe der Grenze steht und weiter oben mithalten kann', () => {
    const next = (d: D) => LAB.talentSteps(run(2, { 0: [first('p')], 1: [{ p: 'p', club: 'b', ...d }] })).length;
    expect([next({}), next({ age: 25 }), next({ q: 8.3 }), next({ q: 8.4 }), next({ pot: 9.5 }), next({ imp: 1 }), next({ auto: 1 })]).toEqual([1, 0, 0, 1, 0, 0, 0]);
  });
  it('Verlängerung mit Option und Wechsel nach oben im selben Sommer sind ein Aufstieg', () => {
    expect(steps(run(3, { 0: [first('p')], 1: [{ p: 'p', club: 'a', ext: 1 }, { p: 'p', club: 'c' }] }))).toEqual([['auf', null, false]]);
  });
  it('verglichen wird die Liga der neuen Saison: Wer zu einem Aufsteiger geht, steigt auf', () => {
    const deals = { 0: [first('p')], 1: [{ p: 'p', club: 'b' }] };
    expect(steps(run(3, deals))[0][0]).toBe('quer'); expect(steps(run(3, deals, { clubs: { 2: { b: 2 } } }))[0][0]).toBe('auf');
  });
  it('wer nicht gleich aufsteigt, wird vier Saisons beobachtet; verschwundene Spieler zählen getrennt mit', () => {
    const later = (i: number) => ({ 0: [first('p')], 1: [{ p: 'p', club: 'b' }], [i]: [{ p: 'p', club: 'c', lv: 2 }] });
    expect(steps(run(8, later(4)))).toEqual([['quer', true, false], ['auf', null, false]]);
    expect(steps(run(8, later(6)))[0]).toEqual(['quer', false, false]);
    expect(steps(run(8, { 0: [first('p')], 1: [{ p: 'p', club: 'b' }] }, { gone: { 3: ['p'] } }))).toEqual([['quer', false, true]]);
    expect(steps(run(5, { 0: [first('p')], 1: [{ p: 'p', club: 'b' }] }))).toEqual([['quer', null, false]]);
    const m = LAB.talentMeasures([run(8, { 0: [first('p'), first('q'), first('r'), first('s')], 1: [{ p: 'p', club: 'b' }, { p: 'q', club: 'c' }, { p: 'r', club: 'a', ext: 1 }, { p: 's', club: 'b', age: 23 }], 3: [{ p: 's', club: 'd', lv: 2 }] })], 3).v;
    // fünf Verträge: p und s seitwärts, r bleibt, q steigt auf und s zwei Saisons später auch; nie höher kommen p und r von p, r, s
    expect([m.ktSide, m.ktUp, m.ktNever, m.ktUp21, m.ktSide24]).toEqual([40, 40, 200 / 3, 50, 100]);
  });
});

describe('Neue Ausländer und Superstars', () => {
  it('Anteile über alle Saisons ab der zweiten', () => {
    const star = (bids: number, club: string | null, rich: 0 | 1 = 0): LAB.StarRow => ({ q: 15, g: 'C', bids, lv: club ? 1 : 0, club, rich });
    const w = LAB.talentWorld([run(2, {}, { stars: [star(3, 'x'), star(2, 'x'), star(1, 'y'), star(0, null, 1)], fresh: { 0: [4, 3], 1: [10, 9], 3: [10, 5] } })]);
    expect(w).toMatchObject({ wkStarBid: 50, wkStarIn: 75, wkStarRich: 25, wkFreshIn: 70 }); expect(w.wkStarTop).toBeCloseTo(66.67, 1);
  });
  it('Rückstand des Aufsteigers: gegen die fünf Vereine vor dem Letzten', () => {
    const r = run(2, {}), row = (id: string, strength: number, prev = 1) => ({ id, lv: 1, lid: 'l1', prev, strength, squad: { imp: 5 } });
    r.data[1].squads!.clubs = [row('up', 10, 2), row('1', 11), row('2', 11), row('3', 11), row('4', 12), row('5', 12), row('6', 14)] as never;
    r.data[0].squads!.clubs = [{ ...row('up', 9.5, 2), lv: 2 }] as never;
    const m = LAB.talentMeasures([r], 1).v;
    expect(m.ktPromoGap).toBeCloseTo(1.4, 9); expect([m.ktPromoBefore, m.ktPromoImp]).toEqual([9.5, 5]);
  });
});
