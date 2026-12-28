/**
 * I-75 Live-Spiel: einige Spielminuten am Stück, umschaltbar zwischen „Heute“, „Ausschnitte“ und „Zeitsprung“ (nur Werkzeug).
 *   npx tsx scripts/i75-ablauf.ts <spielstand.json> <ziel.html> [Spiele] [Spiel:vonSekunde:bisSekunde]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import type { MatchEvent } from '@ehm/core';
import { Narrator, commentaryContext, matchInputFor, simulateMatch } from '@ehm/core';
import { importWorldJson } from '@ehm/data';
import { buildTimeline } from '../apps/web/src/rinkShow.ts';
import { buildScenes } from '../apps/web/src/scenes.ts';
import { castAt } from '../apps/web/src/play/cast.ts';
import { voiceOf } from '../apps/web/src/play/voice.ts';
import { makeFilm } from '../apps/web/src/play/film.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out, count = '20', choice] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world, byId = new Map(world.players.map((p) => [p.id, p]));
const fixtures = world.competitions.find((c) => c.leagueId === 'de-1')!.fixtures.filter((f) => !f.result).slice(0, Number(count));
/** Bildschirmzeit je Ausschnitt und Spielsekunden je Sekunde wie im heutigen Tempo „Normal“ */
const CUT_SECONDS = 4, CLOCK = 40;

const found: { key: string; note: string }[] = [];
let data: unknown = null;
fixtures.forEach((f, g) => {
  const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true });
  const nar = new Narrator(result, commentaryContext(world, f)), ticker = nar.ticker();
  const tl = buildTimeline(result)!, sc = result.scenes!;
  const sides = [world.clubs.find((c) => c.id === f.home)!, world.clubs.find((c) => c.id === f.away)!] as [typeof world.clubs[0], typeof world.clubs[0]];
  const scenes = buildScenes(tl, byId, sides, nar);
  const filmOf = (e: MatchEvent) => {
    const i = sc.findIndex((x) => x.kind === 'schuss' && x.side === e.team && Math.abs(x.t - e.t) <= 0.6 && x.shooter === (e.players?.shooter ?? e.players?.scorer));
    if (i < 0) return null;
    const cast = castAt(result.replay!, sc[i].t, byId);
    if (cast.length < 12 || !cast.some((c) => c.id === sc[i].shooter)) return null;
    const seed = Math.round(sc[i].t * 7) + i;
    return makeFilm(sc, i, cast, voiceOf(nar, e, nar.slowMo(e) ?? [], seed), seed);
  };
  // Fenster: große Chance und Tor, je mit ruhiger Phase davor, keine Strafen
  for (let k = 1; k + 1 < scenes.length; k++) {
    const [p, a, b] = [scenes[k - 1], scenes[k], scenes[k + 1]];
    const key = `${g}:${p.t}`;
    if (a.kind !== 'chance' || b.kind !== 'goal' || a.t - p.t < 75 || b.t - a.t < 75 || b.t - p.t > 560 || Math.floor(p.t / 1200) !== Math.floor(b.t / 1200)) continue;
    found.push({ key, note: `${a.t - p.t} s ruhig, Chance, ${b.t - a.t} s ruhig, Tor` });
    if (data || (choice && choice !== key)) continue;
    const from = p.t + 4, players = new Map<string, unknown>();
    const segs: unknown[] = [];
    let last = from;
    for (const s of [a, b]) {
      const e = tl.shots.find((x) => x.t === s.t && x.team === s.side)!, gap = s.t - last;
      const cand = tl.shots.filter((x) => x.t > last + 15 && x.t < s.t - 20 && x.type !== 'goal');
      const n = Math.max(1, Math.round(gap / CLOCK / CUT_SECONDS));
      let used = last;
      for (let j = 0; j < n; j++) {
        // gleichmäßig über die ruhige Phase verteilt
        const want = last + gap * (j + 0.6) / n;
        const x = cand.filter((y) => y.t > used + 10).sort((u, v) => Math.abs(u.t - want) - Math.abs(v.t - want))[0];
        const film = x && filmOf(x);
        if (!film || !film.shooter) continue;
        const end = Math.min(film.seconds, film.shooter.t + 2), start = Math.max(0, end - 6);
        segs.push({ kind: 'cut', film: pack(film), cut: [start, end], t: x.t });
        used = x.t;
      }
      const film = filmOf(e)!;
      segs.push({ kind: 'scene', film: pack(film), cut: [0, film.seconds], t: s.t, title: s.title, goal: s.goal, old: { ...s, beats: s.beats.map((q) => ({ ...q, targets: [...q.targets] })) } });
      last = s.t;
    }
    const near = <T extends { t: number }>(xs: T[]) => xs.filter((x, q) => (xs[q + 1]?.t ?? 1e9) > from - 30 && x.t < b.t + 5);
    const ids = new Set([...near(result.replay!.ice).flatMap((x) => [...x.skaters[0], ...x.skaters[1], ...x.goalies]), ...segs.flatMap((x) => (x as { film: { players: { id: string }[] } }).film.players.map((q) => q.id))]);
    for (const id of ids) if (id) { const q = byId.get(id); players.set(id, { id, firstName: q?.firstName ?? '', lastName: q?.lastName ?? '', number: q?.number }); }
    const score = [0, 1].map((x) => tl.goals.filter((q) => q.team === x && q.t < from).length);
    data = {
      from, period: Math.floor(from / 1200), score, segs, players: [...players.values()], colors: colorsOf(sides), sides: sides.map((c) => ({ shortName: c.shortName, colors: c.colors })),
      ticker: ticker.filter((x) => x.t >= from && x.t <= b.t + 1).map((x) => ({ t: x.t, text: x.text })), result: { events: near(result.events), replay: { steps: near(result.replay!.steps), ice: near(result.replay!.ice) }, momentum: [] },
    };
  }
});
function pack(film: ReturnType<typeof makeFilm>) {
  const r = (v: number) => Math.round(v * 100) / 100;
  return { ...film, frames: film.frames.map((x) => ({ p: [...x.p].map(r), puck: x.puck.map(r), holder: x.holder })) };
}
function colorsOf(sides: { colors: { primary: string; secondary: string } }[]): [string, string] {
  const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = (h: string) => { const [r, g, b] = rgb(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const d = (x: string, y: string) => Math.hypot(...rgb(x).map((v, k) => v - rgb(y)[k]));
  const a = lum(sides[0].colors.primary) < 0.12 ? sides[0].colors.secondary : sides[0].colors.primary;
  const b = [sides[1].colors.primary, sides[1].colors.secondary].filter((c) => lum(c) >= 0.12 && lum(c) <= 0.93).find((c) => d(c, a) > 120) ?? '#94a3b8';
  return [a, b];
}
for (const x of found) console.log(x.key, x.note);
if (!data) throw new Error('kein passender Abschnitt gefunden');
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/flowLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((f) => f.path.endsWith(ext)).map((f) => f.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Zwischen den Szenen</title><meta name="claude:search" content="Einige Minuten eines Eishockeyspiels auf einer gezeichneten Eisfläche mit Anzeigetafel. Man schaltet zwischen drei Darstellungen der ruhigen Phasen um: wie heute, mit kurzen Ausschnitten oder mit einem Zeitsprung."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
