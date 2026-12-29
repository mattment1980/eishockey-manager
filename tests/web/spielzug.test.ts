// Durchgehender Spielzug im Live-Spiel (I-75): jeder Angriff eines echten Spiels ergibt einen vollständigen Film –
// alle auf dem Eis, niemand übereinander, keine Sprünge, und der Schütze aus der Engine schießt.
import { describe, expect } from 'vitest';
import { matchInputFor, simulateMatch } from '@ehm/core';
import { langsamIn } from '../langsam.ts';
import { humanStart } from '../fixtures.ts';
import { castAt } from '../../apps/web/src/play/cast.ts';
import { makeFilm } from '../../apps/web/src/play/film.ts';
import type { System } from '../../apps/web/src/play/systems.ts';

const voice = () => ({ name: () => '', scene: () => 's', dump: () => 'e', build: () => 'b', start: () => 'a', shot: () => 'x', end: () => 'y' });

const langsam = langsamIn(import.meta.url);

describe('Spielzug aus einem Guss', () => {
  langsam('alle Schüsse aus drei Spielen', () => {
    const w = humanStart();
    const byId = new Map(w.players.map((p) => [p.id, p]));
    let n = 0;
    const F = ['1-2-2', '2-1-2', 'leftWingLock', '1-3-1'] as const, Z = ['man', 'zone', 'swarm'] as const, P = ['umbrella', 'overload', 'spread'] as const, O = ['cycle', 'point', 'slot', 'netFront'] as const, K = ['box', 'diamond', 'aggressive'] as const;
    // reihum alle Systeme
    const sys = (k: number): System => ({ forecheck: F[k % 4], intensity: 'normal', zone: Z[k % 3], attack: O[k % 4], gap: 'medium', pp: P[k % 3], pk: K[k % 3] });
    for (const f of w.competitions[0].fixtures.slice(0, 3)) {
      const r = simulateMatch({ ...matchInputFor(w, f), keepEvents: true });
      r.scenes!.forEach((s, i) => {
        if (s.kind !== 'schuss') return;
        const cast = castAt(r.replay!, s.t, byId);
        const film = makeFilm(r.scenes!, i, cast, voice, i + 1, [sys(i), sys(i + 1)]), again = makeFilm(r.scenes!, i, cast, voice, i + 1, [sys(i), sys(i + 1)]);
        n++;
        expect(again.frames.length).toBe(film.frames.length); // fester Zufall
        expect(film.seconds).toBeLessThan(35);
        if (s.ergebnis === 'tor' && cast.some((c) => c.id === s.shooter)) {
          expect(film.goalAt).not.toBeNull();
          expect(film.players[film.shooter!.i].id).toBe(s.shooter);
        }
        film.frames.forEach((fr, k) => {
          for (let a = 0; a < cast.length; a++) {
            const x = fr.p[a * 4], y = fr.p[a * 4 + 1];
            if (!(x >= 0 && x <= 200 && y >= 0 && y <= 85)) throw new Error(`Spieler neben dem Eis: ${x}/${y}`);
            if (k) { const q = film.frames[k - 1].p, d = Math.hypot(x - q[a * 4], y - q[a * 4 + 1]) * 30; if (d > 60) throw new Error(`Sprung ${d.toFixed(0)}`); }
            for (let b = a + 1; b < cast.length; b++) if (Math.hypot(x - fr.p[b * 4], y - fr.p[b * 4 + 1]) < 4) throw new Error('Spieler übereinander');
          }
        });
      });
    }
    expect(n).toBeGreaterThan(100);
  });
});
