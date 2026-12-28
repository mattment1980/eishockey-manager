// Spielzug-Galerie der Zeitlupe (K-08, Matthias 07.12.2026): genug Varianten, Punkte auf dem Eis, keine Sprünge,
// und die Scheibe wird nur angenommen, wo der Spieler auch steht.
import { describe, expect, it } from 'vitest';
import { CHOREO, type Pt } from '../../apps/web/src/choreo/catalog.ts';

const d = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('Spielzug-Katalog', () => {
  it('mindestens 20 Varianten je Szenenart', () => {
    for (const [key, list] of Object.entries(CHOREO)) expect(list.length, key).toBeGreaterThanOrEqual(20);
  });

  it('absolute Spielzüge: auf dem Eis, ohne Sprünge, Annahme am Spieler', () => {
    for (const [key, list] of Object.entries(CHOREO)) {
      if (key.startsWith('ende.')) continue;
      list.forEach((v, n) => {
        const at: Record<string, Pt> = {};
        let free: Pt | null = null;
        v.k.forEach((k, i) => {
          for (const r of ['A', 'G', 'M'] as const) {
            const p = k[r];
            if (!p) continue;
            expect(p[0] >= 4 && p[0] <= 196 && p[1] >= 3 && p[1] <= 82, `${key}#${n} ${r} auf dem Eis`).toBe(true);
            // je Schlüsselbild höchstens ~45 Einheiten (der Bauer streckt den Takt nach dem Tempolimit)
            if (at[r]) expect(d(at[r], p), `${key}#${n}/${i} ${r} springt`).toBeLessThan(45);
            at[r] = p;
          }
          if (typeof k.p === 'string') {
            // Wer eine frei liegende Scheibe aufnimmt, steht dort
            if (free && at[k.p]) expect(d(free, at[k.p]), `${key}#${n}/${i} Annahme durch ${k.p}`).toBeLessThan(6);
            free = null;
          } else free = k.p;
        });
      });
    }
  });
});
