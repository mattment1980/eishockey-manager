import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { finalGoals, goalRanks } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const only = (k: 'CLAIM' | 'MONEY' | 'SQUAD') => ({ CLAIM: 0, MONEY: 0, SQUAD: 0, [k]: 1 });

describe('K-22 Saisonziel aus Anspruch, Geld und Kader (L34)', () => {
  const w = startWorld(2026), clubs = w.clubs.filter((c) => c.matchplan);
  const ranks = goalRanks(w, clubs, { CLAIM: 0.4, MONEY: 0.4, SQUAD: 0.2 });
  it('jede Liga ist lückenlos durchgereiht', () => {
    for (const id of new Set(clubs.map((c) => c.leagueId))) {
      const rs = clubs.filter((c) => c.leagueId === id).map((c) => ranks.get(c.id)!).sort((a, b) => a - b);
      expect(rs).toEqual(rs.map((_, i) => i + 1));
    }
  });
  it('jeder der drei Teile wirkt: mehr Geld hebt den Rang, bei reinem Kadergewicht nicht', () => {
    for (const id of new Set(clubs.map((c) => c.leagueId))) {
      const last = clubs.filter((c) => c.leagueId === id).sort((a, b) => ranks.get(b.id)! - ranks.get(a.id)!)[0];
      const rich = clubs.map((c) => (c.id === last.id ? { ...c, plan: { ...c.plan!, players: 1e9 } } : c));
      expect(goalRanks({ ...w, clubs: rich }, rich, only('MONEY')).get(last.id)).toBe(1);
      expect(goalRanks({ ...w, clubs: rich }, rich, { CLAIM: 0.4, MONEY: 0.4, SQUAD: 0.2 }).get(last.id)!).toBeLessThan(ranks.get(last.id)!);
      expect(goalRanks({ ...w, clubs: rich }, rich, only('SQUAD')).get(last.id)).toBe(goalRanks(w, clubs, only('SQUAD')).get(last.id));
    }
  });
});

describe('K-22 verfehltes Planziel kostet Vertrauen (L35)', () => {
  const w0 = startWorld(2026);
  const run = (announced?: 'survival' | 'title') => {
    const w: World = { ...w0, clubs: w0.clubs.map((c) => (c.matchplan && c.lead ? { ...c, boardConfidence: 50, lead: { ...c.lead, goalFinal: false, goalShift: 0 }, plan: { ...c.plan!, season: w0.season, announced } } : c)) };
    return finalGoals(w);
  };
  const level = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
  it('3 Punkte je Stufe unter dem Planziel, für KI und Manager gleich; darüber oder ohne Planziel nichts', () => {
    for (const c of run('title').clubs.filter((x) => x.matchplan)) expect(c.boardConfidence).toBe(50 - 3 * (4 - level.indexOf(c.seasonGoal!)));
    for (const x of [run('survival'), run()]) for (const c of x.clubs.filter((y) => y.matchplan)) expect(c.boardConfidence).toBe(50);
  });
});

describe('Ziel in der Sparstufe (T-14 S8)', () => {
  const w0 = startWorld(2026), level = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
  /** Verein mit dem schwächsten Kader seiner Liga, aber viel Geld und hohem Anspruch */
  const lid = w0.leagues.find((l) => l.level === 3)!.id, mates = w0.clubs.filter((c) => c.matchplan && c.leagueId === lid);
  const squad = goalRanks(w0, mates, only('SQUAD')), weak = [...mates].sort((a, b) => squad.get(a.id)! - squad.get(b.id)!)[5];
  const run = (stage: number) => finalGoals({ ...w0, clubs: w0.clubs.map((c) => (c.matchplan && c.lead ? {
    ...c, boardConfidence: 50, lead: { ...c.lead, goalFinal: false, goalShift: 0, stage: c.id === weak.id ? stage : 0, ...(c.id === weak.id ? { claim: 1 } : {}) },
    plan: { ...c.plan!, season: w0.season, announced: 'title', ...(c.id === weak.id ? { players: 1e9 } : {}) } } : c)) }).clubs.find((c) => c.id === weak.id)!;
  it('sinkt auf das, was der Kader hergibt, und die Senkung kostet kein Vertrauen', () => {
    const free = run(0), saving = run(1);
    expect(level.indexOf(saving.seasonGoal!)).toBeLessThan(level.indexOf(free.seasonGoal!));
    expect(free.boardConfidence).toBe(50 - 3 * (4 - level.indexOf(free.seasonGoal!)));
    expect(saving.boardConfidence).toBe(50);
  });
});
