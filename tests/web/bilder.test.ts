/**
 * Trikots und Vereinslogos (A-13, A-15): Zu jeder Vereinsvorlage gibt es ein Logo, zu jedem Trikotdesign 15 Bilder.
 * Dateinamen wie in apps/web/src/images.ts (`crestSlug`, `jerseyImage`).
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { JERSEYS } from '@ehm/core';
import { CLUBS_L1, CLUBS_DEL2_MODEL, CLUBS_L3N, CLUBS_L3S } from '@ehm/data';

const slug = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const img = (path: string) => new URL(`../../apps/web/public/images/${path}.webp`, import.meta.url);

describe('Bilder', () => {
  it('jede Vereinsvorlage hat ein Logo', () => {
    const missing = [...CLUBS_L1, ...CLUBS_DEL2_MODEL, ...CLUBS_L3N, ...CLUBS_L3S]
      .map((t) => `crests/${slug(t.city)}-${slug(t.nickname)}`)
      .filter((p) => !existsSync(img(p)));
    expect(missing).toEqual([]);
  });
  it('jedes Trikotdesign hat 15 Bilder', () => {
    const missing = JERSEYS.flatMap((d) => Array.from({ length: 15 }, (_, i) => `jerseys/${d.id}-${String(i + 1).padStart(2, '0')}`))
      .filter((p) => !existsSync(img(p)));
    expect(missing).toEqual([]);
  });
});
