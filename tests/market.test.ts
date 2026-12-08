import { comp } from './helpers.ts';
/** Tests: Markt, Verträge, Saisonwechsel */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CONFIG } from '@ehm/core';
import { generateWorld, seasonTransition } from '@ehm/data';
import { playDays, submitOffer, expectedSalary, expectedRole, availability, playDay as playOne, marketSalary, marketPrice, salaryMarketMonth, nextPrices, priceAt, segKey, segmentOf, BANDS, FAMILIES, SALARY_MARKET, recordDeal, recordOffer, standardTerms, ageOn, aiRosterTrim, TARGET as KADER_ZIEL, releaseFee, releasePlayer, monthsLeft, aiCostCuts, contractCost, AI_MONEY, posGroup } from '@ehm/core';
import { NO_PERKS } from '@ehm/schema';
import { aiSeason, humanSeason, human60 } from './fixtures.ts';

describe('Markt und Verträge', () => {
  const base = () => {
    let w = generateWorld(31, { singleLeague: true });
    const me = w.clubs[0].id;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    w = playOne(w).world; // Saison läuft, vor der Wechselfrist
    return { w, me };
  };
  const terms = (w: ReturnType<typeof generateWorld>, id: string, factor: number) => {
    const p = w.players.find((x) => x.id === id)!;
    return { salary: Math.round(expectedSalary(w, p) * factor), years: 2, role: expectedRole(w, p), perks: { ...NO_PERKS }, bonus: { perPoint: 0, playoffs: 0 }, clauses: { exit: false, relegation: false, league: null, promotionRaise: 0, relegationCut: 0 }, promises: [] as never[] };
  };
  it('Vereinsloser unterschreibt bei sehr gutem Angebot sofort', () => {
    const { w, me } = base();
    const fa = w.players.filter((p) => !p.contract && p.nationalities.includes('DE')).sort((a, b) => a.id.localeCompare(b.id))[0];
    expect(availability(w, fa, me)).toMatchObject({ ok: true, immediate: true });
    const r = submitOffer(w, fa.id, me, terms(w, fa.id, 1.6));
    expect(r.response.kind).toBe('accepted');
    expect(r.world.players.find((p) => p.id === fa.id)!.contract!.clubId).toBe(me);
  });
  it('zu niedriges Angebot führt zu Forderung und irgendwann zum Abbruch', () => {
    const { w, me } = base();
    // ein Vereinsloser mit spürbarer Gehaltsvorstellung (bei Mindestgehältern zählt Geld kaum)
    const fa = w.players.filter((p) => !p.contract).sort((a, b) => expectedSalary(w, b) - expectedSalary(w, a) || a.id.localeCompare(b.id))[0];
    let world = w;
    const kinds: string[] = [];
    for (let i = 0; i < 4; i++) {
      const r = submitOffer(world, fa.id, me, terms(world, fa.id, 0.4));
      kinds.push(r.response.kind);
      world = r.world;
    }
    expect(['insulted', 'lowball']).toContain(kinds[0]);
    expect(kinds).toContain('blocked');
  });
  it('Verträge vor November nur für Vereinslose', () => {
    const { w, me } = base();
    const other = w.players.find((p) => p.contract && p.contract.clubId !== me && p.contract.untilSeason === w.season)!;
    expect(availability(w, other, me).ok).toBe(false);
  });
  it('Saisonwechsel: Vorverträge greifen, Kader bleiben spielfähig', () => {
    let w = aiSeason();
    const moving = w.players.filter((p) => p.nextContract && p.contract && p.nextContract.clubId !== p.contract.clubId);
    w = seasonTransition(w);
    expect(w.season).toBe(2027);
    for (const p of moving) {
      const now = w.players.find((x) => x.id === p.id);
      if (now) expect(now.contract?.clubId).toBe(p.nextContract!.clubId);
    }
    for (const c of w.clubs) expect(w.players.filter((p) => p.contract?.clubId === c.id).length).toBeGreaterThanOrEqual(20);
    expect(comp(w)!.day).toBe(0);
    expect(w.players.every((p) => !p.contract || p.contract.untilSeason >= 2027)).toBe(true);
  });
});

describe('Sponsoring', () => {
  it('jeder Verein startet mit 9 Partnern, Summe nahe am Sponsorenwert', async () => {
    const core = await import('@ehm/core');
    const { generateWorld } = await import('@ehm/data');
    const w = generateWorld(95, { singleLeague: true });
    for (const c of w.clubs) {
      expect(core.activeDeals(c, w.season)).toHaveLength(9);
      const r = core.sponsorAnnual(c, w.season) / c.finances.sponsorIncome;
      expect(r).toBeGreaterThan(0.75);
      expect(r).toBeLessThan(1.1);
      expect(new Set(c.sponsors.deals.map((d) => d.name)).size).toBe(9);
    }
  });

  it('Verhandeln: Forderung im Rahmen wird angenommen, zu hohe Forderung führt zu Gegenangebot oder Abbruch, nach 3 Runden ist Schluss', async () => {
    const core = await import('@ehm/core');
    const { generateWorld } = await import('@ehm/data');
    let w = generateWorld(96, { singleLeague: true });
    const club = w.clubs[0];
    const offer = core.makeOffer(w, club, 'sleeve', 'test-1');
    w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, sponsors: { ...c.sponsors, offers: [offer], deals: c.sponsors.deals.filter((d) => d.slot !== 'sleeve') } } : c)) };
    const ok = core.negotiateOffer(w, club.id, offer.id, { base: offer.limit - 1000, termine: offer.termine });
    expect(ok.result).toBe('accepted');
    expect(core.dealOf(ok.world.clubs[0], 'sleeve', w.season)!.base).toBe(offer.limit - 1000);
    let x = w, res = '';
    for (let i = 0; i < 4 && res !== 'walked' && res !== 'final'; i++) { const r = core.negotiateOffer(x, club.id, offer.id, { base: offer.limit * 2, termine: 0 }); x = r.world; res = r.result; }
    expect(['walked', 'final']).toContain(res);
  });

  it('Pflichttermine, Boni und Sommer: freie Flächen werden zum Saisonwechsel besetzt', async () => {
    const core = await import('@ehm/core');
    const data = await import('@ehm/data');
    let w = data.generateWorld(97, { singleLeague: true });
    const me = w.clubs[0].id;
    w = { ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    const before = core.openSponsorTermine(w.clubs[0], w.season);
    w = core.creditSponsorTermin(w, me);
    expect(core.openSponsorTermine(w.clubs[0], w.season)).toBe(Math.max(0, before - 1));
    w = humanSeason(); // gemeinsame Manager-Saison (Gutschrift oben nur auf der Ausgangswelt geprüft)
    expect(w.clubs.some((c) => c.sponsors.paidBonus > 0)).toBe(true);
    while (data.offseasonPhase(w) !== null) w = data.advanceOffseason(w);
    for (const c of w.clubs) expect(core.activeDeals(c, w.season).length).toBe(9);
    expect(w.clubs.find((c) => c.id === me)!.sponsors.offers).toHaveLength(0);
  });
});

describe('Gehaltsmarkt (P-08)', () => {
  const fam = 'F:i:b';
  it('Startpreise: stärkere nie billiger; Ausländer unten billiger, oben teurer als Deutsche (Auslandspreis)', () => {
    const w = human60();
    const P = w.market.salaryPrices;
    expect(Object.keys(P).length).toBeGreaterThan(300);
    for (const f of FAMILIES) {
      const ps = BANDS.map((b) => P[segKey(b, f)]);
      for (let i = 1; i < ps.length; i++) expect(ps[i], f).toBeGreaterThanOrEqual(ps[i - 1]);
    }
    const a = w.market.abroadAnchor!;
    expect(priceAt(P, a.q - 3, 'F:a:b')!).toBeLessThan(priceAt(P, a.q - 3, fam)!);
    expect(priceAt(P, a.q + 1, 'F:a:b')!).toBeGreaterThan(priceAt(P, a.q + 1, fam)!);
  });
  it('Monat: viele Angebote bei wenig Angebot heben den Preis höchstens 5 %; ohne Aktivität bleibt er; Nachbarn geglättet', () => {
    const w0 = human60();
    const k = segKey(10, fam), up = segKey(10.5, fam), far = segKey(13, fam);
    // Preisleiter dieser Familie streng steigend (sonst deckelt die Stufe darüber die Glättung)
    const ladder = Object.fromEntries(BANDS.map((b, i) => [segKey(b, fam), Math.round(40_000 * 1.12 ** i)]));
    const prices = { ...w0.market.salaryPrices, ...ladder };
    const w = { ...w0, market: { ...w0.market, salaryPrices: prices, salaryStats: { [k]: { offers: 20, deals: 2, ratio: 2.4 } } } };
    const next = nextPrices(w);
    expect(next[k] / prices[k]).toBeCloseTo(1 + SALARY_MARKET.STEP_MAX, 2);
    expect(next[up]).toBeGreaterThan(prices[up]);
    expect(next[far]).toBe(prices[far]);
  });
  it('Vereinslose ohne Angebot senken die Forderung monatlich bis zum Bodenwert und gehen dann ins Ausland; mit Angebot nicht', () => {
    let w = generateWorld(2031);
    w = { ...w, clubs: w.clubs.map((c, i) => (i === 0 ? { ...c, controller: { type: 'human' as const } } : c)) };
    const free = w.players.filter((p) => !p.contract && !p.nextContract && !p.youth && !p.tryout && ageOn(p.birthDate, w.date) >= 22);
    expect(free.length).toBeGreaterThan(5);
    const me = w.clubs.find((c) => c.controller.type === 'human')!.id;
    const keep = free[0];
    w = { ...w, scouting: { ...w.scouting, [me]: { ...(w.scouting[me] ?? { knowledge: {}, watch: [] }), watch: free.slice(1, 4).map((p) => p.id) } }, market: { ...w.market, offers: [{ id: 'o-test', playerId: keep.id, clubId: me, status: 'open', terms: {} as never, date: w.date, forSeason: w.season, raises: 0 } as never] } };
    const p1 = free[1];
    const full = marketSalary(w, p1);
    let x = w;
    const months = ['2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05'];
    x = salaryMarketMonth({ ...x, date: `${months[0]}-01` });
    expect(x.market.asking[p1.id]).toBeCloseTo(1 - SALARY_MARKET.ASK_DROP, 3);
    expect(marketSalary(x, p1)).toBeLessThan(full);
    for (const m of months.slice(1)) x = salaryMarketMonth({ ...x, date: `${m}-01` });
    const ids = new Set(x.players.map((p) => p.id));
    expect(ids.has(keep.id)).toBe(true);
    expect(ids.has(p1.id)).toBe(false);
    expect(w.players.filter((p) => p.contract).every((p) => ids.has(p.id))).toBe(true);
    expect(x.scouting[me].watch.every((id) => ids.has(id))).toBe(true);
    expect(x.market.news.some((n) => n.mine && /Beobachtungsliste/.test(n.text))).toBe(true);
  });
  it('Angebote und Abschlüsse werden im Segment mitgeschrieben; die KI bietet den Marktpreis', () => {
    const w0 = human60();
    // ein Vereinsloser – notfalls einen Vertrag lösen (im April sind kaum noch welche auf dem Markt)
    const free0 = w0.players.find((x) => !x.contract && !x.nextContract && !x.youth) ?? w0.players.find((x) => x.contract && !x.nextContract && !x.youth)!;
    const w = { ...w0, players: w0.players.map((x) => (x.id === free0.id ? { ...x, contract: null } : x)) };
    const p = w.players.find((x) => x.id === free0.id)!;
    const club = w.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
    const t = standardTerms(w, p, club, 1);
    expect(Math.abs(t.salary - marketSalary(w, p))).toBeLessThanOrEqual(500);
    const before = w.market.salaryStats[segmentOf(w, p)];
    const m = recordDeal(w, recordOffer(w, w.market, p), p, t.salary);
    const st = m.salaryStats[segmentOf(w, p)];
    // robust gegen Vorbelegung des Segments in der vorgerechneten Testwelt (K-13): je ein Angebot und ein Abschluss mehr
    expect(st.offers).toBe((before?.offers ?? 0) + 1);
    expect(st.deals).toBe((before?.deals ?? 0) + 1);
    if (!before?.deals) expect(st.ratio).toBeCloseTo(t.salary / marketPrice(w, p), 2);
  });
});

describe('Meldung zur Entscheidung (S-14)', () => {
  it('Absage, wenn ein Spieler mit offenem Manager-Angebot woanders unterschreibt; Zusage beim eigenen', async () => {
    const { sign, standardTerms, humanClub } = await import('@ehm/core');
    const w0 = human60();
    const me = humanClub(w0)!;
    const other = w0.clubs.find((c) => c.id !== me.id && c.matchplan)!;
    const p = w0.players.find((x) => x.contract && x.contract.clubId !== me.id && x.contract.clubId !== other.id)!;
    const mk = (id: string, clubId: string) => ({ id, playerId: p.id, clubId, terms: standardTerms(w0, p, w0.clubs.find((c) => c.id === clubId)!, 1), forSeason: w0.season + 1, date: w0.date, status: 'open' as const, raises: 0 });
    const mine = mk('o-me', me.id), theirs = mk('o-ki', other.id);
    const w1 = { ...w0, market: { ...w0.market, offers: [...w0.market.offers, mine, theirs] } };
    const lost = sign(w1, theirs).market.news.filter((n) => n.kind === 'decision' && n.mine);
    expect(lost[0]?.text).toMatch(/^Absage: .*hat sich für/);
    const won = sign(w1, mine).market.news.filter((n) => n.kind === 'decision' && n.mine);
    expect(won[0]?.text).toMatch(/^Zusage: .*nimmt euer Angebot an/);
  });
});

describe('Vereinslose und Notbremse (S-17, W-10)', () => {
  // alte Regeln (W-07, W-10, Notbremse) – mit P-09 Baustein 2 ersetzt durch Korridor und Eskalation; geprüft mit Schalter „alt“
  beforeEach(() => { CONFIG.P09.B2 = false; });
  afterEach(() => { CONFIG.P09.B2 = true; });
  it('Vertragsauflösung: Abfindung = Anteil der Restkosten; Notbremse hält die Mindestbesetzung', () => {
    const w = human60();
    const club = w.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const p = w.players.find((x) => x.contract?.clubId === club.id && !x.nextContract)!;
    const fee = releaseFee(w, p);
    expect(fee).toBeCloseTo((contractCost(p.contract!) / 12) * monthsLeft(w, p) * AI_MONEY.RELEASE_FEE, -4);
    const r = releasePlayer(w, club.id, p.id);
    expect(r.players.find((x) => x.id === p.id)!.contract).toBeNull();
    expect(r.clubs.find((c) => c.id === club.id)!.finances.balance).toBe(club.finances.balance - fee);
    // tief im Minus: höchstens CUT_MAX Auflösungen je Monat, Mindestbesetzung bleibt
    const poor = { ...w, date: '2027-12-01', clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, finances: { ...c.finances, balance: -20_000_000 } } : c)) };
    const cut = aiCostCuts(poor);
    const before = poor.players.filter((x) => x.contract?.clubId === club.id);
    const after = cut.players.filter((x) => x.contract?.clubId === club.id);
    expect(before.length - after.length).toBeGreaterThan(0);
    expect(before.length - after.length).toBeLessThanOrEqual(AI_MONEY.CUT_MAX);
    for (const g of ['F', 'D', 'G'] as const) expect(after.filter((x) => posGroup(x.position) === g).length).toBeGreaterThanOrEqual(Math.min(AI_MONEY.CUT_KEEP[g], before.filter((x) => posGroup(x.position) === g).length));
    // Sommer: keine Notbremse
    // Rahmen nicht überzogen (die Testwelt ist mit den P-09-Regeln geplant, der Rahmen dort ein anderer)
    const summer = { ...poor, date: '2028-06-01', clubs: poor.clubs.map((c) => ({ ...c, finances: { ...c.finances, salaryBudget: 1e9 } })) };
    expect(aiCostCuts(summer)).toBe(summer);
  });

  it('Tausch bei vollem Kader (W-13): über ROSTER_CAP löst die KI den Schwächsten einer Gruppe über ihrem Ziel auf', () => {
    const w = human60();
    const club = w.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    // wie aiRosterTrim: wer schon woanders unterschrieben hat, zählt nicht
    const stays = (p: typeof w.players[number]) => p.contract?.clubId === club.id && !(p.nextContract && p.nextContract.clubId !== club.id);
    const mine = () => w.players.filter(stays);
    const free = w.players.filter((p) => !p.contract && !p.nextContract && p.position !== 'G');
    const need = AI_MONEY.ROSTER_CAP + 1 - mine().length;
    const add = new Set(free.slice(0, Math.max(0, need)).map((p) => p.id));
    const contract = mine()[0].contract!;
    const full = { ...w, players: w.players.map((p) => (add.has(p.id) ? { ...p, contract: { ...contract, promises: [] } } : p)) };
    const before = full.players.filter(stays);
    expect(before.length).toBe(AI_MONEY.ROSTER_CAP + 1);
    const t = aiRosterTrim(full);
    const after = t.players.filter(stays);
    expect(after.length).toBe(AI_MONEY.ROSTER_CAP);
    const gone = before.find((p) => !after.some((x) => x.id === p.id))!;
    const g = posGroup(gone.position);
    expect(before.filter((p) => posGroup(p.position) === g).length).toBeGreaterThan(KADER_ZIEL[g]);
    expect(t.clubs.find((c) => c.id === club.id)!.finances.balance).toBeLessThan(club.finances.balance);
  });
});
