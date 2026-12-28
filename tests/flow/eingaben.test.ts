/** Tests: alle Eingaben an einer Stelle (X-17b) – einheitliche Form, Vereinsprüfung, der Store ruft nur die Liste auf */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { COMMANDS, COMMAND_NAMES, NOT_YOURS, matchInputFor, ownsPlayer, ownsStaff, runCommand, simulateMatch } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const world = startWorld(2026);
const clubs = world.clubs.filter((c) => c.matchplan);
const [a, b] = clubs;

describe('Liste aller Eingaben', () => {
  it('jede Eingabe ist eine Funktion mit Welt und Verein vorn; Namen sind eindeutig', () => {
    expect(COMMAND_NAMES.length).toBeGreaterThanOrEqual(85);
    expect(new Set(COMMAND_NAMES).size).toBe(COMMAND_NAMES.length);
    for (const n of COMMAND_NAMES) expect(typeof COMMANDS[n], n).toBe('function');
  });

  it('der Store ruft keine Eingabe-Funktion aus core oder data direkt auf', () => {
    const list = readFileSync(new URL('../../packages/core/src/flow/commandList.ts', import.meta.url), 'utf8');
    const block = list.slice(list.indexOf('export const COMMANDS'), list.indexOf('} satisfies'));
    const imported = [...list.matchAll(/import \{([^}]*)\} from '\.\.?\/[^']+'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim()).filter(Boolean))
      .filter((n) => new RegExp(`\\b${n}\\b`).test(block)); // Importe aus core-Bereichen; nur Eingaben, keine Helfer wie clubOf
    expect(imported.length).toBeGreaterThan(80);
    const dir = new URL('../../apps/web/src/store/', import.meta.url);
    const files = [new URL('../../apps/web/src/store.tsx', import.meta.url), ...readdirSync(dir).filter((f) => f.endsWith('Actions.ts')).map((f) => new URL(f, dir))];
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      const names = [...src.matchAll(/import (?:type )?\{([^}]*)\} from '@ehm\/(?:core|data)'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim()).filter((x) => x && !x.startsWith('type ')));
      expect(names.filter((n) => imported.includes(n)), String(f).split('/').pop()).toEqual([]);
    }
    // die vier Aktionsdateien enthalten keine eigene Aktion mehr, nur Einträge aus der Liste
    for (const f of readdirSync(dir).filter((x) => x.endsWith('Actions.ts'))) expect(readFileSync(new URL(f, dir), 'utf8'), f).not.toMatch(/\bact\(\(/);
  });

  it('ohne Verein passiert nichts – außer bei Eingaben, deren Regel den Verein selbst bestimmt', () => {
    const r = runCommand(world, null, 'setTraining', {});
    expect(r.error).toBe('Kein Verein gewählt.');
    expect(r.world).toBe(world);
    expect(runCommand(world, null, 'lastChance').error).toBeUndefined();
  });

  it('eine einfache Eingabe ändert nur den eigenen Verein', () => {
    const r = runCommand(world, a.id, 'setBusiness', { media: a.business.media === 'pro' ? 'none' : 'pro' });
    expect(r.error).toBeUndefined();
    expect(r.world).not.toBe(world);
    expect(r.world.clubs.filter((c) => c.id !== a.id)).toEqual(world.clubs.filter((c) => c.id !== a.id));
  });
});

describe('Vereinsprüfung', () => {
  it('fremder Staff lässt sich nicht entlassen, eigener schon', () => {
    const s = world.staff.find((x) => x.contract?.clubId === a.id)!;
    expect(ownsStaff(world, a.id, s.id)).toBe(true);
    expect(ownsStaff(world, b.id, s.id)).toBe(false);
    const no = runCommand(world, b.id, 'releaseStaff', s.id);
    expect(no.error).toBe(NOT_YOURS);
    expect(no.world).toBe(world);
    const yes = runCommand(world, a.id, 'releaseStaff', s.id);
    expect(yes.error).toBeUndefined();
    expect(yes.world.staff.find((x) => x.id === s.id)!.contract).toBeNull();
  });

  it('Umschulung eines fremden Spielers lässt sich nicht abbrechen', () => {
    const p = world.players.find((x) => x.contract?.clubId === a.id)!;
    const w = { ...world, players: world.players.map((x) => (x.id === p.id ? { ...x, retrain: { to: 'C' as const, progress: 10, since: world.date } } : x)) };
    expect(ownsPlayer(w, a.id, p.id)).toBe(true);
    expect(runCommand(w, b.id, 'cancelRetrain', p.id).world).toBe(w);
    expect(runCommand(w, b.id, 'cancelRetrain', p.id).error).toBe(NOT_YOURS);
    expect(runCommand(w, a.id, 'cancelRetrain', p.id).world.players.find((x) => x.id === p.id)!.retrain).toBeNull();
  });

  it('fremdes Talent lässt sich weder freigeben noch übernehmen', () => {
    const p = world.players.find((x) => !x.contract)!;
    const w = { ...world, players: world.players.map((x) => (x.id === p.id ? { ...x, youthClub: a.id } : x)) };
    expect(runCommand(w, b.id, 'releaseYouth', p.id).error).toBe(NOT_YOURS);
    expect(runCommand(w, b.id, 'signYouth', p.id).error).toBe(NOT_YOURS);
    expect(runCommand(w, a.id, 'releaseYouth', p.id).world.players.find((x) => x.id === p.id)!.youthClub).toBeNull();
  });

  it('Antwort der Regel kommt für die Anzeige mit', () => {
    const p = world.players.find((x) => x.contract?.clubId === b.id)!;
    const r = runCommand(world, a.id, 'offerTermination', p.id);
    expect(typeof r.reply!.text).toBe('string');
  });
});

// T-12 B8: Aufstellung prüfen, bevor sie gilt – die Prüfung liegt in core (für App und Mehrspieler dieselbe Regel)
describe('Aufstellung als Eingabe (T-12 B8)', () => {
  const plan = a.matchplan!;
  const bad = (p: unknown) => runCommand(world, a.id, 'setMatchplan', p as typeof plan);
  it('ein gültiger Plan gilt ohne Meldung', () => {
    const r = runCommand(world, a.id, 'setMatchplan', { ...plan });
    expect(r.error).toBeUndefined();
    expect(r.world.clubs.find((c) => c.id === a.id)!.matchplan).toEqual(plan);
  });
  it('ungültige Pläne werden abgelehnt, die Welt bleibt unverändert', () => {
    const cases = [
      { ...plan, forwardLines: plan.forwardLines.slice(0, 2) },
      { ...plan, forwardLines: [plan.forwardLines[0], plan.forwardLines[0], plan.forwardLines[2], plan.forwardLines[3]] },
      { ...plan, forwardShares: [NaN, 1, 1, 1] },
      { ...plan, forwardShares: [-1, 1, 1, 1] },
      { ...plan, defenseShares: [0, 0, 0] },
      { ...plan, forwardLines: [[plan.goalies[0], plan.forwardLines[0][1], plan.forwardLines[0][2]], ...plan.forwardLines.slice(1)] },
      { ...plan, defensePairs: b.matchplan!.defensePairs },
    ];
    for (const p of cases) {
      const r = bad(p);
      expect(r.error, JSON.stringify(p.forwardLines?.length)).toBeTruthy();
      expect(r.world).toBe(world);
    }
  });
  it('ein Plan außerhalb des Formats bricht in der Engine mit klarer Meldung ab', () => {
    const w2 = { ...world, clubs: world.clubs.map((c) => (c.id === a.id ? { ...c, matchplan: { ...plan, forwardLines: plan.forwardLines.slice(0, 2) } } : c)) };
    const f = w2.competitions.flatMap((c) => c.fixtures).find((x) => x.home === a.id || x.away === a.id)!;
    expect(() => simulateMatch(matchInputFor(w2, f))).toThrow(/passt nicht zum Format/);
  });
});
