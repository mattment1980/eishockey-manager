/** Zuschauerprognose (L71): erwarteter Erfolg statt Vorjahr, höchstens eine volle Halle */
import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, expectedHomeGame, learnPlanUplift } from '@ehm/core';
import { aiSeason, startWorld } from './fixtures.ts';

const w: World = startWorld(2026), c = w.clubs.find((x) => x.matchplan)!;
const stadium = (x: Partial<Club['stadium']>, y: Club = c): Club => ({ ...y, stadium: { ...y.stadium, ...x } });
/** Verein nach einer Saison mit zwei Heimspielen, in denen der Erfolg im Schnitt `last` Zuschauer brachte; Einnahmen genau wie gerechnet */
const played = (last: number) => {
  const g = { playoffs: false, catering: 0 } as Club['stadium']['games'][number];
  return { ...stadium({ games: [g, g], planGames: 2, sportDemand: 2 * last, planDemand: 50_000 }), finances: { ...c.finances, ledger: [{ month: '2026-09', items: { tickets: 50_000 } }] as unknown as Club['finances']['ledger'] } };
};
const sport = (last: number, expected?: number) => learnPlanUplift(played(last), expected).stadium.planSport;

describe('Erwarteter Erfolg', () => {
  it('rechnet mit der Mitte zwischen Vorjahr und erwartetem Platz', () => {
    expect(CONFIG.ST.PLAN_SPORT_SHARE).toBe(0.5);
    // Aufsteiger: +12 % im Vorjahr, −8 % erwartet → +2 %; 1,02 ÷ 1,12
    expect(sport(0.12, -0.08)).toBeCloseTo(0.911, 3);
    // Absteiger umgekehrt: 1,02 ÷ 0,92
    expect(sport(-0.08, 0.12)).toBeCloseTo(1.109, 3);
    expect(sport(0.05, 0.05)).toBe(1);
    expect(sport(0.12)).toBe(1);
  });
  it('wirkt auf die Prognose, aber nicht auf den Vergleichswert, aus dem der Verein lernt', () => {
    // große Halle: jede Nachfrage passt hinein
    const big = { ...c, arena: { ...c.arena, capacity: 60_000, seats: { standing: 30_000, seated: 28_000, business: 2_000 } } };
    const a = expectedHomeGame(w, big), b = expectedHomeGame(w, stadium({ planSport: 0.9 }, big));
    expect(b.tickets / a.tickets).toBeCloseTo(0.9, 5);
    expect(b.fans / a.fans).toBeCloseTo(0.9, 5);
    expect([b.rawTickets, b.rawCatering]).toEqual([a.rawTickets, a.rawCatering]);
  });
});

describe('Volle Halle als Grenze', () => {
  it('der Lernfaktor verkauft keine Plätze, die es nicht gibt', () => {
    const full = { ...c, arena: { ...c.arena, capacity: 1000, seats: { standing: 500, seated: 450, business: 50 } } }, p = expectedHomeGame(w, full), up = expectedHomeGame(w, stadium({ planUplift: 1.2, planCatering: 1.2 }, full));
    expect(p.fans).toBe(1000);
    expect(up.fans).toBeCloseTo(1000, 5);
    expect(up.tickets).toBeCloseTo(p.tickets, 5);
    // Unter 1 (Dauerkartenrabatt, Freikarten) gilt der Faktor auch bei voller Halle
    expect(expectedHomeGame(w, stadium({ planUplift: 0.9 }, full)).tickets).toBeCloseTo(p.tickets * 0.9, 5);
    // Preise sehen die Nachfrage über den Plätzen
    expect(p.load.seated).toBeGreaterThan(1);
    // … und zwar nach der Nachfrage der Vorsaison, nicht nach den verkauften Karten
    expect(expectedHomeGame(w, stadium({ planUplift: 0.9, planWant: { standing: 1, seated: 1.3, business: 1 } }, full)).load.seated / p.load.seated).toBeCloseTo(1.3, 5);
  });
});

describe('Gespielte Saison', () => {
  const s = aiSeason();
  it('Preise: der Verein lernt aus der Nachfrage, auch aus denen, die keine Karte mehr bekamen', () => {
    const all = s.clubs.filter((x) => x.matchplan && x.stadium.games.some((g) => !g.playoffs));
    for (const x of all) {
      // Berichte in Reihenfolge der Spiele: zuerst die Hauptrunde, dann Pre-Playoffs und Playdowns
      const g = x.stadium.games.filter((y) => !y.playoffs).slice(0, x.stadium.planGames), seats = x.arena.seats!, was = g.reduce((t, y) => t + y.demand.seated, 0) / g.length / Math.max(1, seats.seated);
      expect(expectedHomeGame(s, learnPlanUplift(x)).load.seated / was, x.id).toBeGreaterThan(0.85);
      expect(expectedHomeGame(s, learnPlanUplift(x)).load.seated / was, x.id).toBeLessThan(1.15);
    }
    expect(all.length).toBeGreaterThan(10);
  });
  it('sammelt die Wirkung von Platz und Form: der Erste zieht mehr Zuschauer an als der Letzte', () => {
    for (const comp of s.competitions) for (const [id, list] of Object.entries(comp.groupStandings ?? {})) {
      const at = (i: number) => s.clubs.find((x) => x.id === list.at(i))!.stadium.sportDemand;
      expect(at(0), id).toBeGreaterThan(0.5);
      expect(at(-1), id).toBeLessThan(-0.5);
    }
  });
});
