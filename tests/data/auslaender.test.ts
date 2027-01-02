/** Neue Ausländer nach der Kurve und Superstars (T-14 Schicht 7, Paket A2) */
import { afterEach, describe, expect, it } from 'vitest';
import { CONFIG, ageOn, checkLimits, isImportDE, levelOfClub, marketSalary, niveauOf, overall, salaryMarketMonth, seatSupply, standardTerms } from '@ehm/core';
import { IMPORT_CURVE, LAB, missingImports, seasonTransition, summerImports, type CurveState } from '@ehm/data';
import type { Player, World } from '@ehm/schema';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);
const w0 = startWorld(2026), S = w0.season, avg = (lv: number) => niveauOf(w0, lv)!.avg;
let undo: () => void = () => {};
afterEach(() => { undo(); undo = () => {}; });

/** jeder Verein hat genau so viele Ausländer unter Vertrag wie angegeben, kein Ausländer ist frei */
const withImports = (per: Record<number, number>, w = w0): World => {
  const count = new Map<string, number>();
  return { ...w, players: w.players.filter((p) => p.contract || !isImportDE(p)).map((p) => {
    if (!p.contract || p.youth) return p;
    const k = count.get(p.contract.clubId) ?? 0; count.set(p.contract.clubId, k + 1);
    return { ...p, nextContract: null, contract: { ...p.contract, untilSeason: S + 2 }, nationalities: k < (per[levelOfClub(w, p.contract.clubId)] ?? 0) ? ['CA'] : ['DE'] };
  }) };
};
const state = (w: World, more: Player[] = []): CurveState => ({ players: [...w.players, ...more], year: S + 1, clubOf: (p) => p.contract?.clubId, leagueOf: (id) => w.clubs.find((c) => c.id === id)!.leagueId });
const model = w0.players.find((p) => p.position === 'C' && !p.youth)!;
const free = (q: number, age: number, id = 'x'): Player => ({ ...model, id, nationalities: ['CA'], contract: null, nextContract: null, youth: null, birthDate: `${S + 1 - age}-02-01`, skater: Object.fromEntries(Object.keys(model.skater).map((k) => [k, Math.round(q)])) as typeof model.skater });
const sum = (ms: { n: number }[]) => ms.reduce((t, m) => t + m.n, 0);

describe('Ausländerkurve', () => {
  const need = withImports({ 1: 7, 2: 3, 3: 3 });
  it('füllt nur die Plätze, die spielen dürfen, und verteilt sie auf Spitze, Stammspieler und Breite', () => {
    expect(sum(missingImports(w0, state(withImports({ 1: 9, 2: 4, 3: 3 }))))).toBe(0);
    const m = missingImports(need, state(need)), of = (lv: number) => m.filter((x) => x.level === lv).map((x) => x.n);
    expect(of(1)).toEqual([7, 11, 10]); expect(of(2)).toEqual([3, 6, 5]); expect(of(3)).toEqual([0, 0, 0]);
    for (const c of Object.values(IMPORT_CURVE)) expect(c.parts.reduce((t, x) => t + x.share, 0)).toBeCloseTo(1, 9);
  });
  it('jeder freie Ausländer zählt genau einmal, zuerst bei der höheren Liga; ab 35 gar nicht', () => {
    const n = (more: Player[]) => missingImports(need, state(need, more)), all = sum(n([]));
    const both = avg(1) - 6, one = n([free(both, 28)]);
    expect(both).toBeLessThan(avg(2) + 24); // passt auch in die Spitze der Liga 2
    expect(sum(one)).toBe(all - 1); expect(one.find((x) => x.level === 1 && x.part === 2)!.n).toBe(9);
    // Ist der Bedarf der Liga 1 gedeckt, zählt der Nächste für Liga 2
    const many = n(Array.from({ length: 11 }, (_, i) => free(both, 28, `f${i}`)));
    expect([many.find((x) => x.level === 1 && x.part === 2)!.n, many.find((x) => x.level === 2 && x.part === 0)!.n]).toEqual([0, 2]);
    expect(sum(n([free(both, 36)]))).toBe(all); expect(sum(n([{ ...free(both, 28), arrival: { season: S, star: true } }]))).toBe(all);
  });
  it('werden Ausländer unter Preis bezahlt, kommen weniger; Abschlüsse von Deutschen zählen dafür nicht', () => {
    const salaryPrices = Object.fromEntries(['F:a:b', 'F:i:b'].flatMap((f) => Array.from({ length: 31 }, (_, i) => [`${(3 + i / 2).toFixed(1)}:${f}`, 100_000])));
    const deals = (f: string): World => ({ ...need, market: { ...need.market, salaryPrices, recentDeals: Array.from({ length: 10 }, () => ({ m: `${S}-09`, g: 'F' as const, q: 12.5, f, v: 85_000 })) } });
    const regular = (w: World) => missingImports(w, state(need)).find((x) => x.level === 1 && x.part === 1)!.n;
    expect(regular(deals('F:a:b'))).toBeLessThan(8); expect(regular(deals('F:i:b'))).toBe(11);
  });
  it('im Mai kommen sie mit passender Stärke und passendem Alter; der zweite Abgleich findet nichts mehr', () => {
    const may = { ...need, date: `${S + 1}-05-20` }, old = new Set(may.players.map((p) => p.id)), w = summerImports(may), fresh = w.players.filter((p) => !old.has(p.id) && !p.arrival?.star);
    expect(fresh).toHaveLength(42);
    for (const p of fresh) {
      expect(p.nationalities[0]).not.toBe('DE'); expect(p.arrival).toEqual({ season: S + 1 });
      expect(overall(p)).toBeGreaterThan(avg(2) - 9); expect(overall(p)).toBeLessThan(avg(1) + 30);
      const age = ageOn(p.birthDate, `${S + 1}-08-01`); expect(age).toBeGreaterThanOrEqual(21); expect(age).toBeLessThanOrEqual(32);
    }
    expect(fresh.filter((p) => overall(p) >= avg(1) + 11).length).toBeGreaterThanOrEqual(6);
    expect(sum(missingImports(w, state(w)))).toBeLessThanOrEqual(3);
    expect(summerImports(may).players.map((p) => p.id)).toEqual(w.players.map((p) => p.id));
  });
  it('wer im Mai kommt, bleibt mindestens bis zum Saisonstart auf dem Markt', () => {
    const may = { ...need, date: `${S + 1}-05-20` }, w = summerImports(may), ids = w.players.filter((p) => p.arrival).map((p) => p.id);
    let x: World = { ...w, market: { ...w.market, asking: Object.fromEntries(ids.map((id) => [id, 0.1])) } };
    for (const m of ['06', '07']) x = salaryMarketMonth({ ...x, date: `${S + 1}-${m}-01` });
    expect(ids.every((id) => x.players.some((p) => p.id === id))).toBe(true);
  });
  it('Schalter aus: die Welt bleibt, wie sie ist', () => {
    undo = LAB.applyParams({ 'TALENTS_ON.CURVE': false, 'TALENTS_ON.STARS': false });
    expect(summerImports(need)).toBe(need);
  });
});

describe('Superstars', () => {
  const may = { ...withImports({ 1: 9, 2: 4, 3: 3 }), date: `${S + 1}-05-20` }, w = summerImports(may), stars = w.players.filter((p) => p.arrival?.star);
  it('drei je Sommer, ab 33, Stärke 15 bis 15,5, ein Viertel über dem Preis', () => {
    expect(stars).toHaveLength(CONFIG.STAR.COUNT);
    for (const p of stars) {
      expect(overall(p)).toBeGreaterThan(avg(1) + 30); expect(overall(p)).toBeLessThan(avg(1) + 39);
      expect(ageOn(p.birthDate, `${S + 1}-08-01`)).toBeLessThan(36);
      const plain = { ...w, market: { ...w.market, asking: {} } };
      expect(marketSalary(w, p) / marketSalary(plain, p)).toBeCloseTo(1.25, 2);
    }
  });
  it('ohne Angebot fünf Punkte weniger je Monat, mit offenem Angebot bleibt der Aufschlag', () => {
    const [a, b] = stars, club = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 1)!;
    const offers = [{ id: 'o', playerId: a.id, clubId: club.id, terms: standardTerms(w, a, club, 1), forSeason: S + 1, date: w.date, status: 'open' as const, raises: 0 }];
    let x = salaryMarketMonth({ ...w, market: { ...w.market, offers, priceMonth: `${S + 1}-05` }, date: `${S + 1}-06-01` });
    x = salaryMarketMonth({ ...x, date: `${S + 1}-07-01` });
    expect(x.market.asking![a.id]).toBe(1.25); expect(x.market.asking![b.id]).toBeCloseTo(1.15, 9);
  });
  langsam('ohne Verein ist er zum Saisonstart weg und zählt nicht als Abschluss', () => {
    const next = seasonTransition({ ...w, date: `${S + 1}-08-01` });
    expect(next.players.some((p) => p.arrival?.star)).toBe(false);
    expect(next.market.recentDeals).toEqual(w.market.recentDeals);
  });
  it('ein Verein plant nur mit Superstars, die er einem einzelnen Spieler auch zahlen würde', () => {
    const club = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 1)!, star = stars[0];
    const dear = (players: number) => seatSupply({ ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, lead: { ...c.lead!, guide: { ...c.lead!.guide, hedge: 1 } }, plan: { ...c.plan!, players } } : c)) }, S + 1, undefined, club.id).except.has(star.id);
    const limit = marketSalary(w, star) / CONFIG.SQUAD.MAX_CONTRACT[1];
    expect([dear(0.95 * limit), dear(1.05 * limit)]).toEqual([true, false]);
  });
  it('sind alle Lizenzen belegt, geht es nur mit einem geplanten Austausch gegen einen Ausländer', () => {
    const club = w.clubs.find((c) => c.matchplan && levelOfClub(w, c.id) === 1)!, full = { ...withImports({ 1: 11, 2: 4, 3: 3 }), date: may.date };
    const own = full.players.filter((p) => p.contract?.clubId === club.id), imp = own.find(isImportDE)!, ger = own.find((p) => !isImportDE(p))!;
    const plan = (swaps: { out: string; in: string | null }[]): World => ({ ...full, players: [...full.players, ...stars], clubs: full.clubs.map((c) => (c.id === club.id ? { ...c, plan: { ...c.plan!, season: S + 1, swaps } } : c)) });
    const ok = (x: World) => checkLimits(x, stars[0], club.id, S + 1);
    expect(ok(plan([]))).toContain('Ausländerlizenz'); expect(ok(plan([{ out: ger.id, in: null }]))).toContain('Ausländerlizenz');
    expect(ok(plan([{ out: imp.id, in: null }]))).toBeNull(); expect(ok(plan([{ out: imp.id, in: stars[0].id }]))).toBeNull();
    expect(ok(plan([{ out: imp.id, in: stars[1].id }]))).toContain('Ausländerlizenz');
  });
});
