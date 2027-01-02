/** Abschied trotz Vertrag zur Saisonbilanz statt am 1. August (B-72) */
import { afterEach, describe, expect, it } from 'vitest';
import {
  CONFIG, announceFarewells, availability, endContract, leavesAfter, levelOfClub, nextSeasonContract, openExitTalks, releaseFee, rosterCount, salaryMarketMonth, seatSupply, signedFor,
} from '@ehm/core';
import { LAB, seasonTransition } from '@ehm/data';
import type { Player, World } from '@ehm/schema';
import { startWorld } from '../fixtures.ts';

const w0 = startWorld(2026), S = w0.season, club = w0.clubs.find((c) => c.matchplan && levelOfClub(w0, c.id) === 1)!, other = w0.clubs.find((c) => c.matchplan && c.id !== club.id && levelOfClub(w0, c.id) === 1)!;
const model = w0.players.find((p) => p.contract?.clubId === club.id && p.position === 'C' && !p.youth)!;
/** Spieler mit Alter am 1. August der neuen Saison, Vertrag über sie hinaus */
const man = (id: string, age: number, o: Partial<Player> & { str?: number; exit?: boolean; until?: number } = {}): Player => {
  const { str = 140, exit = false, until = S + 1, ...rest } = o;
  return { ...model, id, birthDate: `${S + 1 - age}-03-01`, skater: Object.fromEntries(Object.keys(model.skater).map((k) => [k, str])) as typeof model.skater, nextContract: null, contract: { ...model.contract!, clubId: club.id, untilSeason: until, clauses: { ...model.contract!.clauses, exit, relegation: false, league: null } }, ...rest };
};
const world = (...ps: Player[]): World => ({ ...w0, date: `${S + 1}-05-20`, players: [...w0.players.filter((p) => p.id !== model.id), ...ps] });
const get = (w: World, id: string) => w.players.find((p) => p.id === id);
let undo: () => void = () => {};
const set = (p: Record<string, unknown>) => { const a = undo, b = LAB.applyParams(p); undo = () => { b(); a(); }; };
afterEach(() => { undo(); undo = () => {}; });

describe('Abschied im Mai', () => {
  it('Karriereende: ab 36 mit der Chance aus der config, ab 38 immer, darunter nie', () => {
    const ps = [34, 35, 36, 37, 38, 40].flatMap((age) => Array.from({ length: 60 }, (_, i) => man(`a${age}-${i}`, age)));
    const w = announceFarewells(world(...ps)), share = (age: number) => ps.filter((p) => p.id.startsWith(`a${age}-`) && get(w, p.id)!.leaving).length / 60;
    expect([share(34), share(35), share(38), share(40)]).toEqual([0, 0, 1, 1]);
    for (const age of [36, 37]) { expect(share(age)).toBeGreaterThan(0.1); expect(share(age)).toBeLessThan(0.42); }
    expect(get(w, 'a38-0')!.leaving).toEqual({ season: S, why: 'retire' });
  });
  it('Ausstiegsklausel: nur mit Klausel, weiterlaufendem Vertrag und genug Stärke; kein Vereinsloser', () => {
    set({ 'LEAVE.ABROAD_CHANCE': 1 });
    const w = announceFarewells(world(man('ja', 27, { exit: true }), man('ohne', 27), man('schwach', 27, { exit: true, str: 120 }), man('endet', 27, { exit: true, until: S }), man('frei', 27, { contract: null }),
      man('neu', 27, { exit: true, nextContract: { ...model.contract!, clubId: club.id, untilSeason: S + 2, fromSeason: S + 1 } })));
    expect(['ja', 'ohne', 'schwach', 'endet', 'frei', 'neu'].map((id) => get(w, id)!.leaving?.why ?? null)).toEqual(['abroad', null, null, null, null, null]);
  });
  it('ab dann ist er für die neue Saison weg: Vertrag, Kadergrenze, Gehaltssumme; bis dahin gehört er dem Verein', () => {
    const a = world(man('x', 38)), b = { ...a, players: a.players.map((p) => (p.id === 'x' ? man('x', 30) : p)) };
    expect(nextSeasonContract(b, get(b, 'x')!)).not.toBeNull(); expect(nextSeasonContract(a, get(a, 'x')!)).toBeNull();
    expect(rosterCount(a, club.id, S + 1)).toBe(rosterCount(b, club.id, S + 1) - 1); expect(rosterCount(a, club.id, S)).toBe(rosterCount(b, club.id, S));
    expect(signedFor(a, club.id, S + 1).some((x) => x.p.id === 'x')).toBe(false); expect(signedFor(a, club.id, S).some((x) => x.p.id === 'x')).toBe(true);
  });
  it('wer am 1. August 38 ist, unterschreibt schon im Herbst nichts mehr; für die laufende Saison darf ein Vereinsloser noch kommen', () => {
    const w = { ...world(man('alt', 38, { until: S }), man('knapp', 37, { until: S }), man('frei', 38, { contract: null })), date: `${S}-11-10` };
    expect(availability(w, get(w, 'alt')!, club.id)).toEqual({ ok: false, reason: 'hört nach dieser Saison auf' }); expect(availability(w, get(w, 'alt')!, other.id).ok).toBe(false);
    expect(availability(w, get(w, 'knapp')!, club.id).ok).toBe(true);
    expect(availability(w, get(w, 'frei')!, club.id)).toMatchObject({ ok: true, forSeason: S }); expect(availability(w, get(w, 'frei')!, club.id, true).ok).toBe(false);
    const list = Object.values(seatSupply(w, S + 1, undefined, other.id).lists).flat().map((x) => x.id);
    expect([list.includes('alt'), list.includes('knapp')]).toEqual([false, true]);
  });
  it('ein unterschriebener Vertrag verfällt, offene Gebote und die letzte Runde enden, sein Preis sinkt nicht', () => {
    set({ 'LEAVE.RETIRE_CHANCE': 1 });
    const next = { ...model.contract!, clubId: other.id, untilSeason: S + 1, fromSeason: S + 1 };
    const a = world(man('weg', 36, { until: S, nextContract: next }), man('offen', 36, { until: S }));
    const offer = { id: 'o', playerId: 'offen', clubId: other.id, terms: { salary: 1 } as never, forSeason: S + 1, date: a.date, status: 'open' as const, raises: 0 };
    const w = announceFarewells({ ...a, market: { ...a.market, offers: [offer], finals: { offen: { clubs: [other.id], bids: {} } as never } } });
    expect(get(w, 'weg')!.nextContract).toBeNull(); expect(w.market.offers[0].status).toBe('withdrawn'); expect(w.market.finals).toEqual({});
    const june = (x: World) => salaryMarketMonth({ ...x, market: { ...x.market, offers: [], priceMonth: `${S + 1}-05` }, date: `${S + 1}-06-01` }).market.asking?.offen;
    expect(june(a)).toBeLessThan(1); expect(june(w)).toBeUndefined(); expect(endContract(w, club.id, 'weg').error).toBeTruthy();
  });
  it('Abfindung nur bis Saisonende; kein Saisongespräch mit ihm', () => {
    const a = { ...world(man('x', 38, { until: S + 2 })), offseason: null }, b = { ...a, players: a.players.map((p) => (p.id === 'x' ? man('x', 30, { until: S + 2 }) : p)) };
    expect(releaseFee(a, get(a, 'x')!)).toBeLessThan(releaseFee(b, get(b, 'x')!) / 5);
    const talks = (w: World) => openExitTalks({ ...w, offseason: { phase: 3 } as never }, club.id).clubs.find((c) => c.id === club.id)!.summer!.talks;
    expect([!!talks(a).x, !!talks(b).x]).toEqual([false, true]);
  });
  it('Meldung an den Manager mit eigener Art, für fremde Abgänge ins Ausland nur im Ticker', () => {
    set({ 'LEAVE.ABROAD_CHANCE': 1 });
    const as = (type: 'human' | 'ai') => { const a = world(man('x', 38), man('y', 27, { exit: true })); return announceFarewells({ ...a, players: a.players.filter((p) => p.id === 'x' || p.id === 'y' || !p.contract || p.contract.clubId !== club.id), clubs: a.clubs.map((c) => (c.id === club.id ? { ...c, controller: { ...c.controller, type } as never } : { ...c, controller: { ...c.controller, type: 'ai' } as never })) }); };
    const mine = as('human').market.news.filter((n) => n.mine && n.topic === 'market.leave');
    expect(mine).toHaveLength(2); expect(mine.some((n) => n.text.includes('beendet'))).toBe(true); expect(mine.some((n) => n.text.includes('stärkere Liga'))).toBe(true);
    const ki = as('ai').market.news; expect(ki.filter((n) => n.topic === 'market.leave')).toHaveLength(0); expect(ki.some((n) => !n.mine && n.text.includes('stärkere Liga'))).toBe(true);
  });
  it('am 1. August gehen nur die Angekündigten; der Schalter stellt das alte Würfeln wieder her', () => {
    const ps = [...Array.from({ length: 40 }, (_, i) => man(`alt${i}`, 37)), man('geht', 30, { leaving: { season: S, why: 'abroad' } }), man('früher', 30, { leaving: { season: S - 1, why: 'retire' } })];
    const gone = () => { const w = seasonTransition(world(...ps)); const ids = new Set(w.players.map((p) => p.id)); return ps.filter((p) => !ids.has(p.id)).map((p) => p.id); };
    expect(gone()).toEqual(['geht']);
    set({ 'TALENTS_ON.LEAVE': false });
    const old = gone(); expect(old.filter((id) => id.startsWith('alt')).length).toBeGreaterThan(3); expect(old).not.toContain('geht'); expect(leavesAfter(w0, man('x', 40))).toBe(false); expect(CONFIG.LEAVE.LAST_AGE).toBe(38);
  });
});
