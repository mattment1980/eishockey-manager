/**
 * I-75 Live-Spiel: derselbe Angriff gegen verschiedene Systeme (nur Werkzeug, ändert nichts am Spiel).
 *   npx tsx scripts/i75-formation.ts <spielstand.json> <ziel.html>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { commentaryContext, matchInputFor, simulateMatch, type MatchEvent } from '@ehm/core';
import { importWorldJson } from '@ehm/data';
import { castAt } from '../apps/web/src/play/cast.ts';
import { makeFilm } from '../apps/web/src/play/film.ts';
import { radio } from '../apps/web/src/play/radio.ts';
import { systemAt, type System } from '../apps/web/src/play/systems.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world, byId = new Map(world.players.map((p) => [p.id, p]));
const fixtures = world.competitions.find((c) => c.leagueId === 'de-1')!.fixtures.filter((f) => !f.result);
type Topic = { name: string; hint: string; topic: 'forecheck' | 'attack' | 'zone' | 'pk' | 'pp'; show: 'att' | 'def'; game: number; t: number; /** mit eigenem Zeitpunkt: eigenes Spiel mit diesem System statt desselben Angriffs */ options: [string, string, string, number?][] };
const TOPICS: Topic[] = [
  { name: 'Forecheck', hint: 'Wie stört der Gegner den Aufbau?', topic: 'forecheck', show: 'def', game: 4, t: 1561.1, options: [
    ['1-2-2', '1-2-2', 'Einer stört, zwei dahinter machen die Banden zu, die Verteidiger bleiben zurück.'],
    ['2-1-2', '2-1-2', 'Zwei jagen tief hinten, einer sichert, die Verteidiger rücken an die Banden vor.'],
    ['leftWingLock', 'Left Wing Lock', 'Der linke Flügel bleibt hinten: Drei stehen auf einer Linie an der Mittellinie.'],
    ['1-3-1', '1-3-1 Trap', 'Einer lenkt nur, drei riegeln die Mittelzone ab, einer sichert dahinter.']] },
  { name: 'Angriffsdrittel', hint: 'Wie sucht der Angriff das Tor?', topic: 'attack', show: 'att', game: 4, t: 0, options: [
    ['cycle', 'Cycle', 'Alle drei Stürmer auf der Seite der Scheibe, an der Bande und hinter dem Tor.', 462.7],
    ['point', 'Blaue Linie', 'Scheibe nach oben zu den Verteidigern, einer nimmt dem Torhüter die Sicht.', 1639.4],
    ['slot', 'Slot-Spiel', 'Alle suchen die Mitte, ein Verteidiger rückt nach.', 1610.7],
    ['netFront', 'Netzfront', 'Zwei Stürmer direkt am Torraum, einer lauert auf den Abpraller.', 712.9]] },
  { name: 'Defensivzone', hint: 'Wie verteidigt der Gegner hinten?', topic: 'zone', show: 'def', game: 4, t: 2945.3, options: [
    ['man', 'Mann', 'Jeder folgt seinem Gegenspieler. Die Linien zeigen, wer wen deckt.'],
    ['zone', 'Zone', 'Jeder hält seinen Raum, die Formation verschiebt sich mit der Scheibe.'],
    ['swarm', 'Swarm', 'Alle ziehen sich um die Scheibe zusammen, die blaue Linie bleibt frei.']] },
  { name: 'Unterzahl', hint: 'Vier gegen fünf', topic: 'pk', show: 'def', game: 0, t: 2262, options: [
    ['box', 'Box', 'Ein Viereck vor dem Tor, das kaum herausrückt.'],
    ['diamond', 'Diamond', 'Eine Raute: einer oben, zwei an den Seiten, einer vor dem Tor.'],
    ['aggressive', 'Aggressiv', 'Das Viereck rückt geschlossen auf den Scheibenführer heraus.']] },
  { name: 'Überzahl', hint: 'Fünf gegen vier', topic: 'pp', show: 'att', game: 0, t: 2262, options: [
    ['umbrella', 'Umbrella', 'Einer oben, zwei an den Seiten, zwei vor dem Tor.'],
    ['overload', 'Overload', 'Drei auf einer Seite, dazu zwei hinten als Absicherung.'],
    ['spread', 'Spread', 'Weit auseinandergezogen, einer in der Mitte des Slots.']] },
];
const data = TOPICS.map((T) => {
  if (T.options[0][3] === undefined) return scene(T);
  const all = T.options.map((o) => scene({ ...T, t: o[3]!, options: [o] }, o[0]));
  return { ...all[0], options: all.map((a) => ({ ...a.options[0], cast: a.cast, players: a.players })) };
});
function scene(T: Topic, attack?: string) {
  const f = fixtures[T.game], input = matchInputFor(world, f), planned = input.home.plan.tactics.offensiveZone;
  // eigenes Spiel: Heimmannschaft spielt durchgehend dieses System
  if (attack) input.home = { ...input.home, plan: { ...input.home.plan, rules: [], lineTactics: undefined, tactics: { ...input.home.plan.tactics, offensiveZone: attack as System['attack'] } } };
  const result = simulateMatch({ ...input, keepEvents: true }), sc = result.scenes!, ctx = commentaryContext(world, f);
  const i = sc.findIndex((s) => s.kind === 'schuss' && s.t === T.t), side = sc[i].side, cast = castAt(result.replay!, T.t, byId), seed = Math.round(T.t * 7) + i;
  const e = result.events.find((x: MatchEvent) => (x.type === 'shot' || x.type === 'goal') && x.team === side && Math.abs(x.t - T.t) <= 0.6)!;
  const real = [input.home, input.away].map((x, s) => systemAt(x.plan, sc, s as 0 | 1, T.t, cast.map((c) => c.id))) as [System, System], who = T.show === 'att' ? side : 1 - side;
  const clubs = [f.home, f.away].map((id) => world.clubs.find((c) => c.id === id)!);
  return {
    name: T.name, hint: T.hint, topic: T.topic, show: T.show, side, cast, team: clubs[who].city, sides: clubs.map((c) => c.shortName), colors: palette(clubs),
    players: cast.map((c) => ({ id: c.id, firstName: byId.get(c.id)?.firstName, lastName: byId.get(c.id)?.lastName, number: byId.get(c.id)?.number })),
    options: T.options.map(([value, label, note]) => {
      const S: [System, System] = [{ ...real[0] }, { ...real[1] }];
      (S[who] as unknown as Record<string, string>)[T.topic] = value;
      const r = radio(result, ctx, e, seed), film = r.finish(makeFilm(sc, i, cast, r.voice, seed, S));
      return { value, label, note, real: (attack ? planned : (real[who] as unknown as Record<string, string>)[T.topic]) === value, film: { ...film, frames: film.frames.map((x) => ({ p: [...x.p].map((v) => Math.round(v * 10) / 10), puck: x.puck.map((v) => Math.round(v * 10) / 10), holder: x.holder })) } };
    }),
  };
}
function palette(clubs: { colors: { primary: string; secondary: string } }[]): [string, string] {
  const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const d = (x: string, y: string) => Math.hypot(...rgb(x).map((v, k) => v - rgb(y)[k])), a = clubs[0].colors.primary;
  return [a, [clubs[1].colors.primary, clubs[1].colors.secondary, '#e2552d'].find((c) => d(c, a) > 120 && d(c, '#f4f8fc') > 120)!];
}
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/systemLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((x) => x.path.endsWith(ext)).map((x) => x.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Formationen in den Szenen</title><meta name="claude:search" content="Taktische Formationen im Eishockey auf zwei gezeichneten Eisflächen nebeneinander: Forecheck, Angriffsdrittel, Defensivzone, Unterzahl und Überzahl. Man wählt je Seite ein System und spielt beide Angriffe gleichzeitig ab."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
for (const d of data) console.log(d.name, d.sides.join('–'), d.colors, d.options.map((o) => `${o.label}${o.real ? '*' : ''} ${o.film.seconds.toFixed(1)}s`).join(', '));
