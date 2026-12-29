/** Bauen der KI (T-14 Schicht 6): Tribüne für Fans ohne Platz, Kreditgrenzen, Abstiegs-Check, Auflagen der Absteiger */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import {
  CONFIG, Rng, aiVenueSummer, aiVenueWishes, buildRates, levelOfClub, loanAllowed, loanRates, missedFans, orderBuild, orderVenueBuild, revenueOf, spendSurplus, standLoanSafe, venueOptions, venuePayback, venueShortfalls,
} from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w: World = startWorld(2026);
const V = CONFIG.VENUE, A = CONFIG.AI_VENUE;
const put = (c: Club, x: World = w): World => ({ ...x, clubs: x.clubs.map((y) => (y.id === c.id ? c : y)) });
const inLevel = (lv: number, ok: (c: Club) => boolean = () => true): Club => w.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && levelOfClub(w, c.id) === lv && c.venue.ownership === 'own' && c.lead?.stage === 0 && ok(c))
  ?? w.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && levelOfClub(w, c.id) === lv && c.venue.ownership !== 'operator' && c.lead?.stage === 0 && ok(c))!;
/** `out` Fans je Spiel vor der Tür, alle für Sitzplätze */
const games = (c: Club, out: number, n = 20): Club => {
  const seats = c.arena.seats!, g = { playoffs: false, attendance: seats, demand: { ...seats, seated: seats.seated + out }, turnedAway: out, atmosphere: 60, catering: 0 } as unknown as Club['stadium']['games'][number];
  return { ...c, stadium: { ...c.stadium, games: Array.from({ length: n }, () => g) } };
};
const stand = (c: Club, kind = 'seated') => venueOptions(c).filter((o) => !o.blocked && o.key.startsWith('block:') && o.key.endsWith(`:${kind}`)).sort((a, b) => a.cost - b.cost)[0];
const loan = (perYear: number, kind: 'stand' | 'hall' | 'licence') => ({ label: 'x', perYear: Math.round(perYear), fromSeason: w.season, untilSeason: w.season + 5, kind });
const withLoans = (c: Club, hall: Club['venue']['loans'], academy = 0): Club => ({ ...c, venue: { ...c.venue, loans: hall }, academy: { ...c.academy, loans: academy ? [{ kind: 'rink', perYear: Math.round(academy), untilSeason: w.season + 5 }] : [] } });

describe('Rückzahlung einer Tribüne (W1)', () => {
  const c = inLevel(1, (x) => !!stand(x));
  it('es zählen nur Fans ohne Platz, im Bereich der Tribüne', () => {
    expect(missedFans(games(c, 200), 'seated', 550)).toBe(200);
    expect(missedFans(games(c, 900), 'seated', 550)).toBe(550);
    expect(missedFans(games(c, 900), 'standing', 550)).toBe(0);
    expect(missedFans(games(c, 900), null, 550)).toBe(550);
  });
  it('nach einem Abstieg zählt nur, wer auch in der neuen Liga noch keinen Platz bekäme (A-150)', () => {
    const x = games(c, 900), all = (x.arena.seats!.standing + x.arena.seats!.seated + x.arena.seats!.business) + 900;
    expect(missedFans(x, 'seated', 5000, 1)).toBe(900);
    expect(missedFans(x, 'seated', 5000, 0.95)).toBeCloseTo(Math.min(900 - 0.05 * all, 0.95 * (x.arena.seats!.seated + 900) - x.arena.seats!.seated), 6);
    expect(missedFans(x, 'seated', 5000, 0.5)).toBe(0);
    const comp = w.competitions.find((k) => k.leagueId === c.leagueId)!, down = { ...put(games(c, 300)), competitions: w.competitions.map((k) => (k === comp ? { ...k, finished: true, down: [c.id] } : k)) };
    expect(venuePayback(down, games(c, 300), stand(c))).toBeGreaterThan(venuePayback(put(games(c, 300)), games(c, 300), stand(c)));
  });
  it('wenige Abgewiesene: längere Rückzahlung; niemand vor der Tür: nie', () => {
    const pay = (out: number) => { const x = games(c, out); return venuePayback(put(x), x, stand(x)); };
    expect(pay(150)).toBeGreaterThan(pay(600));
    expect(pay(0)).toBe(Infinity);
  });
});

describe('Platzart der Tribüne (A-150)', () => {
  const c = inLevel(1, (x) => !!stand(x) && !!stand(x, 'standing'));
  /** Fans vor der Tür für Steh- und Sitzplätze */
  const outside = (standing: number, seated: number): Club => {
    const s = c.arena.seats!, x = games(c, standing + seated);
    return { ...x, stadium: { ...x.stadium, games: x.stadium.games.map((g) => ({ ...g, demand: { ...s, standing: s.standing + standing, seated: s.seated + seated } })) } };
  };
  const kinds = (x: Club): string[] => Array.from({ length: 20 }, (_, i) => aiVenueWishes(put(x), x, new Rng(`p${i}`)).find((o) => o.key.startsWith('block:'))?.key.split(':')[4]).filter((k): k is string => !!k);
  it('gebaut wird, was sich schneller bezahlt macht, auch wenn für die andere Platzart mehr Fans draußen bleiben', () => {
    const cases: [number, number][] = [[600, 550], [600, 60], [60, 600], [500, 400]], seen = new Set<string>();
    for (const [st, se] of cases) {
      const x = outside(st, se), years = (k: string) => venuePayback(put(x), x, stand(x, k)), got = kinds(x);
      expect(got.length).toBeGreaterThan(0);
      for (const k of got) { expect(k).toBe(years('seated') < years('standing') ? 'seated' : 'standing'); seen.add(k); }
    }
    expect(seen.size).toBe(2);
    expect(new Set(kinds(outside(600, 550)))).toEqual(new Set(['seated']));
  });
  it('nur eine Platzart gefragt: genau diese', () => {
    expect(new Set(kinds(outside(600, 0)))).toEqual(new Set(['standing']));
    expect(new Set(kinds(outside(0, 600)))).toEqual(new Set(['seated']));
  });
});

describe('Kreditgrenzen (W2, E3)', () => {
  const c = inLevel(1, (x) => !!stand(x)), rev = revenueOf(c), o = stand(c);
  it('KI: Halle höchstens LOAN_SHARE, mit Akademie LOAN_MAX_SHARE', () => {
    expect(loanAllowed(w, withLoans(c, []), o)).toBe(true);
    expect(loanAllowed(w, withLoans(c, [loan(A.LOAN_SHARE * rev, 'hall')]), o)).toBe(false);
    expect(loanAllowed(w, withLoans(c, [], V.LOAN_MAX_SHARE * rev), o)).toBe(false);
  });
  it('jeder Bau von Halle und Akademie zählt gegen dieselbe Grenze, Lizenzauflagen nicht', () => {
    const full = withLoans(c, [loan(V.LOAN_MAX_SHARE * rev, 'hall')]);
    expect(orderVenueBuild(put(full), c.id, o.key, 'loan').error).toMatch(/Akademie/);
    const kind = (['rink', 'center', 'housing'] as const).find((k) => !orderBuild(put(withLoans(c, [])), c.id, k).error)!;
    expect(orderBuild(put(full), c.id, kind).error).toMatch(/Akademie/);
    expect(orderBuild(put(full), c.id, kind, true).error).toBeUndefined();
    const built = orderBuild(put(withLoans(c, [])), c.id, kind).world.clubs.find((x) => x.id === c.id)!;
    expect(buildRates(built, w.season)).toBeGreaterThan(0);
  });
  it('Abstiegs-Check: Tribünenkredite gegen den Durchschnittsumsatz der Liga darunter; andere Kredite zählen nicht', () => {
    const below = w.clubs.filter((x) => x.matchplan && levelOfClub(w, x.id) === 2).map(revenueOf), limit = (A.STAND_LOAN_DOWN * below.reduce((t, x) => t + x, 0)) / below.length;
    expect(standLoanSafe(w, withLoans(c, [loan(limit, 'stand')]), o)).toBe(false);
    expect(standLoanSafe(w, withLoans(c, [loan(limit, 'licence')], limit), { ...o, cost: 1 })).toBe(true);
    // unterste gespielte Liga: eigener Umsatz
    const low = inLevel(3), cheap = { ...o, cost: 1 }, own = A.STAND_LOAN_DOWN * revenueOf(low);
    expect(standLoanSafe(w, withLoans(low, [loan(own * 0.9, 'stand')]), cheap)).toBe(true);
    expect(standLoanSafe(w, withLoans(low, [loan(own * 1.1, 'stand')]), cheap)).toBe(false);
  });
});

describe('Überschuss: Tribüne vor zusätzlichem Kadergeld (E3, S4)', () => {
  const base = inLevel(1, (x) => !!stand(x) && !!x.plan);
  const run = (goal: 'survival' | 'title', out: number, patch: Partial<Club> = {}) => {
    const c = games({ ...withLoans(base, []), profile: 'corporate', ...patch }, out), p = c.plan!;
    const x: Club = { ...c, dynasty: undefined, finances: { ...c.finances, balance: 6_000_000 }, lead: { ...c.lead!, stage: 0, lower: 500_000 }, plan: { ...p, goal, spare: 700_000 } };
    // Lust auf Ausbau hängt am Zufall: über mehrere Welten
    return Array.from({ length: 12 }, (_, i) => spendSurplus({ ...put(x), seed: i + 1 }).clubs.find((y) => y.id === c.id)!);
  };
  const built = (c: Club) => c.plan!.invest!.items.some((i) => i.key.startsWith('block:'));
  it('baut bei Ziel Klassenerhalt und Titel, wenn genug Fans draußen bleiben, sonst nicht', () => {
    for (const goal of ['survival', 'title'] as const) {
      const yes = run(goal, 900);
      expect(yes.filter(built).length, goal).toBeGreaterThan(4);
      expect(yes.every((c) => c.finances.balance >= c.lead!.lower)).toBe(true);
      expect(run(goal, 0).some(built), goal).toBe(false);
    }
  });
  it('auch ohne Überschuss: Die Rate trägt die Tribüne selbst; das Kadergeld dieses Sommers bleibt (A-150)', () => {
    const c = games({ ...withLoans(base, []), profile: 'corporate' }, 900), go = (goal: 'survival' | 'quarterfinal' | 'title', spare: number, patch: Partial<Club> = {}) => {
      const x: Club = { ...c, dynasty: undefined, finances: { ...c.finances, balance: 600_000 }, lead: { ...c.lead!, stage: 0, lower: 500_000 }, plan: { ...c.plan!, goal, spare, invest: undefined }, ...patch };
      return { x, after: Array.from({ length: 12 }, (_, i) => spendSurplus({ ...put(x), seed: i + 1 }).clubs.find((y) => y.id === c.id)!) };
    };
    for (const goal of ['survival', 'quarterfinal', 'title'] as const) for (const spare of [0, -50_000]) {
      const { x, after } = go(goal, spare), yes = after.filter(built);
      expect(yes.length, goal).toBeGreaterThan(4);
      for (const y of yes) { expect(y.plan!.players).toBe(x.plan!.players); expect(loanRates(y.venue, w.season, 'stand')).toBeGreaterThan(0); }
    }
    // volle Kreditgrenze und Konto im Minus halten weiter auf
    expect(go('title', 0, { venue: withLoans(c, [loan(A.LOAN_SHARE * revenueOf(c), 'hall')]).venue }).after.some(built)).toBe(false);
    expect(go('title', 0, { finances: { ...c.finances, balance: -1 } }).after.some(built)).toBe(false);
  });
  it('in einer Sparstufe nicht', () => {
    const c = run('title', 900)[0];
    const saving: Club = { ...c, lead: { ...c.lead!, stage: 1 }, plan: { ...c.plan!, spare: 700_000, invest: undefined } };
    expect(built(spendSurplus(put(saving)).clubs.find((x) => x.id === c.id)!)).toBe(false);
  });
});

describe('Lizenzauflagen im Mai (B-60)', () => {
  it('ein Absteiger rüstet nicht mehr für die Liga nach, die er verlässt', () => {
    const lv1 = w.leagues.find((l) => l.level === 1)!, c0 = inLevel(1);
    const bare: Club = { ...c0, venue: { ...c0.venue, loans: [], comfort: 1, facilities: { ...c0.venue.facilities, medical: 1, gym: 1, press: 1, homeLocker: 1, awayLocker: 1 } } };
    expect(venueShortfalls(bare, 1).length).toBeGreaterThan(venueShortfalls(bare, 2).length);
    const comp = w.competitions.find((k) => k.leagueId === lv1.id)!;
    const summer = (down: string[]): Club => {
      const x = { ...put(bare), competitions: w.competitions.map((k) => (k === comp ? { ...k, finished: true, down } : k)) };
      return aiVenueSummer(x).clubs.find((y) => y.id === c0.id)!;
    };
    expect(loanRates(summer([]).venue, w.season, 'licence')).toBeGreaterThan(loanRates(summer([c0.id]).venue, w.season, 'licence'));
  });
});
