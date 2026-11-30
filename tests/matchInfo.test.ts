/** Vorbericht und Three Stars (V1.1 Phase 1) */
import { describe, it, expect } from 'vitest';
import { simulateMatch, threeStars, winningGoalScorer, matchPreview, matchInputFor, nextFixtureOf, humanClub } from '@ehm/core';
import { world, input, comp } from './helpers.ts';
import { human60 } from './fixtures.ts';

describe('Three Stars', () => {
  const clubs = world.clubs.filter((c) => c.leagueId === world.clubs[0].leagueId);
  const results = Array.from({ length: 40 }, (_, i) => simulateMatch({
    home: input(clubs[i % clubs.length].id), away: input(clubs[(i + 1) % clubs.length].id),
    seed: 900 + i, phase: 'regular', format: world.leagues.find((l) => l.id === clubs[0].leagueId)!.format,
  }));

  it('liefert drei verschiedene Spieler mit Begründung, bester zuerst', () => {
    for (const r of results) {
      const s = threeStars(r);
      expect(s).toHaveLength(3);
      expect(new Set(s.map((x) => x.playerId)).size).toBe(3);
      expect(s[0].score).toBeGreaterThanOrEqual(s[1].score);
      expect(s[1].score).toBeGreaterThanOrEqual(s[2].score);
      for (const x of s) expect(x.reason.length).toBeGreaterThan(3);
    }
  });

  it('Siegtor gehört zum Sieger und wird genannt', () => {
    const r = results.find((x) => x.decidedIn === 'REG')!;
    const gwg = winningGoalScorer(r)!;
    const win = r.score[0] > r.score[1] ? 0 : 1;
    expect(r.playerStats.find((p) => p.playerId === gwg)?.team).toBe(win);
  });

  it('Torhüter und Verteidiger haben echte Chancen', () => {
    const all = results.flatMap((r) => threeStars(r).map((s) => r.playerStats.find((p) => p.playerId === s.playerId)!));
    const goalies = all.filter((p) => p.shotsAgainst > 0).length / all.length;
    expect(goalies).toBeGreaterThan(0.08);
    expect(goalies).toBeLessThan(0.5);
  });

  it('wird mit jedem Ergebnis gespeichert', () => {
    const w = human60();
    const f = comp(w)!.fixtures.find((x) => x.result)!;
    expect(f.result!.stars).toHaveLength(3);
  });
});

describe('Vorbericht', () => {
  it('beschreibt das nächste Spiel des Managers', () => {
    const w = human60();
    const me = humanClub(w)!;
    const c = comp(w)!;
    // nächstes eigenes Spiel; ist keins offen, das letzte gespielte ohne Ergebnis
    const next = nextFixtureOf(c, me.id);
    const f = next?.stage === 'regular' ? next : { ...c.fixtures.filter((x) => x.stage === 'regular' && (x.home === me.id || x.away === me.id)).at(-1)!, result: undefined };
    const p = matchPreview(w, f);
    expect(p.teams[0].clubId).toBe(f.home);
    expect(p.teams[0].place).toBeGreaterThan(0);
    expect(p.teams[0].form.length).toBe(5);
    expect(p.teams[0].strength).toBeGreaterThan(0);
    expect(p.teams[0].goalie?.playerId).toBe(w.clubs.find((c) => c.id === f.home)!.matchplan!.goalies[0]);
    expect(p.headline.length).toBeGreaterThan(10);
    expect(['home', 'away', 'open']).toContain(p.role);
    // reine Funktion: Welt bleibt unverändert, Spiel danach unverändert spielbar
    expect(() => matchInputFor(w, f)).not.toThrow();
  });
});
