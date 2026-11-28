import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import {
  playDays, OFFSEASON_PHASES, talkView, answerTalk, coachTalks, TOPICS, topicDef, developSummer, overall,
  coachPlanTests, scheduleTest, testSlots, testBlocked, playTest, TEST,
} from '@ehm/core';
import { generateWorld, advanceOffseason, offseasonPhase, exportWorldJson, importWorldJson } from '@ehm/data';

const human = (w: World, id: string): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, controller: { type: 'human' as const } } : c)) });
const toPhase = (w: World, id: string) => { while (offseasonPhase(w) !== null && OFFSEASON_PHASES[offseasonPhase(w)!].id !== id) w = advanceOffseason(w); return w; };

// eine gespielte Saison, gemeinsam genutzt
let base = generateWorld(2031);
const me = base.clubs[0].id;
base = playDays(human(base, me), 1000);

describe('Sommerpause: Exit-Gespräche', () => {
  it('Phasen ohne Transfermarkt; in der Kaderplanung hat jeder bleibende Spieler ein Gespräch', () => {
    expect(OFFSEASON_PHASES.map((p) => p.id)).toEqual(['end', 'review', 'talks', 'summer', 'kickoff', 'camp', 'preseason']);
    const w = toPhase(base, 'talks');
    const talks = Object.values(w.offseason!.talks);
    expect(talks.length).toBeGreaterThan(15);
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
    const ids = Object.keys(w.offseason!.talks);
    // Thema erzwingen, um jede Antwort sicher zu prüfen
    const force = (x: World, id: string, topic: string): World => ({ ...x, offseason: { ...x.offseason!, talks: { ...x.offseason!.talks, [id]: { ...x.offseason!.talks[id], topic } } } });
    const longer = ids.find((id) => w.players.find((p) => p.id === id)!.contract!.untilSeason > w.season)!;
    const sal = w.players.find((p) => p.id === longer)!.contract!.salary;
    let x = answerTalk(force(w, longer, 'raise'), longer, 'raise');
    expect(x.players.find((p) => p.id === longer)!.contract!.salary).toBeGreaterThan(sal);
    expect(x.offseason!.talks[longer].answer).toBe('raise');
    expect(x.offseason!.talks[longer].outcome).toBeTruthy();
    // zweite Antwort auf dasselbe Gespräch wird ignoriert
    expect(answerTalk(x, longer, 'bonus')).toBe(x);
    x = answerTalk(force(w, longer, 'icetime'), longer, 'promise');
    expect(x.players.find((p) => p.id === longer)!.contract!.promises.length).toBeGreaterThan(0);
    x = answerTalk(force(w, longer, 'icetime'), longer, 'release');
    expect(x.players.find((p) => p.id === longer)!.contract!.untilSeason).toBe(w.season);
    // Co-Trainer führt den Rest mit der Standardantwort
    w = coachTalks(w);
    expect(Object.values(w.offseason!.talks).every((t) => t.answer && t.byCoach)).toBe(true);
    for (const topic of TOPICS) expect(topic.answers.some((a) => a.id === topic.fallback)).toBe(true);
  });

  it('Sommerfaktor verstärkt die Entwicklung, Startmoral greift beim Saisonwechsel', () => {
    let w = toPhase(base, 'talks');
    const young = w.players.filter((p) => w.offseason!.talks[p.id] && p.hidden.potential - overall(p) > 3).sort((a, b) => (b.hidden.potential - overall(b)) - (a.hidden.potential - overall(a)))[0];
    expect(young).toBeDefined();
    const set = (dev: number, startMorale: number): World => ({ ...w, offseason: { ...w.offseason!, talks: { ...w.offseason!.talks, [young.id]: { ...w.offseason!.talks[young.id], answer: 'x', dev, startMorale } } } });
    const grow = (x: World) => overall(developSummer(x, x.season + 1).world.players.find((p) => p.id === young.id)!) - overall(young);
    expect(grow(set(1.15, 0))).toBeGreaterThan(grow(set(1, 0)));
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
    expect(w.offseason!.tests.length).toBe(TEST.MIN);
    expect(new Set(w.offseason!.tests.map((t) => t.opponent)).size).toBe(TEST.MIN);
    // höchstens 6, ein Tag Pause
    const t0 = w.offseason!.tests[0];
    expect(testBlocked(w, t0.date)).toBeTruthy();
    for (const d of slots) w = scheduleTest(w, d, t0.opponent, true);
    expect(w.offseason!.tests.length).toBe(TEST.MAX);
    const stats = JSON.stringify(w.competition!.stats);
    const ledger = JSON.stringify(w.clubs.find((c) => c.id === me)!.finances.ledger);
    w = playTest(w, me, t0.id);
    expect(w.offseason!.tests.find((t) => t.id === t0.id)!.result).toBeTruthy();
    expect(JSON.stringify(w.competition!.stats)).toBe(stats);
    if (t0.home) expect(JSON.stringify(w.clubs.find((c) => c.id === me)!.finances.ledger)).not.toBe(ledger);
    expect(w.market.news.some((n) => n.text.startsWith('Testspiel'))).toBe(true);
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    // nach dem Saisonstart ist die Sommerpause vorbei; alle Spiele wurden vorher ausgetragen
    expect(w.offseason).toBeNull();
    expect(w.market.news.filter((n) => n.text.startsWith('Testspiel')).length).toBe(TEST.MAX);
    expect(w.competition!.day).toBe(0);
  });

  it('alter Spielstand (v16) mitten in der Sommerpause lädt mit verschobener Phase', () => {
    const w = toPhase(base, 'kickoff');
    const raw = JSON.parse(exportWorldJson(w));
    raw.schemaVersion = 16;
    raw.offseason.phase = 5; // früher: Saisonwechsel = Phase 5 (mit Transfermarkt)
    delete raw.offseason.talks; delete raw.offseason.tests;
    const res = importWorldJson(JSON.stringify(raw));
    expect(res.ok).toBe(true);
    if (res.ok) { expect(res.world.offseason!.phase).toBe(4); expect(res.world.offseason!.tests).toEqual([]); }
  });
});
