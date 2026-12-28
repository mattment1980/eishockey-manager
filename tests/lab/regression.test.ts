/** Regressionsprüfung (A-89): Basis einfrieren, wieder einlesen, neue Läufe dagegen */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAB } from '@ehm/data';
import { against, freeze, type BaseRow } from '@ehm/sim';
import { readBase, regression, writeBase } from '../../scripts/regression.ts';

const BASE = join(import.meta.dirname, '..', '..', 'docs', 't14-daten', 'basen', 'schicht4.csv');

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

  /** Gestellter Lauf: vier Welten mit deutlich verschiedenen Werten je Welt und Saison; `plus` = Aufschlag auf den Abstand der Kaderstärke zum Plan */
  const split = LAB.split({ items: {} });
  const league = (lv: number) => ({ lv, games: 1, goals: 6, pairs: [[1, 1]], teams: 14, champions: ['a'], favN: 10, favW: 8, favOt: 2, strengthAvg: 12, ppgTop: 2, ppgBottom: 1, income: 1, expense: 1 });
  const run = (world: number, seasons: number, plus = 0): LAB.Run => ({ mode: 'basis', seed: 2026 + world, seasons, strategies: {}, names: {}, data: Array.from({ length: seasons }, (_, i) => ({
    season: 2026 + i, events: [], restructuring: 0, moves: [], faStart: { ge11: 0, ge9: 0 }, priceIndex: {}, levelAfter: { a: 1 }, leagues: [1, 2, 3].map(league),
    clubs: [1, 2, 3].map((lv) => ({ id: `c${lv}`, lv, rank: 1, of: 14, ppg: 1, strength: 12, champion: false, lid: `L${lv}`, place: 1, post: 0, goalOk: true })),
    money: Array.from({ length: 14 }, (_, k) => ({
    id: `c${k}`, lv: 1, useJul: null, useSep: [80 + world * 3 + i, 100], strGap: world * 0.05 - i * 0.04 + plus, lowered: false, planEnd: 100, lower: 0, upper: 900, frameEnd: 1, plan: null, ist: split, src: {},
    start: 0, end: 100 + world * 20 + i * 7 + Math.floor(plus) * 1000, revenue: 1000 + 10 * k, budget: 100 + k, salaries: 50 + k, off: 0, open: 0,
  })) })) }) as unknown as LAB.Run;
  const folder = (seasons: number, plus = 0) => {
    const dir = mkdtempSync(join(tmpdir(), 'regr-'));
    mkdirSync(join(dir, 'laeufe'));
    for (const w of [0, 1, 2, 3]) writeFileSync(join(dir, 'laeufe', `basis-${2026 + w}.json`), JSON.stringify(run(w, seasons, plus)));
    return dir;
  };
  const basen = mkdtempSync(join(tmpdir(), 'basen-'));
  writeBase(folder(4), '9', [2026, 2027, 2028, 2029], basen);
  /** gemeldete Zeilen: Kennzahl → Grund */
  const reported = (dir: string) => Object.fromEntries(regression(dir, basen)!.md.filter((l) => l.startsWith('| Budget')).map((l) => l.split(' | ')).map((x) => [x[1], x.at(-1)!.replace(' |', '')]));

  it('gleicher Lauf: nichts verschoben; eine Saison mehr ändert daran nichts', () => {
    expect(readBase(join(basen, 'schicht9.csv')).rows.length).toBeGreaterThan(10);
    expect(regression(folder(4), basen)!.shifted).toBe(0);
    expect(regression(folder(5), basen)!.shifted).toBe(0);
  });

  it('ein kleiner Aufschlag in allen Welten: genau diese Zeilen, Welt gegen gleiche Welt gerechnet', () => {
    // 0,02 Punkte sind viel kleiner als der Abstand zwischen den Welten (0,05): nur der gepaarte Vergleich findet sie
    expect(reported(folder(4, 0.02))).toEqual({ 'Kaderstärke im September minus Plan (Ø)': 'Wert', 'Kaderstärke im September minus Plan (schwächstes Zehntel)': 'Wert' });
  });

  it('eine schlechtere Ampel wird gemeldet, eine bessere nicht als Rückschritt', () => {
    expect(reported(folder(4, 1))['Konto der vier Reichsten vom Umsatz (Median), ab Saison 3']).toBe('Ampel, Wert');
    const better = mkdtempSync(join(tmpdir(), 'basen-'));
    writeBase(folder(4, 1), '9', [2026, 2027, 2028, 2029], better);
    expect(regression(folder(4), better)!.md.some((l) => / \| Ampel/.test(l))).toBe(false);
  });
});
