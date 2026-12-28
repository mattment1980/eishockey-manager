import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { bidderOf, boardPackages, dynastyCost, dynastyReview, finalGoals, titlesOf } from '@ehm/core';
import { aiSeason } from '../fixtures.ts';

/** Gespielte Testsaison: Meister, Finalist und ein Verein ohne Finale; jeweils mit gewünschtem Typ, Konto und Titeln der Vorjahre */
const base = aiSeason(), comp = base.competitions[0], champ = comp.champion!;
const set = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });
const club = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;
const rich = (w: World, id: string, profile: Club['profile'], more: Partial<Club> = {}) =>
  set(w, id, (c) => ({ ...c, profile, boardConfidence: 60, ...more, finances: { ...c.finances, balance: 30_000_000 } }));
const past = (w: World, ...seasons: number[]): World => ({ ...w, archive: [...w.archive, ...seasons.map((season) => ({
  season, leagueId: club(w, champ).leagueId, champion: champ, relegated: null, table: [], finalStandings: null, teams: { regular: [], post: [] }, clubs: {}, attendance: { regular: [], post: [] }, awards: [],
}))] });
const s = base.season;

describe('K-22 Dynastie (L46)', () => {
  it('Beginn nach Vereinstyp: Mäzen nach einem Titel, Tradition und Konzern nach zwei in drei Jahren, Ausbildung und Aufsteiger nie', () => {
    const starts = (w: World) => !!club(dynastyReview(w), champ).dynasty;
    expect(starts(rich(base, champ, 'patron'))).toBe(true);
    for (const p of ['tradition', 'corporate'] as const) {
      expect(starts(rich(base, champ, p))).toBe(false);
      expect(starts(rich(past(base, s - 2), champ, p))).toBe(true);
      expect(starts(rich(past(base, s - 3), champ, p))).toBe(false);
    }
    for (const p of ['development', 'promoted'] as const) expect(starts(rich(past(base, s - 1, s - 2), champ, p))).toBe(false);
  });
  it('nur, wenn der Mindestkader für den Titel bezahlbar ist', () => {
    const poor = set(rich(base, champ, 'patron'), champ, (c) => ({ ...c, backer: { ...c.backer, gone: true }, finances: { ...c.finances, balance: -8_000_000 } }));
    expect(club(dynastyReview(poor), champ).dynasty ?? null).toBeNull();
  });
  it('wieder Meister: ein Titel mehr; Finale verloren: Vertrauen weg, sie läuft weiter; Finale verpasst: vorbei, alte Titel zählen nicht mehr', () => {
    const d = { since: s - 1, titles: 3 };
    expect(club(dynastyReview(rich(base, champ, 'patron', { dynasty: d })), champ)).toMatchObject({ dynasty: { titles: 4 }, boardConfidence: 60 });
    const last = [...comp.series].filter((x) => x.stage === 'playoffs' && x.winner === champ).sort((a, b) => b.roundNo - a.roundNo)[0];
    const second = last.high === champ ? last.low : last.high;
    expect(club(dynastyReview(rich(base, second!, 'patron', { dynasty: d })), second!)).toMatchObject({ dynasty: d, boardConfidence: 60 - dynastyCost(3) });
    const out = base.clubs.find((c) => c.matchplan && c.id !== champ && c.id !== second && !comp.series.some((x) => x.stage === 'playoffs' && (x.high === c.id || x.low === c.id)))!.id;
    const over = club(dynastyReview(rich(base, out, 'patron', { dynasty: d })), out);
    expect(over).toMatchObject({ dynasty: null, titlesFrom: s + 1, boardConfidence: 60 - dynastyCost(3) });
    expect(titlesOf(past(base, s - 1), { ...club(base, champ), titlesFrom: s + 1 }, 3)).toBe(0);
  });
  it('mit jedem Titel kostet Scheitern mehr, bis zur Obergrenze', () => {
    const xs = [1, 2, 3, 9].map(dynastyCost);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(xs[1]).toBeGreaterThan(xs[0]);
    expect(xs[3]).toBeLessThanOrEqual(12);
  });
  it('Ziel ist immer der Titel, der Stil steht fest, der Vorstand bietet kein geringeres Ziel an', () => {
    const weak = base.clubs.filter((c) => c.matchplan).at(-1)!.id;
    let w = rich(base, weak, 'corporate', { dynasty: { since: s, titles: 2 } });
    w = set(w, weak, (c) => ({ ...c, lead: { ...c.lead!, stage: 0, goalFinal: false, goalShift: -1 } }));
    expect(club(finalGoals(w), weak).seasonGoal).toBe('title');
    expect(bidderOf({ ...club(w, weak), boardConfidence: 20 })).toBe(0);
    expect(boardPackages(w, weak).every((p) => p.goalShift === 0)).toBe(true);
  });
});
