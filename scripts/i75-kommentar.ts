/**
 * I-75 Live-Spiel: Szenenkommentar (Reportage) und Faktenticker an einem echten Spiel (nur Werkzeug, ändert nichts am Spiel).
 *   npx tsx scripts/i75-kommentar.ts <spielstand.json> <ziel.html> <Spiel> <Sekunden der Szenen, …>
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
import { radio } from '../apps/web/src/play/radio.ts';
import { factItems } from '../apps/web/src/play/facts.ts';
import { makeFilm } from '../apps/web/src/play/film.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out, no, secs] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world, byId = new Map(world.players.map((p) => [p.id, p]));
const f = world.competitions.find((c) => c.leagueId === 'de-1')!.fixtures.filter((x) => !x.result)[Number(no)];
const BAND: [number, string][] = [[20, 'age_16_20'], [25, 'age_21_25'], [30, 'age_26_30'], [35, 'age_31_35'], [Infinity, 'age_36_45']];
const clubs = [f.home, f.away].map((id) => world.clubs.find((c) => c.id === id)!), colors = clubs.map((c) => c.colors.primary);
const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true }), ctx = commentaryContext(world, f), nar = new Narrator(result, ctx);
nar.ticker();
const tl = buildTimeline(result)!, sc = result.scenes!, last = (id?: string) => (id ? byId.get(id)?.lastName ?? '' : '');
const photo = (id: string) => { const p = byId.get(id)!; return `data:image/webp;base64,${readFileSync(join(ROOT, 'apps/web/public/portraits', `face_${String(faceOf(p)).padStart(3, '0')}`, `${BAND.find(([m]) => ageOn(p.birthDate, f.date) <= m)![1]}.webp`)).toString('base64')}`; };
const facts = factItems(result, last, (id) => ctx.players[id]?.goals ?? 0);
const said = new Map<string, number>(), ids = new Set<string>();
const scenes = secs.split(',').map(Number).map((t) => {
  const e = tl.shots.find((x) => x.t === t)!, shooter = (e.players?.shooter ?? e.players?.scorer)!;
  const i = sc.findIndex((x) => x.kind === 'schuss' && x.side === e.team && Math.abs(x.t - t) <= 0.6 && x.shooter === shooter);
  const seed = Math.round(sc[i].t * 7) + i, cast = castAt(result.replay!, sc[i].t, byId), r = radio(result, ctx, e, seed, said);
  const film = r.finish(makeFilm(sc, i, cast, r.voice, seed)), alt = makeFilm(sc, i, cast, voiceOf(nar, e, nar.slowMo(e) ?? [], seed), seed);
  film.players.forEach((p) => ids.add(p.id));
  const goals = tl.goals.filter((x) => x.t < t), before = [0, 1].map((s) => goals.filter((x) => x.team === s).length), after = [...before];
  if (e.type === 'goal') after[e.team]++;
  const tonight = goals.filter((x) => x.players?.scorer === shooter).length + 1, p = byId.get(shooter)!;
  console.log(`\n${t} ${e.type}`); for (const l of film.lines) console.log('  ', l.t.toFixed(1), l.text);
  return {
    t, name: e.type === 'goal' ? `${after.join(':')} ${p.lastName}` : `Chance ${p.lastName}`, clock: `${e.period}. Drittel ${Math.floor(e.clock / 60)}:${String(e.clock % 60).padStart(2, '0')}`,
    before: before.join(':'), after: after.join(':'), neu: film.lines, alt: alt.lines,
    film: { ...film, lines: [], frames: film.frames.map((x) => ({ p: [...x.p].map((v) => Math.round(v * 100) / 100), puck: x.puck, holder: x.holder })) },
    info: e.type === 'goal' ? { photo: photo(shooter), first: p.firstName, last: p.lastName, number: p.number, club: clubs[e.team].city, color: colors[e.team], accent: clubs[e.team].colors.secondary, score: after.join(':'), season: (ctx.players[shooter]?.goals ?? 0) + tonight, tonight, assists: [last(e.players?.assist1), last(e.players?.assist2)].filter(Boolean) } : null,
  };
});
const data = {
  title: `${clubs[0].city} – ${clubs[1].city}`, teams: clubs.map((c) => c.shortName), colors, start: scenes.length - 1, scenes, facts,
  faces: Object.fromEntries([...new Set(facts.filter((x) => x.player).map((x) => x.player!))].map((id) => [id, photo(id)])),
  players: [...ids].map((id) => ({ id, firstName: byId.get(id)?.firstName, lastName: byId.get(id)?.lastName, number: byId.get(id)?.number })),
};
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/liveLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((x) => x.path.endsWith(ext)).map((x) => x.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Kommentar und Faktenticker</title><meta name="claude:search" content="Szenen eines Eishockeyspiels auf einer gezeichneten Eisfläche mit Live-Kommentar darunter und einem Spielbericht aus reinen Fakten daneben. Man wählt eine Szene und schaltet zwischen neuem und bisherigem Kommentar um."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
