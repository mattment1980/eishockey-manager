import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { LAB } from '@ehm/data';
import { sheets } from '../../scripts/simlab-tabelle.ts';
import { col, xlsx } from '../../scripts/xlsx.ts';

/** Drei Saisons mit gerade so vielen Feldern, wie `stufe1` braucht */
const run = (seed: number): LAB.Run => ({
  mode: 'ki', seed, seasons: 3, strategies: {}, names: { a: 'Verein A', b: 'Verein B' },
  data: [0, 1, 2].map((i) => ({
    season: 2026 + i, restructuring: 0, events: [], moves: [], priceIndex: {}, faStart: { ge11: 0, ge9: 0 }, levelAfter: {},
    leagues: [1, 2, 3].map((lv) => ({ lv, games: 100, goals: 600 + 30 * i, ge10: 5, ot: 20, one: 40, home: 56, ga6: 5, pulled: 8, big: 35, teams: 14, pairs: [], champions: [`c${i}`], injuries: 280, income: 100, expense: 90, strengthAvg: 10 })),
    clubs: [1, 2, 3].flatMap((lv) => [{ id: 'a', lv, result: 10 * (i + 1), income: 100, ppg: 1.5, balance: 0 }, { id: 'b', lv, result: -20, income: 100, ppg: 1, balance: 0 }]),
  })),
}) as unknown as LAB.Run;

/** Dateien eines ZIP-Archivs aus `xlsx` (ohne Verzeichnis am Ende) */
const unzip = (b: Buffer): Record<string, string> => {
  const out: Record<string, string> = {};
  for (let at = 0; b.readUInt32LE(at) === 0x04034b50;) {
    const size = b.readUInt32LE(at + 18), n = b.readUInt16LE(at + 26), name = b.toString('utf8', at + 30, at + 30 + n);
    out[name] = inflateRawSync(b.subarray(at + 30 + n, at + 30 + n + size)).toString();
    at += 30 + n + size;
  }
  return out;
};

describe('Testtabelle eines Laufs (A-139)', () => {
  it('jede überwachte Größe hat genau einen Eintrag, Kennungen sind eindeutig', () => {
    const watched = LAB.T.filter((t) => t.mech && t.mech !== LAB.REGEL).map((t) => t.key).sort();
    expect(LAB.TESTS.map((t) => t.key).sort()).toEqual(watched);
    expect(new Set(LAB.TESTS.map((t) => t.id)).size).toBe(LAB.TESTS.length);
  });
  it('Ergebnis und Bewertung wie in der Zieltabelle; Verteilung über Saisons und Vereine', () => {
    const runs = [run(1), run(2)], ziele = LAB.stufe1(runs).ziele, t = LAB.testTable(runs, ziele)!, by = (id: string) => t.rows.find((r) => r.id === id)!;
    const goal = ziele.find((r) => r[1] === 'Tore pro Spiel' && r[3] === 'Liga 1')!;
    expect(by('SP-01').ligen[0]).toMatchObject({ wert: goal[4], ampel: goal[6], vereine: null });
    // Saisonwerte 6,0 / 6,3 / 6,6 gegen Mitte 6,0
    expect(by('SP-01').alle!.best).toBeCloseTo(6, 6); expect(by('SP-01').alle!.worst).toBeCloseTo(6.6, 6);
    const loss = by('GE-02').ligen[0]!;
    expect(loss.wert).toBeCloseTo(50, 6);
    expect(loss.vereine).toMatchObject({ best: 30, worst: -20 });
    expect(t.extreme.filter((x) => x.id === 'GE-02' && x.lv === 1).map((x) => x.name)).toEqual(['mehrere (2 Fälle)', 'mehrere (6 Fälle)']);
    expect(by('GE-08').urteil).toBe('keine Daten');
    expect(LAB.testTable([])).toBeNull();
  });
  it('die Excel-Datei enthält alle Blätter und Zeilen, Sonderzeichen maskiert', () => {
    const t = LAB.testTable([run(1)])!, files = unzip(xlsx(sheets(t, 'a & b', 'Test')));
    expect(Object.keys(files)).toContain('xl/worksheets/sheet3.xml');
    expect(files['xl/workbook.xml']).toContain('name="Extremfälle"');
    expect(files['xl/worksheets/sheet1.xml']).toContain('Testergebnisse Lauf a &amp; b');
    expect(files['xl/worksheets/sheet1.xml'].match(/<row /g)!.length).toBe(5 + LAB.TESTS.length);
    expect([0, 25, 26, 30].map(col)).toEqual(['A', 'Z', 'AA', 'AE']);
  });
});
