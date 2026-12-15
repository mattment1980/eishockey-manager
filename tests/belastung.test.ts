/** Tests: Fitness und Belastung (P-25, Konzept docs/p25-fitness-belastung.md) – Kondition, Frische und die Fitness als Rechengröße */
import { describe, it, expect } from 'vitest';
import { CONFIG, conditionFlags, conditioningBase, effectiveRating, fitnessLabel, fitnessOf, freshOf, recoverFitness, refFitness, startCondition, stateFactor, stateOf, withFitness } from '@ehm/core';
import { LAB, generateWorld } from '@ehm/data';
import { startWorld } from './fixtures.ts';

const L = CONFIG.LOAD, S = CONFIG.STATE;
/** Test mit Schalter an; danach wieder wie vorher */
const on = <T>(f: () => T): T => { const undo = LAB.applyParams({ 'P25.ON': true }); try { return f(); } finally { undo(); } };
const cond = (conditioning: number, freshness: number, fitness = 100) => ({ fitness, form: 50, morale: S.REF_MORALE.normal, conditioning, freshness });

describe('Modell (P-25 Schritt 1)', () => {
  it('Schalter aus: Fitness, Bezugswerte und Symbole wie vor P-25; neue Felder ohne Wirkung', () => {
    expect(CONFIG.P25.ON).toBe(false);
    const c = cond(60, 50, 91);
    expect(fitnessOf(c)).toBe(91);
    expect(freshOf(c)).toBe(91);
    expect(refFitness()).toEqual(S.REF_FITNESS);
    expect(stateFactor(stateOf(c))).toBe(stateFactor({ fitness: 91, form: 50, morale: S.REF_MORALE.normal }));
    expect(conditionFlags(cond(100, 100, S.FLAG_FIT_LOW - 1)).fitness).toBe(-1);
    const w = startWorld(2026, { singleLeague: true });
    for (const p of w.players) expect([p.condition.conditioning, p.condition.freshness]).toEqual([100, p.condition.fitness]);
  });

  it('Fitness = Kondition × Frische / 100, gemessen gegen die neuen Bezugswerte', () => on(() => {
    expect(fitnessOf(cond(80, 90))).toBeCloseTo(72, 10);
    expect(refFitness()).toEqual(S.REF_FITNESS_LOAD);
    expect(stateFactor(stateOf(cond(80, 90)))).toBeCloseTo(1, 10);
    expect(stateFactor(stateOf(cond(88, 95)))).toBeGreaterThan(1);
    expect(stateFactor(stateOf(cond(70, 85)))).toBeLessThan(1);
    // der gespeicherte Altwert zählt nicht mehr
    expect(fitnessOf(cond(80, 90, 40))).toBe(fitnessOf(cond(80, 90, 100)));
  }));

  it('die aktuelle Stärke liest den Helfer, nicht den gespeicherten Altwert', () => on(() => {
    const w = startWorld(2026, { singleLeague: true });
    const p = w.players.find((x) => x.position === 'C')!;
    const at = (conditioning: number, freshness: number) => effectiveRating({ ...p, condition: { ...p.condition, fitness: 100, conditioning, freshness } }, 100);
    expect(at(88, 95)).toBeGreaterThan(at(80, 90));
    expect(at(80, 90)).toBeGreaterThan(at(80, 80));
  }));

  it('Grundniveau der Kondition: Ausdauer 1 → 55, Ausdauer 20 → 75, Torhüter fest 65', () => {
    const sk = (stamina: number) => ({ position: 'C' as const, skater: { stamina } as never });
    expect(conditioningBase(sk(10))).toBeCloseTo(L.BASE_MIN, 10);
    expect(conditioningBase(sk(200))).toBeCloseTo(L.BASE_MIN + L.BASE_SPAN, 10);
    expect(conditioningBase(sk(105))).toBeCloseTo(L.BASE_MIN + L.BASE_SPAN / 2, 10);
    expect(conditioningBase(sk(140))).toBeGreaterThan(conditioningBase(sk(100)));
    expect(conditioningBase({ position: 'G', skater: { stamina: 55 } as never })).toBe(L.BASE_GOALIE);
    expect(conditioningBase({ position: 'G', skater: { stamina: 200 } as never })).toBe(L.BASE_GOALIE);
  });

  it('Startwerte: Kondition um Grundniveau + Zuschlag, Frische aus dem Wurf', () => on(() => {
    const p = { position: 'C' as const, skater: { stamina: 105 } as never };
    const c = startCondition(p, { fitness: 97, form: 50, morale: 60 }, 1);
    expect(c.conditioning).toBeCloseTo(conditioningBase(p) + L.START_ABOVE_BASE + L.START_SPREAD, 1);
    expect(c.freshness).toBe(97);
    const w = generateWorld(2026, { singleLeague: true });
    for (const x of w.players) {
      // der Weltaufbau verschiebt Werte nach dem Erzeugen noch leicht (Stärke der Vereine) – daher etwas mehr als die Streuung
      const base = conditioningBase(x) + L.START_ABOVE_BASE;
      expect(Math.abs(x.condition.conditioning - base)).toBeLessThanOrEqual(L.START_SPREAD + 4);
      expect(x.condition.freshness).toBeGreaterThanOrEqual(L.START_FRESH_MIN);
      expect(x.condition.freshness).toBeLessThanOrEqual(100);
    }
    // Lage einer Startwelt: Fitness der Feldspieler zwischen „schwach“ und „top“ der neuen Bezugswerte
    const fit = w.players.filter((x) => x.position !== 'G').map((x) => fitnessOf(x.condition));
    const avg = fit.reduce((s, v) => s + v, 0) / fit.length;
    expect(avg).toBeGreaterThan(S.REF_FITNESS_LOAD.weak);
    expect(avg).toBeLessThan(S.REF_FITNESS_LOAD.top);
  }));

  it('Symbole und Wortstufen folgen der Frische', () => on(() => {
    expect(conditionFlags(cond(60, S.FLAG_FRESH_HIGH)).fitness).toBe(1);
    expect(conditionFlags(cond(95, S.FLAG_FRESH_LOW - 1)).fitness).toBe(-1);
    expect(conditionFlags(cond(60, S.FLAG_FRESH_LOW)).fitness).toBe(0);
    expect(fitnessLabel(S.FLAG_FRESH_HIGH)).toBe('frisch');
    expect(fitnessLabel(S.FLAG_FRESH_LOW)).toBe('gut');
    expect(fitnessLabel(L.FRESH_RED)).toBe('müde');
    expect(fitnessLabel(L.FRESH_RED - 1)).toBe('erschöpft');
  }));

  it('Erholung wirkt auf die Frische, die Kondition bleibt', () => on(() => {
    const w0 = startWorld(2026, { singleLeague: true });
    const p0 = w0.players.find((x) => x.contract && x.position !== 'G')!;
    const w = { ...w0, players: w0.players.map((x) => (x.id === p0.id ? { ...x, condition: { ...x.condition, conditioning: 70, freshness: 60 } } : x)) };
    const after = recoverFitness(w, 1).players.find((x) => x.id === p0.id)!.condition;
    expect(after.freshness).toBeGreaterThan(60);
    expect(after.conditioning).toBe(70);
    expect(after.fitness).toBe(p0.condition.fitness);
  }));

  it('Labor: gesetzte Fitness kommt bei der Engine an', () => on(() => {
    const c = withFitness(cond(70, 90), 60);
    expect(fitnessOf(c)).toBeCloseTo(60, 10);
    expect(c.conditioning).toBe(70);
    const up = withFitness(cond(70, 90), 85);
    expect(fitnessOf(up)).toBeCloseTo(85, 10);
    expect(up.freshness).toBeCloseTo(100, 10);
  }));
});
