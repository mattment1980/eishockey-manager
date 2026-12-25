/** Finanzplan: Spiele nach der Hauptrunde (L65), Sponsorenaktionen aus den eigenen Büchern (L66), Derbys und volle Hallen (L67) */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, actionShare, assumedPostRounds, defaultAssumptions, expectedHomeGame, expectedIncome, expectedOtherCosts, expectedPostRounds, levelOfClub, postPlan, roundChance, seasonCalc, seriesGames } from '@ehm/core';
import { startWorld } from './fixtures.ts';

const w: World = startWorld(2026), clubs = w.clubs.filter((c) => c.matchplan);
const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
const inLeague = (lv: number) => clubs.filter((c) => levelOfClub(w, c.id) === lv);
const homes = (c: Club, g: (typeof GOALS)[number]) => expectedPostRounds(w, c, g).reduce((t, r) => t + r.homes, 0);

describe('Heimspiele nach der Hauptrunde (L65)', () => {
  it('Spiele je Serie bei gleich starken Gegnern', () => {
    expect(seriesGames(1)).toBe(1);
    expect(seriesGames(3)).toBeCloseTo(2.5, 10);
    expect(seriesGames(5)).toBeCloseTo(4.125, 10);
    expect(seriesGames(7)).toBeCloseTo(5.8125, 10);
  });
  it('höheres Ziel, mehr Playoff-Spiele; über die ganze Liga so viele, wie das Format hergibt', () => {
    for (const lv of [1, 3]) { const n = GOALS.map((g) => homes(inLeague(lv)[0], g)); expect(n).toEqual([...n].sort((a, b) => a - b)); }
    // Zielplätze der Liga 1: 2 Titel, 3 Halbfinale, 3 Viertelfinale, 3 Pre-Playoffs, 3 Klassenerhalt; 7 Playoff-Serien, 2 Pre-Playoffs (Liga 2 dazu 3 Playdowns)
    const total = (lv: number) => [3, 3, 3, 3, 2].reduce((t, k, i) => t + k * homes(inLeague(lv)[0], GOALS[i]), 0);
    expect(total(1) / (7 * seriesGames(7) + 2 * seriesGames(3))).toBeGreaterThan(0.93);
    expect(total(1) / (7 * seriesGames(7) + 2 * seriesGames(3))).toBeLessThan(1.07);
    expect(total(2) / (10 * seriesGames(7) + 2 * seriesGames(3))).toBeGreaterThan(0.93);
    expect(total(2) / (10 * seriesGames(7) + 2 * seriesGames(3))).toBeLessThan(1.07);
  });
  it('zwei Staffeln, ein Titel: eine Runde mehr, jede benannte Runde schwerer', () => {
    const a = roundChance(w, inLeague(1)[0], 'semifinal'), b = roundChance(w, inLeague(3)[0], 'semifinal');
    for (const k of ['quarterfinal', 'semifinal', 'final', 'title'] as const) expect(b[k], k).toBeLessThan(a[k]);
    expect(expectedPostRounds(w, inLeague(3)[0], 'title').some((r) => r.round === 'Achtelfinale')).toBe(true);
    expect(expectedPostRounds(w, inLeague(1)[0], 'title').some((r) => r.round === 'Achtelfinale')).toBe(false);
  });
  it('Dauerkarten zahlen nicht noch einmal: mehr Inhaber, weniger Einnahmen', () => {
    const c = inLeague(1)[0], h = { standing: 500, seated: 500, business: 50 };
    const set = (k: number): Club => ({ ...c, stadium: { ...c.stadium, seasonTickets: { ...c.stadium.seasonTickets, holders: { standing: h.standing * k, seated: h.seated * k, business: h.business * k } } } });
    const [none, some] = [0, 1].map((k) => postPlan(w, set(k), expectedPostRounds(w, c, 'title')));
    expect(some.tickets).toBeLessThan(none.tickets);
    expect(some.cateringIncome).toBeCloseTo(none.cateringIncome, -4);
  });
  it('alle Kosten sind drin, auch Schiedsrichter und Auswärtsfahrten; Plan und Kalkulation rechnen gleich', () => {
    const c = inLeague(2)[0], p = postPlan(w, c, expectedPostRounds(w, c, 'semifinal')), i = expectedIncome(w, c, 'semifinal');
    expect(p.referee).toBeGreaterThan(0);
    expect(p.travel).toBeGreaterThan(0);
    expect(i.playoffs).toBeCloseTo(p.tickets + p.cateringIncome - p.cateringCosts - p.costs, 6);
    const x = { ...w, clubs: w.clubs.map((y) => (y.id === c.id ? { ...y, seasonGoal: 'semifinal' as const } : y)) }, me = x.clubs.find((y) => y.id === c.id)!;
    expect(seasonCalc(x, c.id, defaultAssumptions(me)).lines.playoffs).toBeCloseTo(p.tickets, -3.5);
  });
  it('Annahme des Managers: jede Runde weiter bringt eine Serie dazu', () => {
    const c = inLeague(1)[0], n = (['quarterfinal', 'semifinal', 'final'] as const).map((a) => assumedPostRounds(w, c, a).reduce((t, r) => t + r.homes, 0));
    expect(n[0]).toBeCloseTo(seriesGames(7) / 2, 10);
    expect(n[2]).toBeCloseTo(3 * n[0], 10);
    expect(assumedPostRounds(w, c, 'none')).toEqual([]);
  });
});

describe('Sponsorenaktionen aus den eigenen Büchern (L66)', () => {
  const c = clubs[0];
  const book = (season: number, base: number, event: number, bonus = 0) => ({ season, budget: 1, salaryBudget: 1, balance: 0, items: { sponsors: base + event + bonus }, details: { sponsors: { 'v:Vertrag': base, event, bonus } } });
  const withBooks = (h: ReturnType<typeof book>[]): Club => ({ ...c, finances: { ...c.finances, history: h as Club['finances']['history'] } });
  it('ohne Bücher der Startwert, sonst der Schnitt der letzten Saisons ohne Erfolgsboni', () => {
    expect(actionShare(withBooks([]))).toBe(CONFIG.CALC.SPONSOR_ACTIONS);
    expect(actionShare(withBooks([book(2027, 1000, 60, 500)]))).toBeCloseTo(0.06, 10);
    expect(actionShare(withBooks([book(2024, 1000, 900), book(2025, 1000, 40), book(2026, 1000, 60), book(2027, 1000, 80)]))).toBeCloseTo(0.06, 10);
  });
});

describe('Derbys und volle Hallen (L67)', () => {
  it('ein Derby kostet mehr, kommen mehr Zuschauer als gerechnet, ebenfalls – höchstens bis die Halle voll ist', () => {
    const c = inLeague(1)[0], away = w.competitions.flatMap((x) => x.fixtures).find((f) => f.home === c.id)!.away;
    const quiet = { ...c, rivals: [] }, lone = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? quiet : { ...x, rivals: x.rivals.filter((r) => r !== c.id) })) };
    expect(expectedOtherCosts(lone, { ...quiet, rivals: [away] })).toBeGreaterThan(expectedOtherCosts(lone, quiet));
    const up = (k: number) => expectedHomeGame(w, { ...c, stadium: { ...c.stadium, planUplift: k } }).fans;
    expect(up(1.05)).toBeGreaterThan(up(1));
    expect(up(9)).toBe(c.arena.capacity);
  });
});
