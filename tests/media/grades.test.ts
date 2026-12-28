/** Spielernoten (L-02): Rechnung, Grenzen, Speicherung */
import { describe, it, expect } from 'vitest';
import { simulateMatch, gradeMatch, gradeExpect, gradeValues, gradesOf, humanComp, type MatchResult } from '@ehm/core';
import { world, input } from '../helpers.ts';
import { humanSeason } from '../fixtures.ts';

const [h, a] = world.clubs.filter((c) => c.matchplan).slice(0, 2);
const base = simulateMatch({ home: input(h.id), away: input(a.id), seed: 7, phase: 'regular', format: world.leagues[0].format });
const pos = new Map(world.players.map((p) => [p.id, p.position]));
const plans = [h.matchplan!, a.matchplan!] as [typeof h.matchplan & object, typeof a.matchplan & object];
const clone = (r: MatchResult): MatchResult => JSON.parse(JSON.stringify(r));
const grade = (r: MatchResult) => gradeMatch(r, plans, (id) => pos.get(id));

describe('Spielernoten', () => {
  it('Note gegen die Erwartung (T-14 S3 P3): gleiche Leistung, höherer Offensivwert → höhere Erwartung → schlechtere Note', () => {
    const byId = new Map(world.players.map((p) => [p.id, p]));
    // ein Spieler mit mittlerer Note, damit sie sich verschlechtern kann
    const all = gradeValues(base, plans, (id) => pos.get(id), gradeExpect(plans, byId)!);
    const s = base.playerStats.find((x) => x.team === 0 && pos.get(x.playerId) === 'C' && x.toi > 600 && all[x.playerId] > 1 && all[x.playerId] < 6)!;
    const p = byId.get(s.playerId)!;
    const star = { ...p, skater: { ...p.skater!, shotAccuracy: p.skater!.shotAccuracy + 40, passing: p.skater!.passing + 40, puckHandling: p.skater!.puckHandling + 40 } };
    const g0 = gradeValues(base, plans, (id) => pos.get(id), gradeExpect(plans, byId)!)[s.playerId];
    const g1 = gradeValues(base, plans, (id) => pos.get(id), gradeExpect(plans, new Map([...byId, [p.id, star]]))!)[s.playerId];
    expect(g1).toBeGreaterThan(g0);
    expect(g0).toBeGreaterThanOrEqual(1); expect(g0).toBeLessThanOrEqual(6);
  });

  it('alle Noten liegen zwischen 1,0 und 6,0 in halben Schritten', () => {
    const g = Object.values(grade(base));
    expect(g.length).toBeGreaterThan(30);
    for (const x of g) { expect(Number.isInteger(x)).toBe(true); expect(x).toBeGreaterThanOrEqual(2); expect(x).toBeLessThanOrEqual(12); }
  });

  it('Hattrick → sehr gute Note', () => {
    const r = clone(base);
    const s = r.playerStats.find((x) => x.toi > 900 && pos.get(x.playerId) === 'C')!;
    Object.assign(s, { goals: 3, shotsOnGoal: s.shotsOnGoal + 3, xg: s.xg + 1.2 });
    expect(grade(r)[s.playerId]).toBeLessThanOrEqual(3); // 1,5 oder besser
  });

  it('Torhüter mit vielen Gegentoren bei wenig xG → schlechte Note', () => {
    const r = clone(base);
    const g = r.playerStats.find((x) => pos.get(x.playerId) === 'G' && x.team === 0 && x.toi > 3000)!;
    Object.assign(g, { goalsAgainst: 6, saves: g.shotsAgainst - 6 });
    r.teamStats[1].xg = 1.5;
    r.score = [1, 6];
    expect(grade(r)[g.playerId]).toBeGreaterThanOrEqual(10); // 5,0 oder schlechter
  });

  it('unter 5 Minuten Eiszeit keine Note', () => {
    const r = clone(base);
    const s = r.playerStats.find((x) => pos.get(x.playerId) !== 'G' && x.toi > 0)!;
    s.toi = 200;
    expect(grade(r)[s.playerId]).toBeUndefined();
  });

  it('Speicherung: Einzelnoten in der Liga des Managers, Saisonschnitt in der Statistik', () => {
    const w = humanSeason();
    const comp = humanComp(w)!;
    const played = comp.fixtures.filter((f) => f.result);
    expect(played.every((f) => f.result!.grades)).toBe(true);
    const n = played.reduce((t, f) => t + gradesOf(f.result).length, 0);
    const stat = Object.values(comp.stats.regular).concat(Object.values(comp.stats.post)).reduce((t, s) => t + (s.gn ?? 0), 0);
    expect(stat).toBe(n);
    const mean = played.flatMap((f) => gradesOf(f.result).map((x) => x[1])).reduce((t, x) => t + x, 0) / n / 2;
    expect(mean).toBeGreaterThan(3.0);
    expect(mean).toBeLessThan(3.7);
  });
});
