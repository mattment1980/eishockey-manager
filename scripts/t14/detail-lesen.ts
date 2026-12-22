/**
 * Rohdaten eines Welt-Laufs (`pnpm simlab … --detail`) als CSV: eine Datei je Tabelle, alle Welten eines Stands zusammen.
 *   npx tsx scripts/t14/detail-lesen.ts <lauf> <stand> [tabelle …]     z. B. … t14-s4-l1 s4-regeln spiel woche
 * Ausgabe `sim-ergebnisse/<lauf>/csv/<stand>-<tabelle>.csv` mit den Spalten welt, saison und denen aus `lab/detail.ts`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

type Detail = { seed: number; spalten: Record<string, string[]>; saisons: ({ saison: number } & Record<string, unknown[][]>)[] };
const [lauf, stand, ...nur] = process.argv.slice(2);
if (!lauf || !stand) throw new Error('Aufruf: detail-lesen.ts <lauf> <stand> [tabelle …]');
const root = join('sim-ergebnisse', lauf), dir = join(root, 'detail'), out = join(root, 'csv');
mkdirSync(out, { recursive: true });
const files = readdirSync(dir).filter((f) => f.startsWith(`${stand}-welt-`) && !f.includes('endwelt'));
if (!files.length) throw new Error(`Keine Rohdaten für ${stand}; vorhanden: ${readdirSync(dir).join(', ')}`);
const cell = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const seen = new Set<string>();
for (const f of files) {
  const d = JSON.parse(gunzipSync(readFileSync(join(dir, f))).toString('utf8')) as Detail;
  for (const [t, cols] of Object.entries(d.spalten)) {
    if (nur.length && !nur.includes(t)) continue;
    const file = join(out, `${stand}-${t}.csv`);
    if (!seen.has(t)) { writeFileSync(file, `welt;saison;${cols.join(';')}\n`); seen.add(t); }
    for (const s of d.saisons) appendFileSync(file, s[t].map((r) => `${d.seed};${s.saison};${r.map(cell).join(';')}\n`).join(''));
  }
}
console.log(`${files.length} Welten → ${out}: ${[...seen].join(', ')}`);
