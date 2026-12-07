/**
 * Zwischenstände eines Langlaufs (Matthias 07.12.2026): Zielwerte je Fenster von Saisons (z. B. 1–5, 6–10, …) aus den
 * gespeicherten Läufen `sim-ergebnisse/<name>/laeufe/basis-*.json`. Aufruf: npx tsx scripts/simlab-fenster.ts <ordner> [5]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stufe1, type Run } from '../packages/data/src/lab/analyse.ts';

const dir = process.argv[2];
const step = Number(process.argv[3] ?? 5);
const runs: Run[] = readdirSync(join(dir, 'laeufe')).filter((f) => f.startsWith('basis-')).map((f) => JSON.parse(readFileSync(join(dir, 'laeufe', f), 'utf8')));
const n = Math.min(...runs.map((r) => r.data.length));
const windows: [number, number][] = [];
for (let a = 0; a < n; a += step) windows.push([a, Math.min(n, a + step)]);
const table = new Map<string, (string | number | null)[]>();
for (const [a, b] of windows) {
  const part = runs.map((r) => ({ ...r, data: r.data.slice(a, b) }));
  const { ziele } = stufe1(part);
  for (const row of ziele.slice(1)) {
    const key = `${row[0]}|${row[1]}|${row[3]}`;
    if (!table.has(key)) table.set(key, [row[0], row[1], row[3], row[5]]);
    table.get(key)!.push(typeof row[4] === 'number' ? Math.round(row[4] * 100) / 100 : row[4], row[6]);
  }
}
const head = ['bereich', 'kennzahl', 'liga', 'ziel', ...windows.flatMap(([a, b]) => [`S${a + 1}-${b}`, 'ampel'])];
const csv = [head, ...table.values()].map((r) => r.map((x) => (x == null ? '' : `"${String(x).replace(/"/g, '""')}"`)).join(',')).join('\n');
writeFileSync(join(dir, 'fenster.csv'), csv);
console.log(`fenster.csv geschrieben (${windows.length} Fenster à ${step} Saisons, ${runs.length} Welten)`);
