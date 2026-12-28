/** Tests: Aufbau von packages/core (X-11, P-10 C) – Schichten der 21 Bereiche, keine Import-Kreise, Eingaben als core-Befehle */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { setInjuryPlay, setScoutRegion, runCommand } from '@ehm/core';
import { human60 } from '../fixtures.ts';
import { pruefeCore, BEREICHE, CORE } from './architektur-regeln.ts';
import { oeffentlicheNamen, aussenGenutzt, tiefeImporte } from './aussenwirkung.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const ROOT = new URL('../../packages/core/src/', import.meta.url).pathname;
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
    const plan = { ...w.clubs[0].matchplan!, tactics: { ...w.clubs[0].matchplan!.tactics } };
    const x = runCommand(w, mine, 'setMatchplan', plan).world;
    expect(x.clubs[0].matchplan).toBe(plan);
    expect(x.clubs[1]).toBe(w.clubs[1]);
    expect(runCommand(w, null, 'setMatchplan', plan).world).toBe(w);
    // fremde Aufstellung: abgelehnt, nichts ändert sich (T-12 B8)
    const foreign = runCommand(w, mine, 'setMatchplan', w.clubs[1].matchplan!);
    expect(foreign.error).toBeTruthy();
    expect(foreign.world).toBe(w);
  });
});

describe('Schichten der Bereiche (P-10 C)', () => {
  const zeigen = (v: ReturnType<typeof pruefeCore>) => v.map((x) => `[Regel ${x.regel}] ${x.datei} – ${x.text}`);

  langsam('Regeln 1–8 ohne Ausnahme: Import nur nach unten, zwischen Bereichen über index.ts, content/config neutral, nur Deklarationen auf Modulebene', () => {
    expect(BEREICHE).toHaveLength(21);
    expect(zeigen(pruefeCore())).toEqual([]);
  }, 60_000);

  const rng = readFileSync(join(CORE, 'base/rng.ts'), 'utf8');
  langsam('Probe 1: Import nach oben wird erkannt', () => {
    const v = pruefeCore({ 'base/rng.ts': `${rng}\nimport { payrollOf } from '../finance/index.ts';\nexport const probe = payrollOf;\n` });
    expect(v.some((x) => x.regel === 1 && x.text.startsWith('base → finance: payrollOf'))).toBe(true);
  }, 60_000);

  langsam('Probe 2: Weiterleitung quer über eine index.ts – es zählt der Bereich der Deklaration', () => {
    const idx = readFileSync(join(CORE, 'competition/index.ts'), 'utf8');
    const v = pruefeCore({
      'competition/index.ts': `${idx}export { beginSeason } from '../flow/economy.ts';\n`,
      'base/rng.ts': `${rng}\nimport { beginSeason } from '../competition/index.ts';\nexport const probe = beginSeason;\n`,
    });
    expect(v.some((x) => x.regel === 3 && x.datei.startsWith('competition/index.ts'))).toBe(true);
    expect(v.some((x) => x.regel === 1 && x.datei.startsWith('base/rng.ts') && x.text.startsWith('base → flow: beginSeason'))).toBe(true);
  }, 60_000);

  langsam('Probe 3: reiner Typ-Import nach oben wird erkannt', () => {
    const v = pruefeCore({ 'base/rng.ts': `${rng}\nimport type { ForecastMonth } from '../finance/index.ts';\nexport type Probe = ForecastMonth;\n` });
    expect(v.some((x) => x.regel === 1 && x.text.startsWith('base → finance: ForecastMonth'))).toBe(true);
  }, 60_000);
});

describe('Außenwirkung von core (P-10 C)', () => {
  langsam('Regel 10: data, sim, Oberfläche, Tests und Skripte importieren nur @ehm/core', () => {
    expect(tiefeImporte()).toEqual([]);
  }, 120_000);

  langsam('Wächter: öffentlich ist genau, was außerhalb von core genutzt wird', () => {
    const genutzt = aussenGenutzt();
    expect([...oeffentlicheNamen().keys()].filter((n) => !genutzt.has(n)), 'öffentlicher Name ohne Nutzer außerhalb von core – aus core/src/index.ts bzw. dem Bereichs-Index nehmen').toEqual([]);
  }, 120_000);
});
