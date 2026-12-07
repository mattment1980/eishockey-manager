/**
 * Vertragstest MatchResult (A-12, Schritt 6): jedes Spielergebnis ist in sich stimmig – für die bisherige Engine und K-08.
 * Tore in der Ereignisliste = Spielstand, Spielersummen = Teamsummen, jedes Tor mit Schütze, Eiszeiten ≈ 60 Min × 5,
 * Zeit läuft vorwärts, Drittelergebnisse = Endstand.
 */
import { describe, it, expect, afterAll } from 'vitest';
import { ENGINE_CONSTANTS as C, Narrator, simulateMatch, type MatchResult } from '@ehm/core';
import { world, input } from './helpers.ts';

const fmt = world.leagues[0].format;
const [h, a] = [world.clubs[0].id, world.clubs[1].id];
const saved = C.ENGINE;
afterAll(() => { (C as { ENGINE: string }).ENGINE = saved; });

function check(r: MatchResult, keep: boolean) {
  const so = r.decidedIn === 'SO' ? 1 : 0;
  const goals = r.events.filter((e) => e.type === 'goal');
  expect(goals.length + so).toBe(r.score[0] + r.score[1]);
  for (const g of goals) expect(g.players?.scorer).toBeTruthy();
  for (const s of [0, 1] as const) {
    const mine = r.playerStats.filter((p) => p.team === s);
    const sum = (k: 'goals' | 'shotsOnGoal' | 'shotAttempts' | 'blocks' | 'hits') => mine.reduce((x, p) => x + p[k], 0);
    expect(sum('goals')).toBe(r.teamStats[s].goals);
    expect(sum('shotsOnGoal')).toBe(r.teamStats[s].shotsOnGoal);
    expect(sum('shotAttempts')).toBe(r.teamStats[s].shotAttempts);
    expect(sum('blocks')).toBe(r.teamStats[s].blocks);
    expect(r.teamStats[s].shotsOnGoal).toBeLessThanOrEqual(r.teamStats[s].shotAttempts);
    // Eiszeit der Feldspieler: Spieldauer (Eiszeit der Torhüter) × 5 – Strafen, leeres Tor und 3 gegen 3 verschieben das etwas
    const goalieIds = new Set([...(s === 0 ? input(h) : input(a)).plan.goalies]);
    const skaterToi = mine.filter((p) => !goalieIds.has(p.playerId)).reduce((x, p) => x + p.toi, 0);
    const len = Math.max(3600, mine.filter((p) => goalieIds.has(p.playerId)).reduce((x, p) => x + p.toi, 0));
    expect(skaterToi / (len * 5)).toBeGreaterThan(0.8);
    expect(skaterToi / (len * 5)).toBeLessThan(1.2);
    // Torhüter: Schüsse gegen = Paraden + Gegentore
    for (const p of mine) expect(p.shotsAgainst).toBe(p.saves + p.goalsAgainst);
  }
  const per = r.periodScores.reduce((x, p) => [x[0] + p[0], x[1] + p[1]], [0, 0]);
  expect(per[0] + per[1] + so).toBe(r.score[0] + r.score[1]);
  if (keep) {
    for (let i = 1; i < r.events.length; i++) expect(r.events[i].t).toBeGreaterThanOrEqual(r.events[i - 1].t - 1);
    for (let i = 1; i < r.ticker.length; i++) expect(r.ticker[i].t).toBeGreaterThanOrEqual(r.ticker[i - 1].t - 1);
  }
}

describe('Vertragstest MatchResult', () => {
  for (const eng of ['classic', 'k08'] as const) {
    it(`Engine ${eng}: Ergebnisse sind stimmig (mit und ohne Protokoll)`, () => {
      (C as { ENGINE: string }).ENGINE = eng;
      for (let s = 0; s < 24; s++) {
        const keep = s % 3 !== 0;
        const r = simulateMatch({ home: input(h), away: input(a), seed: `v${s}`, phase: s % 4 === 1 ? 'playoff' : 'regular', format: fmt, keepEvents: keep });
        check(r, keep);
      }
    });
  }
  it('K-08: Szenenprotokoll nur im Live-Spiel, Tore im Protokoll = Spielstand, Zeitlupe für jedes Tor', () => {
    (C as { ENGINE: string }).ENGINE = 'k08';
    const base = { home: input(h), away: input(a), phase: 'regular' as const, format: fmt };
    for (let s = 0; s < 6; s++) {
      const full = simulateMatch({ ...base, seed: `z${s}`, keepEvents: true });
      const lean = simulateMatch({ ...base, seed: `z${s}`, keepEvents: false });
      expect(lean.scenes).toBeUndefined();
      expect(full.score).toEqual(lean.score);
      expect(full.playerStats).toEqual(lean.playerStats);
      const sc = full.scenes!;
      expect(sc.filter((x) => x.kind === 'goal').length + (full.decidedIn === 'SO' ? 1 : 0)).toBe(full.score[0] + full.score[1]);
      for (let i = 1; i < sc.length; i++) expect(sc[i].t).toBeGreaterThanOrEqual(sc[i - 1].t);
      // Vorlagen nur aus der Kette: jeder Vorlagengeber stand mit dem Schützen auf dem Eis (gleiche Seite)
      for (const g of sc.filter((x) => x.kind === 'goal')) for (const id of g.assists as string[]) expect(full.playerStats.find((p) => p.playerId === id)?.team).toBe(g.side);
      const players: Record<string, { first: string; last: string; pos: string; age: number; captain: boolean; homegrown: boolean; gp: number; goals: number; points: number }> = {};
      for (const p of [...base.home.players, ...base.away.players]) players[p.id] = { first: p.firstName, last: p.lastName, pos: p.position, age: 25, captain: false, homegrown: false, gp: 0, goals: 0, points: 0 };
      const team = { name: 'X', short: 'X', city: 'X', nick: 'die X', arena: 'Halle', place: null, streak: 0 };
      const nar = new Narrator(full, { seed: `z${s}`, teams: [team, team], players, derby: false, stage: 'regular', tableSize: 14 });
      for (const e of full.events.filter((x) => x.type === 'goal' && x.players?.scorer)) {
        const z = nar.slowMo(e);
        if (!z) continue; // Tor ins leere Tor ohne Schuss (Befreiung)
        expect(z.some((b) => b.kind === 'ausgang')).toBe(true);
        for (const b of z) expect(b.text).not.toMatch(/\{\w+\}|Mismatch/);
      }
    }
  });
});
