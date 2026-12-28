/**
 * I-75 Live-Spiel: Torschützen-Einblendung in drei Fassungen auf echte Tore (nur Werkzeug, ändert nichts am Spiel).
 *   npx tsx scripts/i75-torschuetze.ts <spielstand.json> <ziel.html> <Spiel:Sekunde,…>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Narrator, ageOn, commentaryContext, faceOf, matchInputFor, simulateMatch } from '@ehm/core';
import { importWorldJson } from '@ehm/data';
import { buildTimeline } from '../apps/web/src/rinkShow.ts';
import { castAt } from '../apps/web/src/play/cast.ts';
import { voiceOf } from '../apps/web/src/play/voice.ts';
import { makeFilm } from '../apps/web/src/play/film.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out, choice] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world, byId = new Map(world.players.map((p) => [p.id, p]));
const fixtures = world.competitions.find((c) => c.leagueId === 'de-1')!.fixtures.filter((f) => !f.result);
/** wie `portraits.ts` (dort hängt die Adresse an Vite) */
const BAND: [number, string][] = [[20, 'age_16_20'], [25, 'age_21_25'], [30, 'age_26_30'], [35, 'age_31_35'], [Infinity, 'age_36_45']];

const data = choice.split(',').map((key) => {
  const [g, t] = key.split(':').map(Number), f = fixtures[g];
  const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true }), ctx = commentaryContext(world, f), nar = new Narrator(result, ctx);
  const tl = buildTimeline(result)!, sc = result.scenes!, e = tl.goals.find((x) => x.t === t)!;
  const i = sc.findIndex((x) => x.kind === 'schuss' && x.ergebnis === 'tor' && x.side === e.team && Math.abs(x.t - t) <= 0.6);
  const seed = Math.round(sc[i].t * 7) + i, film = makeFilm(sc, i, castAt(result.replay!, sc[i].t, byId), voiceOf(nar, e, nar.slowMo(e) ?? [], seed), seed);
  const clubs = [f.home, f.away].map((id) => world.clubs.find((c) => c.id === id)!), id = e.players!.scorer!, p = byId.get(id)!;
  const upTo = tl.goals.filter((x) => x.t <= t), tonight = upTo.filter((x) => x.players?.scorer === id).length;
  const score = [0, 1].map((s) => upTo.filter((x) => x.team === s).length), before = score.map((v, s) => v - (s === e.team ? 1 : 0));
  const photo = readFileSync(join(ROOT, 'apps/web/public/portraits', `face_${String(faceOf(p)).padStart(3, '0')}`, `${BAND.find(([m]) => ageOn(p.birthDate, f.date) <= m)![1]}.webp`)).toString('base64');
  const colors = clubs.map((c) => c.colors.primary);
  const last = (x: string | undefined) => (x ? byId.get(x)?.lastName : undefined);
  return {
    film: { ...film, frames: film.frames.map((x) => ({ p: [...x.p].map((v) => Math.round(v * 100) / 100), puck: x.puck, holder: x.holder })) },
    colors, sides: clubs.map((c) => c.shortName), before: before.join(':'), clock: `${e.period}. Drittel ${Math.floor(e.clock / 60)}:${String(e.clock % 60).padStart(2, '0')}`,
    players: film.players.map((q) => ({ id: q.id, firstName: byId.get(q.id)?.firstName, lastName: byId.get(q.id)?.lastName, number: byId.get(q.id)?.number })),
    info: {
      photo: `data:image/webp;base64,${photo}`, first: p.firstName, last: p.lastName, number: p.number, club: clubs[e.team].city, color: colors[e.team], accent: clubs[e.team].colors.secondary,
      score: score.join(':'), season: (ctx.players[id]?.goals ?? 0) + tonight, tonight, assists: [last(e.players?.assist1), last(e.players?.assist2)].filter(Boolean),
    },
  };
});
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/scorerLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((x) => x.path.endsWith(ext)).map((x) => x.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Torschütze mit Foto</title><meta name="claude:search" content="Einblendung des Torschützen über einer gezeichneten Eisfläche in drei Fassungen: Streifen unten, Karte mit großem Foto und ganzes Bild. Man wählt Fassung und Tor und spielt die Szene ab."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
console.log(data.map((d) => ({ ...d.info, photo: d.info.photo.length, colors: d.colors })));
