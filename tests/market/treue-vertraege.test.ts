/** K-22 Vereinstreue (A-112), verfallene Vorverträge (A-113), Abfindung nach Gehaltsverzicht (B-49): Sollwerte von Hand */
import { describe, expect, it } from 'vitest';
import type { Club, Contract, Player, World } from '@ehm/schema';
import { CONFIG, aiPerceived, availability, contractYears, dropVoided, levelOfClub, nextSeasonContract, overall, pairKey, releaseFee, settledValue, stance } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const w: World = startWorld(2026), S = w.season, clubs = w.clubs.filter((c) => c.matchplan);
const X = clubs.find((c) => levelOfClub(w, c.id) === 1)!;
const edit = (id: string, f: (p: Player) => Player, x = w): World => ({ ...x, players: x.players.map((p) => (p.id === id ? f(p) : p)) });

describe('Vorsicht bei fremden Spielern', () => {
  // ohne Scout und Sportdirektor: Streuung 0,08, größter Irrtum 0,08 × 1,7 = 13,6 %
  const blind = (c: Club, profile: Club['profile'], scouting?: number): World => ({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, profile } : x)),
    staff: w.staff.flatMap((s) => (s.contract?.clubId !== c.id || (s.role !== 'scout' && s.role !== 'sportsDirector') ? [s] : scouting === undefined || s.role !== 'scout' ? [] : [{ ...s, ratings: { ...s.ratings, scouting } }])) });
  const foreign = w.players.find((p) => p.contract && p.contract.clubId !== X.id && !p.youth && overall(p) > 100)!, ov = overall(foreign);
  const seen = (profile: Club['profile'], scouting?: number) => aiPerceived(blind(X, profile, scouting), X.id, foreign);
  it('je vorsichtiger der Vorstand, desto mehr zieht er ab: 20, 37 oder 50 % des größten Irrtums', () => {
    expect((['patron', 'tradition', 'development'] as const).map((p) => stance({ ...X, profile: p }).risk)).toEqual(['bold', 'mid', 'careful']);
    expect(seen('patron') - seen('tradition')).toBeCloseTo(ov * 0.136 * 0.17, 6);
    expect(seen('patron') - seen('development')).toBeCloseTo(ov * 0.136 * 0.3, 6);
  });
  it('bessere Scouts, weniger Abzug: Wert 20 (200) verkleinert den Irrtum auf 30 %', () => {
    expect(seen('patron', 200) - seen('development', 200)).toBeCloseTo(ov * 0.136 * 0.3 * 0.3, 6);
  });
  it('eigene Spieler sieht jeder genau; Fremde werden über- und unterschätzt', () => {
    const own = w.players.find((p) => p.contract?.clubId === X.id)!;
    expect(aiPerceived(blind(X, 'development'), X.id, own)).toBe(overall(own));
    const x = blind(X, 'development'), off = w.players.filter((p) => p.contract && p.contract.clubId !== X.id && !p.youth).map((p) => aiPerceived(x, X.id, p) / overall(p) - 1);
    const mean = off.reduce((t, v) => t + v, 0) / off.length;
    // im Schnitt 0,5 × 13,6 % zu niedrig, einzelne trotzdem zu hoch
    expect(mean).toBeGreaterThan(-0.073); expect(mean).toBeLessThan(-0.063);
    expect(Math.max(...off)).toBeGreaterThan(0);
  });
});

describe('Laufzeit und eingespielte Reihe', () => {
  const p = w.players.find((x) => x.contract && !x.youth)!, aged = (age: number, id = p.id) => ({ ...p, id, birthDate: `${S - age}-01-15` });
  const years = (age: number, hedge: 0 | 1 | 2, horizon: 0 | 1 | 2) => new Set(Array.from({ length: 60 }, (_, i) => contractYears({ ...w, date: `${S}-11-15` }, aged(age, `t${i}`), X.id, { hedge, horizon, pay: 0 })));
  it('bis 30 meist zwei Jahre, 31 bis 33 nach Absicherung, danach eins; junge Spieler mit Zukunftsplan drei', () => {
    expect([...years(27, 0, 1)]).toEqual([2]);
    expect([...years(27, 1, 0)].sort()).toEqual([1, 2]);
    expect([...years(27, 2, 1)].sort()).toEqual([1, 2]);
    expect([...years(32, 0, 1)]).toEqual([2]);
    expect([...years(32, 1, 1)].sort()).toEqual([1, 2]);
    expect([...years(32, 2, 1)]).toEqual([1]);
    expect([...years(35, 0, 2)]).toEqual([1]);
    expect([...years(21, 0, 2)]).toEqual([3]);
  });
  it('wer mit seiner Reihe eingespielt ist, ist dem eigenen Verein mehr wert, einem fremden nicht', () => {
    expect(CONFIG.LOYAL.SETTLED).toBe(0.1);
    const [a, b, c] = X.matchplan!.forwardLines[0], at = (x: number, y: number): World => ({ ...w, chemistry: { ...w.chemistry, [pairKey(a, b)]: CONFIG.CHEM_START + x, [pairKey(a, c)]: CONFIG.CHEM_START + y } });
    const q = w.players.find((x) => x.id === a)!;
    // Vorsprung +30 und +10, im Schnitt 20 → 2 Punkte auf der Skala bis 200, also 0,2 Stärke
    expect(settledValue(at(30, 10), X.id, q)).toBeCloseTo(2, 9);
    expect(settledValue(at(0, 0), X.id, q)).toBe(0);
    expect(settledValue(at(30, 10), clubs.find((x) => x.id !== X.id)!.id, q)).toBe(0);
    // Der eine Nebenmann hat schon anderswo unterschrieben: Nur der andere zählt noch
    const away = clubs.find((x) => x.id !== X.id)!.id, left = edit(b, (x) => ({ ...x, nextContract: { ...x.contract!, clubId: away } }), at(30, 10));
    expect(settledValue(left, X.id, q)).toBeCloseTo(0.5, 9);
  });
});

describe('Verfallene Vorverträge (A-113)', () => {
  const top = clubs.filter((c) => levelOfClub(w, c.id) === 1), down = top.at(-1)!.id, up = clubs.find((c) => levelOfClub(w, c.id) === 2)!.id, other = top[1].id;
  const [a, b, c] = w.players.filter((p) => p.contract && !p.youth && ![down, other].includes(p.contract.clubId)), own = w.players.find((p) => p.contract?.clubId === down && !p.youth)!;
  const next = (p: Player, clubId: string, league: number | null): Contract => ({ ...p.contract!, clubId, fromSeason: S + 1, untilSeason: S + 2, clauses: { ...p.contract!.clauses, league, relegation: false } });
  const sign = new Map([[a.id, next(a, down, 1)], [b.id, next(b, down, null)], [c.id, next(c, other, 1)], [own.id, next(own, down, 1)]]);
  const open: World = { ...w, date: `${S + 1}-05-10`, managers: [{ ...w.managers[0], clubId: down }] as World['managers'], clubs: w.clubs.map((x) => (x.id === down ? { ...x, controller: { type: 'human', managerId: 'm' } as Club['controller'] } : x)),
    players: w.players.map((p) => (sign.has(p.id) ? { ...p, contract: { ...p.contract!, untilSeason: S }, nextContract: sign.get(p.id)! } : p)) };
  const done: World = { ...open, competitions: open.competitions.map((x) => { const lv = open.leagues.find((l) => l.id === x.leagueId)!.level; return lv === 1 ? { ...x, finished: true, champion: top[0].id, down: [down] } : lv === 2 ? { ...x, finished: true, champion: up, promoted: up } : x; }) };
  const get = (x: World, id: string) => x.players.find((p) => p.id === id)!;
  it('nur ungültige enden, und der Spieler ist sofort wieder zu haben – auch für den Absteiger', () => {
    expect(availability(done, get(done, a.id), other)).toMatchObject({ ok: false });
    const x = dropVoided(done);
    expect([a, own, b, c].map((p) => !!get(x, p.id).nextContract)).toEqual([false, false, true, true]);
    expect(nextSeasonContract(x, get(x, b.id))?.clubId).toBe(down);
    for (const id of [other, down]) expect(availability(x, get(x, a.id), id).ok, id).toBe(true);
  });
  it('der Manager erfährt Zugänge und Verlängerungen getrennt in einer Meldung', () => {
    const news = dropVoided(done).market.news.filter((n) => n.mine && n.text.includes('verfallen'));
    expect(news).toHaveLength(1);
    expect(news[0].text).toContain(`Zugänge: ${a.firstName} ${a.lastName}.`);
    expect(news[0].text).toContain(`Verlängerungen: ${own.firstName} ${own.lastName}.`);
    expect(news[0].text).not.toContain(b.lastName === a.lastName ? '§' : `${b.firstName} ${b.lastName}`);
  });
  it('solange der Abstieg nicht feststeht, ändert sich nichts', () => { expect(dropVoided(open)).toBe(open); });
});

describe('Abfindung in der Saison nach einem Gehaltsverzicht (B-49)', () => {
  const p = w.players.find((x) => x.contract?.clubId === X.id && !x.youth)!;
  const fee = (until: number, waiver: boolean) => {
    const contract: Contract = { ...p.contract!, salary: waiver ? 850_000 : 1_000_000, untilSeason: until, perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 } as unknown as Contract['perks'], ...(waiver ? { waiver: { season: S, amount: 150_000 } } : { waiver: undefined }) };
    const x = { ...edit(p.id, (q) => ({ ...q, contract })), date: `${S}-12-10` };
    return releaseFee(x, x.players.find((q) => q.id === p.id)!);
  };
  it('diese Saison zählt gekürzt, danach das volle Gehalt', () => {
    expect(CONFIG.AI_MONEY.RELEASE_FEE).toBe(0.5);
    // Dezember bis Juli sind 8 Monate: 850.000 × 8/12 = 566.667; dazu 1.000.000 für die nächste Saison; davon die Hälfte
    expect(fee(S + 1, true)).toBe(783_000);
    expect(fee(S, true)).toBe(283_000);
    expect(fee(S + 1, false)).toBe(833_000);
  });
});
