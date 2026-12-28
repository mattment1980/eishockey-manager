/** Halle & Ausbau (S-02a): Blöcke aus der bisherigen Halle, Ausbau, Sperren, Finanzierung, Kosten, Besitzmodell */
import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import {
  openSeats, layoutBlocks, venueOptions, orderVenueBuild, finishVenueBuilds, venueUpkeep, loanRates, arenaPerGame, venueRental,
  ensureVenue, expectedOtherCosts, VENUE, seatsOf, CONFIG,
} from '@ehm/core';
import { world as base } from '../helpers.ts';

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
    // Betreiberhalle (S-02b): selbst bauen nur Mannschaftsräume; Tribünen, Komfort, Logen und VIP beim Betreiber beantragen
    const op = { ...c, venue: { ...c.venue, ownership: 'operator' as const } };
    const open = venueOptions(op).filter((o) => !o.blocked && o.group !== 'arena' && !o.operatorOnly).map((o) => o.key);
    expect(open.every((k) => VENUE.OPERATOR_ROOMS.some((f) => k === `facility:${f}`))).toBe(true);
    expect(venueOptions(op).some((o) => o.operatorOnly && o.key.startsWith('block:'))).toBe(true);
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

describe('Halle: Wirkungen der Räume (Matthias 03.12.2026)', () => {
  const withRooms = (w: World, id: string, patch: Partial<World['clubs'][number]['venue']['facilities']>, extra: Partial<World['clubs'][number]['venue']> = {}): World =>
    ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, venue: { ...c.venue, ...extra, facilities: { ...c.venue.facilities, ...patch } } } : c)) });
  it('Medizin und Kraftraum verstärken den Staff (Stufe 3 besser als 0)', async () => {
    const { medicalFactors } = await import('@ehm/core');
    const c = first(base);
    const low = medicalFactors(withRooms(clone(), c.id, { medical: 0, gym: 0 }), c.id);
    const top = medicalFactors(withRooms(clone(), c.id, { medical: 3, gym: 3 }), c.id);
    expect(top.duration).toBeLessThan(low.duration);
    expect(top.risk).toBeLessThan(low.risk);
    expect(top.relapse).toBeLessThan(low.relapse);
  });
  it('Kioske: Angebot braucht Hardware', async () => {
    const { cateringLevelOf, kioskAllows } = await import('@ehm/core');
    const c = first(base);
    const w = withRooms(clone(), c.id, { kiosks: 0 });
    const x = { ...w.clubs.find((y) => y.id === c.id)!, stadium: { ...c.stadium, catering: { ...c.stadium.catering, level: 'premium' as const } } };
    expect(kioskAllows(x, 'premium')).toBe(false);
    expect(cateringLevelOf(x)).toBe('basic');
  });
  it('Gästekabine: unter der Mindeststufe der höheren Liga keine Lizenz, KI rüstet nach', async () => {
    const { licenceCheck, aiUpgradeFacility, awayMin, levelOfClub } = await import('@ehm/core');
    const w = clone();
    const c = first(w);
    const lv = levelOfClub(w, c.id);
    const need = awayMin(Math.max(1, lv - 1));
    const low = withRooms(w, c.id, { awayLocker: 0 });
    if (need > 0) expect(licenceCheck(low, c.id).away).toBe(false);
    const up = aiUpgradeFacility(low, c.id, 'awayLocker', need);
    expect(licenceCheck(up, c.id).away).toBe(true);
    expect(up.clubs.find((x) => x.id === c.id)!.venue.loans.length).toBeGreaterThan(0);
  });
  it('Logen: Saisonmiete statt Plätze', async () => {
    const { logeIncome } = await import('@ehm/core');
    const c = first(base);
    const blocks = c.venue.blocks.map((b, i) => (i === 0 && b.tier === 'lower' ? { ...b, loges: VENUE.LOGES_PER_BLOCK } : b));
    const w = { ...clone(), clubs: clone().clubs.map((x) => (x.id === c.id ? { ...x, venue: { ...x.venue, blocks } } : x)) };
    const x = w.clubs.find((y) => y.id === c.id)!;
    const li = logeIncome(w, x);
    expect(li.loges).toBe(VENUE.LOGES_PER_BLOCK);
    expect(li.total).toBeGreaterThan(0);
    expect(openSeats(x.venue)).toEqual(openSeats(c.venue));
    // A-103: In der Betreiberhalle behält der Betreiber die Hälfte, sonst bekommt der Verein alles
    const as = (ownership: 'city' | 'own' | 'operator') => logeIncome(w, { ...x, venue: { ...x.venue, ownership } }), city = as('city');
    expect([city.total, city.operator]).toEqual([city.rented * city.perLoge, 0]);
    expect(as('own').operator).toBe(0);
    expect(as('operator').total * 2).toBe(city.total);
    expect(as('operator').operator).toBe(as('operator').total);
  });
  it('Rückmeldungen: Signale nach einem Heimspiel und Magazin-Rubrik', async () => {
    const { stadiumSignals, stadiumRubric } = await import('@ehm/core');
    const c = first(base);
    const game = { fixtureId: 'x', date: base.date, opponent: 'y', playoffs: false, derby: false, attendance: { standing: c.arena.seats!.standing, seated: c.arena.seats!.seated, business: c.arena.seats!.business }, demand: { standing: c.arena.seats!.standing * 1.3, seated: c.arena.seats!.seated, business: c.arena.seats!.business }, away: 0, turnedAway: 900, free: 0, atmosphere: 80, homeEdge: 0.04, tickets: 1, catering: 1, costs: 0, actionId: null };
    const topics = stadiumSignals(base, c, game, false).map((s) => s.topic);
    expect(topics).toContain('soldOut');
    expect(topics).toContain('queue');
    const w = { ...clone(), clubs: clone().clubs.map((x) => (x.id === c.id ? { ...x, stadium: { ...x.stadium, games: [game, { ...game, fixtureId: 'z' }] } } : x)) };
    const r = stadiumRubric(w, c.id, 1, '2000-01-01', '2999-01-01');
    expect(r?.title).toBeTruthy();
    expect(r!.paras.join(' ')).toMatch(/Stehplätzen/);
  });
});

describe('Halle: KI-Ausbau', () => {
  it('ausverkauft mit Abgewiesenen → Block; Geld übrig → Raum; im Minus → nichts', async () => {
    const { aiVenueSummer, Rng, aiVenueWishes } = await import('@ehm/core');
    const w0 = clone();
    const c = { ...first(w0), profile: 'corporate' as const };
    const s = c.arena.seats!;
    const game = { fixtureId: 'x', date: w0.date, opponent: 'y', playoffs: false, derby: false, attendance: { ...s }, demand: { standing: s.standing * 1.5, seated: s.seated, business: s.business }, away: 0, turnedAway: 2000, free: 0, atmosphere: 80, homeEdge: 0.04, tickets: 1, catering: 1, costs: 0, actionId: null };
    const rich = { ...c, stadium: { ...c.stadium, games: Array.from({ length: 10 }, (_, i) => ({ ...game, fixtureId: `g${i}` })) }, finances: { ...c.finances, balance: c.finances.budget } };
    const keys = aiVenueWishes(w0, rich, new Rng('t')).map((o) => o.key);
    expect(keys.some((k) => k.startsWith('block:') && k.endsWith(':standing'))).toBe(true);
    expect(keys.some((k) => k.startsWith('facility:') || k === 'comfort')).toBe(true);
    // ob gebaut wird, entscheidet seit P-09 die Amortisation gegen die Geduld (venuePays, T-08 F7) – hier nur die Wünsche und der Fall „im Minus“
    const poor = { ...w0, clubs: w0.clubs.map((x) => (x.id === c.id ? { ...rich, finances: { ...rich.finances, balance: -1 } } : x)) };
    expect(aiVenueSummer(poor).clubs.find((x) => x.id === c.id)!.venue.builds.length).toBe(0);
  });
});
