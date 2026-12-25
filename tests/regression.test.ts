/** Regressionsprüfung (A-89): Basis einfrieren, wieder einlesen, neue Läufe dagegen */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { against, freeze, type BaseRow } from '@ehm/sim';
import { readBase, regression } from '../scripts/regression.ts';

const BASE = join(import.meta.dirname, '..', 'docs', 't14-daten', 'basen', 'schicht4.csv');

describe('Regressionsprüfung', () => {
  it('Basis der Schicht 4: vier Welten von S4-L2, je Zeile ein Wert je Welt', () => {
    const b = readBase(BASE);
    expect([b.seeds, b.seasons, b.source]).toEqual([[2026, 2027, 2028, 2029], 11, 't14-s4-l2']);
    expect(b.rows.length).toBeGreaterThan(300);
    for (const r of b.rows) { expect(r.worlds, r.label).toHaveLength(4); expect(Number.isFinite(r.value), r.label).toBe(true); }
  });

  it('ohne gemeinsame Welten kein Vergleich; Zeilen, die der Lauf nicht mehr misst, stehen unter „fehlt“', () => {
    const dir = mkdtempSync(join(tmpdir(), 'regr-'));
    mkdirSync(join(dir, 'laeufe'));
    expect(regression(dir)).toBeNull();
    writeFileSync(join(dir, 'laeufe', 'basis-1999.json'), '{}');
    expect(regression(dir)).toBeNull();
    const row: BaseRow = { group: 'Spiel', label: 'gibt es nicht', liga: 'Liga 1', ziel: '1 bis 2', value: 1, ampel: 'grün', worlds: [1, 1] };
    expect(against([row], []).missing).toEqual([row]);
    expect(freeze([])).toEqual([]);
  });
});
