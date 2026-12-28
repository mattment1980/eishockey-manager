/** KI-Maßnahmen gegen die Krise (T-14 E3.53): Trainerwechsel, Unruhestifter, Kapitän, Mäzen, Aktionen für den Vorstand */
import { afterEach, describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import {
  CONFIG, addDays, aiCaptains, aiCoachChanges, aiCoachSummer, aiAction, aiCrisisActions, aiReleaseTroublemakers, cabinMood, calmOf, compOf, fixturesOfClub, leagueCoachSkill, coachSkill, applyBoardMeeting, fanGoal, finalGoals, goalMid, regularTableOf, mondayOf, overall, pairKey, planAiTermine,
  runWeekEvents, squadOf, troubleCheck, troublemakers,
} from '@ehm/core';
import { LAB } from '@ehm/data';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

let undo: (() => void)[] = [];
const params = (p: Record<string, unknown>) => undo.push(LAB.applyParams(p as never));
afterEach(() => { for (const u of undo.reverse()) u(); undo = []; });

const setClub = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const get = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;
const headOf = (w: World, id: string) => w.staff.find((s) => s.role === 'headCoach' && s.contract?.clubId === id)!;
/** Welt, ein KI-Verein (nicht Mäzen, falls nicht verlangt) mit Geld und gleichwertigem freien Trainer */
function setup(pick: (c: Club) => boolean = () => true) {
  const w0 = startWorld(2026, { singleLeague: true });
  const club = w0.clubs.find((c) => c.controller.type === 'ai' && c.matchplan && pick(c))!;
  const old = headOf(w0, club.id);
  const twin = { ...old, id: 'coach-twin', lastName: 'Nachfolger', contract: null };
  const w = setClub({ ...w0, staff: [...w0.staff.filter((s) => s.role !== 'headCoach' || s.contract), twin] }, club.id, (c) => ({ ...c, finances: { ...c.finances, balance: 5_000_000 } }));
  return { w, id: club.id, old };
}
/** Die ersten `n` Spiele des Vereins sind gespielt, die letzten `lost` davon verloren, die davor gewonnen oder (`allLost`) verloren */
function played(w: World, id: string, n: number, lost: number, allLost = false): { w: World; date: string } {
  const comp = compOf(w, id)!;
  const mine = comp.fixtures.filter((f) => f.stage === 'regular' && (f.home === id || f.away === id)).sort((a, b) => a.date.localeCompare(b.date));
  const res = new Map(mine.slice(0, n).map((f, i) => { const win = !allLost && i < n - lost; return [f.id, { score: ((f.home === id) === win ? [4, 1] : [1, 4]) as [number, number], decidedIn: i === n - lost - 1 && allLost ? 'OT' as const : 'REG' as const, shots: [20, 30] as [number, number] }]; }));
  const date = mondayOf(addDays(mine[n - 1].date, 7));
  return { w: { ...w, date, competitions: w.competitions.map((c) => (c === comp ? { ...c, fixtures: c.fixtures.map((f) => (res.has(f.id) ? { ...f, result: res.get(f.id)! } : f)) } : c)) }, date };
}
/** alle Paare des Kaders auf eine Beziehung setzen (Abweichung vom Basiswert), dazu Vorstand und Fans am Boden */
function crisis(w: World, id: string, rel: number): World {
  const sq = squadOf(w, id), relations = { ...w.relations };
  for (let i = 0; i < sq.length; i++) for (let j = i + 1; j < sq.length; j++) relations[pairKey(sq[i].id, sq[j].id)] = rel;
  return setClub({ ...w, relations }, id, (c) => ({ ...c, boardConfidence: 15, mood: { ...c.mood, fans: 15 }, lead: { ...c.lead!, stage: 0, planEnd: 50_000_000, lower: 0 } }));
}

describe('Trainerwechsel', () => {
  it('Saisonziel verfehlt: 2 Niederlagen in Folge ab Spiel 15, nur unter Vertrauen 40', () => {
    const { w, id, old } = setup();
    const p = played(w, id, 16, 2, true);
    const at = (trust: number, goal: Club['seasonGoal'] = 'survival') => aiCoachChanges(setClub(p.w, id, (c) => ({ ...c, boardConfidence: trust, seasonGoal: goal })), p.date);
    const out = at(39);
    expect(headOf(out, id).id).toBe('coach-twin');
    expect(get(out, id).events.done.at(-1)).toMatchObject({ id: 'trainerWechsel', option: 'ziel' });
    expect(headOf(at(41), id).id).toBe(old.id);
    const early = played(w, id, 14, 2, true);
    expect(headOf(aiCoachChanges(setClub(early.w, id, (c) => ({ ...c, boardConfidence: 39, seasonGoal: 'survival' })), early.date), id).id).toBe(old.id);
    params({ 'COACH_FIRE.GOAL.TRUST': 0 });
    expect(headOf(at(39, 'title'), id).id).toBe(old.id);
  });

  it('Sommer: unter der Geduld des Vorstands, auch in Eskalationsstufe 2; ohne Schalter nie', () => {
    const { w, id, old } = setup((c) => c.profile !== 'patron' && !!c.lead);
    const low = setClub(w, id, (c) => ({ ...c, boardConfidence: 10, lead: { ...c.lead!, stage: 2 } }));
    expect(headOf(aiCoachSummer(low, w.date), id).id).toBe('coach-twin');
    expect(headOf(aiCoachSummer(setClub(low, id, (c) => ({ ...c, lead: { ...c.lead!, stage: 3 } })), w.date), id).id).toBe(old.id);
    expect(headOf(aiCoachSummer(setClub(low, id, (c) => ({ ...c, boardConfidence: 45 })), w.date), id).id).toBe(old.id);
    params({ 'COACH_FIRE.SUMMER': false });
    expect(headOf(aiCoachSummer(low, w.date), id).id).toBe(old.id);
  });

  it('Vertrauensvorschuss nach Können gegen die Liga: Schnitt 1/6 des Wegs zu 60, 1 Punkt besser 1/3, höchstens 1/2; zweiter Wechsel die Hälfte, danach nichts – auch nach einem Sommerwechsel', () => {
    const { w, id } = setup();
    params({ 'LAGE.RATE': { cabin: 0, lead: 0 }, 'LAGE.NEUTRAL': 0, 'GRADES_T14.ON': false }); // keine anderen Ereignisse in der Woche
    const monday = mondayOf(addDays(fixturesOfClub(w, id)[0].date, 7));
    const league = leagueCoachSkill(w, id, 0);
    const after = (above: number, changes: number, since: number) => {
      const dates = [-900, -600, 0].slice(3 - changes).map((d) => addDays(monday, d - since)), v = (league + above) * 10;
      const head = headOf(w, id), ratings = { ...head.ratings, tactics: v, motivation: v, discipline: v, development: v };
      const x = setClub({ ...w, staff: w.staff.map((s) => (s === head ? { ...s, ratings } : s)) }, id, (c) => ({ ...c, boardConfidence: 0, events: { ...c.events, week: null, coaching: { changes: dates, since: addDays(monday, -since), prev: null } } }));
      const out = get(runWeekEvents(x, monday), id);
      expect(out.events.done.some((d) => d.id === 'neuerBesen')).toBe(true);
      return [out.boardConfidence, coachSkill(headOf(x, id)) - league]; // Können ist ganzzahlig, der Ligaschnitt nicht
    };
    for (const since of [2, 100]) {
      for (const a of [-3, -1, 0, 1]) { const [v, d] = after(a, 1, since); expect(v).toBeCloseTo(Math.max(0, 10 + 10 * d), 0); }
      expect(after(-3, 1, since)[0]).toBe(0);
      expect([1, 2, 3].map((n) => after(4, n, since)[0])).toEqual([30, 15, 0]);
    }
  });

  it('Der Sportdirektor findet den Besten nach Können; ohne ihn trifft es öfter einen anderen', () => {
    const { w, id, old } = setup();
    const low = { ...old, id: 'coach-low', contract: null, ratings: { ...old.ratings, tactics: old.ratings.tactics - 30 } };
    const p = played({ ...w, staff: [...w.staff, low] }, id, 16, 2, true);
    const other = p.w.staff.filter((s) => s.role !== 'sportsDirector' || s.contract?.clubId !== id);
    const share = (skill: number | null) => {
      const staff = skill === null ? other : [...other, { ...old, id: 'sd', role: 'sportsDirector' as const, ratings: { ...old.ratings, scouting: skill * 10 } }];
      let hit = 0; for (let i = 0; i < 200; i++) hit += headOf(aiCoachChanges(setClub({ ...p.w, seed: i, staff }, id, (c) => ({ ...c, boardConfidence: 20, seasonGoal: 'survival' })), p.date), id).id === 'coach-twin' ? 1 : 0;
      return hit / 200;
    };
    // 45 % Treffer, sonst Zufall unter beiden: 0,45 + 0,55 / 2; bestes Können 0,9 + 0,1 / 2
    expect(share(null)).toBeGreaterThan(0.62); expect(share(null)).toBeLessThan(0.83); expect(share(20)).toBeGreaterThan(0.88);
    params({ 'COACH_FIRE.DIRECTOR': false }); expect(share(null)).toBe(1);
  });

  langsam('20 freie Cheftrainer über alle Klassen, der übrige Staff bleibt gleich', () => {
    const free = (w: World) => w.staff.filter((s) => s.role === 'headCoach' && !s.contract);
    const many = startWorld(2031, { singleLeague: true });
    params({ 'STAFF_POOL.HEAD_COACHES': 4 }); // wie vor E3.55
    const few = startWorld(2031, { singleLeague: true });
    expect(free(many).length).toBe(20); expect(free(few).length).toBe(4);
    const xs = free(many).map(coachSkill); expect(Math.min(...xs)).toBeLessThan(6); expect(Math.max(...xs)).toBeGreaterThan(12);
    expect(many.staff.slice(0, few.staff.length)).toEqual(few.staff);
  });

  it('neuer Cheftrainer ohne Entlassung (Vertrag lief aus, K-22 L81): kein „Neuer Besen“, auch wenn früher einmal jemand entlassen wurde (Lauf S5-L4: ungültige Moral)', () => {
    const { w, id } = setup();
    params({ 'LAGE.RATE': { cabin: 0, lead: 0 }, 'LAGE.NEUTRAL': 0, 'GRADES_T14.ON': false });
    const monday = mondayOf(addDays(fixturesOfClub(w, id)[0].date, 7)), since = addDays(monday, -40);
    for (const fired of [400, 800, 1550]) { // Emden: Entlassung im Mai 2027, neuer Trainer im August 2031
      const x = setClub(w, id, (c) => ({ ...c, boardConfidence: 20, events: { ...c.events, week: null, done: [], coaching: { changes: [addDays(monday, -fired)], since, prev: null } } }));
      const out = runWeekEvents(x, monday);
      expect(get(out, id).events.done.some((d) => d.id === 'neuerBesen')).toBe(false);
      expect(get(out, id).boardConfidence).toBe(20);
      expect(squadOf(out, id).every((p) => Number.isFinite(p.condition.morale))).toBe(true);
    }
  });

  it('ein Wechsel aus früheren Jahren wirkt zum Saisonstart nicht noch einmal (Lauf 3: ungültige Moral)', () => {
    const { w, id } = setup();
    params({ 'LAGE.RATE': { cabin: 0, lead: 0 }, 'LAGE.NEUTRAL': 0, 'GRADES_T14.ON': false });
    const monday = mondayOf(addDays(fixturesOfClub(w, id)[0].date, 7));
    for (const ago of [500, 1200]) {
      const since = addDays(monday, -ago);
      const x = setClub(w, id, (c) => ({ ...c, boardConfidence: 20, events: { ...c.events, week: null, done: [], coaching: { changes: [since], since, prev: null } } }));
      const out = runWeekEvents(x, monday);
      expect(get(out, id).events.done.some((d) => d.id === 'neuerBesen')).toBe(false);
      expect(get(out, id).boardConfidence).toBe(20);
      expect(squadOf(out, id).every((p) => Number.isFinite(p.condition.morale))).toBe(true);
    }
  });
});

describe('Unruhestifter und Kapitän', () => {
  it('zwei Feinde reichen; die drei Besten bleiben, Stufe 2 und Geld verhindern die Trennung', () => {
    const { w, id } = setup((c) => !!c.lead);
    const head = headOf(w, id);
    const base = crisis(w, id, -150);
    const best = [...squadOf(w, id)].sort((a, b) => overall(b) - overall(a)).slice(0, 3).map((p) => p.id);
    const seen = (ids: string[]) => ({ ...base, relations: { ...base.relations, ...Object.fromEntries(ids.map((x) => [pairKey(x, head.id), 150])) } });
    const all = seen(squadOf(w, id).map((p) => p.id));
    expect(calmOf(all, id)).toBeLessThan(-30);
    const r = troubleCheck(all, get(all, id), all.date);
    expect(r && 'release' in r && !best.includes(r.release.id)).toBe(true);
    const out = aiReleaseTroublemakers(all, all.date);
    expect(best.every((x) => squadOf(out, id).some((p) => p.id === x))).toBe(true);
    expect(squadOf(out, id).length).toBe(squadOf(all, id).length - 1);
    const check = (f: (c: Club) => Club) => { const x = setClub(all, id, f); return troubleCheck(x, get(x, id), x.date); };
    expect(check((c) => ({ ...c, lead: { ...c.lead!, stage: 2 } }))).toEqual({ blocked: 'stage' });
    expect(check((c) => ({ ...c, lead: { ...c.lead!, planEnd: 0, lower: 0 } }))).toEqual({ blocked: 'money' });
    // genau zwei Feindschaften
    const sq = squadOf(w, id), two = { ...w, relations: { ...w.relations, [pairKey(sq[0].id, sq[1].id)]: -200, [pairKey(sq[0].id, sq[2].id)]: -200, [pairKey(sq[0].id, head.id)]: 150 } };
    expect(troublemakers(two, id).map((x) => x.p.id)).toContain(sq[0].id);
  });

  it('jeder KI-Verein bekommt einen Kapitän; seine Beziehungen zählen dreifach', () => {
    const w = aiCaptains(startWorld(2026, { singleLeague: true }), '2026-09-14');
    const ai = w.clubs.filter((c) => c.matchplan && c.controller.type === 'ai');
    expect(ai.every((c) => squadOf(w, c.id).some((p) => p.id === c.matchplan!.captain && p.position !== 'G'))).toBe(true);
    const c = ai[0], cap = c.matchplan!.captain!;
    const rel = { ...w.relations }; for (const p of squadOf(w, c.id)) if (p.id !== cap) rel[pairKey(p.id, cap)] = -120;
    const bad = { ...w, relations: rel }, at = (W: number) => { params({ 'CABIN.CAPTAIN_W': W }); return cabinMood(bad, c.id); };
    expect(at(3)).toBeLessThan(at(1.5));
  });

  it('Krise: höchstens einmal je Saison ein neuer Kapitän, ohne Krise bleibt er', () => {
    const { w, id } = setup((c) => !!c.lead);
    const p = played(w, id, 12, 3);
    params({ 'EVT.PSY.ADVICE_MIN': 1, 'EVT.PSY.ADVICE_MAX': 1 });
    const named = aiCaptains(p.w, p.date), cap = get(named, id).matchplan!.captain!;
    expect(get(aiCaptains(named, p.date), id).matchplan!.captain).toBe(cap);
    const head = headOf(w, id), sq = squadOf(w, id);
    const c0 = crisis(named, id, -45), rel = { ...c0.relations };
    for (const q of sq) { rel[pairKey(q.id, head.id)] = 150; if (q.id !== cap) rel[pairKey(q.id, cap)] = -200; }
    const out = aiCaptains({ ...c0, relations: rel }, p.date), next = get(out, id);
    expect(next.matchplan!.captain).not.toBe(cap);
    expect(next.events.done.filter((d) => d.id === 'kapitaenWechsel').length).toBe(1);
    const nc = next.matchplan!.captain!, rel2 = { ...out.relations }; for (const q of sq) if (q.id !== nc) rel2[pairKey(q.id, nc)] = -250;
    expect(get(aiCaptains({ ...out, relations: rel2 }, addDays(p.date, 7)), id).matchplan!.captain).toBe(nc);
  });
});

describe('Mäzen und Aktionen für den Vorstand', () => {
  it('ehrt den Mäzen nur in der Krise und nur einmal je Saison', () => {
    const { w, id } = setup((c) => c.profile === 'patron' && !c.backer.gone && !!c.lead);
    const date = mondayOf(addDays(fixturesOfClub(w, id)[0].date, 14));
    const c = setClub(crisis(w, id, -60), id, (x) => ({ ...x, backer: { ...x.backer, mood: 50 }, events: { ...x.events, week: null, plan: [] } }));
    expect(calmOf(c, id)).toBeLessThan(-30);
    expect(get(planAiTermine(c, date), id).events.plan).toMatchObject([{ id: 'maezenAbend', option: 'ehrung' }]);
    const again = setClub(c, id, (x) => ({ ...x, events: { ...x.events, rules: [{ id: 'maezenGeehrt', season: w.season }] } }));
    expect(get(planAiTermine(again, date), id).events.plan[0]?.option).not.toBe('ehrung');
    const calm = setClub(c, id, (x) => ({ ...x, boardConfidence: 70, mood: { ...x.mood, fans: 60 } }));
    expect(get(planAiTermine({ ...calm, relations: w.relations }, date), id).events.plan[0]?.option).not.toBe('ehrung');
  });

  it('Benefizspiel in der Krise, ab Stufe 2 Kindertag, höchstens jedes vierte Heimspiel', () => {
    const { w, id } = setup((c) => !!c.lead);
    const c = crisis(w, id, -60);
    const homes = fixturesOfClub(w, id).filter((f) => f.home === id && f.stage === 'regular');
    // ein Heimspiel ohne Derby, das erste seiner Woche und nicht der Auftakt
    const home = homes.find((f, i) => i > 0 && !get(w, id).rivals.includes(f.away) && mondayOf(homes[i - 1].date) !== mondayOf(f.date))!;
    const date = mondayOf(home.date);
    const acts = (x: World) => Object.values(get(aiCrisisActions(x, date), id).stadium.actions);
    expect(acts(c)).toEqual(['benefiz']);
    expect(acts(setClub(c, id, (x) => ({ ...x, lead: { ...x.lead!, stage: 2 } })))).toEqual(['kindertag']);
    const g = (actionId: string | null) => ({ actionId }) as Club['stadium']['games'][number];
    expect(acts(setClub(c, id, (x) => ({ ...x, stadium: { ...x.stadium, games: [g('benefiz'), g(null), g(null)] } })))).toEqual([]);
    expect(acts(w)).toEqual([]);
  });
});

describe('Fans gegen das Saisonziel (E3.54)', () => {
  it('4 Punkte je Platz ab dem 10. Spiel, höchstens 15; Klassenerhalt verfehlt zählt wie drei Plätze', () => {
    const { w, id } = setup();
    const mid = (n: number, lost: number, goal: Club['seasonGoal']) => { const p = played(w, id, n, lost, lost === n); const x = setClub(p.w, id, (c) => ({ ...c, seasonGoal: goal })); return { v: goalMid(x, id), place: regularTableOf(x, compOf(x, id)!, get(x, id).leagueId).findIndex((r) => r.clubId === id) + 1 }; };
    expect(mid(9, 9, 'title').v).toBe(0);
    const bad = mid(12, 12, 'survival'); expect(bad.place).toBeGreaterThanOrEqual(13); expect(bad.v).toBe(-12);
    expect(mid(12, 12, 'title').v).toBe(-15);
    const good = mid(12, 0, 'quarterfinal'); expect(good.place).toBe(1); expect(good.v).toBe(15);
    params({ 'FANS_T14.GOAL.PER': 0 }); expect(mid(12, 12, 'title').v).toBe(0);
  });

  it('S3-37: Fans messen an der Kaderstärke, nicht am verschobenen Ziel der Vorstandssitzung – auch am Anschlag', () => {
    const { w, id } = setup();
    const start = setClub(w, id, (c) => ({ ...c, seasonGoal: 'quarterfinal' }));
    const board = (goalShift: number): Parameters<typeof applyBoardMeeting>[1] => ({ pkg: 'test', salaryFactor: 1, goalShift, grant: 0, negotiated: 'no', outcome: null, vacation: null, ultimatum: false });
    for (const [goalShift, goal] of [[-1, 'prePlayoffs'], [1, 'semifinal']] as const) {
      const x = applyBoardMeeting(start, board(goalShift), id);
      expect(get(x, id).seasonGoal).toBe(goal); expect(fanGoal(get(x, id))).toBe('quarterfinal');
      const f = finalGoals(setClub(x, id, (c) => ({ ...c, lead: { ...c.lead!, goalFinal: false } })));
      const plain = finalGoals(setClub(start, id, (c) => ({ ...c, lead: { ...c.lead!, goalFinal: false, goalShift: 0 } })));
      expect(fanGoal(get(f, id))).toBe(get(plain, id).seasonGoal);
    }
    const low = applyBoardMeeting(setClub(w, id, (c) => ({ ...c, seasonGoal: 'survival' })), board(-1), id);
    expect(fanGoal(get(low, id))).toBe('survival');
    expect(get(applyBoardMeeting(start, board(0), id), id).lead!.squadGoal).toBeUndefined();
  });

  it('Fan-Tag im Derby nur bei Fans unter 50, keine Termine ohne Anlass', () => {
    const { w, id } = setup((c) => c.rivals.length > 0);
    const homes = fixturesOfClub(w, id).filter((f) => f.home === id), derby = homes.slice(1).find((f) => get(w, id).rivals.includes(f.away))!;
    const act = (fans: number) => { const x = setClub(w, id, (c) => ({ ...c, mood: { ...c.mood, fans } })); return aiAction(x, get(x, id), derby); };
    expect(act(49)).toBe('fantag'); expect(act(51)).not.toBe('fantag');
    expect(CONFIG.EVT.AI_TERMIN_CHANCE).toBe(0);
  });
});

describe('Messung', () => {
  it('Führungsdrittel und Zähler stehen im Bericht', () => {
    const w = aiCaptains(startWorld(2026, { singleLeague: true }), '2026-09-14');
    const season = () => {
      const m = LAB.measuresCollector([1]); m.seasonStart(w, () => 1);
      for (let i = 0; i < 8; i++) m.week(w, () => 1);
      m.end(w, () => 1);
      const ids = w.clubs.filter((c) => c.matchplan).map((c) => c.id);
      return { leagues: [{ lv: 1, teams: ids.length, state: { calm: { start: Object.fromEntries(ids.map((id) => [id, 0])), weeks: Object.fromEntries(ids.map((id, i) => [id, Array(8).fill(i === 0 ? -50 : i === 1 ? 50 : 0)])) }, measures: m.out[1] } }] };
    };
    const md = LAB.measuresReport([{ key: 'x', runs: [{ data: [season(), season(), season()] }] as never }]).join('\n');
    expect(md).toContain('| 1 | gut |'); expect(md).toContain('Trainerwechsel: Sommer'); expect(md).toMatch(/erholt/);
    expect(CONFIG.CABIN.CAPTAIN_W).toBe(3);
  });
});
