/** Aufstiegsoption (T-14 Schicht 7, Paket A2): wer nach oben will, Verlängerung beim eigenen Verein, Wechsel bis 31. Juli */
import { afterEach, describe, expect, it } from 'vitest';
import {
  availability, climbRefusal, givesOption, homegrownDiscount, isImportDE, levelOfClub, marketDay, marketSalary, nextSeasonContract, niveauOf, offerUtility, optionFor, optionOpen, outgrows, seatSupply, sign, standardTerms, submitOffer, wantsUp,
} from '@ehm/core';
import { LAB } from '@ehm/data';
import type { Player, World } from '@ehm/schema';
import { startWorld } from '../fixtures.ts';

const w0 = startWorld(2026), S = w0.season;
const clubs = (lv: number) => w0.clubs.filter((c) => c.matchplan && levelOfClub(w0, c.id) === lv);
const [own, same] = clubs(3), [up, up2] = clubs(2);
const cap = niveauOf(w0, 3)!.top, avg2 = niveauOf(w0, 2)!.avg;
const base = w0.players.find((p) => p.contract?.clubId === own.id && !p.youth && !isImportDE(p) && p.position === 'C')!;
const make = (age: number, str: number, potential = 125, home = false): Player => ({
  ...base, skater: Object.fromEntries(Object.keys(base.skater).map((k) => [k, str])) as typeof base.skater, birthDate: `${S - age}-10-15`,
  hidden: { ...base.hidden, potential }, contract: { ...base.contract!, untilSeason: S }, nextContract: null, youthClub: home ? own.id : null,
});
const at = (p: Player, date: string, more: Partial<World> = {}): World => ({ ...w0, ...more, date, players: w0.players.map((x) => (x.id === p.id ? p : x)) });
const march = `${S + 1}-03-10`, june = `${S + 1}-06-10`, july = `${S + 1}-07-20`;
/** Auf- und Abstieg steht fest: `id` spielt nächste Saison in der Liga `level` */
const moved = (w: World, id: string, level: number): World => {
  // Spielstand nach der Saison: Der Verein steht schon in der neuen Liga, mehr braucht der Vergleich nicht
  const league = w.leagues.find((l) => l.level === level)!;
  return { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, leagueId: league.id } : c)) };
};
const get = (w: World, id: string) => w.players.find((x) => x.id === id)!;
const extend = (w: World, p: Player) => sign(w, { id: 'o', playerId: p.id, clubId: own.id, terms: standardTerms(w, p, own, 1), forSeason: S + 1, date: w.date, status: 'open', raises: 0 });
const over = Math.ceil(cap) + 2;
let undo: () => void = () => {};
afterEach(() => { undo(); undo = () => {}; });

describe('Wer nach oben will', () => {
  it('bis 24 zählt das Potenzial, ab 25 die heutige Stärke gegen den Schnitt der höheren Liga', () => {
    const is = (p: Player) => wantsUp(at(p, march), p);
    expect(over).toBeLessThan(avg2);
    expect(is(make(21, over))).toBe(true);
    expect(is(make(21, over, Math.floor(avg2) - 1))).toBe(false);
    expect(is(make(28, over))).toBe(false);
    expect(is(make(28, Math.ceil(avg2) + 1))).toBe(true);
  });
  it('ohne genug Potenzial verhandelt er wie jeder andere, auch über der Grenze', () => {
    const p = make(21, over, Math.floor(avg2) - 1), w = at(p, march);
    expect([outgrows(w, p), climbRefusal(w, p, same.id, 3), wantsUp(w, p)]).toEqual([false, null, false]);
  });
  it('steigt der eigene Verein auf, ist er schon in der höheren Liga', () => {
    const p = make(21, over), w = moved(at(p, june), own.id, 2);
    expect([wantsUp(w, p), climbRefusal(w, p, own.id, 3)]).toEqual([false, null]);
  });
});

describe('Verlängerung mit Aufstiegsoption', () => {
  it('beim eigenen Verein jederzeit für ein Jahr, auch über der Grenze; andere Vereine der Liga warten bis Juni', () => {
    const p = make(21, over, 125, true), w = at(p, march), t = standardTerms(w, p, own, 1);
    expect(givesOption(w, p, own.id)).toBe(true); expect(t.years).toBe(1);
    expect(climbRefusal(w, p, own.id, 1)).toBeNull(); expect(climbRefusal(w, p, own.id, 2)).toContain('ein Jahr'); expect(climbRefusal(w, p, same.id)).toContain('wartet bis');
    // Wunsch nach oben ist erfüllt: kein Abzug, Treue und Rabatt bleiben
    const now = offerUtility(w, p, own.id, t, S + 1), there = offerUtility(w, p, same.id, t, S + 1);
    expect(homegrownDiscount(w, p, own.id)).toBeGreaterThan(0);
    undo = LAB.applyParams({ 'TALENTS_ON.OPTION': false });
    expect(homegrownDiscount(w, p, own.id)).toBe(0); expect(now - offerUtility(w, p, own.id, t, S + 1)).toBeGreaterThan(0.3); expect(offerUtility(w, p, same.id, t, S + 1)).toBeCloseTo(there, 9);
    undo();
    // und er sagt zu einem üblichen Angebot wirklich zu
    const r = submitOffer(w, p.id, own.id, t);
    expect(r.response.kind).toBe('interested');
    const due = { ...r.world, market: { ...r.world.market, lastAiRun: march, decideBy: { [p.id]: march } } };
    expect(offerUtility(w, p, own.id, t, S + 1)).toBeGreaterThan(0);
    expect(get(marketDay({ ...due, clubs: due.clubs.map((c) => ({ ...c, plan: undefined })) } as World, march), p.id).nextContract).toMatchObject({ clubId: own.id, untilSeason: S + 1, option: true });
  });
  it('bis 31. Juli frei für höhere Ligen, für alle anderen nicht', () => {
    const p = make(21, over), w = extend(at(p, march), p), x = get(w, p.id);
    expect(x.nextContract?.option).toBe(true);
    const ok = (v: World, id: string) => availability(v, get(v, p.id), id).ok;
    expect([ok(w, up.id), ok(w, same.id), ok(w, own.id), ok({ ...w, date: `${S + 1}-07-31` }, up.id), ok({ ...w, date: `${S + 1}-08-01` }, up.id)]).toEqual([true, false, false, true, false]);
    // verglichen wird in der neuen Saison: eigener Verein steigt auf, Bieter steigt ab
    expect(optionFor(moved(w, own.id, 2), x, up.id)).toBe(false); expect(optionFor(moved(w, up.id, 3), x, up.id)).toBe(false);
  });
  it('die Forderung an höhere Ligen ist nicht höher als ohne Option, und deren Kaderplan sieht ihn weiter', () => {
    const p = make(21, over), ask = { [p.id]: 0.8 };
    const free = at(p, july, { market: { ...w0.market, asking: ask } }), w = extend(at(p, march), p), v = { ...w, date: july, market: { ...w.market, asking: ask } };
    expect(marketSalary(v, get(v, p.id))).toBe(marketSalary(free, p));
    const has = (id: string) => seatSupply(v, S + 1, undefined, id).lists.C.some((e) => e.id === p.id);
    expect([has(up.id), has(same.id), has(own.id)]).toEqual([true, false, false]);
  });
  it('er geht mit einem ausreichenden Angebot nach oben; der neue Vertrag ersetzt den alten', () => {
    const p = make(21, over), w = extend(at(p, march), p), terms = { ...standardTerms(w, get(w, p.id), up, 1.3), years: 2 };
    const r = submitOffer({ ...w, date: june }, p.id, up.id, terms);
    expect(r.response.kind).toBe('interested');
    const done = marketDay({ ...r.world, clubs: r.world.clubs.map((c) => ({ ...c, plan: undefined })), market: { ...r.world.market, lastAiRun: june, decideBy: { [p.id]: june } } } as World, june), x = get(done, p.id);
    expect(x.nextContract).toMatchObject({ clubId: up.id, untilSeason: S + 2 }); expect(x.nextContract!.option).toBeUndefined();
    expect(optionOpen(done, x)).toBe(false); expect(nextSeasonContract(done, x)?.clubId).toBe(up.id);
    expect(availability(done, x, up2.id).ok).toBe(false);
    expect(done.market.news.some((n) => n.text.includes('Aufstiegsoption'))).toBe(true);
  });
  it('Schalter aus: keine Option, fester Wunsch nach oben wie in Paket A', () => {
    undo = LAB.applyParams({ 'TALENTS_ON.OPTION': false });
    const p = make(28, over), w = at(p, march), y = make(21, over), v = at(y, march);
    expect([wantsUp(w, p), givesOption(v, y, own.id), climbRefusal(v, y, own.id) === null]).toEqual([true, false, false]);
    expect(get(extend(at(y, june), y), y.id).nextContract!.option).toBeUndefined();
  });
});
