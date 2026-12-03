/** Halle & Ausbau (S-02a): Blöcke aus der bisherigen Halle, Ausbau, Sperren, Finanzierung, Kosten, Besitzmodell */
import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import {
  openSeats, layoutBlocks, venueOptions, orderVenueBuild, finishVenueBuilds, venueUpkeep, loanRates, arenaPerGame, venueRental,
  ensureVenue, expectedOtherCosts, VENUE, seatsOf, CONFIG,
} from '@ehm/core';
import { world as base } from './helpers.ts';

const clone = (): World => JSON.parse(JSON.stringify(base));
const first = (w: World) => w.clubs.find((c) => c.matchplan && c.venue.ownership === 'city')!;

describe('Halle: Anlegen', () => {
  it('Blöcke entsprechen genau der bisherigen Halle (keine Geldflüsse ändern sich)', () => {
    for (const c of base.clubs) {
      const o = openSeats(c.venue);
      expect(o).toEqual(seatsOf(c));
      expect(o.standing + o.seated + o.business).toBe(c.arena.capacity);
    }
  });
  it('Aufteilung ohne Mini-Blöcke an der Steh-/Sitz-Grenze, große Hallen gestreckt', () => {
    for (const [st, si] of [[3000, 2400], [1800, 900], [9000, 9000], [400, 200]]) {
      const b = layoutBlocks(st, si);
      expect(b.filter((x) => x.kind === 'standing').reduce((t, x) => t + x.seats, 0)).toBe(st);
      expect(b.filter((x) => x.kind === 'seated').reduce((t, x) => t + x.seats, 0)).toBe(si);
      expect(new Set(b.map((x) => `${x.side}:${x.tier}:${x.slot}`)).size).toBe(b.length);
      for (const x of b) if (x.tier === 'upper') expect(b.some((y) => y.tier === 'lower' && y.side === x.side && y.slot === x.slot)).toBe(true);
    }
  });
  it('Datenwerkstatt: neue Hallengröße ohne Baustelle → Blöcke neu aufgeteilt', () => {
    const w = clone();
    const c = first(w);
    w.clubs = w.clubs.map((x) => (x.id === c.id ? { ...x, arena: { ...x.arena, capacity: 4000, seats: undefined } } : x));
    const out = ensureVenue(w).clubs.find((x) => x.id === c.id)!;
    expect(out.arena.capacity).toBe(4000);
    const o = openSeats(out.venue);
    expect(o.standing + o.seated + o.business).toBe(4000);
  });
});

describe('Halle: Ausbau', () => {
  it('Oberrang sperrt den Unterrang anteilig, fertig gibt es mehr Plätze und eine Nachricht', () => {
    let w = clone();
    const c = first(w);
    w.clubs = w.clubs.map((x) => (x.id === c.id ? { ...x, controller: { type: 'human' as const } } : x));
    const opt = venueOptions(w.clubs.find((x) => x.id === c.id)!).find((o) => o.key.startsWith('block:') && o.key.includes(':upper:') && !o.blocked)!;
    expect(opt).toBeTruthy();
    const before = c.arena.capacity;
    const r = orderVenueBuild(w, c.id, opt.key, 'loan');
    expect(r.error).toBeUndefined();
    w = r.world;
    const during = w.clubs.find((x) => x.id === c.id)!;
    expect(during.arena.capacity).toBeLessThan(before);
    expect(loanRates(during.venue, w.season)).toBeGreaterThan(0);
    // dieselbe Stelle ist besetzt
    expect(venueOptions(during).find((o) => o.key === opt.key)!.blocked).toBeTruthy();
    w = finishVenueBuilds(w, during.venue.builds[0].ready);
    const after = w.clubs.find((x) => x.id === c.id)!;
    expect(after.venue.builds).toHaveLength(0);
    expect(after.arena.capacity).toBe(before + opt.seats);
    expect(after.location.cityClass).toBeTruthy();
    expect(w.market.news.some((n) => n.topic === 'stadium.build')).toBe(true);
  });
  it('Oberrang nur über einem Unterrang; Betreiberhalle: nur Mannschaftsräume', () => {
    const c = first(base);
    const empty = venueOptions(c).filter((o) => o.key.startsWith('block:') && o.key.includes(':upper:'));
    for (const o of empty) {
      const [, side, , slot] = o.key.split(':');
      const lower = c.venue.blocks.some((b) => b.side === side && b.tier === 'lower' && b.slot === Number(slot));
      if (!lower) expect(o.blocked).toBeTruthy();
    }
    const op = { ...c, venue: { ...c.venue, ownership: 'operator' as const } };
    const open = venueOptions(op).filter((o) => !o.blocked && o.group !== 'arena').map((o) => o.key);
    expect(open.every((k) => VENUE.OPERATOR_ROOMS.some((f) => k === `facility:${f}`))).toBe(true);
  });
  it('Eigenmittel nur mit Geld auf dem Konto; Kredit nur bis zur Grenze des Vorstands', () => {
    const w = clone();
    const c = first(w);
    const poor = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, finances: { ...x.finances, balance: 0 } } : x)) };
    expect(orderVenueBuild(poor, c.id, 'facility:gym', 'cash').error).toMatch(/Geld/);
    const loaded = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, venue: { ...x.venue, loans: [{ label: 'alt', perYear: x.finances.budget, fromSeason: w.season, untilSeason: w.season + 5 }] } } : x)) };
    expect(orderVenueBuild(loaded, c.id, 'facility:gym', 'loan').error).toMatch(/Vorstand/);
  });
  it('Städtische Halle: Stadt trägt ihren Anteil; Raum-Stufe kostet Unterhalt', () => {
    const c = first(base);
    const o = venueOptions(c).find((x) => x.key === 'facility:gym')!;
    expect(o.cost).toBe(Math.round((o.total * (1 - VENUE.CITY_SHARE)) / 1000) * 1000);
    const w = finishVenueBuilds(orderVenueBuild(clone(), c.id, 'facility:gym', 'loan').world, '2099-01-01');
    const after = w.clubs.find((x) => x.id === c.id)!;
    expect(after.venue.facilities.gym).toBe(c.venue.facilities.gym + 1);
    expect(venueUpkeep(after).total).toBeGreaterThan(venueUpkeep(c).total);
    expect(expectedOtherCosts(w, after)).toBeGreaterThan(expectedOtherCosts(base, c));
  });
  it('Übernahme: keine Miete mehr, dafür Unterhalt und Vermietung', () => {
    const c = first(base);
    expect(arenaPerGame(base, c)).toBeGreaterThan(0);
    const w = orderVenueBuild(clone(), c.id, 'buy', 'loan').world;
    const own = w.clubs.find((x) => x.id === c.id)!;
    expect(own.venue.ownership).toBe('own');
    expect(arenaPerGame(w, own)).toBe(0);
    expect(venueUpkeep(own).building).toBeGreaterThan(0);
    expect(venueRental(own)).toBeGreaterThan(0);
  });
  it('Neubau ersetzt die Halle nach der Bauzeit', () => {
    const c = first(base);
    const r = orderVenueBuild(clone(), c.id, 'newArena:L', 'loan');
    expect(r.error).toBeUndefined();
    const ready = r.world.clubs.find((x) => x.id === c.id)!.venue.builds[0].ready;
    const w = finishVenueBuilds(r.world, ready);
    const out = w.clubs.find((x) => x.id === c.id)!;
    expect(out.arena.capacity).toBe(VENUE.NEW_ARENA.L);
    expect(out.venue.ownership).toBe('own');
    expect(out.venue.comfort).toBeGreaterThanOrEqual(VENUE.NEW_COMFORT);
  });
  it('Stellschrauben im Konfigurationspaket', () => {
    expect(CONFIG.VENUE.UPKEEP_SHARE).toBeGreaterThanOrEqual(0);
  });
});
