/** Tests: Zustand im Spiel (P-22, Konzept docs/zustand-im-spiel.md) – eine Quelle für den Zustand zu Spielbeginn */
import { describe, it, expect } from 'vitest';
import { CONFIG, effectiveRating, readiness, simulateMatch, stateFactor } from '@ehm/core';
import { world, input } from './helpers.ts';

const S = CONFIG.STATE;
const c = (fitness: number, morale: number, form = 50) => ({ fitness, morale, form });
const normal = c(S.REF_FITNESS.normal, S.REF_MORALE.normal, S.REF_FORM.normal);
const top = c(S.REF_FITNESS.top, S.REF_MORALE.top, S.REF_FORM.top);
const weak = c(S.REF_FITNESS.weak, S.REF_MORALE.weak, S.REF_FORM.weak);

describe('Zustand zu Spielbeginn (P-22 Schritt 1)', () => {
  it('normaler Zustand ist neutral, top und schwach treffen die eingestellten Größen', () => {
    expect(stateFactor(normal)).toBeCloseTo(1, 10);
    expect(stateFactor(top)).toBeCloseTo(1 + S.READY_UP + S.FORM_UP, 10);
    expect(stateFactor(weak)).toBeCloseTo(1 - S.READY_DOWN - S.FORM_DOWN, 10);
  });

  it('steigt in jedem Wert', () => {
    for (const [a, b] of [
      [c(90, 60, 50), c(96, 60, 50)], [c(95, 40, 50), c(95, 70, 50)], [c(95, 60, 40), c(95, 60, 60)], [c(80, 30, 20), c(81, 31, 21)],
    ]) expect(stateFactor(b)).toBeGreaterThan(stateFactor(a));
  });

  it('schwächstes Glied: topfit mit schwacher Moral ist schlechter als beides normal', () => {
    expect(stateFactor(c(S.REF_FITNESS.top, S.REF_MORALE.weak))).toBeLessThan(stateFactor(c(S.REF_FITNESS.normal, S.REF_MORALE.normal)));
    expect(stateFactor(c(S.REF_FITNESS.weak, S.REF_MORALE.top))).toBeLessThan(stateFactor(c(S.REF_FITNESS.normal, S.REF_MORALE.normal)));
  });

  it('ein Wert allein bringt wenig: hochmotiviert bei normaler Fitness ≈ ein Drittel der vollen Bereitschaft', () => {
    const r = readiness(c(S.REF_FITNESS.normal, S.REF_MORALE.top));
    expect(r).toBeGreaterThan(0.25);
    expect(r).toBeLessThan(0.45);
    expect(readiness(c(S.REF_FITNESS.top, S.REF_MORALE.top))).toBeCloseTo(1, 10);
  });

  it('alle Werte top ergibt das Maximum der Bezugswerte', () => {
    const t = stateFactor(top);
    for (const x of [c(99, 85, 50), c(95, 85, 65), c(99, 60, 65), c(97, 80, 60)]) expect(stateFactor(x)).toBeLessThan(t);
  });

  it('Torhüter reagiert auf die Form, die Form führt', () => {
    expect(stateFactor(c(95, 60, 70), true)).toBeGreaterThan(stateFactor(c(95, 60, 50), true));
    expect(S.G_FORM_UP).toBeGreaterThan(S.G_READY_UP);
  });

  it('Anzeige „aktuell“ und Engine nutzen dieselbe Quelle', () => {
    const p = world.players.find((x) => x.position === 'C')!;
    expect(effectiveRating({ ...p, condition: { ...p.condition, ...top } }, 100)).toBeCloseTo(100 * stateFactor(top), 10);
    const g = world.players.find((x) => x.position === 'G')!;
    expect(effectiveRating({ ...g, condition: { ...g.condition, form: 70 } }, 100)).toBeCloseTo(100 * stateFactor({ ...g.condition, form: 70 }, true), 10);
  });

  it('Form des Torhüters wirkt im Spiel (gleicher Startwert, nur die Form anders)', () => {
    const home = world.clubs[0], away = world.clubs[1];
    const goals = (form: number) => {
      let sum = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const h = input(home.id);
        const gid = h.plan.goalies[0];
        const players = h.players.map((p) => (p.id === gid ? { ...p, condition: { ...p.condition, form } } : p));
        const r = simulateMatch({ home: { ...h, players }, away: input(away.id), seed, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
        sum += r.score[1];
      }
      return sum;
    };
    expect(goals(95)).toBeLessThan(goals(5));
  });
});
