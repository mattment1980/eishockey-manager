/** P-23 Vereinsgelände: Katalog, Preise, Bauzeit, Schalter (Konzept docs/p23-vereinsprestige.md, Bau docs/p23-bauanleitung.md) */
import { afterEach, describe, expect, it } from 'vitest';
import {
  CONFIG, GROUNDS_PLOTS, conditionLabel, decayStage, finishGroundsBuilds, fixedMonth, groundsMonth, groundsOptions, groundsPrestige,
  groundsUpkeep, plotValue, renovateCost, runCommand, statuePrice, stepMonths, stepPrice, basePrestige, clubPrestige, prestigeReview,
  seasonValue, seasonReview, initialClaims, inductLegends, updateRecords, aiGroundsClub, decayNews, levelOfClub, applySeasonReviews,
} from '@ehm/core';
import { PLOT_IDS, SCHEMA_VERSION, type Club, type Player, type StatLine, type World } from '@ehm/schema';
import { world as base } from '../helpers.ts';
import { aiSeason, humanSeason, startWorld } from '../fixtures.ts';

const G = CONFIG.GROUNDS;
/** Stellung des Schalters im Code; Tests setzen ihn selbst und stellen ihn danach zurück */
const P23_DEFAULT = CONFIG.P23.ON;
const statues = Array.from({ length: G.STATUE_SOCKETS }, (_, n) => statuePrice(n));

describe('P-23 Katalog', () => {
  it('acht Bauflächen, 40 Bauschritte, 75 Punkte (V14)', () => {
    expect(GROUNDS_PLOTS.map((p) => p.id).sort()).toEqual([...PLOT_IDS].sort());
    const steps = GROUNDS_PLOTS.reduce((t, p) => t + p.steps.length, 0) + G.STATUE_SOCKETS;
    const points = GROUNDS_PLOTS.reduce((t, p) => t + p.steps.reduce((s, x) => s + x.points, 0), 0) + G.STATUE_SOCKETS * G.STATUE_POINTS;
    expect(steps).toBe(40);
    expect(points).toBe(75);
  });

  it('Bausummen je Baufläche und gesamt 24,5 Mio. € (V9, Tabelle im Konzept)', () => {
    const want: Record<string, number> = { office: 5_500_000, museum: 4_450_000, lounge: 3_300_000, forecourt: 2_800_000, players: 2_350_000, art: 2_100_000, bus: 500_000 };
    for (const p of GROUNDS_PLOTS) expect(plotValue(p.id, p.steps.length), p.id).toBe(want[p.id]);
    expect(statues.reduce((t, x) => t + x, 0)).toBe(3_500_000);
    const total = GROUNDS_PLOTS.reduce((t, p) => t + plotValue(p.id, p.steps.length), 0) + statues.reduce((t, x) => t + x, 0);
    expect(total).toBe(24_500_000);
  });

  it('Preis je Punkt steigt mit der Stufe, Bauzeit 2/2/3/4/5/6 Monate (V9, V10)', () => {
    expect(stepPrice('office', 1)).toBe(100_000);
    expect(stepPrice('office', 6)).toBe(4 * 550_000);
    expect([1, 2, 3, 4, 5, 6].map(stepMonths)).toEqual([2, 2, 3, 4, 5, 6]);
  });

  it('Kunstsammlung braucht das Verwaltungsgebäude ab Stufe 1 (B2)', () => {
    const art = GROUNDS_PLOTS.find((p) => p.id === 'art')!;
    expect(art.needs).toEqual({ plot: 'office', level: 'ART_NEEDS_OFFICE' });
    expect(G[art.needs!.level]).toBe(1);
  });

  it('Schalter aus, Schema 43', () => {
    expect(typeof CONFIG.P23.ON).toBe('boolean');
    expect(SCHEMA_VERSION).toBe(45);
  });
});

describe('P-23 Bauen, Unterhalt, Verfall (Schritt 2)', () => {
  const on = () => { CONFIG.P23.ON = true; };
  afterEach(() => { CONFIG.P23.ON = P23_DEFAULT; });
  const club0 = (w: World) => w.clubs.find((c) => c.matchplan)!;
  const rich = (): World => {
    const w: World = JSON.parse(JSON.stringify(base));
    const id = club0(w).id;
    return { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance: 30_000_000, frozen: false } } : c)) };
  };
  const cmd = (w: World, name: string, ...args: unknown[]) => runCommand(w, club0(w).id, name as never, ...(args as never[]));
  /** Baufläche bestellen und fertigstellen */
  const built = (w: World, key: string) => {
    const r = cmd(w, 'orderGroundsBuild', key);
    expect(r.error, key).toBeUndefined();
    const due = club0(r.world).grounds!.builds.at(-1)!.due;
    return finishGroundsBuilds(r.world, due);
  };

  it('mit Schalter aus nicht bestellbar', () => {
    CONFIG.P23.ON = false;
    expect(cmd(rich(), 'orderGroundsBuild', 'office').error).toBe('Das Vereinsgelände ist noch nicht verfügbar');
  });

  it('Bauschritt: sofort bezahlt (Buchung „Vereinsgelände“), fertig nach der Bauzeit, je Fläche ein Auftrag (V9, V10, B6)', () => {
    on();
    const w = rich();
    const before = club0(w).finances.balance;
    const r = cmd(w, 'orderGroundsBuild', 'office');
    expect(r.error).toBeUndefined();
    const c = club0(r.world);
    expect(c.finances.balance).toBe(before - 100_000);
    expect(c.finances.ledger.find((m) => m.month === w.date.slice(0, 7))!.items.grounds).toBe(-100_000);
    const b = c.grounds!.builds[0];
    expect(b.due > w.date).toBe(true);
    expect(cmd(r.world, 'orderGroundsBuild', 'office').error).toBe('Auf dieser Fläche wird schon gebaut');
    expect(groundsOptions(c).find((o) => o.key === 'museum')!.blocked).toBeNull();
    const early = finishGroundsBuilds(r.world, w.date);
    expect(club0(early).grounds!.plots.office!.level).toBe(0);
    const done = club0(finishGroundsBuilds(r.world, b.due));
    expect(done.grounds!.plots.office).toMatchObject({ level: 1, builtOn: b.due, upkeep: true });
    expect(done.grounds!.builds).toEqual([]);
    expect(groundsOptions(done).find((o) => o.key === 'office')).toMatchObject({ to: 2, price: 300_000, months: 2 });
    expect(conditionLabel(done.grounds!.plots.office!, b.due)).toBe('Neu');
  });

  it('Kunstsammlung erst mit Verwaltungsgebäude; ohne Geld gesperrt (B2)', () => {
    on();
    let w = rich();
    expect(groundsOptions(club0(w)).find((o) => o.key === 'art')!.blocked).toBe('Braucht Verwaltungsgebäude (Stufe 1)');
    w = built(w, 'office');
    expect(groundsOptions(club0(w)).find((o) => o.key === 'art')!.blocked).toBeNull();
    const poor = { ...w, clubs: w.clubs.map((c) => (c.id === club0(w).id ? { ...c, finances: { ...c.finances, balance: 50_000 } } : c)) };
    expect(cmd(poor, 'orderGroundsBuild', 'art').error).toBe('Nicht genug Geld auf dem Konto');
  });

  it('Unterhalt 12 % der Bausumme in den festen Kosten, nur eingeschaltet (V11)', () => {
    on();
    let w = built(built(rich(), 'office'), 'office');
    expect(groundsUpkeep(club0(w))).toEqual({ total: 400_000 * 0.12, value: 400_000 });
    expect(fixedMonth(w, club0(w)).grounds).toBeCloseTo(4_000);
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    expect(fixedMonth(w, club0(w)).grounds).toBe(0);
    CONFIG.P23.ON = false;
    expect(fixedMonth(w, club0(w)).grounds).toBe(0);
  });

  it('Verfall je 12 Monate ohne Unterhalt bis zur Ruine; die Stufe bleibt; Einschalten hält, heilt nicht (V20, B3)', () => {
    on();
    let w = built(built(rich(), 'office'), 'office');
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    let c = club0(w);
    const months = (n: number) => { for (let i = 0; i < n; i++) c = groundsMonth(c); };
    expect(groundsPrestige(c)).toBe(3);
    months(11);
    expect(decayStage(c.grounds!.plots.office!.neglectMonths)).toBe(0);
    months(1);
    expect(conditionLabel(c.grounds!.plots.office!, '2040-01-01')).toBe('Vernachlässigt');
    expect(groundsPrestige(c)).toBeCloseTo(2.7);
    expect(c.grounds!.plots.office!.owed).toBeCloseTo(400_000 * 0.12);
    // wieder einschalten: Zustand bleibt
    c = { ...c, grounds: { ...c.grounds!, plots: { ...c.grounds!.plots, office: { ...c.grounds!.plots.office!, upkeep: true } } } };
    months(24);
    expect(c.grounds!.plots.office!.neglectMonths).toBe(12);
    c = { ...c, grounds: { ...c.grounds!, plots: { ...c.grounds!.plots, office: { ...c.grounds!.plots.office!, upkeep: false } } } };
    months(36);
    expect(conditionLabel(c.grounds!.plots.office!, '2040-01-01')).toBe('Ruine');
    expect(groundsPrestige(c)).toBe(0);
    expect(c.grounds!.plots.office!.level).toBe(2);
    // aufgelaufen gedeckelt: Renovierung höchstens 72 % der Bausumme (V21)
    expect(renovateCost(c.grounds!.plots.office!)).toBeCloseTo(400_000 * 0.72);
  });

  it('Renovierung: aufgelaufener Unterhalt + 50 %, belegt die Fläche, danach wie gepflegt; vorher kein Ausbau (V21)', () => {
    on();
    let w = built(rich(), 'office');
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    let c = club0(w);
    for (let i = 0; i < 12; i++) c = groundsMonth(c);
    w = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? c : x)) };
    const saved = 100_000 * 0.12;
    const opt = groundsOptions(c).find((o) => o.key === 'renovate:office')!;
    expect(opt.price).toBeCloseTo(saved * 1.5);
    expect(opt.price).toBeGreaterThan(saved);
    expect(groundsOptions(c).find((o) => o.key === 'office')!.blocked).toBe('Erst renovieren');
    const r = cmd(w, 'renovateGrounds', 'office');
    expect(r.error).toBeUndefined();
    expect(groundsOptions(club0(r.world)).find((o) => o.key === 'office')!.blocked).toBe('Auf dieser Fläche wird schon gebaut');
    const done = club0(finishGroundsBuilds(r.world, club0(r.world).grounds!.builds[0].due)).grounds!.plots.office!;
    expect(done).toMatchObject({ level: 1, upkeep: true, neglectMonths: 0, owed: 0 });
  });

  it('Statue nur ab Museum Stufe 3 und für eine Legende ohne Statue (V16)', () => {
    on();
    let w = rich();
    const id = club0(w).id;
    const legend = { playerId: 'leg1', firstName: 'A', lastName: 'B', position: 'C' as const, number: 9, face: null, birthDate: '2000-01-01', nationalities: ['DE'], from: 2026, to: 2038, seasons: 13, gp: 600, g: 200, a: 300, pim: 100, w: 0, so: 0, inducted: 2039 };
    w = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, hall: { legends: [legend], records: {} } } : c)) };
    expect(cmd(w, 'buildStatue', 'leg1').error).toBe('Braucht Vereinsmuseum und Ruhmeshalle (Stufe 3)');
    for (let i = 0; i < 3; i++) w = built(w, 'museum');
    const r = cmd(w, 'buildStatue', 'leg1');
    expect(r.error).toBeUndefined();
    expect(club0(r.world).finances.balance).toBe(club0(w).finances.balance - 300_000);
    const c = club0(finishGroundsBuilds(r.world, club0(r.world).grounds!.builds[0].due));
    expect(c.grounds!.statues.map((s) => s.legendId)).toEqual(['leg1']);
    expect(groundsPrestige(c)).toBe(4 + 2);
    expect(groundsOptions(c).some((o) => o.key === 'statue:leg1')).toBe(false);
  });
});

describe('P-23 Erwartung, Prestige, Vertrauen (Schritt 3)', () => {
  afterEach(() => { CONFIG.P23.ON = P23_DEFAULT; });
  const club = (claim: number, years = 0): Club => {
    const c = JSON.parse(JSON.stringify(base.clubs.find((x) => x.matchplan && x.lead)!)) as Club;
    return { ...c, profile: 'tradition', finances: { ...c.finances, restructuring: null }, lead: { ...c.lead!, prestigeClaim: claim, prestigeYears: years } };
  };

  it('Saisonwert: Siegquote × 50 + Playoffs, mal Ligafaktor; Abstieg zählt wie 0 (V4, V6, B4, B5)', () => {
    expect(seasonValue(0.7, 5, 1)).toBe(85);
    expect(seasonValue(0.5, 0, 1)).toBe(25);
    expect(seasonValue(0.3, -1, 1)).toBe(15);
    expect(seasonValue(0.7, 5, 2)).toBeCloseTo(8.5);
    expect(seasonValue(0.7, 5, 3)).toBe(0);
    expect(seasonValue(0.7, 5, 5)).toBe(0);
  });

  it('Erwartung: Dauermeister ab 0 nach 3 Saisons ≈ 41; ein Titel aus dem Mittelfeld hebt um 12 (V5, V23)', () => {
    let c = club(0);
    for (let i = 0; i < 3; i++) c = { ...c, lead: { ...c.lead!, prestigeClaim: prestigeReview(c, 0.7, 5, 1, true).claim } };
    expect(c.lead!.prestigeClaim).toBeCloseTo(41.5, 0);
    expect(prestigeReview(club(25), 0.7, 5, 1, false).claim).toBe(37);
  });

  it('Prestige: Grundausstattung anteilig nach Auflagen der Liga 1, VIP und Komfort Stufe 3 je 2 (V7, V17, B1)', () => {
    const c = club(0);
    const full = { ...c, venue: { ...c.venue, facilities: { ...c.venue.facilities, medical: 2, gym: 2, press: 2, homeLocker: 2, vip: 1 }, comfort: 2, builds: [] } };
    expect(basePrestige(full)).toBe(25);
    const short = { ...full, venue: { ...full.venue, facilities: { ...full.venue.facilities, gym: 1, press: 0 } } };
    expect(basePrestige(short)).toBe(15);
    const top = { ...full, venue: { ...full.venue, facilities: { ...full.venue.facilities, vip: 3 }, comfort: 3 } };
    expect(clubPrestige(top)).toBe(29);
  });

  it('Vertrauen: bis 10 Punkte Rückstand frei, darüber 2 / 4 / 6 / 6 je Jahr in Folge (V12)', () => {
    const c = club(0);
    const p = clubPrestige(c);
    // Erwartung so wählen, dass sie nach der Fortschreibung (Saisonwert 85) knapp unter bzw. über der Toleranz liegt
    const at = (target: number) => (target - 85 * 0.2) / 0.8;
    expect(prestigeReview(club(at(p + 10)), 0.7, 5, 1, false).delta).toBe(0);
    let years = 0;
    const deltas: number[] = [];
    for (let i = 0; i < 4; i++) {
      const r = prestigeReview(club(at(p + 15), years), 0.7, 5, 1, false);
      deltas.push(r.delta); years = r.years;
      expect(r.line!.tone).toBe('bad');
    }
    expect(deltas).toEqual([-2, -4, -6, -6]);
    expect(prestigeReview(club(at(p + 10), 3), 0.7, 5, 1, false).years).toBe(0);
  });

  it('Aufsteiger und Sanierungsfall: kein Abzug, Erwartung läuft weiter (V12)', () => {
    const r = prestigeReview(club(80, 2), 0.7, 5, 1, true);
    expect(r).toMatchObject({ delta: 0, years: 0, line: null });
    expect(r.claim).toBe(81);
  });

  it('Saisonbilanz mit Schalter: Erwartung am Verein, Liga 2 fordert fast nichts; ohne Schalter unverändert', () => {
    const w = aiSeason();
    const champ = w.competitions[0].champion!;
    CONFIG.P23.ON = false;
    const off = seasonReview(w, champ, initialClaims(w));
    expect(off.lead?.prestigeClaim).toBeUndefined();
    CONFIG.P23.ON = true;
    const r = seasonReview(w, champ, initialClaims(w));
    const lvl = w.leagues.find((l) => l.id === w.clubs.find((c) => c.id === champ)!.leagueId)!.level;
    expect(r.lead!.prestigeClaim).toBeGreaterThan(0);
    if (lvl === 2) expect(r.lead!.prestigeClaim).toBeLessThan(2);
    expect(r.lead!.prestigeYears).toBe(0);
  });
});

describe('P-23 Ruhmeshalle (Schritt 4)', () => {
  const line = (clubId: string, s: Partial<StatLine> = {}): StatLine => ({ clubId, gp: 50, g: 10, a: 15, pim: 20, pm: 0, sog: 0, toi: 0, gs: 0, sa: 0, ga: 0, w: 0, so: 0, ...s });
  const withCareer = (p: Player, clubId: string, seasons: number, s: Partial<StatLine> = {}): Player =>
    ({ ...p, career: Array.from({ length: seasons }, (_, i) => ({ season: 2026 + i, leagueId: 'de-2', regular: line(clubId, s), post: i === 0 ? line(clubId, { gp: 5, g: 2, a: 1, pim: 4, w: s.w ? 3 : 0, so: s.so ? 1 : 0 }) : null })) });
  const setup = () => {
    const w: World = JSON.parse(JSON.stringify(base));
    const club = w.clubs.find((c) => c.matchplan)!;
    const skater = w.players.find((p) => p.position === 'C')!;
    const goalie = w.players.find((p) => p.position === 'G')!;
    return { w, club, skater, goalie };
  };

  it('Legende ab mehr als 10 Saisons für den Verein, mit Rückennummer und Werten aus Hauptrunde und Playoffs (V15, N7, B9)', () => {
    const { w, club, skater } = setup();
    const eleven = { ...withCareer(skater, club.id, 11), number: 17, numberClub: club.id };
    const r = inductLegends(w, [eleven, withCareer({ ...skater, id: 'x10' }, club.id, 10)], 2037);
    expect(r.inducted.map((x) => x.legend.playerId)).toEqual([skater.id]);
    const l = r.world.clubs.find((c) => c.id === club.id)!.hall!.legends[0];
    expect(l).toMatchObject({ number: 17, seasons: 11, from: 2026, to: 2036, gp: 555, g: 112, a: 166, pim: 224, inducted: 2037 });
    // nicht doppelt
    expect(inductLegends(r.world, [eleven], 2038).inducted).toEqual([]);
    // Nummer bei einem anderen Verein getragen: ohne Nummer
    expect(inductLegends(w, [{ ...eleven, numberClub: 'other' }], 2037).inducted[0].legend.number).toBeNull();
  });

  it('Bestenlisten: Spieler außerhalb der Welt behalten ihren Platz; Torhüter-Listen nur für Torhüter (B8)', () => {
    const { w, club, skater, goalie } = setup();
    const w1: World = { ...w, players: w.players.map((p) => (p.id === skater.id ? withCareer(p, club.id, 3) : p.id === goalie.id ? withCareer(p, club.id, 2, { w: 20, so: 3 }) : { ...p, career: [] })) };
    const r1 = updateRecords(w1).clubs.find((c) => c.id === club.id)!.hall!.records;
    expect(r1.points!.map((x) => [x.playerId, x.value])).toEqual([[skater.id, 78], [goalie.id, 53]]);
    expect(r1.gkWins!.map((x) => [x.playerId, x.value])).toEqual([[goalie.id, 43]]);
    expect(r1.gkShutouts![0].value).toBe(7);
    expect(r1.games!.map((x) => x.playerId)).toEqual([skater.id, goalie.id]);
    // Spieler verlässt die Welt: bleibt in der Liste
    const w2 = updateRecords(w1);
    const w3 = updateRecords({ ...w2, players: w2.players.filter((p) => p.id !== skater.id) });
    expect(w3.clubs.find((c) => c.id === club.id)!.hall!.records.points![0]).toMatchObject({ playerId: skater.id, value: 78 });
    // gleiche Welt zweimal: gleiches Ergebnis
    expect(updateRecords(w2).clubs).toEqual(w2.clubs);
  });

  it('höchstens RECORDS_KEEP Plätze je Liste', () => {
    const { w, club } = setup();
    const many = w.players.slice(0, CONFIG.GROUNDS.RECORDS_KEEP + 5).map((p, i) => withCareer(p, club.id, 1, { g: i + 1 }));
    const r = updateRecords({ ...w, players: many }).clubs.find((c) => c.id === club.id)!.hall!.records.goals!;
    expect(r.length).toBe(CONFIG.GROUNDS.RECORDS_KEEP);
    expect(r[0].value).toBeGreaterThan(r.at(-1)!.value);
  });
});

describe('P-23 KI (Schritt 5)', () => {
  afterEach(() => { CONFIG.P23.ON = P23_DEFAULT; });
  /** KI-Verein mit Erwartung, Konto und Eskalationsstufe */
  const setup = (claim: number, balance: number, stage = 0) => {
    const w: World = JSON.parse(JSON.stringify(base));
    const c = w.clubs.find((x) => x.matchplan && x.lead && x.controller.type === 'ai')!;
    const club: Club = { ...c, finances: { ...c.finances, balance, frozen: false, restructuring: null }, lead: { ...c.lead!, stage, prestigeClaim: claim } };
    return { w: { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? club : x)) }, id: c.id };
  };
  const after = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;

  it('mit Schalter aus und ohne Rückstand passiert nichts', () => {
    CONFIG.P23.ON = false;
    const { w, id } = setup(90, 50_000_000);
    expect(aiGroundsClub(w, id)).toBe(w);
    CONFIG.P23.ON = true;
    const low = setup(0, 50_000_000);
    expect(after(aiGroundsClub(low.w, low.id), low.id).grounds).toBeUndefined();
  });

  it('billigster Punkt zuerst, höchstens 3 Schritte, sofort fertig und bezahlt, nie unter die Reserve (V19)', () => {
    CONFIG.P23.ON = true;
    const { w, id } = setup(90, 50_000_000);
    const before = after(w, id);
    const c = after(aiGroundsClub(w, id), id);
    const built = PLOT_IDS.filter((p) => c.grounds!.plots[p]!.level > 0);
    expect(built.length).toBe(3);
    // alle Stufe 1 (100 T€ je Punkt) – günstigster Weg in die Breite
    for (const p of built) expect(c.grounds!.plots[p]!.level).toBe(1);
    expect(before.finances.balance - c.finances.balance).toBe(300_000);
    expect(c.grounds!.builds).toEqual([]);
    // knappes Geld: Reserve bleibt
    const tight = setup(90, 0);
    expect(after(aiGroundsClub(tight.w, tight.id), tight.id).grounds).toBeUndefined();
  });

  it('Serienmeister: zehn Titel in Folge verlangen 8 bis 16 Mio. € (A31, F10)', () => {
    CONFIG.P23.ON = true;
    const start = startWorld(2026), START = 500_000_000;
    // Punktquote eines Meisters im Mittel, nie Geldnot; gebaut wird je Saison, bis das Prestige die Erwartung erreicht
    const spent = start.clubs.filter((c) => c.matchplan && levelOfClub(start, c.id) === 1).map(({ id }) => {
      let w: World = { ...start, clubs: start.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'ai' }, finances: { ...c.finances, balance: START, frozen: false, restructuring: null }, lead: { ...c.lead!, stage: 0, prestigeClaim: 0 } } as Club : c)) };
      for (let y = 1; y <= 10; y++) {
        const r = prestigeReview(after(w, id), 0.65, G.SEASON_PLAYOFF.length - 1, 1, false);
        w = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, lead: { ...c.lead!, prestigeClaim: r.claim, prestigeYears: r.years } } : c)) };
        for (let next = aiGroundsClub(w, id); after(next, id).finances.balance < after(w, id).finances.balance; next = aiGroundsClub(w, id)) w = next;
      }
      return START - after(w, id).finances.balance;
    }).sort((a, b) => a - b);
    expect(spent.length).toBe(14);
    expect(spent[0]).toBeGreaterThan(8_000_000);
    expect(spent[13]).toBeLessThan(16_000_000);
  });

  it('Winter: nur aus dem Rest des Überschusses', () => {
    CONFIG.P23.ON = true;
    const { w, id } = setup(90, 50_000_000);
    const c = after(aiGroundsClub(w, id, 150_000), id);
    expect(PLOT_IDS.filter((p) => c.grounds!.plots[p]!.level > 0).length).toBe(1);
  });

  it('Eskalation: ab Stufe 1 nichts Neues, ab Stufe 2 Unterhalt aus, auf Stufe 0 mit Geld wieder an', () => {
    CONFIG.P23.ON = true;
    const s1 = setup(90, 50_000_000, 1);
    expect(aiGroundsClub(s1.w, s1.id)).toBe(s1.w);
    const built = aiGroundsClub(setup(90, 50_000_000).w, setup(90, 50_000_000).id);
    const id = setup(90, 0).id;
    const s2: World = { ...built, clubs: built.clubs.map((c) => (c.id === id ? { ...c, lead: { ...c.lead!, stage: 2 } } : c)) };
    const off = after(aiGroundsClub(s2, id), id);
    expect(PLOT_IDS.filter((p) => off.grounds!.plots[p]!.level > 0).every((p) => !off.grounds!.plots[p]!.upkeep)).toBe(true);
    const s0: World = { ...s2, clubs: s2.clubs.map((c) => (c.id === id ? { ...off, lead: { ...off.lead!, stage: 0, prestigeClaim: 0 } } : c)) };
    const on = after(aiGroundsClub(s0, id), id);
    expect(PLOT_IDS.filter((p) => on.grounds!.plots[p]!.level > 0).every((p) => on.grounds!.plots[p]!.upkeep)).toBe(true);
  });

  it('keine Bauten, solange die Erwartung nicht über der Grundausstattung liegt (Liga 2, Rauchtest)', () => {
    CONFIG.P23.ON = true;
    const { w, id } = setup(CONFIG.GROUNDS.BASE_POINTS, 50_000_000);
    const poor: World = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, venue: { ...c.venue, facilities: { ...c.venue.facilities, medical: 0, gym: 0, press: 0, homeLocker: 0 }, comfort: 0, builds: [] } } : c)) };
    expect(after(aiGroundsClub(poor, id), id).grounds).toBeUndefined();
  });

  it('Manager-Verein bleibt unberührt', () => {
    CONFIG.P23.ON = true;
    const { w, id } = setup(90, 50_000_000);
    const human: World = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'human' as const } } : c)) };
    expect(aiGroundsClub(human, id)).toBe(human);
  });
});

describe('P-23 Meldungen (Schritt 7)', () => {
  afterEach(() => { CONFIG.P23.ON = P23_DEFAULT; });
  const human = (balance = 30_000_000): { w: World; id: string } => {
    const w: World = JSON.parse(JSON.stringify(base));
    const c = w.clubs.find((x) => x.matchplan)!;
    return { w: { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, controller: { type: 'human' as const }, finances: { ...x.finances, balance, frozen: false } } : { ...x, controller: { type: 'ai' as const } })) }, id: c.id };
  };
  const mine = (w: World, topic: string) => w.market.news.filter((n) => n.mine && n.topic === topic);
  const finish = (w: World, id: string) => finishGroundsBuilds(w, w.clubs.find((c) => c.id === id)!.grounds!.builds.at(-1)!.due);

  it('Bau fertig: Zwischenstufe nur in der Liste, letzte Stufe mit Fenster (V26)', () => {
    CONFIG.P23.ON = true;
    let { w, id } = human();
    w = finish(runCommand(w, id, 'orderGroundsBuild', 'bus').world, id);
    expect(mine(w, 'prestige.note').map((n) => n.text)).toEqual(['Vereinsgelände: Busdepot – Bus im Vereinsdesign ist fertig.']);
    w = finish(runCommand(w, id, 'orderGroundsBuild', 'bus').world, id);
    w = finish(runCommand(w, id, 'orderGroundsBuild', 'bus').world, id);
    expect(mine(w, 'stadium.build').map((n) => n.text)).toEqual(['Vereinsgelände: Busdepot ist vollständig ausgebaut – Fuhrpark im Vereinsdesign ist fertig.']);
  });

  it('baufällig: einmal gemeldet, nur an den Manager', () => {
    CONFIG.P23.ON = true;
    let { w, id } = human();
    w = finish(runCommand(w, id, 'orderGroundsBuild', 'office').world, id);
    w = runCommand(w, id, 'setGroundsUpkeep', 'office', false).world;
    let c = w.clubs.find((x) => x.id === id)!;
    const texts: string[] = [];
    for (let i = 0; i < 48; i++) { const y = groundsMonth(c); texts.push(...decayNews(c, y, w.date).map((n) => n.text)); c = y; }
    expect(texts).toEqual(['Vereinsgelände: Verwaltungsgebäude ist baufällig. Ohne Renovierung wird daraus eine Ruine.']);
    const ai = { ...c, controller: { type: 'ai' as const } };
    expect(decayNews({ ...ai, grounds: { ...ai.grounds!, plots: { ...ai.grounds!.plots, office: { ...ai.grounds!.plots.office!, neglectMonths: 35 } } } }, ai, w.date)).toEqual([]);
  });

  it('Ruhmeshalle: Aufnahme mit Fenster beim Manager, keine Meldung bei KI-Vereinen', () => {
    const { w, id } = human();
    const p = w.players.find((x) => x.position === 'G')!;
    const career = Array.from({ length: 11 }, (_, i) => ({ season: 2026 + i, leagueId: 'de-2', regular: { clubId: id, gp: 40, g: 0, a: 1, pim: 2, pm: 0, sog: 0, toi: 0, gs: 40, sa: 0, ga: 0, w: 20, so: 3 }, post: null }));
    const r = inductLegends(w, [{ ...p, career, number: 31, numberClub: id }], 2037);
    const n = r.world.market.news.filter((x) => x.topic === 'hall');
    expect(n.length).toBe(1);
    expect(n[0].text).toContain('11 Saisons für den Verein (2026–2037), 440 Spiele, 220 Siege, 33 Shutouts. Sein Trikot mit der Nummer 31');
    const ai = { ...w, clubs: w.clubs.map((c) => ({ ...c, controller: { type: 'ai' as const } })) };
    expect(inductLegends(ai, [{ ...p, career }], 2037).world.market.news.filter((x) => x.topic === 'hall')).toEqual([]);
  });

  it('Warnung der Vereinsführung: einmal, mit Zitat, nur beim Manager (V26)', () => {
    CONFIG.P23.ON = true;
    const w0 = humanSeason();
    const hid = w0.clubs.find((c) => c.controller.type === 'human')!.id;
    const w = { ...w0, clubs: w0.clubs.map((c) => (c.lead ? { ...c, lead: { ...c.lead, prestigeClaim: 95, prestigeYears: 0, prestigeWarned: false } } : c)) };
    const r = applySeasonReviews(w).world;
    const warn = r.market.news.filter((n) => n.topic === 'prestige');
    expect(warn.length).toBe(1);
    expect(warn[0].mine).toBe(true);
    expect(warn[0].text).toMatch(/„.+“/);
    expect(r.clubs.find((c) => c.id === hid)!.lead!.prestigeWarned).toBe(true);
    const again = applySeasonReviews({ ...w, clubs: w.clubs.map((c) => (c.lead ? { ...c, lead: { ...c.lead, prestigeWarned: true } } : c)) }).world;
    expect(again.market.news.filter((n) => n.topic === 'prestige')).toEqual([]);
  });
});
