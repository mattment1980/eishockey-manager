/**
 * I-75 Live-Spiel: Ticker heute und mit Schlagzeilen an einem echten Spiel (nur Werkzeug, ändert nichts am Spiel).
 *   npx tsx scripts/i75-ticker.ts <spielstand.json> <ziel.html> <Spiel>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Narrator, ageOn, commentaryContext, faceOf, matchInputFor, simulateMatch } from '@ehm/core';
import { importWorldJson } from '@ehm/data';
import { tickerItems } from '../apps/web/src/play/headline.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out, no] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world, byId = new Map(world.players.map((p) => [p.id, p]));
const f = world.competitions.find((c) => c.leagueId === 'de-1')!.fixtures.filter((x) => !x.result)[Number(no)];
const BAND: [number, string][] = [[20, 'age_16_20'], [25, 'age_21_25'], [30, 'age_26_30'], [35, 'age_31_35'], [Infinity, 'age_36_45']];
const clubs = [f.home, f.away].map((id) => world.clubs.find((c) => c.id === id)!);
const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true }), nar = new Narrator(result, commentaryContext(world, f));
const items = tickerItems(result, nar, [clubs[0].city, clubs[1].city]);
const faces = Object.fromEntries([...new Set(items.map((x) => x.face).filter(Boolean) as string[])].map((id) => {
  const p = byId.get(id)!;
  return [id, `data:image/webp;base64,${readFileSync(join(ROOT, 'apps/web/public/portraits', `face_${String(faceOf(p)).padStart(3, '0')}`, `${BAND.find(([m]) => ageOn(p.birthDate, f.date) <= m)![1]}.webp`)).toString('base64')}`];
}));
const data = { title: `${clubs[0].city} – ${clubs[1].city} ${result.score.join(':')}`, items, old: nar.ticker(), faces, colors: clubs.map((c) => c.colors.primary) };
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/tickerLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((x) => x.path.endsWith(ext)).map((x) => x.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Ticker im Vergleich</title><meta name="claude:search" content="Live-Ticker eines Eishockeyspiels in zwei Fassungen nebeneinander: neu mit Schlagzeilen, Fotos und großen Torblöcken, daneben der heutige Ticker. Läuft im Zeitraffer oder zeigt das ganze Spiel."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
console.log(result.score, 'heute', data.old.length, 'neu', items.length);
for (const x of items) if (x.head) console.log(x.clock, x.rank, x.head, '|', x.text.slice(0, 70));
