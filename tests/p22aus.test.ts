/**
 * P-22 Schalter aus = Verhalten vor P-22 (bitgleich). Fingerabdruck von 8 Spielen (Haupt- und Playoff-Runde), gerechnet am Stand vor
 * P-22 (f80c8ae). Die Welt wird hier mit ausgeschaltetem Schalter neu gebaut (nicht die geteilte Testwelt aus helpers.ts, Tests laufen
 * ohne Isolation), weil die gespeicherten Aufstellungen sonst schon mit der Trainer-Schätzung von P-22 entstehen. Entfällt mit dem Abbau des Schalters P22.
 */
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { CONFIG, simulateMatch, type TeamInput } from '@ehm/core';
import { generateWorld } from '@ehm/data';

describe('P-22 Schalter aus', () => {
  it('rechnet bitgleich wie vor P-22', () => {
    CONFIG.P22.ON = false;
    try {
      const world = generateWorld(2026, { singleLeague: true });
      const input = (id: string): TeamInput => {
        const c = world.clubs.find((x) => x.id === id)!;
        return { clubId: c.id, name: c.name, shortName: c.shortName, plan: c.matchplan!, players: world.players.filter((p) => p.contract?.clubId === c.id) };
      };
      const h = createHash('sha1');
      for (let seed = 1; seed <= 8; seed++) {
        const r = simulateMatch({ home: input(world.clubs[seed % 6].id), away: input(world.clubs[(seed + 3) % 6].id), seed, phase: seed % 2 ? 'regular' : 'playoff', format: world.leagues[0].format, keepEvents: true } as never);
        h.update(JSON.stringify({ ...r, tankEnd: undefined, stateDuels: undefined, scenes: undefined, ticker: undefined }));
      }
      expect(h.digest('hex')).toBe('6f0cd94bf88c629273e736763a90399f0e4710e9');
    } finally {
      CONFIG.P22.ON = true;
    }
  });
});
