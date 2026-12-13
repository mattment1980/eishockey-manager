/** P-12 Charakter: Grundeigenschaften (Schema a2, Erzeugung a3) */
import { describe, expect, it } from 'vitest';
import { PSYCHE_KEYS } from '@ehm/schema';
import { CONFIG, initialTraits, rollPsyche, traitScore } from '@ehm/core';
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

  it('Züge: Schwelle mit Puffer, Altersgrenze, Psycho schließt Hitzkopf ein', () => {
    const base = rollPsyche('t', 30);
    const flat = Object.fromEntries(Object.keys(base).map((k) => [k, 100])) as typeof base;
    // Psycho: Ehrgeiz hoch, Nervenstärke, Selbstbeherrschung, Verträglichkeit tief → auch Hitzkopf passt, bleibt aber weg
    const psycho = { ...flat, ambition: 170, composure: 40, selfControl: 40, agreeableness: 40 };
    const t = initialTraits(psycho, 25, { kind: 'player' }, []).map((x) => x.id);
    expect(t).toContain('psycho');
    expect(t).not.toContain('hitzkopf');
    // Mentor entsteht erst ab 27
    const mentor = { ...flat, agreeableness: 160, professionalism: 160, sociability: 160 };
    expect(initialTraits(mentor, 24, { kind: 'player' }, []).some((x) => x.id === 'mentor')).toBe(false);
    expect(initialTraits(mentor, 29, { kind: 'player' }, []).some((x) => x.id === 'mentor')).toBe(true);
    // knapp unter der Schwelle: entsteht nicht neu, bleibt aber, wenn vorhanden (Puffer)
    const S = CONFIG.TRAIT_THRESHOLD.nervenbuendel;
    const nerv = { ...flat, composure: Math.round(100 - S + 3) };
    expect(traitScore(nerv, 'nervenbuendel')).toBeLessThan(S);
    expect(initialTraits(nerv, 25, { kind: 'player' }, []).some((x) => x.id === 'nervenbuendel')).toBe(false);
  });
});
