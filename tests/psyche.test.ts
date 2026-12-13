/** P-12 Charakter: Grundeigenschaften (Schema a2, Erzeugung a3) */
import { describe, expect, it } from 'vitest';
import { PSYCHE_KEYS } from '@ehm/schema';
import { rollPsyche } from '@ehm/core';
import { LAB } from '@ehm/data';
import { startWorld } from './fixtures.ts';

describe('Grundeigenschaften (P-12)', () => {
  it('Schalter aus: Mitte plus die bisherigen Werte des Weltaufbaus', () => {
    const undo = LAB.applyParams({ 'P12.ON': false });
    try {
      const p = rollPsyche('x', 30, { professionalism: 140 });
      expect(p.professionalism).toBe(140);
      for (const k of PSYCHE_KEYS) if (k !== 'professionalism') expect(p[k]).toBe(100);
    } finally { undo(); }
  });

  it('Erzeugung ist wiederholbar und hängt an der Kennung', () => {
    expect(rollPsyche('1:p1', 24)).toEqual(rollPsyche('1:p1', 24));
    expect(rollPsyche('1:p1', 24)).not.toEqual(rollPsyche('2:p1', 24));
    const p = rollPsyche('1:p1', 24);
    for (const k of PSYCHE_KEYS) expect(p[k]).toBeGreaterThanOrEqual(1), expect(p[k]).toBeLessThanOrEqual(200);
  });

  it('Welt: Spieler und Staff tragen verschiedene Charaktere um die Mitte, Ältere sind weniger formbar', () => {
    const w = startWorld(2026, { singleLeague: true });
    const ego = w.players.map((p) => p.psyche.ego);
    const mean = ego.reduce((a, b) => a + b, 0) / ego.length;
    expect(mean).toBeGreaterThan(90);
    expect(mean).toBeLessThan(110);
    expect(new Set(ego).size).toBeGreaterThan(30);
    expect(new Set(w.staff.map((s) => s.psyche.sociability)).size).toBeGreaterThan(5);
    const mall = (from: number, to: number) => {
      const xs = w.players.filter((p) => { const a = w.season - Number(p.birthDate.slice(0, 4)); return a >= from && a <= to; }).map((p) => p.psyche.malleability);
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    };
    expect(mall(18, 22)).toBeGreaterThan(mall(30, 36));
  });
});
