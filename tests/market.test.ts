import { comp } from './helpers.ts';
/** Tests: Markt, Verträge, Saisonwechsel */
import { afterEach, beforeEach, describe, it, expect } from 'vitest';

import { generateWorld, seasonTransition } from '@ehm/data';
import { submitOffer, addDays, advanceDay, successChance, expectedSalary, expectedRole, availability, playDay as playOne, marketSalary, marketPrice, salaryMarketMonth, nextPrices, priceAt, segKey, segmentOf, BANDS, FAMILIES, SALARY_MARKET, recordDeal, recordOffer, standardTerms, offerUtility, calmOf, CONFIG, playerPriorities, offerReasons, ageOn, releaseFee, releasePlayer, monthsLeft, contractCost, AI_MONEY, strengthRanking, successBonusValue, postseasonReached, compOf } from '@ehm/core';
import { NO_PERKS } from '@ehm/schema';
import { aiSeason, humanSeason, human60, startWorld } from './fixtures.ts';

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
      // sponsorIncome enthält Termine und erwartete Boni (K-22 L23)
      expect(r).toBeGreaterThan(0.7);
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
    while (core.offseasonPhase(w) !== null) w = data.advanceOffseason(w);
    for (const c of w.clubs) expect(core.activeDeals(c, w.season).length).toBe(9);
    expect(w.clubs.find((c) => c.id === me)!.sponsors.offers).toHaveLength(0);
  });
});

describe('Gehaltsmarkt (P-08), ohne K-22', () => {
  const fam = 'F:i:b';
  const on = CONFIG.K22.PRICES;
  beforeEach(() => { CONFIG.K22.PRICES = false; });
  afterEach(() => { CONFIG.K22.PRICES = on; });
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
    let w = startWorld(2031);
    w = { ...w, clubs: w.clubs.map((c, i) => (i === 0 ? { ...c, controller: { type: 'human' as const } } : c)) };
    const free = w.players.filter((p) => !p.contract && !p.nextContract && !p.youth && !p.tryout && ageOn(p.birthDate, w.date) >= 22);
    expect(free.length).toBeGreaterThan(5);
    const me = w.clubs.find((c) => c.controller.type === 'human')!.id;
    const keep = free[0];
    w = { ...w, scouting: { ...w.scouting, [me]: { ...(w.scouting[me] ?? { knowledge: {}, watch: [] }), watch: free.slice(1, 4).map((p) => p.id) } }, market: { ...w.market, offers: [{ id: 'o-test', playerId: keep.id, clubId: me, status: 'open', terms: {} as never, date: w.date, forSeason: w.season, raises: 0 } as never] } };
    // ein Spieler ohne Auslandsboden (Importspieler fallen nur bis zum Preis im Ausland)
    const p1 = free.slice(1).find((p) => p.nationalities[0] === 'DE')!;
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

describe('Vertragsauflösung (S-17)', () => {
  it('Vertragsauflösung: Abfindung = Anteil der Restkosten', () => {
    const w = human60();
    const club = w.clubs.find((c) => c.controller.type === 'ai' && c.matchplan)!;
    const p = w.players.find((x) => x.contract?.clubId === club.id && !x.nextContract)!;
    const fee = releaseFee(w, p);
    expect(fee).toBeCloseTo((contractCost(p.contract!) / 12) * monthsLeft(w, p) * AI_MONEY.RELEASE_FEE, -4);
    const r = releasePlayer(w, club.id, p.id);
    expect(r.players.find((x) => x.id === p.id)!.contract).toBeNull();
    expect(r.clubs.find((c) => c.id === club.id)!.finances.balance).toBe(club.finances.balance - fee);
    // Notbremse in der Krise: seit P-09 über die Eskalation (Notausgang ab Stufe 3) – Tests in p09.test.ts
  });

});

describe('P-12 b6 Unruhe im Angebot', () => {
  it('Krisenverein schreckt Nervenschwache stärker ab als Söldner', () => {
    if (!CONFIG.P12.ON) return;
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const crisis = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, boardConfidence: 5, mood: { ...c.mood, fans: 5 } } : c)) };
    expect(calmOf(crisis, club.id)).toBeLessThan(calmOf(w, club.id));
    const free = w.players.find((p) => p.contract && p.contract.clubId !== club.id)!;
    const nervous = { ...free, psyche: { ...free.psyche, composure: 40, ego: 100 }, traits: [] };
    const merc = { ...nervous, psyche: { ...nervous.psyche, composure: 140, ego: 170 }, traits: [{ id: 'soeldner' as const, strength: 90 }] };
    const terms = standardTerms(w, free, club, 1);
    const loss = (p: typeof free) => offerUtility(w, p, club.id, terms, w.season + 1) - offerUtility(crisis, p, club.id, terms, w.season + 1);
    expect(loss(nervous)).toBeGreaterThan(0);
    expect(loss(nervous)).toBeGreaterThan(loss(merc) * 3);
  });

  it('Bester Freund im Kader des anbietenden Vereins macht das Angebot attraktiver (b6-4)', () => {
    if (!CONFIG.P12.ON) return;
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const free = w.players.find((p) => p.contract && p.contract.clubId !== club.id)!;
    const mate = w.players.find((p) => p.contract?.clubId === club.id)!;
    const terms = standardTerms(w, free, club, 1);
    const u = (p: typeof free) => offerUtility(w, p, club.id, terms, w.season + 1);
    const base = { ...free, traits: [], psyche: { ...free.psyche, sociability: 100 } };
    const withFriend = { ...base, bestFriend: mate.id };
    expect(u(withFriend) - u(base)).toBeCloseTo(0.12, 5);
    expect(u({ ...withFriend, bestFriend: free.id })).toBeCloseTo(u(base), 10);
  });

  it('Auskunft im Verhandlungsfenster (b6, R25): ohne Kenntnis nichts, sonst Worte aus den Teilen des Nutzens', () => {
    if (!CONFIG.P12.ON) return;
    const w = startWorld(2026, { singleLeague: true });
    const club = w.clubs[0];
    const p = w.players.find((x) => x.contract && x.contract.clubId !== club.id)!;
    const known = { ...w, scouting: { ...w.scouting, [club.id]: { ...(w.scouting[club.id] ?? { knowledge: {} }), knowledge: { ...(w.scouting[club.id]?.knowledge ?? {}), [p.id]: 400 } } } };
    const unknown = { ...w, scouting: { ...w.scouting, [club.id]: { ...(w.scouting[club.id] ?? { knowledge: {} }), knowledge: { ...(w.scouting[club.id]?.knowledge ?? {}), [p.id]: 0 } } } };
    expect(playerPriorities(unknown, club.id, p)).toEqual([]);
    expect(playerPriorities(known, club.id, p).length).toBeGreaterThan(0);
    const cheap = { ...standardTerms(w, p, club, 1), salary: Math.round(marketSalary(w, p) * 0.5) };
    const r = offerReasons(known, club.id, p, cheap, w.season + 1);
    expect(r.dislikes).toContain('zu wenig Gehalt');
    expect(r.dislikes.join(' ')).not.toMatch(/\d/);
    expect(offerReasons(unknown, club.id, p, cheap, w.season + 1)).toEqual({ likes: [], dislikes: [] });
  });
});

describe('Playoff-Prämie nach Chance (A-59)', () => {
  const w = startWorld(2026, { singleLeague: true });
  const league = w.clubs[0].leagueId;
  const ranked = strengthRanking(w).filter((id) => w.clubs.find((c) => c.id === id)?.leagueId === league);
  const free = w.players.filter((p) => !p.contract && !p.youth).slice(0, 10);
  // Trick aus T-14 (M5 Sonde 3): halbes Gehalt plus Playoff-Prämie in Höhe von 1,25 Jahresgehältern
  const trick = (t: ReturnType<typeof standardTerms>) => ({ ...t, salary: Math.round(t.salary / 2), bonus: { ...t.bonus, playoffs: Math.round(t.salary * 1.25) } });
  const gap = (clubId: string) => free.map((p) => {
    const std = standardTerms(w, p, w.clubs.find((c) => c.id === clubId)!, 1);
    return offerUtility(w, p, clubId, trick(std), w.season) - offerUtility(w, p, clubId, std, w.season);
  });

  it('schwacher Verein: halbes Gehalt plus Prämie ist klar weniger wert als das Standardangebot', () => {
    expect(free.length).toBeGreaterThan(0);
    for (const d of gap(ranked.at(-1)!)) expect(d).toBeLessThan(-0.3);
  });

  it('starker Verein: die Prämie hat fast ihren vollen Abschlagswert', () => {
    const v = successBonusValue(w, ranked[0], { playoffs: 100_000 });
    expect(v).toBeCloseTo(100_000 * CONFIG.FINE.PLAYOFF_CHANCE[0] * CONFIG.FINE.BONUS_RISK, 0);
    expect(v).toBeGreaterThan(100_000 * CONFIG.FINE.BONUS_RISK * 0.9);
    for (const d of gap(ranked[0])) expect(d).toBeGreaterThan(0);
  });

  it('Auszahlung ab der ersten Playoff-Runde: je Liga bzw. Staffel erreichen 8 Vereine die Playoffs, Pre-Playoff-Verlierer nicht', () => {
    const s = aiSeason();
    const byComp = new Map<string, number>();
    for (const c of s.clubs) {
      const cp = compOf(s, c.id);
      if (cp && postseasonReached(s, c.id).playoffs) byComp.set(cp.leagueId, (byComp.get(cp.leagueId) ?? 0) + 1);
    }
    for (const cp of s.competitions) expect(byComp.get(cp.leagueId)).toBe(8 * Math.max(1, cp.groups.length));
  });
});

describe('Erfolgschancen bei mehreren Staffeln (E4.24)', () => {
  it('zwei Staffeln teilen sich einen Titel: Titel- und Finalchance halb, Playoffs unverändert', () => {
    const w = startWorld(2026);
    const top = (level: number) => { const l = w.leagues.find((x) => x.playable && x.level === level)!; return strengthRanking(w).find((id) => w.clubs.find((c) => c.id === id)!.leagueId === l.id)!; };
    const one = successChance(w, top(1)), two = successChance(w, top(3));
    expect(two.title).toBeCloseTo(one.title / 2, 5);
    expect(two.final).toBeCloseTo(one.final / 2, 5);
    expect(two.playoffs).toBe(one.playoffs);
  });
});

describe('Transferfenster (A-72)', () => {
  it('meldet dem Manager Öffnung, zwei Wochen Vorwarnung und Wechselschluss je einmal', () => {
    const w0 = startWorld(2026, { singleLeague: true });
    const me = w0.clubs.find((c) => c.matchplan)!.id;
    let w = { ...w0, clubs: w0.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) };
    const last = compOf(w, me)!.transferDeadline, end = addDays(last, 2), seen = new Set<string>();
    for (let i = 0; i < 250 && w.date < end; i++) {
      w = advanceDay(w).world;
      for (const n of w.market.news) if (n.topic === 'market.window') seen.add(`${n.date} ${n.mine}`);
    }
    expect([...seen].sort()).toEqual([`${w0.season}-11-01 true`, `${addDays(last, -14)} true`, `${addDays(last, 1)} true`]);
  });
});
