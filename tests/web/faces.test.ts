/**
 * Spielerporträts: feste Zuordnung (core/faces.ts). Alte Spielstände (ohne `Player.face`) müssen genau
 * die Gesichter behalten, die sie vor der Erweiterung auf 400 Gesichter hatten; neue Spieler bekommen ein
 * gespeichertes Gesicht, und zu jedem Gesicht gibt es alle fünf Bilder.
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { FACES, LEGACY_FACES, faceOf, newFace } from '@ehm/core';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const BANDS = ['age_16_20', 'age_21_25', 'age_26_30', 'age_31_35', 'age_36_45'];
const dir = (n: number) => new URL(`../../apps/web/public/portraits/face_${String(n).padStart(3, '0')}/`, import.meta.url);

describe('Porträts', () => {
  it('jedes Gesicht genau einmal, alte Gruppen unverändert enthalten, alle Bilder vorhanden', () => {
    const all = Object.values(FACES).flat();
    expect(new Set(all).size).toBe(all.length);
    for (const [g, list] of Object.entries(LEGACY_FACES)) expect(FACES[g as keyof typeof FACES].slice(0, list.length)).toEqual(list);
    const missing = all.flatMap((n) => BANDS.filter((b) => !existsSync(new URL(`${b}.webp`, dir(n)))).map((b) => `face_${n}/${b}`));
    expect(missing).toEqual([]);
  });

  it('Spieler ohne gespeichertes Gesicht behalten die Zuordnung von vorher (nur Gesichter 1–100)', () => {
    // Werte aus der alten Zuordnung in web/src/portraits.ts (Stand vor dem 03.12.2026)
    const before: [string, string, number][] = [['p1', 'DE', 4], ['p17', 'CA', 74], ['p42', 'FI', 77], ['p99', 'JP', 33], ['p250', 'CZ', 99], ['p777', 'US', 76], ['p1234', 'IT', 62], ['p3001', 'BR', 64]];
    for (const [id, n, face] of before) expect(faceOf({ id, nationalities: [n] })).toBe(face);
  });

  langsam('neue Spieler tragen ein gespeichertes Gesicht aus allen 400, passend zur Herkunft', () => {
    const w = startWorld(77);
    expect(w.players.every((p) => p.face !== undefined && faceOf(p) === p.face)).toBe(true);
    expect(w.players.some((p) => p.face! > 100)).toBe(true);
    expect(newFace('p5', 'JP')).toSatisfy((f: number) => FACES.asia.includes(f));
  });
});
