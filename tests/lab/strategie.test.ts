/** Tests: gewürfelte Spielergebnisse und Vereinsstrategien (Simulationsumgebung, Lieferung 4) */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { MIN_STAFF_ROLES, expectedOtherCosts, levelOfClub, matchInputFor, playDay, policyOf, prepareMatchday } from '@ehm/core';
import { LAB } from '@ehm/data';
import { AiPolicySchema, WorldSchema } from '@ehm/schema';
import { STRATEGIES, climbs, compareStrategies, phases, pickClubs, quickPlayer, quickResult, type Calibration, type Point, type StrategyResult } from '@ehm/sim';
import { einmal, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const cal = (JSON.parse(readFileSync(new URL('../../packages/sim/calibration.json', import.meta.url), 'utf8')) as { levels: Calibration }).levels;
const world = startWorld(2026);

describe('Gewürfeltes Spielergebnis', () => {
  const day = einmal(() => {
    const w = prepareMatchday(world), fixtures = w.competitions.flatMap((c) => c.fixtures.filter((f) => f.day === c.day + 1 && !f.result));
    return { w, inputs: fixtures.map((f) => ({ f, input: matchInputFor(w, f) })) };
  });

  langsam('ist in sich stimmig: Tore, Vorlagen, Torhüter, Eiszeit', () => {
    for (const { f, input } of day().inputs) {
      const r = quickResult(input, levelOfClub(day().w, f.home), cal);
      expect(r.synthetic).toBe(true);
      expect(r.score[0]).not.toBe(r.score[1]);
      const so = r.decidedIn === 'SO' ? 1 : 0;
      for (const s of [0, 1] as const) {
        const mine = r.playerStats.filter((x) => x.team === s);
        const won = r.score[s] > r.score[1 - s];
        const goals = r.score[s] - (won ? so : 0);
        expect(mine.reduce((t, x) => t + x.goals, 0)).toBe(goals);
        expect(r.teamStats[s].goals).toBe(goals);
        expect(r.events.filter((e) => e.type === 'goal' && e.team === s).length).toBe(goals);
        expect(r.periodScores.reduce((t, p) => t + p[s], 0)).toBe(goals);
        const g = r.playerStats.find((x) => x.team === 1 - s && x.shotsAgainst > 0)!;
        expect(g.goalsAgainst).toBe(goals);
        expect(g.saves).toBe(g.shotsAgainst - goals);
        expect(g.shotsAgainst).toBe(r.teamStats[s].shotsOnGoal);
        // 5 Feldspieler je Seite auf dem Eis
        const skaters = mine.filter((x) => x.shotsAgainst === 0 && x.playerId !== (s === 0 ? input.home : input.away).plan.goalies[0]);
        const secs = r.decidedIn === 'REG' ? 3600 : 3900;
        expect(Math.abs(skaters.reduce((t, x) => t + x.toi, 0) - 5 * secs)).toBeLessThan(40);
      }
    }
  });

  langsam('hängt nur am Startwert des Spiels; Playoffs enden nie im Penaltyschießen', () => {
    const { f, input } = day().inputs[0];
    const lv = levelOfClub(day().w, f.home);
    expect(quickResult(input, lv, cal)).toEqual(quickResult(input, lv, cal));
    for (let i = 0; i < 60; i++) expect(quickResult({ ...input, seed: `p${i}`, phase: 'playoff' }, lv, cal).decidedIn).not.toBe('SO');
  });

  langsam('der Favorit gewinnt öfter, der Heimvorteil wirkt', () => {
    const top = [...day().inputs].sort((a, b) => b.input.home.players.length - a.input.home.players.length)[0];
    const lv = levelOfClub(day().w, top.f.home);
    const wins = (edge: number) => Array.from({ length: 400 }, (_, i) => quickResult({ ...top.input, seed: `h${i}`, homeEdge: edge }, lv, cal)).filter((r) => r.score[0] > r.score[1]).length;
    expect(wins(0.25)).toBeGreaterThan(wins(0) + 20);
  });

  langsam('der Spieltag läuft mit gewürfelten Ergebnissen durch (Statistik, Tabelle, Müdigkeit)', () => {
    const r = playDay(world, { play: quickPlayer(cal) });
    const ids = Object.keys(r.results);
    expect(ids.length).toBeGreaterThan(10);
    expect(Object.values(r.results).every((x) => x.synthetic)).toBe(true);
    const played = r.world.competitions.flatMap((c) => c.fixtures).filter((f) => ids.includes(f.id));
    expect(played.every((f) => f.result && f.result.stars?.length === 3 && !f.result.grades)).toBe(true);
    expect(r.world.players.some((p) => p.condition.fitness < 100)).toBe(true);
    expect(() => WorldSchema.parse(r.world)).not.toThrow();
    // ohne Spielfunktion rechnet die Engine wie bisher
    expect(Object.values(playDay(world).results).some((x) => x.synthetic)).toBe(false);
  });
});

describe('Vereinsstrategien', () => {
  it('fertige Strategien sind gültig; ohne Strategie und beim Manager-Verein gilt keine Vorgabe', () => {
    for (const s of Object.values(STRATEGIES)) expect(() => AiPolicySchema.strict().parse(s.policy)).not.toThrow();
    expect(STRATEGIES.kontrolle.policy).toEqual({});
    expect(policyOf(world.clubs[0])).toEqual({});
    expect(world.clubs.every((c) => c.controller.policy === undefined)).toBe(true);
    expect(policyOf({ ...world.clubs[0], controller: { type: 'human', policy: { youth: 'min' } } })).toEqual({});
  });

  it('wählt je Ligaebene einen Verein nach Etat', () => {
    const arm = pickClubs(world, 'arm'), reich = pickClubs(world, 'reich');
    expect(arm.map((c) => c.level)).toEqual([1, 2, 3]);
    const budget = (id: string) => world.clubs.find((c) => c.id === id)!.finances.budget;
    arm.forEach((c, i) => expect(budget(c.id)).toBeLessThan(budget(reich[i].id)));
  });

  it('„nur Gehälter“ wirkt sofort: Betrieb, Akademie, Personal auf dem Minimum, das Spielerbudget wächst', () => {
    const [c] = pickClubs(world, 'mittel');
    const w = LAB.applyPolicies(world, { [c.id]: STRATEGIES['nur-gehaelter'].policy });
    const before = world.clubs.find((x) => x.id === c.id)!, after = w.clubs.find((x) => x.id === c.id)!;
    expect(policyOf(after)).toEqual(STRATEGIES['nur-gehaelter'].policy);
    expect(after.business.office).toEqual({ sales: 'low', marketing: 'low', fans: 'low', admin: 'low' });
    expect(after.business.media).toBe('none');
    expect(after.academy.helpers).toBe(0);
    expect(after.academy.housing).toBe('none');
    expect(w.staff.filter((s) => s.contract?.clubId === c.id).every((s) => MIN_STAFF_ROLES.includes(s.role))).toBe(true);
    expect(expectedOtherCosts(w, after)).toBeLessThan(expectedOtherCosts(world, before));
    // Mehr Geld für Spieler; der ganze Rahmen kann sinken, weil das Personal auf dem Minimum steht
    expect(after.plan!.players).toBeGreaterThan(before.plan!.players);
    // die übrigen Vereine bleiben unberührt
    expect(w.clubs.filter((x) => x.id !== c.id)).toEqual(world.clubs.filter((x) => x.id !== c.id));
    // „kontrolle“ ändert nichts außer dem (leeren) Eintrag
    const k = LAB.applyPolicies(world, { [c.id]: {} }).clubs.find((x) => x.id === c.id)!;
    expect({ ...k, controller: before.controller }).toEqual(before);
  });

  it('Auswertung: gepaart je Welt, „vorn ab Saison“ und Abschnitte', () => {
    expect(phases(15).map((p) => [p.from, p.to])).toEqual([[0, 3], [3, 10], [10, 15]]);
    expect(phases(2).length).toBe(1);
    const pt = (place: number, balance: number): Point => ({ level: 1, out: false, place, ppg: 1.5, strength: 12, margin: 2, balance, income: 1000, frame: 500, fans: 50, fill: 80, budget: 2000, seats: 4000, youth: 200 });
    const res = (name: string, seed: number, places: number[]): StrategyResult => ({ configHash: 'x', seconds: 1, name, seed, wealth: 'mittel', clubs: [{ id: 'a', name: 'A', level: 1, series: places.map((p, i) => pt(p, 100 + i * (name === 'b' ? 10 : 0) + seed)) }] });
    const results = [1, 2, 3].flatMap((seed) => [res('a', seed, [5, 5, 5, 5, 5, 5]), res('b', seed, [7, 6, 5, 4, 3, 2 + seed / 10])]);
    const [t] = compareStrategies(results, 'a', 6);
    const b = t.rows.find((r) => r.name === 'b')!;
    expect(b.ahead.place).toBe(4);
    expect(b.ahead.balance).toBe(2);
    expect(b.cells.place[0].vs!.diff).toBeCloseTo(1, 5);
    expect(b.cells.place.at(-1)!.vs!.hi).toBeLessThan(0);
    expect(t.rows.find((r) => r.name === 'a')!.cells.place[0].vs).toBeNull();
  });

  it('Etablieren: Aufstieg zählt, wenn er vier Saisons hält; kürzere Läufe nur bis zu ihrem Ende', () => {
    const pt = (level: number, ppg: number, balance: number): Point => ({ level, out: false, place: 14 * level, ppg, strength: 12, margin: 2, balance, income: 1000, frame: 500, fans: 50, fill: 80, budget: 2000, seats: 4000, youth: 200 });
    const res = (name: string, seed: number, levels: number[], ppg: number): StrategyResult => ({ configHash: 'x', seconds: 1, name, seed, wealth: 'mittel', clubs: [{ id: 'a', name: 'A', level: 2, series: levels.map((l, i) => pt(l, ppg, i ? 1 : -1)) }] });
    const results = [
      res('a', 1, [2, 2, 2, 2, 2, 2, 2, 2], 1.5), res('a', 2, [2, 1, 2, 2, 2, 2, 2, 2], 1.5), res('a', 3, [2, 2, 2, 3, 3, 3, 3, 3], 1.5),
      res('b', 1, [2, 1, 1, 1, 1, 2], 1.65), res('b', 2, [2, 2, 2, 2, 1, 1], 1.65), res('b', 3, [2, 2, 2, 2, 2, 2], 1.65),
    ];
    const at = (h: number, name: string) => climbs(results, 'a', h).find((c) => c.name === name);
    expect(at(8, 'b')).toBeUndefined();
    expect(at(8, 'a')).toMatchObject({ worlds: 3, up: 1, judged: 1, held: 0, points: null });
    const b = at(6, 'b')!;
    expect(b).toMatchObject({ up: 2, judged: 1, held: 1 });
    expect(b.above).toBeCloseTo((100 * (4 / 6 + 2 / 6)) / 3, 5);
    expect(b.points!.diff).toBeCloseTo(10, 5);
    expect(b.minus).toBeCloseTo(100 / 6, 5);
  });
});
