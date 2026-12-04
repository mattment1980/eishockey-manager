/** Tests: Aufbau von packages/core (X-11) – keine Import-Kreise, Eingaben als core-Befehle */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setInjuryPlay, setScoutRegion, setMatchplan } from '@ehm/core';
import { human60 } from './fixtures.ts';

const ROOT = fileURLToPath(new URL('../packages/core/src/', import.meta.url));
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : f.endsWith('.ts') ? [join(d, f)] : []));

describe('Aufbau von core', () => {
  it('keine Import-Kreise (Laufzeit-Importe; Typ-Importe zählen nicht)', () => {
    const graph = new Map<string, string[]>();
    for (const f of files(ROOT)) {
      const src = readFileSync(f, 'utf8');
      const deps: string[] = [];
      for (const m of src.matchAll(/^(?:import|export)\s+(type\s+)?[^;]*?from\s+'(\.[^']+)'/gms)) {
        if (m[1]) continue;
        let t = normalize(join(dirname(f), m[2]));
        if (existsSync(t) && statSync(t).isDirectory()) t = join(t, 'index.ts');
        deps.push(t);
      }
      graph.set(f, deps);
    }
    // Tiefensuche nach Rückwärtskanten
    const state = new Map<string, 1 | 2>();
    const cycles: string[] = [];
    const visit = (v: string, path: string[]) => {
      state.set(v, 1);
      for (const w of graph.get(v) ?? []) {
        if (!graph.has(w)) continue;
        if (state.get(w) === 1) cycles.push([...path.slice(path.indexOf(w)), w].map((x) => x.replace(ROOT, '')).join(' → '));
        else if (!state.has(w)) visit(w, [...path, w]);
      }
      state.set(v, 2);
    };
    for (const v of graph.keys()) if (!state.has(v)) visit(v, [v]);
    expect(cycles).toEqual([]);
  });

  it('Befehle ändern nur den eigenen Verein', () => {
    const w = human60();
    const mine = w.clubs[0].id;
    const other = w.players.find((p) => p.contract && p.contract.clubId !== mine && p.injury);
    if (other) expect(setInjuryPlay(w, mine, other.id, true).players.find((p) => p.id === other.id)).toBe(other);
    const scout = w.staff.find((s) => s.contract && s.contract.clubId !== mine);
    if (scout) expect(setScoutRegion(w, mine, scout.id, 'Nordamerika').staff.find((s) => s.id === scout.id)).toBe(scout);
    const plan = w.clubs[1].matchplan!;
    const x = setMatchplan(w, mine, plan);
    expect(x.clubs[0].matchplan).toBe(plan);
    expect(x.clubs[1]).toBe(w.clubs[1]);
    expect(setMatchplan(w, null, plan)).toEqual(w);
  });
});
