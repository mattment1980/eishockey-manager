import { comp } from '../helpers.ts';
import { describe, expect, it } from 'vitest';
import { matchInputFor, simulateMatch, commentaryContext, Narrator, playDay, CATALOG } from '@ehm/core';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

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

describe('P-22 Zustand im Kommentar', () => {
  langsam('Engine markiert entschiedene Duelle mit Grund und große Momente; der Ticker macht daraus Zeilen; Ergebnis unabhängig von keepEvents', () => {
    const reasons = new Set<string>(), arts = new Set<string>();
    let lines = 0;
    for (let k = 0; k < 30; k++) { // 30 statt 20 Spiele: stabil gegen kleine Verschiebungen der Ausgangslage (P-12)
      const f = fixtures[k % fixtures.length];
      const base = matchInputFor(world, f);
      const morale = k % 2 ? 40 : 85;
      const home = { ...base.home, players: base.home.players.map((p) => ({ ...p, condition: { ...p.condition, morale, fitness: 90 } })) };
      const input = { ...base, home, seed: `p22:${k}` };
      const result = simulateMatch({ ...input, keepEvents: true });
      expect(simulateMatch({ ...input, keepEvents: false }).score).toEqual(result.score);
      for (const s of result.scenes ?? []) {
        if (s.kind === 'szene' && s.zustand) reasons.add(String(s.zustand));
        if (s.kind === 'zustand') arts.add(String(s.art));
      }
      const said = result.scenes?.filter((s) => s.kind === 'zustand').length ?? 0;
      const t = new Narrator(result, commentaryContext(world, f)).ticker();
      for (const l of t) expect(l.text).not.toMatch(/\{|\}|undefined|NaN/);
      if (said) lines += t.filter((l) => CATALOG_HAS_STATE(l.text)).length;
    }
    for (const g of ['moral', 'trotz', 'einbruch']) expect(reasons.has(g)).toBe(true);
    expect(arts.has('trotz') || arts.has('einbruch')).toBe(true);
    expect(lines).toBeGreaterThan(0);
  });
});

/** Stammt die Zeile aus dem Katalog der Zustands-Momente? (Text ohne Platzhalter-Teile vergleichen) */
function CATALOG_HAS_STATE(text: string): boolean {
  const keys = ['tk.zustand.trotz', 'tk.zustand.einbruch', 'tk.zustand.muede'];
  return keys.some((k) => (CATALOG[k] ?? []).some((line) => {
    const t = typeof line === 'string' ? line : line.t;
    return t.split(/\{[A-Z]+\}/).filter((x) => x.length > 3).every((part) => text.includes(part));
  }));
}
