/** Betrieb & Geschäftsstelle (S-02b): Kostentreiber, Wirkungen, Reisen, Vorfälle, Betreiberhalle, KI, Eingaben, Migration */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import {
  salesPerSeason, marketingCost, fanCarePerSeason, adminPerSeason, mediaTeamCost, mediaOwnIncome, securityCost, tripOf, airKm,
  seasonTicketOffer, salesSeason, businessImage, fanMoodShift, priceAnger, changePrices, pricesOf, incidentChance, securityAfterGame,
  homeGameForecast, venueOptions, orderVenueBuild, finishVenueBuilds, aiBusinessChoice, setBusiness, equipmentInjury, bizOf, isHuman,
  OPERATOR, fixturesOfClub, expectedShopSeason, compOf, venueShortfalls, licenceFine, fixedMonth, levelOfClub, ROOMS, CONFIG,
} from '@ehm/core';
import { migrateWorld } from '@ehm/data';
import { world as base } from './helpers.ts';
import { aiSeason, human60 } from './fixtures.ts';

const clone = (w: World = base): World => JSON.parse(JSON.stringify(w));
const playing = (w: World) => w.clubs.filter((c) => c.matchplan);
const withBiz = (c: Club, b: Partial<Club['business']>): Club => ({ ...c, business: { ...bizOf(c), ...b } });
const office = (c: Club, d: keyof Club['business']['office'], l: 'low' | 'normal' | 'high') => withBiz(c, { office: { ...bizOf(c).office, [d]: l } });

describe('Betrieb: Kosten mit Kostentreibern', () => {
  const w = base;
  const c = playing(w)[0];
  it('jede Abteilung kostet sparsam < normal < stark', () => {
    for (const [d, f] of [['sales', salesPerSeason], ['marketing', marketingCost], ['fans', fanCarePerSeason], ['admin', adminPerSeason]] as const) {
      const [lo, no, hi] = (['low', 'normal', 'high'] as const).map((l) => f(w, office(c, d, l)));
      expect(lo, d).toBeLessThan(no);
      expect(no, d).toBeLessThan(hi);
    }
  });
  it('Vertrieb skaliert mit den Plätzen, Fanbetreuung mit der Fanbasis', () => {
    expect(salesPerSeason(w, { ...c, arena: { ...c.arena, capacity: c.arena.capacity * 2 } })).toBeGreaterThan(salesPerSeason(w, c) * 1.8);
    expect(fanCarePerSeason(w, { ...c, fanBase: 80 })).toBeCloseTo(fanCarePerSeason(w, { ...c, fanBase: 40 }) * 2, 0);
  });
  it('Medienteam kostet je Stufe mehr und bringt eigene Einnahmen; ohne Team nichts', () => {
    expect(mediaTeamCost(w, withBiz(c, { media: 'none' }))).toBe(0);
    expect(mediaOwnIncome(w, withBiz(c, { media: 'none' }))).toBe(0);
    expect(mediaOwnIncome(w, withBiz(c, { media: 'pro' }))).toBeGreaterThan(mediaOwnIncome(w, withBiz(c, { media: 'small' })));
  });
  it('Sicherheitsdienst: Zuschauer × Risiko × Stufe', () => {
    expect(securityCost(c, 4000, false)).toBeCloseTo(securityCost(c, 2000, false) * 2, 0);
    expect(securityCost(c, 4000, true)).toBeGreaterThan(securityCost(c, 4000, false));
    expect(securityCost(withBiz(c, { security: 'high' }), 4000, false)).toBeGreaterThan(securityCost(withBiz(c, { security: 'low' }), 4000, false));
  });
  it('Fanshop: Läden in der Stadt lohnen sich nur mit Fans', () => {
    const flagship = (fb: number) => expectedShopSeason(w, withBiz({ ...c, fanBase: fb }, { shops: { city: 'flagship', online: 'basic' } })) - expectedShopSeason(w, withBiz({ ...c, fanBase: fb }, { shops: { city: 'none', online: 'basic' } }));
    expect(flagship(95)).toBeGreaterThan(flagship(15));
    expect(flagship(15)).toBeLessThan(0);
  });
});

describe('Betrieb: Wirkungen', () => {
  const w = base;
  const c = playing(w)[0];
  it('Vertrieb stark → mehr Dauerkarten; sparsam → weniger', () => {
    const n = (l: 'low' | 'normal' | 'high') => seasonTicketOffer(w, office(c, 'sales', l), 0.2, 'none').revenue;
    expect(salesSeason(w, office(c, 'sales', 'high'))).toBeGreaterThan(0);
    expect(n('high')).toBeGreaterThan(n('normal'));
    expect(n('low')).toBeLessThan(n('normal'));
  });
  it('Marketing und Medienteam heben das Ansehen; Fanbetreuung hebt die Grundstimmung und dämpft Preisärger', () => {
    expect(businessImage(w, withBiz(office(c, 'marketing', 'high'), { media: 'pro' }))).toBeGreaterThan(businessImage(w, withBiz(office(c, 'marketing', 'low'), { media: 'none' })));
    expect(fanMoodShift(w, office(c, 'fans', 'high'))).toBeGreaterThan(0);
    expect(fanMoodShift(w, office(c, 'fans', 'low'))).toBeLessThan(0);
    expect(priceAnger(office(c, 'fans', 'high'))).toBeLessThan(1);
    const up = (x: Club) => x.mood.fans - changePrices(x, { standing: pricesOf(x).standing * 1.2, seated: pricesOf(x).seated * 1.2, business: pricesOf(x).business * 1.2 }).mood.fans;
    expect(up(office(c, 'fans', 'high'))).toBeLessThan(up(office(c, 'fans', 'low')));
  });
  it('Ausrüstung: top senkt, Standard erhöht das Verletzungsrisiko', () => {
    expect(equipmentInjury(w, withBiz(c, { equipment: 'top' }))).toBeLessThan(1);
    expect(equipmentInjury(w, withBiz(c, { equipment: 'standard' }))).toBeGreaterThan(1);
  });
});

describe('Betrieb: Reisen nach echter Entfernung', () => {
  const w = base;
  const c = playing(w)[0];
  it('Entfernungen stimmen grob (Luftlinie)', () => {
    expect(airKm('Hamburg', 'Augsburg')!).toBeGreaterThan(550);
    expect(airKm('Augsburg', 'Landsberg')!).toBeLessThan(50);
    expect(airKm('Atlantis', 'Augsburg')).toBeNull();
  });
  it('weite Fahrt: sparsam im Bus mit müden Beinen, normal mit Übernachtung, komfortabel per Flug', () => {
    const near = { ...c, city: 'Augsburg' }, far = { ...c, city: 'Kiel' };
    const low = tripOf(w, withBiz(far, { travel: 'low' }), near);
    const normal = tripOf(w, withBiz(far, { travel: 'normal' }), near);
    const high = tripOf(w, withBiz(far, { travel: 'high' }), near);
    expect(low.overnight).toBe(false);
    expect(low.fatigue).toBeGreaterThan(0);
    expect(normal.overnight).toBe(true);
    expect(normal.fatigue).toBe(0);
    expect(high.flight).toBe(true);
    expect(low.cost).toBeLessThan(normal.cost);
    expect(tripOf(w, withBiz({ ...c, city: 'Landsberg' }, { travel: 'normal' }), near).cost).toBeLessThan(normal.cost);
  });
});

describe('Betrieb: Vorfälle und Sanktionen', () => {
  it('sparsame Security und schlechte Fanbetreuung → höhere Chance; Derby höher', () => {
    const c = playing(base)[0];
    expect(incidentChance(withBiz(c, { security: 'low' }), false, false, 0)).toBeGreaterThan(incidentChance(withBiz(c, { security: 'high' }), false, false, 0));
    expect(incidentChance(c, true, false, 0)).toBeGreaterThan(incidentChance(c, false, false, 0));
    expect(incidentChance(office(c, 'fans', 'high'), false, false, 0)).toBeLessThan(incidentChance(office(c, 'fans', 'low'), false, false, 0));
  });
  it('wiederholte schwere Vorfälle → Geisterspiel beim nächsten Heimspiel (keine Zuschauer)', () => {
    const w = clone(human60());
    const me = w.clubs.find(isHuman)!;
    const fx = fixturesOfClub(w, me.id).find((f) => f.home === me.id && f.stage === 'regular')!;
    w.clubs = w.clubs.map((c) => (c.id === me.id ? withBiz(c, { sanction: 'ghost' }) : c));
    const fc = homeGameForecast(w, fx, { gameDay: true });
    expect(fc.total).toBe(0);
    expect(fc.tickets).toBe(0);
    // Sanktion ist nach dem Spiel verbraucht
    const after = securityAfterGame(w, fx, fc);
    expect(bizOf(after.clubs.find((c) => c.id === me.id)!).sanction).toBeNull();
  });
  it('Vorfälle sind deterministisch und kosten eine Strafe', () => {
    const w = clone(human60());
    const me = w.clubs.find(isHuman)!;
    w.clubs = w.clubs.map((c) => (c.id === me.id ? withBiz(c, { security: 'low' }) : c));
    let hits = 0;
    for (const fx of compOf(w, me.id)!.fixtures.filter((f) => f.home === me.id).slice(0, 40)) {
      const a = securityAfterGame(w, fx, { derby: true, playoffs: true, away: 900, total: 5000 });
      const b = securityAfterGame(w, fx, { derby: true, playoffs: true, away: 900, total: 5000 });
      expect(JSON.stringify(a.clubs)).toBe(JSON.stringify(b.clubs));
      const c = a.clubs.find((x) => x.id === me.id)!;
      if (bizOf(c).incidents.length > bizOf(me).incidents.length) { hits++; expect(c.finances.balance).toBeLessThan(me.finances.balance); }
    }
    expect(hits).toBeGreaterThan(0);
  });
});

describe('Betrieb: Betreiberhalle', () => {
  const setup = (fill: number) => {
    const w = clone(aiSeason());
    const c0 = w.clubs.find((x) => x.matchplan && x.stadium.games.length >= 5)!;
    const c = { ...c0, venue: { ...c0.venue, ownership: 'operator' as const } };
    const games = c.stadium.games.map((g) => ({ ...g, attendance: { standing: Math.round(c.arena.seats!.standing * fill), seated: Math.round(c.arena.seats!.seated * fill), business: Math.round(c.arena.seats!.business * fill) } }));
    w.clubs = w.clubs.map((x) => (x.id === c.id ? { ...c, stadium: { ...c.stadium, games } } : x));
    return { w, c: w.clubs.find((x) => x.id === c.id)! };
  };
  it('Tribünen nur beantragen; Betreiber sagt bei halbleerer Halle ab, bei voller zu – baut, zahlt, Miete steigt', () => {
    const lo = setup(0.5);
    const o = venueOptions(lo.c).find((x) => !x.blocked && x.operatorOnly && x.key.startsWith('block:'))!;
    expect(orderVenueBuild(lo.w, lo.c.id, o.key, 'cash').error).toBeTruthy();
    expect(orderVenueBuild(lo.w, lo.c.id, o.key, 'operator').error).toBeTruthy();
    const hi = setup(1);
    const r = orderVenueBuild(hi.w, hi.c.id, o.key, 'operator');
    expect(r.error).toBeUndefined();
    const ordered = r.world.clubs.find((x) => x.id === hi.c.id)!;
    expect(ordered.finances.balance).toBe(hi.c.finances.balance);
    const done = finishVenueBuilds(r.world, '2099-01-01').clubs.find((x) => x.id === hi.c.id)!;
    expect(done.venue.operatorRent).toBe(Math.round(o.total * OPERATOR.RENT_SHARE));
    expect(done.arena.capacity).toBeGreaterThan(hi.c.arena.capacity);
  });
});

describe('Betrieb: KI, Eingaben, Spielstand', () => {
  it('KI: im Minus sparsam, Konzernverein mit Überschuss stark', () => {
    const c = playing(base).find((x) => x.profile === 'corporate') ?? playing(base)[0];
    const minus = aiBusinessChoice(c, 'minus');
    expect(minus.office.marketing).toBe('low');
    expect(minus.media).toBe('none');
    const rich = aiBusinessChoice({ ...c, profile: 'corporate' }, 'surplus');
    expect(rich.office.sales).toBe('high');
  });
  it('setBusiness ändert nur den eigenen Verein; Marketing auch im alten Feld', () => {
    const w = clone();
    const c = playing(w)[0];
    const out = setBusiness(w, c.id, { office: { marketing: 'high' }, travel: 'low' });
    const x = out.clubs.find((y) => y.id === c.id)!;
    expect(x.business.office.marketing).toBe('high');
    expect(x.business.office.sales).toBe(bizOf(c).office.sales);
    expect(x.business.travel).toBe('low');
    expect(x.investments.marketing).toBe('high');
    expect(out.clubs.filter((y) => y.id !== c.id)).toEqual(w.clubs.filter((y) => y.id !== c.id));
  });
  it('alter Spielstand: Marketing-Stufe wandert in die Abteilung', () => {
    const raw = clone() as unknown as Record<string, unknown>;
    raw.schemaVersion = 24;
    raw.clubs = (raw.clubs as Record<string, unknown>[]).map((c, i) => {
      const { business: _b, ...rest } = c as Record<string, unknown>;
      void _b;
      return i === 0 ? { ...rest, investments: { youth: 'normal', marketing: 'high' } } : rest;
    });
    const m = migrateWorld(raw) as { schemaVersion: number; clubs: { business?: { office: { marketing: string } } }[] };
    expect(m.schemaVersion).toBe(25);
    expect(m.clubs[0].business?.office.marketing).toBe('high');
  });
  it('gespielte Saison: neue Posten stehen im Monatsbuch', () => {
    const w = human60();
    const me = w.clubs.find(isHuman)!;
    const items = new Set(me.finances.ledger.flatMap((m) => Object.keys(m.items)));
    for (const k of ['sales', 'fancare', 'security', 'office', 'marketing']) expect(items.has(k), k).toBe(true);
  });
});

describe('Betrieb: Lizenzauflagen und Ligaumlage', () => {
  it('fehlende Mindeststufe: in der Frist keine Strafe, danach je Auflage', () => {
    const w = clone();
    const c0 = playing(w)[0];
    const lv = levelOfClub(w, c0.id);
    const c = { ...c0, venue: { ...c0.venue, facilities: { ...c0.venue.facilities, medical: 0 }, licenceUntil: w.season } };
    const short = venueShortfalls(c, 1);
    expect(short.some((x) => x.key === 'medical')).toBe(true);
    expect(licenceFine(c, 1, w.season)).toBe(0);
    expect(licenceFine(c, 1, w.season + 1)).toBe(short.length * ROOMS.LICENCE_FINE[1]);
    // im Monatsbuch als Lizenzposten
    const late = { ...c, venue: { ...c.venue, licenceUntil: w.season - 1 } };
    const fine = (ROOMS.LICENCE_FINE[lv] ?? 0) * venueShortfalls(late, lv).length;
    expect(fixedMonth(w, late).license - fixedMonth(w, c).license).toBeCloseTo(fine / 12, 0);
  });
  it('Ligaumlage: Liga 1 zahlt den höchsten Anteil, gebucht im Monatsbuch', () => {
    expect(CONFIG.COSTS.LEAGUE_LEVY[1]).toBeGreaterThan(CONFIG.COSTS.LEAGUE_LEVY[2]);
    const w = human60();
    const me = w.clubs.find(isHuman)!;
    expect(me.finances.ledger.some((m) => (m.items.levy ?? 0) < 0)).toBe(true);
  });
});
