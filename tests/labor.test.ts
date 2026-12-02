/** Tests: Parameter-Labor (X-12) – Katalog, Überschreiben und Zurücksetzen, fertige Varianten */
import { describe, it, expect } from 'vitest';
import { LAB } from '@ehm/data';

describe('Parameter-Labor', () => {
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
    const undo = LAB.applyParams({ 'PROMOTION.PHASE.0': 0.1, 'C.K': 0.12, 'STRONG_IMPORTS.1.extra': 7 });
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

describe('Spielserie', () => {
  it('ist wiederholbar, setzt Werte zurück und liefert stimmige Kennzahlen', () => {
    const cs = LAB.labClubs(2026);
    const o = { worldSeed: 2026, home: cs[0].id, away: cs[1].id, games: 6, params: { 'C.K': 0.12 } };
    const k = LAB.readParam('C.K');
    const a = LAB.matchSeries(o), b = LAB.matchSeries(o);
    expect(a).toEqual(b);
    expect(LAB.readParam('C.K')).toBe(k);
    expect(a.homeWins + a.awayWins).toBe(6);
    const m = LAB.seriesSummary(a);
    expect(m.homeWinLo).toBeLessThanOrEqual(m.homeWinPct);
    expect(m.homeWinHi).toBeGreaterThanOrEqual(m.homeWinPct);
  });
});
