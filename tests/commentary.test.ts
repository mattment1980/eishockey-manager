import { comp } from './helpers.ts';
import { describe, expect, it } from 'vitest';
import { matchInputFor, simulateMatch, commentaryContext, Narrator, playDay, CATALOG } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import { startWorld } from './fixtures.ts';

// Welt mit ein paar gespielten Spieltagen (Tabelle, Saisonzahlen)
let world = startWorld(2026, { singleLeague: true });
for (let d = 0; d < 4; d++) world = playDay(world).world;
const fixtures = comp(world)!.fixtures.filter((f) => !f.result).slice(0, 7);
const games = fixtures.map((f) => {
  const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true });
  return { f, result, ctx: commentaryContext(world, f) };
});

describe('Kommentar', () => {
  it('ist deterministisch: gleiches Spiel = gleicher Kommentar', () => {
    const { result, ctx } = games[0];
    const a = new Narrator(result, ctx).ticker().map((l) => l.text);
    const b = new Narrator(result, ctx).ticker().map((l) => l.text);
    expect(a).toEqual(b);
  });

  it('kommentiert jedes Tor und endet mit einem Schlusswort', () => {
    for (const { result, ctx } of games) {
      const t = new Narrator(result, ctx).ticker();
      expect(t.filter((l) => l.type === 'goal').length).toBe(result.events.filter((e) => e.type === 'goal').length);
      const last = t[t.length - 1];
      expect(last.type).toBe('period');
      expect(last.text.length).toBeGreaterThan(10);
    }
  });

  it('lässt keine Platzhalter oder leeren Werte stehen', () => {
    for (const { result, ctx } of games) {
      for (const l of new Narrator(result, ctx).ticker()) {
        expect(l.text, l.text).not.toMatch(/\{|\}|undefined|NaN/);
        expect(l.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('hat genug Varianten je Schlüssel', () => {
    for (const [key, lines] of Object.entries(CATALOG)) {
      const generic = lines.filter((l) => typeof l === 'string' || !l.if?.length).length;
      expect(generic, key).toBeGreaterThanOrEqual(key === 'tk.goalAdd' || key === 'tk.late' || key.startsWith('tk.so') || key === 'tk.periodStart' || key === 'tk.periodEnd' || key === 'sc.box' || key.startsWith('zl.eigenschaft.') ? 0 : 3);
    }
  });
});
