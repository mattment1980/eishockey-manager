/** Tests: Vereins-Rechner – Plan gegen Ist, vorgegebener Tabellenplatz, Regeln (Simulationsumgebung, Lieferung 5) */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { defaultAssumptions, matchInputFor, prepareMatchday, seasonCalc, EXPENSE, INCOME } from '@ehm/core';
import { forcedPlayer, parseRule, pickClubs, planTables, policyWithRules, ruleMetrics, winShareOfPlace, type Calibration, type PlanClub, type PlanResult } from '@ehm/sim';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const cal = (JSON.parse(readFileSync(new URL('../../packages/sim/calibration.json', import.meta.url), 'utf8')) as { levels: Calibration }).levels;
const world = startWorld(2026);

describe('Plan gegen Ist', () => {
  const club = (id: string, level: number, season: number, plan: Record<string, number>, actual: Record<string, number>): PlanClub => ({ id, level, season, plan, actual, budget: 1000, frame: 500_000, payroll: 450_000 });
  const res = (seed: number, shift: number): PlanResult => ({ configHash: 'x', seconds: 1, seed, clubs: [
    club('a', 1, 2026, { tickets: 9e9 }, { tickets: 0 }), // Startsaison zählt mit `from = 2` nicht
    club('a', 1, 2027, { tickets: 1_000_000, sponsors: 500_000, salaries: -1_200_000, arena: -200_000 }, { tickets: 1_100_000 + shift, sponsors: 500_000, salaries: -1_250_000, arena: -200_000, sonder: -30_000 }),
    club('b', 1, 2027, { tickets: 800_000, sponsors: 400_000, salaries: -1_000_000, arena: -100_000 }, { tickets: 700_000 + shift, sponsors: 400_000, salaries: -1_150_000, arena: -100_000 }),
  ] });
  const [t] = planTables([res(1, 0), res(2, 20_000), res(3, -20_000)], 2);
  const row = (k: string) => t.rows.find((r) => r.key === k)!;

  it('Ergebnis Ist = Ergebnis Plan + Summe der Abweichungen; Einheit Tsd. € je Verein und Saison', () => {
    expect(t.level).toBe(1);
    expect(t.clubSeasons).toBe(6);
    expect(row('income').plan).toBeCloseTo(1350, 6);
    expect(row('result').plan).toBeCloseTo(100, 6);
    const parts = t.rows.filter((r) => r.kind !== 'summe').reduce((s, r) => s + r.diff, 0);
    expect(row('result').actual).toBeCloseTo(row('result').plan + parts, 6);
    expect(row('income').diff + row('expense').diff).toBeCloseTo(row('result').diff, 6);
    expect(row('other').actual).toBeCloseTo(-15, 6);
    expect(row('salaries').diff).toBeCloseTo(-100, 6);
  });

  it('Intervall über Welten, Verlustanteil, Nutzung des Gehaltsrahmens', () => {
    expect(row('salaries').hi).toBeLessThan(0); // in jeder Welt gleich → nachweisbar
    expect(row('tickets').lo).toBeLessThan(0);
    expect(row('tickets').hi).toBeGreaterThan(0);
    expect(t.frameUse).toBeCloseTo(90, 6);
    expect(t.lossShare).toBeCloseTo(50, 6);
    expect(planTables([res(1, 0)], 1)[0].clubSeasons).toBe(3);
  });

  it('die Saisonkalkulation liefert nur bekannte Buchungsarten', () => {
    const c = world.clubs.find((x) => x.matchplan)!;
    const calc = seasonCalc(world, c.id, defaultAssumptions(c));
    const known = new Set<string>([...INCOME, ...EXPENSE]);
    expect(Object.keys(calc.lines).filter((k) => !known.has(k))).toEqual([]);
  });
});

describe('Vorgegebener Tabellenplatz', () => {
  it('Siegquote nach Platz: oben mehr, Mitte ausgeglichen', () => {
    expect(winShareOfPlace(1)).toBeCloseTo(0.72, 6);
    expect(winShareOfPlace(14)).toBeCloseTo(0.28, 6);
    expect(winShareOfPlace(7) + winShareOfPlace(8)).toBeCloseTo(1, 6);
  });

  langsam('der gewählte Verein gewinnt den vorgegebenen Anteil, andere Spiele bleiben unberührt', () => {
    const w = prepareMatchday(world);
    const fx = w.competitions.flatMap((c) => c.fixtures.filter((f) => f.day === c.day + 1 && !f.result));
    const f = fx[0], other = fx[1];
    for (const [id, home] of [[f.home, true], [f.away, false]] as const) {
      const play = forcedPlayer(cal, new Set([id]), 0.8);
      const input = matchInputFor(w, f);
      let wins = 0;
      for (let i = 0; i < 500; i++) { const r = play({ ...input, seed: `v${i}` }, { world: w, fixture: f }); if ((r.score[0] > r.score[1]) === home) wins++; }
      expect(wins / 500).toBeGreaterThan(0.74);
      expect(wins / 500).toBeLessThan(0.86);
    }
    const input = matchInputFor(w, other);
    expect(forcedPlayer(cal, new Set([f.home]), 0.8)(input, { world: w, fixture: other })).toEqual(forcedPlayer(cal, new Set(['x']), 0.2)(input, { world: w, fixture: other }));
  });
});

describe('Regeln einer Strategie (Stufe 2)', () => {
  it('liest „Kennzahl Vergleich Zahl“ und meldet Unlesbares', () => {
    expect(parseRule('konto < 0,05')).toEqual({ metric: 'konto', op: '<', value: 0.05 });
    expect(parseRule(' liga>=2 ')).toEqual({ metric: 'liga', op: '>=', value: 2 });
    expect(() => parseRule('kasse < 1')).toThrow();
    expect(() => parseRule('konto kleiner 1')).toThrow();
  });

  it('zutreffende Regeln ändern die Grundeinstellung in ihrer Reihenfolge; null gibt ein Feld der KI zurück', () => {
    const m = { konto: 0.02, ueberschuss: -0.1, auslastung: 0.9, fans: 60, liga: 2, saison: 3 };
    const rules = [{ wenn: 'konto < 0.05', dann: { office: 'min' as const, salary: 0.9 } }, { wenn: 'auslastung > 0.85', dann: { venue: null } }, { wenn: 'liga = 1', dann: { staff: 'min' as const } }];
    expect(policyWithRules({ venue: 'none', youth: 'min' }, rules, m)).toEqual({ youth: 'min', office: 'min', salary: 0.9 });
    expect(policyWithRules({ venue: 'none' }, rules, { ...m, konto: 0.5, auslastung: 0.5 })).toEqual({ venue: 'none' });
  });

  it('Kennzahlen kommen aus der Welt', () => {
    const [c] = pickClubs(world, 'mittel');
    const m = ruleMetrics(world, c.id, 1);
    const club = world.clubs.find((x) => x.id === c.id)!;
    expect(m.liga).toBe(1);
    expect(m.fans).toBe(club.fanBase);
    expect(m.konto).toBeCloseTo(club.finances.balance / club.finances.budget, 9);
  });
});
