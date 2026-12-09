/** Tests: P-09 KI-Vereinsführung (Konzept K-14) – Schalter alt/neu je Baustein; Baustein 0: B-10, E38 (Abstiegsklausel), E36 (Nachverhandlung) */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import type { Terms, World } from '@ehm/schema';
import * as core from '@ehm/core';
import { CONFIG, aiYouthDecisions, clauseValue, leagueOutlook, summerOf, OFFSEASON_PHASES } from '@ehm/core';
import { runCommand, advanceOffseason, offseasonPhase } from '@ehm/data';
import { world } from './helpers.ts';
import { humanSeason } from './fixtures.ts';

afterEach(() => { for (const k of Object.keys(CONFIG.P09) as (keyof typeof CONFIG.P09)[]) CONFIG.P09[k] = true; });

/** Offenes Talent eines Vereins (nach der Akademie, ohne Vertrag) mit hohem Potenzial */
function withTalent(w: World, clubId: string): { w: World; id: string } {
  const p = w.players.find((x) => !x.contract && !x.youth)!;
  return { id: p.id, w: { ...w, players: w.players.map((x) => (x.id === p.id ? { ...x, youthClub: clubId, hidden: { ...x.hidden, potential: 150 } } : x)) } };
}

describe('P-09 Schalter', () => {
  it('jeder Schalter steht auf dem Zweig auf „neu“; p09AllOld stellt alle auf „alt“', () => {
    for (const v of Object.values(CONFIG.P09)) expect(v).toBe(true);
    CONFIG.p09AllOld();
    for (const v of Object.values(CONFIG.P09)) expect(v).toBe(false);
  });
});

describe('Baustein 0: B-10 Eigengewächse behalten ihren Ausbildungsverein', () => {
  const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;

  it('KI übernimmt ein Talent: Vertrag beim eigenen Verein, Ausbildungsverein bleibt vermerkt', () => {
    const { w, id } = withTalent(world, ai.id);
    const p = aiYouthDecisions(w, ai.id).players.find((x) => x.id === id)!;
    expect(p.contract?.clubId).toBe(ai.id);
    expect(p.youthClub).toBe(ai.id);
  });

  it('Befehl signYouth des Managers: Ausbildungsverein bleibt vermerkt, zählt für den Eigengewächs-Rabatt', () => {
    const { w, id } = withTalent(world, ai.id);
    const r = runCommand(w, ai.id, 'signYouth', id);
    expect(r.error).toBeFalsy();
    const p = r.world.players.find((x) => x.id === id)!;
    expect(p.youthClub).toBe(ai.id);
    expect(core.homegrownDiscount(r.world, p, ai.id)).toBeGreaterThan(0);
  });

  it('Schalter „alt“: Status geht wie in der Baseline verloren', () => {
    CONFIG.P09.B0 = false;
    const { w, id } = withTalent(world, ai.id);
    expect(aiYouthDecisions(w, ai.id).players.find((x) => x.id === id)!.youthClub).toBeNull();
  });
});

describe('Baustein 0: E38 Abstiegsklausel nur nach Abstiegsrisiko', () => {
  beforeEach(() => { CONFIG.P09.B5 = false; }); // Altersfaktor (Baustein 5) hier ausgeblendet
  const club = world.clubs.find((c) => c.matchplan)!;
  const p = world.players.find((x) => !x.contract)!;
  const terms = (relegation: boolean): Terms => ({
    salary: 50_000, years: 2, role: 'regular', perks: { housing: 0, car: 0, flights: 0, family: 0, extras: 0 }, bonus: { perPoint: 0, playoffs: 0 },
    clauses: { exit: false, relegation, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [],
  });

  it('Wert = Faktor × Abstiegsrisiko, ohne festen Grundwert', () => {
    const v = clauseValue(world, p, club.id, terms(true)) - clauseValue(world, p, club.id, terms(false));
    expect(v).toBeCloseTo(CONFIG.UTILITY.RELEGATION_PER_RISK * leagueOutlook(world, club.id).down, 10);
  });

  it('Schalter „alt“: Grundwert kommt dazu', () => {
    CONFIG.P09.B0 = false;
    const v = clauseValue(world, p, club.id, terms(true)) - clauseValue(world, p, club.id, terms(false));
    expect(v).toBeCloseTo(CONFIG.UTILITY.RELEGATION_BASE + CONFIG.UTILITY.RELEGATION_PER_RISK * leagueOutlook(world, club.id).down, 10);
  });
});

describe('Baustein 0: E36 Nachverhandlung beim Vorstand ohne Zuschuss', () => {
  const base = humanSeason();
  const me = base.clubs[0].id;
  const toPhase = (w: World, id: string) => { while (offseasonPhase(w) !== null && OFFSEASON_PHASES[offseasonPhase(w)!].id !== id) w = advanceOffseason(w); return w; };
  const review = toPhase(base, 'review');
  const ready = core.choosePackage({ ...review, clubs: review.clubs.map((c) => (c.id === me ? { ...c, boardConfidence: 100 } : c)) }, me, 'steady');

  /** Erste Saisonnummer, in der die Nachverhandlung gelingt (Zufall hängt an Saison und Verein) */
  function won(): World {
    for (let s = 0; s < 40; s++) {
      const w = core.negotiateBoard({ ...ready, season: ready.season + s }, me);
      if (summerOf(w, me).board.negotiated === 'won') return w;
    }
    throw new Error('keine gewonnene Nachverhandlung gefunden');
  }

  it('gewonnen: 5 % mehr Rahmen, kein Geld der Gesellschafter', () => {
    const b = summerOf(won(), me).board;
    expect(b.salaryFactor).toBeCloseTo(1.05, 5);
    expect(b.grant).toBe(0);
  });

  it('Schalter „alt“: Gesellschafter legen 5 % des Rahmens dazu', () => {
    CONFIG.P09.B0 = false;
    expect(summerOf(won(), me).board.grant).toBeGreaterThan(0);
  });
});

describe('Baustein 1: Ticketpreise einmal je Saison (E26, E39)', () => {
  const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
  const seats = core.seatsOf(ai);
  /** KI-Verein mit Preisen und Hauptrunden-Heimspielen, Auslastung je Bereich `fill` */
  const withGames = (fill: number, priceFactor = 1) => {
    const ref = core.refPrices(ai, core.levelOfClub(world, ai.id));
    const g = { fixtureId: 'x', date: world.date, opponent: 'y', playoffs: false, derby: false, away: 0, turnedAway: 0, free: 0, atmosphere: 50,
      attendance: { standing: seats.standing * fill, seated: seats.seated * fill, business: seats.business * fill }, demand: { standing: 0, seated: 0, business: 0 } };
    return { ...ai, stadium: { ...ai.stadium, prices: { standing: core.roundPrice(ref.standing * priceFactor), seated: core.roundPrice(ref.seated * priceFactor), business: core.roundPrice(ref.business * priceFactor) }, games: [g, { ...g, fixtureId: 'z' }] } } as typeof ai;
  };
  const step = (fill: number, f = 1) => { const c = withGames(fill, f); return { before: core.pricesOf(c), after: core.pricesOf(core.seasonPriceStep(world, c)) }; };

  it('volle Halle: ein Schritt hoch; schwache Auslastung: ein Schritt runter; dazwischen bleibt der Preis', () => {
    const up = step(0.97, 0.9), down = step(0.6), mid = step(0.85);
    expect(up.after.seated).toBeCloseTo(core.roundPrice(up.before.seated * (1 + CONFIG.PRICE_SEASON.STEP)), 5);
    expect(down.after.seated).toBeLessThan(down.before.seated);
    expect(mid.after).toEqual(mid.before);
  });

  it('Obergrenze nach Preishaltung', () => {
    const ref = core.refPrices(ai, core.levelOfClub(world, ai.id));
    const cap = CONFIG.PRICE_SEASON.CAP[CONFIG.ST.AI_STRATEGY[ai.profile]];
    expect(step(1, 1.5).after.seated).toBeLessThanOrEqual(core.roundPrice(ref.seated * cap) + 0.5);
  });

  it('keine Monatsanpassung in der Saison', () => {
    const w = { ...world, clubs: world.clubs.map((c) => (c.id === ai.id ? withGames(1, 0.8) : c)) };
    expect(core.stadiumMonth(w)).toBe(w);
  });

  it('Manager: Preise und Aufschläge ab dem Dauerkartenverkauf gesperrt, in der Sommerpause frei', () => {
    const sold = { ...world, clubs: world.clubs.map((c) => (c.id === ai.id ? { ...c, stadium: { ...c.stadium, seasonTickets: { ...c.stadium.seasonTickets, season: world.season } } } : c)) };
    const prices = { standing: 20, seated: 30, business: 60 };
    expect(runCommand(sold, ai.id, 'setTicketPrices', prices).error).toBeTruthy();
    expect(runCommand(sold, ai.id, 'setStadiumOptions', { playoffSurcharge: 0.4 }).error).toBeTruthy();
    expect(runCommand(sold, ai.id, 'setStadiumOptions', { shop: 'large' }).error).toBeFalsy();
    const summer = { ...sold, offseason: { ...(humanSeason().offseason ?? {}), phase: 2 } } as World;
    expect(core.ticketPricesLocked(summer, ai.id)).toBe(false);
    CONFIG.P09.B1 = false;
    expect(runCommand(sold, ai.id, 'setTicketPrices', prices).error).toBeFalsy();
  });
});

describe('Baustein 1: Stilllegen (E21)', () => {
  const own = world.clubs.find((c) => c.venue.blocks.length && c.venue.ownership !== 'operator' && c.venue.facilities.gym >= 1 && c.venue.comfort >= 1)!;
  const ven = (w: World) => w.clubs.find((c) => c.id === own.id)!.venue;

  it('stilllegen: Stufe wirkt nicht mehr, Unterhalt sinkt, Ausbau erst nach Wiedereröffnung', () => {
    const lv = own.venue.facilities.gym;
    const r = core.mothballVenue(world, own.id, 'gym', 1);
    expect(r.error).toBeFalsy();
    const c = r.world.clubs.find((x) => x.id === own.id)!;
    expect(c.venue.facilities.gym).toBe(lv - 1);
    expect(core.dormantLevels(c.venue, 'gym')).toBe(1);
    expect(core.roomLevel(c, 'gym')).toBe(lv - 1);
    expect(core.venueUpkeep(c).total).toBeLessThan(core.venueUpkeep(own).total);
    expect(core.venueUpkeep(c).total).toBeGreaterThan(core.venueUpkeep({ ...own, venue: { ...own.venue, facilities: { ...own.venue.facilities, gym: lv - 1 } } }).total);
    expect(core.venueOptions(c).find((o) => o.key === 'facility:gym')?.blocked).toBeTruthy();
  });

  it('wieder öffnen: Gebühr sofort, fertig nach der Wartezeit', () => {
    const w1 = core.mothballVenue(world, own.id, 'comfort', 1).world;
    const before = w1.clubs.find((c) => c.id === own.id)!.finances.balance;
    const fee = core.reopenFee(w1.clubs.find((c) => c.id === own.id)!, 'comfort');
    expect(fee).toBeGreaterThan(0);
    const w2 = core.reopenVenue(w1, own.id, 'comfort').world;
    expect(w2.clubs.find((c) => c.id === own.id)!.finances.balance).toBe(before - fee);
    const build = ven(w2).builds.find((b) => b.key === 'reopen:comfort')!;
    expect(ven(core.finishVenueBuilds(w2, core.addDays(build.ready, -1))).comfort).toBe(own.venue.comfort - 1);
    const done = ven(core.finishVenueBuilds(w2, build.ready));
    expect(done.comfort).toBe(own.venue.comfort);
    expect(core.dormantLevels(done, 'comfort')).toBe(0);
  });

  it('KI nach Abstieg: Räume über der Lizenzauflage still; nach Aufstieg wieder geöffnet', () => {
    const top = { ...own, venue: { ...own.venue, facilities: { ...own.venue.facilities, gym: 3, medical: 3 } } };
    const w0 = { ...world, clubs: world.clubs.map((c) => (c.id === own.id ? top : c)) };
    const down = core.aiRoomsOnLeagueChange(w0, own.id, 2, true);
    expect(ven(down).facilities.gym).toBe(CONFIG.ROOMS.LICENCE_ROOMS[2].gym);
    expect(core.dormantLevels(ven(down), 'gym')).toBe(3 - CONFIG.ROOMS.LICENCE_ROOMS[2].gym!);
    const up = core.aiRoomsOnLeagueChange(down, own.id, 1, false);
    expect(ven(up).builds.some((b) => b.key === 'reopen:gym')).toBe(true);
  });

  it('Betreiberhalle: Komfort gehört dem Betreiber; Schalter „alt“: kein Stilllegen', () => {
    const op = { ...own, venue: { ...own.venue, ownership: 'operator' as const } };
    const w = { ...world, clubs: world.clubs.map((c) => (c.id === own.id ? op : c)) };
    expect(core.mothballVenue(w, own.id, 'comfort', 1).error).toBeTruthy();
    CONFIG.P09.B1 = false;
    expect(core.mothballVenue(world, own.id, 'gym', 1).error).toBeTruthy();
  });
});

describe('Baustein 1: Stilllegen in der Akademie (E21)', () => {
  const c0 = world.clubs.find((c) => c.matchplan)!;
  const big = { ...c0, academy: { ...c0.academy, rinks: 2, center: 2, housing: 'smallBoarding' as const, builds: [] } };
  const w0 = { ...world, clubs: world.clubs.map((c) => (c.id === c0.id ? big : c)) };
  const ac = (w: World) => w.clubs.find((c) => c.id === c0.id)!.academy;

  it('Leistungszentrum stilllegen: wirkt nicht, kostet weniger, kein Ausbau; wieder öffnen nach Wartezeit', () => {
    const r = core.mothballAcademy(w0, c0.id, 'center');
    expect(r.error).toBeFalsy();
    expect(ac(r.world).center).toBe(1);
    expect(core.academyDormant(ac(r.world), 'center')).toBe(1);
    const cost = (w: World) => core.academyCost(w.clubs.find((c) => c.id === c0.id)!, w.season);
    expect(cost(r.world).total).toBeLessThan(cost(w0).total);
    expect(cost(r.world).dormant).toBeGreaterThan(0);
    expect(core.nextBuild(r.world.clubs.find((c) => c.id === c0.id)!, 'center')).toBeNull();
    const w2 = core.reopenAcademy(r.world, c0.id, 'center').world;
    const b = ac(w2).builds.find((x) => x.reopen)!;
    const done = ac(core.finishBuilds(w2, b.ready));
    expect(done.center).toBe(2);
    expect(core.academyDormant(done, 'center')).toBe(0);
  });

  it('Internat schließen = stilllegen, wieder öffnen statt neu bauen; Haupthalle bleibt', () => {
    const w1 = core.setHousing(w0, c0.id, 'families');
    expect(ac(w1).housing).toBe('families');
    expect(core.academyDormant(ac(w1), 'housing')).toBe(1);
    const w2 = core.reopenAcademy(w1, c0.id, 'housing').world;
    expect(ac(core.finishBuilds(w2, ac(w2).builds[0].ready)).housing).toBe('smallBoarding');
    const one = core.mothballAcademy(w0, c0.id, 'rink').world;
    expect(core.mothballAcademy(one, c0.id, 'rink').error).toBeTruthy();
  });
});

describe('Baustein 1: Betriebsstufen in drei Arten und degressive Form (E47, E19)', () => {
  it('jede Stufe gleich teuer, oberster Zusatznutzen halb so groß; Schalter „alt“ wie bisher', () => {
    const cost = core.officeCostT(), sales = core.salesSeasonT();
    expect(cost.high - cost.normal).toBeCloseTo(cost.normal - cost.low, 10);
    expect(sales.high - sales.normal).toBeCloseTo((sales.normal - sales.low) / 2, 10);
    CONFIG.P09.B1 = false;
    expect(core.officeCostT()).toBe(CONFIG.OFFICE_COST);
  });
  it('jeder Betriebsbereich hat eine Art (Ertrag, Versicherung, Sport)', () => {
    for (const k of ['sales', 'marketing', 'fans', 'admin', 'media', 'city', 'online', 'security', 'travel', 'equipment']) expect(CONFIG.STAGE_KIND).toHaveProperty(k);
  });
});

describe('Baustein 2: Existenz (Stresstest, Korridor, Eskalation, Saisonziel)', () => {
  const played = humanSeason();
  const ai = played.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;

  it('Sommerplanung legt den Korridor ab: Untergrenze ≥ 0, Obergrenze ≥ Untergrenze, Boden nach Risikofreude', () => {
    for (const c of played.clubs.filter((x) => x.matchplan && x.lead)) {
      expect(c.lead!.lower).toBeGreaterThanOrEqual(0);
      expect(c.lead!.upper).toBeGreaterThanOrEqual(c.lead!.lower);
      expect(c.lead!.floor).toBeLessThanOrEqual(0);
      if (core.boardCharacter(c).floorShare === 0) expect(c.lead!.floor).toBe(0);
    }
  });

  it('Charakter: Tabelle je Vereinstyp plus feste Eigenart (wiederholbar)', () => {
    expect(core.boardCharacter(ai)).toEqual(core.boardCharacter(ai));
    const dev = played.clubs.find((c) => c.profile === 'development');
    const pat = played.clubs.find((c) => c.profile === 'patron');
    if (dev && pat) expect(core.boardCharacter(dev).patience).toBeGreaterThan(core.boardCharacter(pat).patience);
  });

  it('Eskalation: Stufe 3 nur mit Hochrechnung unter der Kreditlinie und Konto im Minus; Notausgang sonst gesperrt', () => {
    const p = played.players.find((x) => x.contract?.clubId === ai.id)!;
    expect(core.emergencyRelease(played, ai.id, p.id).error).toBeTruthy();
    const deep = { ...ai, finances: { ...ai.finances, balance: -core.creditLineOf(ai) * 3 }, lead: { ...ai.lead!, stage: 3 } };
    const w = { ...played, clubs: played.clubs.map((c) => (c.id === ai.id ? deep : c)) };
    expect(core.stageOf(w, deep, -core.creditLineOf(ai) * 3)).toBe(3);
    const r = core.emergencyRelease(w, ai.id, p.id, true);
    expect(r.error).toBeFalsy();
    expect(r.world.players.find((x) => x.id === p.id)!.contract).toBeNull();
    expect(core.credibilityOf(r.world, ai.id)).toBeLessThan(core.credibilityOf(w, ai.id));
  });

  it('Saisonziel zweistufig: endgültig nach dem Deadline Day, aus der bestmöglichen Aufstellung', () => {
    const open = { ...played, clubs: played.clubs.map((c) => (c.lead ? { ...c, lead: { ...c.lead, goalFinal: false } } : c)) };
    const w = core.finalGoals(open);
    expect(w.clubs.filter((c) => c.lead).every((c) => c.lead!.goalFinal)).toBe(true);
  });

  it('Schalter „alt“: keine Eskalation, Notausgang gesperrt', () => {
    CONFIG.P09.B2 = false;
    expect(core.leadMonth(played)).toBe(played);
  });
});

describe('Baustein 3: Kaderplanung (Rahmen hart, Leitlinien, Anträge, Planungszeitpunkte)', () => {
  const played = humanSeason();
  const ai = played.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;

  it('Sommerplanung zieht Planungstermine je Verein und setzt Leitlinien', () => {
    const withDates = played.clubs.filter((c) => c.lead?.dates);
    expect(withDates.length).toBeGreaterThan(0);
    const pres = new Set(withDates.map((c) => c.lead!.dates!.pre));
    expect(pres.size).toBeGreaterThan(1);
    for (const k of ['horizon', 'pay', 'hedge', 'depth'] as const) expect([0, 1, 2]).toContain(ai.lead!.guide[k]);
  });

  it('Instrumente der Leitlinien: Bietfaktor, Laufzeit, Zielgröße', () => {
    const g = { horizon: 2, pay: 0, hedge: 0, depth: 0 };
    expect(core.payFactor(g)).toBe(1);
    expect(core.payFactor(g, true)).toBeGreaterThan(1);
    expect(core.squadTarget(g)).toEqual(CONFIG.AI_MONEY.CUT_KEEP);
    const young = played.players.find((p) => core.ageOn(p.birthDate, played.date) <= 21)!;
    expect(core.contractYears(played, young, ai.id, g)).toBe(3);
    expect(core.contractYears(played, young, ai.id, { ...g, hedge: 2 })).toBeLessThanOrEqual(2);
  });

  it('Leitlinien wandern je Planungspunkt höchstens eine Stufe nach oben, nach unten sofort', () => {
    const c = { ...ai, lead: { ...ai.lead!, guide: { horizon: 0, pay: 0, hedge: 0, depth: 1 }, stage: 0, oneOff: 1_000_000 } };
    const g = core.deriveGuide(c, { free: 0.3, sportTask: false, survival: true });
    expect(g.pay).toBeLessThanOrEqual(1);
    expect(g.hedge).toBeLessThanOrEqual(1);
    const down = core.deriveGuide({ ...c, lead: { ...c.lead, guide: { horizon: 2, pay: 2, hedge: 2, depth: 2 }, stage: 1 } }, { free: 0, sportTask: false, survival: false });
    expect(down.pay).toBe(0);
    expect(down.depth).toBe(0);
  });

  it('Antrag: Spielraum nur ohne Eskalation und nur bis zur Untergrenze', () => {
    const L = ai.lead!;
    expect(core.requestRoom({ ...ai, lead: { ...L, stage: 0, lower: 100 } }, 600)).toBe(500);
    expect(core.requestRoom({ ...ai, lead: { ...L, stage: 1, lower: 100 } }, 600)).toBe(0);
    expect(core.requestRoom({ ...ai, lead: { ...L, stage: 0, lower: 700 } }, 600)).toBe(0);
  });
});

describe('Baustein 4: Vertrauen, Anspruch, Aufträge, Finanznote', () => {
  const played = humanSeason();
  const ai = played.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;

  it('Anspruch zu Beginn: Rang über alle Vereine (mittlere Lücke 0)', () => {
    const claims = core.initialClaims(played);
    const n = played.clubs.filter((c) => c.matchplan).length;
    expect(claims.size).toBe(n);
    expect(Math.min(...claims.values())).toBe(1);
    expect(Math.max(...claims.values())).toBe(n);
  });

  it('Auftrag: Mindestleistung, ein Abstieg erfüllt nie', () => {
    const c = { ...ai, seasonGoal: 'quarterfinal' as const, lead: { ...ai.lead!, task: { id: 'goalUp', season: played.season, base: 0 } } };
    expect(core.taskMet(played, c, 3)).toBe(true);
    expect(core.taskMet(played, c, 2)).toBe(false);
    const s = { ...c, lead: { ...c.lead, task: { id: 'survival', season: played.season, base: 0 } } };
    expect(core.taskMet(played, s, -1)).toBe(false);
    expect(core.taskMet(played, s, 0)).toBe(false); // zwei Stufen unter dem Saisonziel Viertelfinale
  });

  it('Saisonbilanz: neuer Auftrag unter der Schwelle, keiner darüber', () => {
    const claims = core.initialClaims(played);
    const low = core.leadReview(played, ai, 0, 10, claims, 30);
    const high = core.leadReview(played, ai, 0, 10, claims, 80);
    expect(low.lead.task).not.toBeNull();
    expect(high.lead.task).toBeNull();
  });

  it('Zurücksetzer nur bei KI-Vereinen ohne Geldgeber, nach langer Zeit unter der Schwelle', () => {
    const trad = played.clubs.find((c) => c.lead && c.controller.type === 'ai' && c.profile === 'tradition');
    const corp = played.clubs.find((c) => c.lead && c.controller.type === 'ai' && c.profile === 'corporate');
    const set = (c: typeof ai) => ({ ...c, boardConfidence: 10, lead: { ...c.lead!, lowMonths: CONFIG.LEAD.RESET_MONTHS - 1 } });
    const w = { ...played, clubs: played.clubs.map((c) => (c.id === trad?.id || c.id === corp?.id ? set(c) : c)) };
    const r = core.trustResetMonth(w);
    if (trad) expect(r.clubs.find((c) => c.id === trad.id)!.boardConfidence).toBe(CONFIG.LEAD.RESET_TO);
    if (corp) expect(r.clubs.find((c) => c.id === corp.id)!.boardConfidence).toBe(10);
  });

  it('Paket „Angriff“ nur mit Konto über der Obergrenze, ohne Zuschuss', () => {
    const me = played.clubs.find((c) => c.controller.type === 'human')!;
    const rich = { ...me, boardConfidence: 90, finances: { ...me.finances, balance: 1e9 }, lead: { ...(me.lead ?? ai.lead!), upper: 0 } };
    const poor = { ...rich, finances: { ...rich.finances, balance: -1 } };
    const w1 = { ...played, clubs: played.clubs.map((c) => (c.id === me.id ? rich : c)) };
    const w2 = { ...played, clubs: played.clubs.map((c) => (c.id === me.id ? poor : c)) };
    const attack = core.boardPackages(w1, me.id).find((p) => p.id === 'attack');
    expect(attack?.grantShare).toBe(0);
    expect(core.boardPackages(w2, me.id).some((p) => p.id === 'attack')).toBe(false);
  });
});

describe('Baustein 5: Wissen (Schätzungen je Rolle, Bewertung über den Zeithorizont, Klauseln nach Alter)', () => {
  const played = humanSeason();
  const ai = played.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;

  it('Schätzung ohne Schlagseite; besseres Personal verkleinert die Streuung', () => {
    const vals = Array.from({ length: 400 }, (_, i) => core.estimate(played, ai.id, 'income', `k${i}`, 100));
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    expect(Math.abs(mean - 100)).toBeLessThan(1);
    const noStaff = { ...played, staff: played.staff.filter((s) => s.contract?.clubId !== ai.id) };
    expect(core.knowledgeSd(noStaff, ai.id, 'income')).toBeGreaterThanOrEqual(core.knowledgeSd(played, ai.id, 'income'));
  });

  it('Bewertung: „Zukunft“ gewichtet junge Talente höher als „jetzt“', () => {
    const young = played.players.find((p) => core.ageOn(p.birthDate, played.date) <= 20 && p.hidden.potential > core.overall(p) + 10 && p.contract?.clubId !== ai.id)!;
    const seen = core.overall(young);
    expect(core.horizonValue(played, ai.id, young, seen, 2)).toBeGreaterThan(core.horizonValue(played, ai.id, young, seen, 0));
  });

  it('Abstiegsklausel: Junge schätzen sie höher als Ältere', () => {
    expect(core.relegationAgeFactor(21)).toBeGreaterThan(core.relegationAgeFactor(33));
  });
});

describe('Baustein 6: Investitionswahl (Ertrag, Versicherung, Sport), Trägheit, Preishaltung', () => {
  const played = humanSeason();
  const ai = played.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && c.lead)!;
  const base = { tickets: 2_000_000, sponsors: 3_000_000, shop: 300_000, fanBase: 60, holderShare: 0.4 };

  it('Trägheit: je Bereich höchstens eine Stufe nach oben', () => {
    const low = { ...ai, business: { ...ai.business!, office: { sales: 'low', marketing: 'low', fans: 'low', admin: 'low' } as const }, lead: { ...ai.lead!, stage: 0, oneOff: 1e6 } };
    const b = core.aiInvest(played, low, base);
    for (const k of ['sales', 'marketing', 'fans', 'admin'] as const) expect(['low', 'normal']).toContain(b.office[k]);
  });

  it('Versicherung nach Risikofreude; ab Stufe 2 das Notprogramm', () => {
    const st = core.stance(ai);
    const b = core.aiInvest(played, { ...ai, lead: { ...ai.lead!, stage: 0 } }, base);
    if (st.risk === 'bold') expect(b.security).not.toBe('high');
    const crisis = core.aiInvest(played, { ...ai, lead: { ...ai.lead!, stage: 2 } }, base);
    expect(crisis.media).toBe('none');
  });

  it('Preishaltung nach Charakter', () => {
    const dev = played.clubs.find((c) => c.profile === 'development');
    const pat = played.clubs.find((c) => c.profile === 'patron');
    if (dev) expect(core.aiPriceStrategy(dev)).not.toBe('profit');
    if (pat) expect(core.aiPriceStrategy(pat)).toBe('profit');
  });
});

describe('Feinschliff F1–F5 (Bauvermerke 25–27)', () => {
  const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;

  it('F2: die schwächsten Vereine der Startwelt geben ihren teuersten Spielern eine Abstiegsklausel', () => {
    const ranked = core.strengthRanking(world).filter((id) => world.clubs.find((c) => c.id === id)?.leagueId === ai.leagueId);
    const weak = ranked.at(-1)!, strong = ranked[0];
    const top = (id: string) => core.rosterOf(world, id).filter((p) => p.contract).sort((a, b) => b.contract!.salary - a.contract!.salary).slice(0, CONFIG.FINE.START_CLAUSE_PLAYERS);
    expect(top(weak).every((p) => p.contract!.clauses.relegation)).toBe(true);
    expect(top(strong).some((p) => p.contract!.clauses.relegation)).toBe(ranked.length <= CONFIG.FINE.START_CLAUSE_CLUBS);
  });

  it('F5: Erfolgsprämie zählt für den Spieler nur mit Chance × Abschlag; ohne Schalter gar nicht', () => {
    const ch = core.successChance(world, ai.id);
    const v = core.successBonusValue(world, ai.id, { title: 100_000, final: 50_000 });
    expect(v).toBeCloseTo((100_000 * ch.title + 50_000 * ch.final) * CONFIG.FINE.BONUS_RISK, 0);
    expect(v).toBeLessThan(150_000 * 0.6);
    CONFIG.P09.F5 = false;
    expect(core.successBonusValue(world, ai.id, { title: 100_000 })).toBe(0);
  });

  it('F5: Meisterchance des Stärksten ist höher als die des Schwächsten, nie sicher', () => {
    const ranked = core.strengthRanking(world).filter((id) => world.clubs.find((c) => c.id === id)?.leagueId === ai.leagueId);
    const a = core.successChance(world, ranked[0]), b = core.successChance(world, ranked.at(-1)!);
    expect(a.title).toBeGreaterThan(b.title);
    expect(a.title).toBeLessThan(0.5);
  });

  it('F3: Sponsorenboni nach Saisonziel – Klassenerhalt plant weniger als Titel, Überschuss über Pre-Playoffs nicht im Rahmen', () => {
    const s = core.expectedIncome(world, ai, 'survival'), t = core.expectedIncome(world, ai, 'title');
    expect(t.sponsors).toBeGreaterThan(s.sponsors);
    expect(s.sponsorUpside).toBe(0);
    expect(t.sponsorUpside).toBeGreaterThan(0);
    CONFIG.P09.F3 = false;
    expect(core.expectedIncome(world, ai, 'title').sponsors).toBeCloseTo(core.expectedIncome(world, ai, 'survival').sponsors, 0);
  });

  it('F1: erzwungene Auflösung beim Abstieg kostet volle Abfindung und Glaubwürdigkeit', () => {
    const p = core.rosterOf(world, ai.id).find((x) => x.contract && x.contract.salary > 0)!;
    const before = world.market.credibility[ai.id] ?? CONFIG.UTILITY.CREDIBILITY_START;
    const w = core.relegationRelease(world, ai.id, p.id);
    expect(w.players.find((x) => x.id === p.id)!.contract).toBeNull();
    expect(w.market.credibility[ai.id]).toBeCloseTo(before - CONFIG.LEAD.CRED_FORCED, 5);
  });
});

describe('Baustein 7: Oberfläche Wissen, Krisenschritte, Vereinsleben', () => {
  const ai = world.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;

  it('Gehaltsvorstellung: eigene Spieler genau, fremde als Spanne um eine Schätzung', () => {
    const own = core.rosterOf(world, ai.id).find((p) => p.contract)!;
    const r = core.perceivedDemand(world, ai.id, own);
    expect(r.sure).toBe(true);
    expect(r.low).toBe(r.high);
    const other = world.players.find((p) => p.contract && p.contract.clubId !== ai.id && p.youthClub !== ai.id)!;
    const f = core.perceivedDemand(world, ai.id, other);
    expect(f.low).toBeLessThan(f.mid);
    expect(f.high).toBeGreaterThan(f.mid);
  });

  it('Markttrend in Worten, Ergebnis der Saisonkalkulation als Spanne', () => {
    expect(core.marketTrendWords(world, ai.id)).toMatch(/Gehälter|Einschätzung/);
    const calc = core.seasonCalc(world, ai.id, core.defaultAssumptions(ai));
    const sp = core.calcSpread(world, ai.id, calc);
    expect(sp.low).toBeLessThan(sp.mid);
    expect(sp.high).toBeGreaterThan(sp.mid);
  });

  it('Gehaltsverzicht und Notprogramm für den Manager erst in der Krise', () => {
    const w = { ...world, clubs: world.clubs.map((c) => (c.id === ai.id ? { ...c, lead: c.lead ? { ...c.lead, stage: 0 } : c.lead } : c)) };
    expect(runCommand(w, ai.id, 'crisisWaiver').error).toBeTruthy();
    expect(runCommand(w, ai.id, 'savingsProgram').error).toBeTruthy();
    const w2 = { ...world, clubs: world.clubs.map((c) => (c.id === ai.id && c.lead ? { ...c, lead: { ...c.lead, stage: 2 } } : c)) };
    if (w2.clubs.find((c) => c.id === ai.id)!.lead) expect(runCommand(w2, ai.id, 'crisisWaiver').error).toBeFalsy();
  });

  it('Vereinsleben nur beim Manager-Verein und nur mit Schalter B7', () => {
    expect(core.leadLog(world, ai.id, 'krise', 'x')).toBe(world);
    const human = { ...world, clubs: world.clubs.map((c) => (c.id === ai.id ? { ...c, controller: { ...c.controller, type: 'human' as const } } : c)) } as World;
    const w = core.leadLog(human, ai.id, 'krise', 'Krisensitzung');
    expect(w.clubs.find((c) => c.id === ai.id)!.events.log[0].defId).toBe('lead.krise');
    CONFIG.P09.B7 = false;
    expect(core.leadLog(human, ai.id, 'krise', 'x')).toBe(human);
  });

  it('Einschätzung des Geschäftsführers je Ertragsbereich als Spanne', () => {
    const list = core.investAdviceAll(world, ai.id);
    expect(list.length).toBeGreaterThan(0);
    for (const a of list) expect(a.high).toBeGreaterThanOrEqual(a.low);
  });
});
