import { comp } from './helpers.ts';
import { describe, it, expect, onTestFinished } from 'vitest';
import { CONFIG } from '@ehm/core';
import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import {
  playDays, OFFSEASON_PHASES, talkView, answerTalk, coachTalks, TOPICS, topicDef, developSummer, overall,
  coachPlanTests, scheduleTest, testSlots, testBlocked, playTest, TEST, summerOf, setSummer, ageOn,
} from '@ehm/core';
import { generateWorld, advanceOffseason, advanceSummerToNext, offseasonPhase, exportWorldJson, importWorldJson } from '@ehm/data';
import { humanSeason } from './fixtures.ts';

const human = (w: World, id: string): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'human' as const } } : c)) });
const toPhase = (w: World, id: string) => { while (offseasonPhase(w) !== null && OFFSEASON_PHASES[offseasonPhase(w)!].id !== id) w = advanceOffseason(w); return w; };

// eine gespielte Saison, gemeinsam genutzt
let base = humanSeason();
const me = base.clubs[0].id;

describe('Sommerpause: Exit-Gespräche', () => {
  it('Phasen ohne Transfermarkt; in der Kaderplanung hat jeder bleibende Spieler ein Gespräch', () => {
    expect(OFFSEASON_PHASES.map((p) => p.id)).toEqual(['end', 'review', 'talks', 'summer', 'kickoff', 'camp', 'preseason']);
    const w = toPhase(base, 'talks');
    const talks = Object.values(summerOf(w, me).talks);
    expect(talks.length).toBeGreaterThanOrEqual(12);
    for (const t of talks) {
      const p = w.players.find((x) => x.id === t.playerId)!;
      expect(p.contract?.clubId).toBe(me);
      expect(topicDef(t.topic)).toBeDefined();
      const v = talkView(w, t.playerId)!;
      expect(v.answers.length).toBeGreaterThanOrEqual(2);
      expect(v.topic.say(v.ctx).length).toBeGreaterThan(10);
    }
  });

  it('Antworten wirken: Gehalt, Versprechen, Auflösung, Sommerfaktor, Startmoral', () => {
    let w = toPhase(base, 'talks');
    const ids = Object.keys(summerOf(w, me).talks);
    // Thema erzwingen, um jede Antwort sicher zu prüfen
    const force = (x: World, id: string, topic: string): World => setSummer(x, me, (s) => ({ ...s, talks: { ...s.talks, [id]: { ...s.talks[id], topic } } }));
    const longer = ids.find((id) => w.players.find((p) => p.id === id)!.contract!.untilSeason > w.season)!;
    const sal = w.players.find((p) => p.id === longer)!.contract!.salary;
    let x = answerTalk(force(w, longer, 'raise'), longer, 'raise');
    expect(x.players.find((p) => p.id === longer)!.contract!.salary).toBeGreaterThan(sal);
    expect(summerOf(x, me).talks[longer].answer).toBe('raise');
    expect(summerOf(x, me).talks[longer].outcome).toBeTruthy();
    // zweite Antwort auf dasselbe Gespräch wird ignoriert
    expect(answerTalk(x, longer, 'bonus')).toBe(x);
    x = answerTalk(force(w, longer, 'icetime'), longer, 'promise');
    expect(x.players.find((p) => p.id === longer)!.contract!.promises.length).toBeGreaterThan(0);
    x = answerTalk(force(w, longer, 'icetime'), longer, 'release');
    expect(x.players.find((p) => p.id === longer)!.contract!.untilSeason).toBe(w.season);
    // Co-Trainer führt den Rest mit der Standardantwort
    w = coachTalks(w);
    expect(Object.values(summerOf(w, me).talks).every((t) => t.answer && t.byCoach)).toBe(true);
    for (const topic of TOPICS) expect(topic.answers.some((a) => a.id === topic.fallback)).toBe(true);
  });

  it('Sommerfaktor verstärkt die Entwicklung, Startmoral greift beim Saisonwechsel', () => {
    let w = toPhase(base, 'talks');
    // mehrere junge Spieler: einzelne können an einer Obergrenze hängen, in der Summe muss der Faktor wirken
    const youngs = w.players.filter((p) => summerOf(w, me).talks[p.id] && p.hidden.potential - overall(p) > 3).sort((a, b) => (b.hidden.potential - overall(b)) - (a.hidden.potential - overall(a))).slice(0, 5);
    const young = youngs[0];
    expect(young).toBeDefined();
    const setAll = (dev: number): World => setSummer(w, me, (s) => ({ ...s, talks: { ...s.talks, ...Object.fromEntries(youngs.map((y) => [y.id, { ...s.talks[y.id], answer: 'x', drive: dev, startMorale: 0 }])) } }));
    const set = (dev: number, startMorale: number): World => setSummer(w, me, (s) => ({ ...s, talks: { ...s.talks, [young.id]: { ...s.talks[young.id], answer: 'x', drive: dev, startMorale } } }));
    const grow = (x: World) => { const after = developSummer(x, x.season + 1).world; return youngs.reduce((s, y) => s + overall(after.players.find((p) => p.id === y.id)!) - overall(y), 0); };
    expect(grow(setAll(1.15))).toBeGreaterThan(grow(setAll(1)));
    // Startmoral
    const a = toPhase(set(1, 10), 'kickoff'), b = toPhase(set(1, 0), 'kickoff');
    const ma = a.players.find((p) => p.id === young.id)!.condition.morale, mb = b.players.find((p) => p.id === young.id)!.condition.morale;
    expect(ma).toBeGreaterThan(mb);
    expect(WorldSchema.safeParse(a).success).toBe(true);
  });
});

describe('Sommerpause: Testspiele', () => {
  it('planen, Regeln, spielen ohne Statistik, Rest beim Saisonstart', () => {
    let w = toPhase(base, 'kickoff');
    const slots = testSlots(w);
    expect(slots.length).toBeGreaterThan(6);
    w = coachPlanTests(w, me);
    expect(summerOf(w, me).tests.length).toBe(TEST.MIN);
    expect(new Set(summerOf(w, me).tests.map((t) => t.opponent)).size).toBe(TEST.MIN);
    // höchstens TEST.MAX, ein Tag Pause
    const t0 = summerOf(w, me).tests[0];
    expect(testBlocked(w, me, t0.date)).toBeTruthy();
    for (const d of slots) w = scheduleTest(w, me, d, t0.opponent, true);
    expect(summerOf(w, me).tests.length).toBe(TEST.MAX);
    const stats = JSON.stringify(comp(w)!.stats);
    const ledger = JSON.stringify(w.clubs.find((c) => c.id === me)!.finances.ledger);
    w = playTest(w, me, t0.id);
    expect(summerOf(w, me).tests.find((t) => t.id === t0.id)!.result).toBeTruthy();
    expect(JSON.stringify(comp(w)!.stats)).toBe(stats);
    if (t0.home) expect(JSON.stringify(w.clubs.find((c) => c.id === me)!.finances.ledger)).not.toBe(ledger);
    expect(w.market.news.some((n) => n.text.startsWith('Testspiel'))).toBe(true);
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    // nach dem Saisonstart ist die Sommerpause vorbei; alle Spiele wurden vorher ausgetragen
    expect(w.offseason).toBeNull();
    expect(w.market.news.filter((n) => n.text.startsWith('Testspiel')).length).toBe(TEST.MAX);
    expect(comp(w)!.day).toBe(0);
  });

  it('veralteter Spielstand wird nicht geladen (Entwicklung: keine Migration)', () => {
    const raw = JSON.parse(exportWorldJson(base));
    raw.schemaVersion = 25;
    const res = importWorldJson(JSON.stringify(raw));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors[0]).toBe('Veralteter Spielstand, bitte neues Spiel starten');
  });
});

describe('Sommer 2: Saisonfinale, Vorstand, Medientag, Trainingslager', async () => {
  const core = await import('@ehm/core');
  const sum = (w: World, cat: string) => w.clubs.find((c) => c.id === me)!.finances.ledger.reduce((t, m) => t + (m.items[cat] ?? 0), 0);

  it('Ehrungen, Fanwahl, Ehrenrunde, Versteigerung; Archiv bekommt die Ehrungen', () => {
    const awards = core.seasonAwards(base);
    expect(awards.map((a) => a.key)).toEqual(expect.arrayContaining(['mvp', 'scorer', 'goals', 'goalie', 'defense', 'coach']));
    expect(core.allStarTeam(base).length).toBe(6);
    const yb = core.yearbook(base, me);
    expect(yb.places.length).toBeGreaterThan(40);
    expect(yb.places.every((p) => p >= 1 && p <= 14)).toBe(true);
    let w = core.countFanVote(base, me);
    expect(summerOf(w, me).show.fanVote).toBe(core.fanVoteNominees(base, me)[0].playerId);
    const merch = sum(w, 'merch');
    w = core.runAuction(w, me, core.auctionCandidates(w, me).slice(0, 3).map((p) => p.id), 'club');
    expect(summerOf(w, me).show.auction!.results.length).toBe(3);
    expect(sum(w, 'merch')).toBeGreaterThan(merch);
    expect(core.runAuction(w, me, ['x'], 'club')).toBe(w);
    for (const d of core.departures(w, me).slice(0, 4)) w = core.honorFarewell(w, me, d.p.id);
    expect(summerOf(w, me).show.farewells.length).toBeLessThanOrEqual(3);
    const after = toPhase(w, 'kickoff');
    expect(after.archive.at(-1)!.awards.length).toBeGreaterThanOrEqual(12);
  });

  // alte Regel (Zuschuss der Gesellschafter bei „Angriff“) – mit P-09 E8/E36 entfallen; geprüft mit Schalter „alt“
  it('Vorstand: Pakete je Vertrauen, Angriff hebt Ziel und bringt Zuschuss; Ultimatum', () => {
    CONFIG.P09.B4 = false;
    onTestFinished(() => { CONFIG.P09.B4 = true; });
    const conf = (w: World, v: number): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, boardConfidence: v } : c)) });
    let w = toPhase(base, 'review');
    expect(core.boardPackages(conf(w, 30), me).map((p) => p.id)).not.toContain('attack');
    expect(core.boardPackages(conf(w, 70), me).map((p) => p.id)).toContain('attack');
    w = core.openBoardMeeting(conf(w, 20), me);
    expect(summerOf(w, me).board.ultimatum).toBe(true);
    expect(w.clubs.find((c) => c.id === me)!.ultimatum).toEqual({ season: w.season + 1 });
    w = conf(w, 80);
    w = core.choosePackage(w, me, 'attack');
    w = core.setVacation(w, me, 'plans');
    const k = toPhase(w, 'kickoff');
    const plain = toPhase(core.choosePackage(conf(toPhase(base, 'review'), 80), me, 'steady'), 'kickoff');
    const goal = (x: World) => core.GOALS.indexOf(x.clubs.find((c) => c.id === me)!.seasonGoal as (typeof core.GOALS)[number]);
    expect(goal(k)).toBeGreaterThanOrEqual(goal(plain));
    expect(sum(k, 'subsidy')).toBeGreaterThan(0);
    expect(sum(plain, 'subsidy')).toBe(0);
  });

  it('Ultimatum verfehlt → Entlassung, letzte Chance setzt Vertrauen auf 25 %', () => {
    const cp = comp(base)!;
    // Verein mit der schlechtesten Platzierung übernimmt (Ziel Titel ist sicher verfehlt)
    const last = (cp.finalStandings ?? []).at(-1) ?? base.clubs.find((c) => c.id !== cp.champion)!.id;
    const w0: World = { ...base, clubs: base.clubs.map((c) => (c.id === last ? { ...c, controller: { type: 'human' as const }, seasonGoal: 'title' as const, ultimatum: { season: cp.year } } : c.id === me ? { ...c, controller: { type: 'ai' as const } } : c)) };
    const w = advanceOffseason(w0);
    expect(w.fired?.clubId).toBe(last);
    const l = core.lastChance(w);
    expect(l.fired).toBeNull();
    expect(l.clubs.find((c) => c.id === last)!.boardConfidence).toBe(25);
  });

  it('Medientag: Kampfansage, Trikot, Dauerkarten mit Vorab-Erlös und Grundauslastung', () => {
    let w = toPhase(base, 'kickoff');
    w = core.answerPress(w, me, 'goal', 'high');
    expect(w.clubs.find((c) => c.id === me)!.ambition).toBe(1);
    const merch = sum(w, 'merch');
    w = core.presentJersey(w, me, 'classic');
    expect(sum(w, 'merch')).toBeGreaterThan(merch);
    expect(summerOf(w, me).media.jersey).toBeTruthy();
    const tickets = sum(w, 'tickets');
    w = core.setSeasonTicketTerms(w, me, 0.3, 'early');
    w = core.sellSeasonTickets(w, me);
    const st = w.clubs.find((c) => c.id === me)!.stadium.seasonTickets;
    expect(st.holders!.standing).toBeGreaterThan(0);
    expect(st.discount).toBeCloseTo(0.3);
    expect(sum(w, 'tickets')).toBeGreaterThan(tickets);
    const f = comp(w)!.fixtures.find((x) => x.home === me && x.stage === 'regular')!;
    const fc = core.homeGameForecast(w, f);
    expect(fc.attendance.standing).toBeGreaterThanOrEqual(Math.round(st.holders!.standing * core.ST.ST_SHOW) - 1);
  });

  it('Trainingslager: Buchung, Kosten, zwei Ereignisse mit Antworten', () => {
    let w = toPhase(base, 'kickoff');
    const win = core.campWindow(w.season);
    // Fenster: frühestens 08.08., Ende spätestens 05.09., 1–14 Tage
    expect(core.campBlocked(w, me, core.addDays(win.from, -1), 7)).toBeTruthy();
    expect(core.campBlocked(w, me, core.addDays(win.to, -3), 7)).toBeTruthy();
    w = core.bookCamp(w, me, 'alps', win.from, 14);
    expect(summerOf(w, me).camp).toMatchObject({ choice: 'alps', start: win.from, days: 14 });
    // keine Testspiele im Camp
    expect(testBlocked(w, me, core.addDays(win.from, 3))).toBe('die Mannschaft ist im Trainingslager');
    const travel = sum(w, 'travel');
    w = advanceOffseason(w);
    expect(OFFSEASON_PHASES[offseasonPhase(w)!].id).toBe('camp');
    expect(sum(w, 'travel')).toBeLessThan(travel - 30000);
    expect(core.inCamp(w, me, w.date)).toBe(true);
    expect(summerOf(w, me).camp.events.length).toBe(2);
    const e = summerOf(w, me).camp.events[0];
    const v = core.campEventView(w, me, e.id)!;
    w = core.answerCampEvent(w, me, e.id, v.ev.answers[0].id);
    expect(summerOf(w, me).camp.events[0].result?.outcome).toBeTruthy();
    // Medientag wurde beim Übergang von der Pressestelle abgeschlossen, Dauerkarten für alle Vereine verkauft
    expect(summerOf(w, me).media.jersey).toBeTruthy();
    expect(w.clubs.every((c) => c.stadium.seasonTickets.season === w.season && c.stadium.seasonTickets.holders)).toBe(true);
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    expect(WorldSchema.safeParse(w).success).toBe(true);
    // Saisonstart nach dem Fenster (06.09.) bzw. am Vortag des ersten Spieltags
    expect(w.date <= core.addDays(win.to, 1)).toBe(true);
  });

  it('ohne Buchung: eine Woche zu Hause; Testspiel blockiert Camp-Zeitraum', () => {
    let w = toPhase(base, 'kickoff');
    const win = core.campWindow(w.season);
    const d = testSlots(w).find((x) => x > core.addDays(win.from, 1))!;
    w = scheduleTest(w, me, d, w.clubs.find((c) => c.id !== me && c.leagueId === w.clubs.find((x) => x.id === me)!.leagueId)!.id, true);
    expect(core.campBlocked(w, me, core.addDays(d, -1), 3)).toBe('in diesem Zeitraum ist ein Testspiel angesetzt');
    w = toPhase(w, 'camp');
    const c = summerOf(w, me).camp;
    expect(c.choice).toBe('home');
    expect(c.start).toBeTruthy();
    expect(summerOf(w, me).tests.every((t) => !core.inCamp(w, me, t.date))).toBe(true);
  });

  it('Testspiel-Termine enden am 05.09.; Urlaubspost nach langem Sprung', () => {
    const k = toPhase(base, 'kickoff');
    expect(testSlots(k).at(-1)! <= core.campWindow(k.season).to).toBe(true);
    const s = toPhase(base, 'summer');
    // ohne Berater-Anrufe (die halten den Sprung an, Z-5)
    const keep = { ...core.AGENTS };
    Object.assign(core.AGENTS, { GEM_PER_SUMMER: [0, 0], FREE_CHANCE: 0 });
    const after = advanceSummerToNext(s, me);
    Object.assign(core.AGENTS, keep);
    expect(summerOf(after, me).away).toBe(s.date);
    expect(summerOf(core.readAwayPost(after, me), me).away).toBeUndefined();
  });
});

describe('Sommerpause: Sommer 3', () => {
  it('Sommerpläne verschieben das Wachstum zum Schwerpunkt; Regeneration bremst den Abbau', async () => {
    const { setGroupPlan, planOf } = await import('@ehm/core');
    const w = toPhase(base, 'talks');
    const year = w.season + 1;
    const sum = (x: World, keys: string[]) => x.players.filter((p) => p.contract?.clubId === me && p.position !== 'G').reduce((a, p) => a + keys.reduce((b, k) => b + (p.skater as Record<string, number>)[k], 0), 0);
    const speedKeys = ['skating', 'agility'];
    let a = setGroupPlan(setGroupPlan(w, me, 'F', 'speed'), me, 'D', 'speed');
    const fw = w.players.find((p) => p.contract?.clubId === me && p.position === 'C')!;
    expect(planOf(a, fw).id).toBe('speed');
    const plain = developSummer(w, year).world;
    const fast = developSummer(a, year).world;
    expect(sum(fast, speedKeys) - sum(w, speedKeys)).toBeGreaterThan(sum(plain, speedKeys) - sum(w, speedKeys));
    // Regeneration: ältere Spieler verlieren weniger
    a = setGroupPlan(setGroupPlan(w, me, 'F', 'erholung'), me, 'D', 'erholung');
    const rest = developSummer(a, year).world;
    const old = w.players.filter((p) => p.contract?.clubId === me && p.position !== 'G' && Number(w.date.slice(0, 4)) - Number(p.birthDate.slice(0, 4)) >= 32);
    const ovr = (x: World) => old.reduce((s, p) => s + overall(x.players.find((q) => q.id === p.id)!), 0);
    if (old.length) expect(ovr(rest)).toBeGreaterThan(ovr(plain));
  });

  it('Umschulung: Fortschritt über Monate, danach neue Position', async () => {
    const { retrainOptions, startRetrain, progressRetrain } = await import('@ehm/core');
    const w = toPhase(base, 'talks');
    const p = w.players.find((x) => x.contract?.clubId === me && x.position === 'LW')!;
    const opts = retrainOptions(p);
    expect(opts.map((o) => o.to).sort()).toEqual(['C', 'LD', 'RW']);
    const r = startRetrain(w, p.id, 'C');
    expect(r.error).toBeUndefined();
    let x = r.world;
    let months = 0;
    while (x.players.find((q) => q.id === p.id)!.retrain && months < 24) { x = progressRetrain(x, 1, `2032-0${(months % 9) + 1}-28`).world; months++; }
    const done = x.players.find((q) => q.id === p.id)!;
    expect(done.position).toBe('C');
    expect(done.skater.faceoffs).toBeGreaterThan(p.skater.faceoffs);
    expect(months).toBeGreaterThanOrEqual(3);
    expect(months).toBeLessThanOrEqual(12);
    expect(startRetrain(w, p.id, 'RD').error).toBeDefined();
  });

  it('Combine zum Auftakt, Talenteabend, Saisonvorschau', async () => {
    const { combineRows, combineLeaders, talentReport, youthPlayers, seasonPreview } = await import('@ehm/core');
    let w = toPhase(base, 'summer');
    // Z-3: der Nachwuchsjahrgang kommt erst am 01.08.
    expect(youthPlayers(w, me, 'cand').length).toBe(0);
    w = toPhase(w, 'kickoff');
    const youth = youthPlayers(w, me, 'cand');
    expect(youth.length).toBeGreaterThan(0);
    const rep = talentReport(w, me, youth[0]);
    expect(rep.strengths.length).toBe(3);
    expect(rep.quote.length).toBeGreaterThan(10);
    const rows = combineRows(w, me);
    expect(rows.length).toBeGreaterThan(15);
    for (const r of rows) {
      expect(r.now.sprint).toBeGreaterThan(3.4);
      expect(r.now.sprint).toBeLessThan(5);
      if (r.player.position === 'G') expect(r.now.shot).toBeLessThan(330); else expect(r.now.shot).toBeGreaterThan(115);
    }
    expect(combineLeaders(rows).length).toBe(5);
    w = toPhase(w, 'preseason');
    const pv = seasonPreview(w, me);
    expect(pv.teams.length).toBe(w.clubs.filter((c) => c.leagueId === comp(w)!.leagueId).length);
    expect(pv.favorites.length).toBe(3);
    expect(pv.own?.team.club.id).toBe(me);
    expect(pv.teams.some((t) => t.arrivals.length > 0)).toBe(true);
    for (const t of pv.teams) expect(t.comment.length).toBeGreaterThan(10);
  });
});

describe('Kaderplanung: Staff-Verträge, Kapitänswahl, Sponsorenzeile (Lücken 29.11.2026)', () => {
  it('Staff: verlängern, nicht verlängern, ohne Entscheidung verlängert der Vorstand zur Forderung', async () => {
    const core = await import('@ehm/core');
    let w = toPhase(base, 'talks');
    // drei Staff-Verträge laufen mit dieser Saison aus
    const mine = w.staff.filter((s) => s.contract?.clubId === me).slice(0, 3).map((s) => s.id);
    w = { ...w, staff: w.staff.map((s) => (mine.includes(s.id) ? { ...s, contract: { ...s.contract!, untilSeason: w.season } } : s)) };
    const exp = core.expiringStaff(w, me);
    expect(exp.length).toBeGreaterThanOrEqual(3);
    const [a, b, c] = exp;
    const demand2 = core.staffDemand(a, 2);
    expect(demand2).toBeLessThan(core.staffDemand(a, 1));
    w = core.extendStaff(w, a.id, 2);
    expect(w.staff.find((s) => s.id === a.id)!.contract!.untilSeason).toBe(w.season + 2);
    expect(w.staff.find((s) => s.id === a.id)!.contract!.salary).toBe(demand2);
    w = core.setStaffLeave(w, b.id, true);
    const report = core.talksReport(w, me);
    expect(report.lines.some((l) => l.label === 'Sponsoren')).toBe(true);
    const cDemand = core.staffDemand(c, 1);
    while (offseasonPhase(w) !== null && OFFSEASON_PHASES[offseasonPhase(w)!].id !== 'camp') w = advanceOffseason(w);
    expect(w.staff.find((s) => s.id === b.id)!.contract).toBeNull();
    expect(w.staff.find((s) => s.id === c.id)!.contract!.salary).toBe(cDemand);
    expect(w.staff.find((s) => s.id === a.id)!.contract!.clubId).toBe(me);
    expect(summerOf(w, me).reports.kickoff.lines.some((l) => l.label === 'Sponsoren')).toBe(true);
  });

  it('Kapitänswahl: Moral für neuen und abgesetzten Kapitän, Wahl übersteht den Saisonwechsel', async () => {
    const core = await import('@ehm/core');
    let w = toPhase(base, 'talks');
    const club = w.clubs.find((c) => c.id === me)!;
    const old = core.captainOf(w, club)!;
    const pick = w.players.find((p) => p.contract?.clubId === me && p.position !== 'G' && p.id !== old.id && p.contract.untilSeason > w.season)!;
    const before = new Map(w.players.map((p) => [p.id, p.condition.morale]));
    w = core.chooseCaptain(w, me, pick.id);
    expect(summerOf(w, me).captainSet).toBe(true);
    expect(w.players.find((p) => p.id === pick.id)!.condition.morale).toBeGreaterThan(before.get(pick.id)!);
    expect(w.players.find((p) => p.id === old.id)!.condition.morale).toBeLessThan(before.get(old.id)! + 0.01);
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    expect(w.clubs.find((c) => c.id === me)!.matchplan!.captain).toBe(pick.id);
  });
});

describe('Z-3: Entwicklung in zwei Schritten', () => {
  it('Saisonbewertung bewegt nur Eishockey-Werte, Leistungstest nur Athletik', async () => {
    const { developSummerStep, PLANS } = await import('@ehm/core');
    const phys = new Set(['skating', 'agility', 'strength', 'stamina']);
    const rev = developSummerStep(base, base.season + 1, 'review', `${base.season + 1}-05-25`).world;
    const ath = developSummerStep(base, base.season + 1, 'athletic', `${base.season + 1}-08-01`).world;
    let techMoved = 0, physMoved = 0;
    for (const p of base.players) {
      const r = rev.players.find((x) => x.id === p.id)!, a = ath.players.find((x) => x.id === p.id)!;
      for (const k of Object.keys(p.skater) as (keyof typeof p.skater)[]) {
        if (phys.has(k)) { expect(r.skater[k]).toBe(p.skater[k]); if (a.skater[k] !== p.skater[k]) physMoved++; }
        else { expect(a.skater[k]).toBe(p.skater[k]); if (r.skater[k] !== p.skater[k]) techMoved++; }
      }
      if (p.goalie) {
        expect(r.goalie!.reflexes).toBe(p.goalie.reflexes);
        expect(a.goalie!.positioning).toBe(p.goalie.positioning);
      }
    }
    expect(techMoved).toBeGreaterThan(100);
    expect(physMoved).toBeGreaterThan(100);
    // Sommerpläne nur noch athletisch
    for (const pl of PLANS) for (const k of pl.attrs) expect(['skating', 'agility', 'strength', 'stamina', 'reflexes']).toContain(k);
  });

  it('Notenschnitt wirkt auf die Saisonbewertung (S-23): gute Saison wird nicht abgewertet', async () => {
    const { developSummerPart, compOf, setComp } = await import('@ehm/core');
    const c = compOf(base, me)!;
    const cands = base.players.filter((p) => p.contract?.clubId === me && p.position !== 'G' && ageOn(p.birthDate, base.date) <= 29).slice(0, 8);
    const withGrade = (g: number) => {
      const regular = { ...c.stats.regular };
      const post = { ...c.stats.post };
      for (const p of cands) { regular[p.id] = { ...(regular[p.id] ?? { gp: 40 } as never), gp: 40, gn: 40, gr: Math.round(g * 2 * 40) }; delete post[p.id]; }
      return setComp(base, { ...c, stats: { ...c.stats, regular, post } });
    };
    const good = withGrade(1.5), bad = withGrade(4.6);
    let sumGood = 0, sumBad = 0;
    for (const p of cands) {
      const g = developSummerPart(good, p, `${base.season + 1}-05-25`, 'review', base.season + 1).line;
      const b = developSummerPart(bad, p, `${base.season + 1}-05-25`, 'review', base.season + 1).line;
      expect(g.after).toBeGreaterThanOrEqual(g.before);
      expect(g.verdict).toBe('limit');
      expect(b.verdict).toBe('flop');
      sumGood += g.after - g.before; sumBad += b.after - b.before;
    }
    expect(sumGood).toBeGreaterThan(sumBad);
  });

  it('Exit-Gespräch: Rückblick + Anliegen, Moral bestimmt die Sommer-Motivation (Diva verstärkt)', async () => {
    const { reviewView, answerReview, summerDrive, talkDone } = await import('@ehm/core');
    let w = toPhase(base, 'talks');
    expect(summerOf(w, me).review?.kind).toBe('review');
    expect(summerOf(w, me).review!.lines.length).toBeGreaterThanOrEqual(12);
    const talks = Object.values(summerOf(w, me).talks);
    expect(talks.every((t) => t.review)).toBe(true);
    const t0 = talks[0];
    const v = reviewView(w, t0.playerId)!;
    expect(v.answers.length).toBeGreaterThanOrEqual(2);
    expect(v.topic.say(v.ctx)).not.toMatch(/\{\w+\}/);
    w = answerReview(w, t0.playerId, v.answers[0].id);
    expect(summerOf(w, me).talks[t0.playerId].reviewAnswer).toBe(v.answers[0].id);
    expect(talkDone(summerOf(w, me).talks[t0.playerId])).toBe(false);
    // Motivation: schlechte Stimmung, Diva vs. Profi
    const p = w.players.find((x) => x.id === t0.playerId)!;
    const sad = setSummer(w, me, (s) => ({ ...s, talks: { ...s.talks, [p.id]: { ...s.talks[p.id], answer: 'x', reviewAnswer: 'y', startMorale: -6, reviewMorale: -4 } } }));
    const asDiva = { ...sad, players: sad.players.map((x) => (x.id === p.id ? { ...x, traits: [{ id: 'diva' as const, strength: 90 }], hidden: { ...x.hidden, professionalism: 40 } } : x)) };
    const asPro = { ...sad, players: sad.players.map((x) => (x.id === p.id ? { ...x, traits: [], hidden: { ...x.hidden, professionalism: 190 } } : x)) };
    const dDiva = summerDrive(asDiva, asDiva.players.find((x) => x.id === p.id)!), dPro = summerDrive(asPro, asPro.players.find((x) => x.id === p.id)!);
    expect(dPro).toBeLessThan(1);
    expect(dDiva).toBeLessThan(dPro - 0.1);
    // Co-Trainer führt beide Teile
    w = coachTalks(w);
    expect(Object.values(summerOf(w, me).talks).every((t) => talkDone(t))).toBe(true);
  });

  it('Leistungstest am 01.08. mit Gründen; Nachwuchs-Kadereinteilung bis 10.08.', async () => {
    const { youthPlayers } = await import('@ehm/core');
    let w = toPhase(base, 'kickoff');
    const td = summerOf(w, me).testDay!;
    expect(td.kind).toBe('athletic');
    expect(td.lines.length).toBeGreaterThan(10);
    // wer ohne neuen Vertrag geht, ist beim Leistungstest nicht mehr dabei
    for (const l of td.lines) expect(w.players.find((p) => p.id === l.playerId)?.contract?.clubId).toBe(me);
    expect(td.lines.some((l) => l.reasons.some((r) => r.startsWith('plan:')))).toBe(true);
    expect(youthPlayers(w, me, 'cand').length).toBeGreaterThan(0);
    w = toPhase(w, 'camp');
    expect(w.date >= `${w.season}-08-10`).toBe(true);
    expect(youthPlayers(w, me, 'cand').length).toBe(0);
  });
});

describe('Z-6: Sommer-Termine im Kalender', () => {
  it('Termine liegen an ihren Tagen in Reihenfolge; „Weiter“ hält an jedem Termin; gesehen wird gemerkt', async () => {
    const { summerTermine, dueTermine } = await import('@ehm/data');
    const { markTerminSeen } = await import('@ehm/core');
    let w = toPhase(base, 'review');
    const t = summerTermine(w, me);
    expect(t.map((x) => x.id)).toEqual(['finale', 'gala', 'board', 'talks', 'plans', 'staff', 'departure', 'return', 'youth', 'camp', 'press', 'jersey', 'tickets', 'magazine']);
    for (let i = 1; i < t.length; i++) if (t[i].id !== 'gala') expect(t[i].date >= t[i - 1].date).toBe(true);
    // Wochenenden: Pressekonferenz an einem Werktag
    const press = t.find((x) => x.id === 'press')!;
    expect([1, 2, 3, 4, 5]).toContain(new Date(`${press.date}T12:00:00Z`).getUTCDay());
    // Termine abarbeiten: Weiter hält genau an den Termin-Tagen
    for (const id of ['talks', 'plans', 'staff', 'departure']) {
      for (const d of dueTermine(w, me)) w = markTerminSeen(w, me, d.key);
      w = advanceSummerToNext(w, me);
      expect(summerTermine(w, me).find((x) => x.id === id)!.date).toBe(w.date);
    }
    expect(dueTermine(w, me).map((x) => x.id)).toEqual(['departure']);
    w = markTerminSeen(w, me, dueTermine(w, me)[0].key);
    expect(dueTermine(w, me).length).toBe(0);
  });
});
