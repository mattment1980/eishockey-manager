/** Tests: Stellschrauben-Katalog der Simulationsumgebung – Katalog, Überschreiben und Zurücksetzen, fertige Varianten */
import { describe, it, expect } from 'vitest';
import { LAB } from '@ehm/data';

describe('Stellschrauben-Katalog', () => {
  it('jeder Katalogeintrag zeigt auf eine Zahl innerhalb seiner Spanne', () => {
    for (const p of LAB.LAB_PARAMS) {
      const v = LAB.readParam(p.path);
      expect(typeof v, p.path).toBe('number');
      expect(LAB.LAB_GROUPS as readonly string[]).toContain(p.group);
      expect(p.min, p.path).toBeLessThan(p.max);
      expect(v as number, p.path).toBeGreaterThanOrEqual(p.min);
      expect(v as number, p.path).toBeLessThanOrEqual(p.max);
    }
    expect(new Set(LAB.LAB_PARAMS.map((p) => p.path)).size).toBe(LAB.LAB_PARAMS.length);
  });

  it('Werte werden gesetzt und vollständig zurückgesetzt', () => {
    const before = LAB.readParam('PROMOTION.PHASE.0');
    const arr = JSON.stringify(LAB.readParam('PROMOTION.PHASE'));
    const undo = LAB.applyParams({ 'PROMOTION.PHASE.0': 0.1, 'C.HOME_BASE': 0.12, 'STRONG_IMPORTS.1.extra': 7 });
    expect(LAB.readParam('PROMOTION.PHASE.0')).toBe(0.1);
    expect(LAB.readParam('STRONG_IMPORTS.1.extra')).toBe(7);
    undo();
    expect(LAB.readParam('PROMOTION.PHASE.0')).toBe(before);
    expect(JSON.stringify(LAB.readParam('PROMOTION.PHASE'))).toBe(arr);
    expect(() => LAB.applyParams({ 'GIBT.ES.NICHT': 1 })).toThrow();
  });

  it('fertige Varianten lassen sich anwenden', () => {
    for (const [k, v] of Object.entries(LAB.VARIANTEN)) {
      const undo = LAB.applyParams(v.params);
      undo();
      expect(k).toBeTruthy();
    }
  });
});

// T-12 B13: Ein Tippfehler bei Teilern und Zeitwerten bringt das Spiel zum Absturz (Teilen durch 0) oder Stillstand (Uhr steht);
// Positionsfaktoren über 1 belohnen die fremde Position. Diese Grenzen gelten für jeden Wert, nicht nur für den heutigen.
describe('Grenzen der Engine-Stellschrauben (T-12 B13)', () => {
  const num = (path: string) => LAB.readParam(path) as number;
  const keysOf = (path: string) => Object.keys(LAB.readParam(path) as Record<string, number>).map((k) => `${path}.${k}`);
  // Teiler in der Engine und Zeiten, um die die Uhr weiterläuft
  const positive = [
    'K08.QUIET', 'K08.CLOCK', 'K08.TSCALE', 'K08.T_OT', 'K08.SHIFT_F', 'K08.SHIFT_D', 'K08.SHIFT_PP', 'K08.SHIFT_JITTER_MIN',
    'K08.FAM_DZ_SPAN', 'K08.TRAP_SPAN', 'K08.CHEM_SPAN', 'K08.MISFIT_FAM_SPAN', 'K08.MISFIT_IQ_SPAN',
    'MOOD.HEAD_DEFICIT_FULL', 'MOOD.HEAD_GAP_FULL', 'TANK.BENCH_TAU',
    ...keysOf('K08.TEMPO'), ...keysOf('K08.T_SCENE'),
  ];
  it('Teiler und Zeitwerte sind größer als 0', () => {
    for (const p of positive) expect(num(p), p).toBeGreaterThan(0);
  });
  it('Positionsfaktoren liegen zwischen 0 und 1', () => {
    for (const p of ['C.POS_FIT_SIDE', 'C.POS_FIT_C_TO_W', 'C.POS_FIT_W_TO_C', 'C.POS_FIT_CROSS']) {
      expect(num(p), p).toBeGreaterThan(0);
      expect(num(p), p).toBeLessThanOrEqual(1);
    }
  });
});
