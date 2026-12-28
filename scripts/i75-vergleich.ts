/**
 * I-75 Live-Spiel: Vergleichsseite „Szene heute / Szene neu“ mit echten Toren (nur Werkzeug, ändert nichts am Spiel).
 *   npx tsx scripts/i75-vergleich.ts <spielstand.json> <ziel.html> [Spiele] [Auswahl als Liste von Spiel:Sekunde]
 * Ohne Auswahl: je Angriffsbeginn (Aufbau, Forecheck, Konter …) ein Tor.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import type { MatchEvent, Side } from '@ehm/core';
import { Narrator, commentaryContext, matchInputFor, simulateMatch } from '@ehm/core';
import { importWorldJson } from '@ehm/data';
import { buildTimeline } from '../apps/web/src/rinkShow.ts';
import { buildScenes } from '../apps/web/src/scenes.ts';
import { attackOf } from '../apps/web/src/play/attack.ts';
import { castAt } from '../apps/web/src/play/cast.ts';
import { voiceOf } from '../apps/web/src/play/voice.ts';
import { makeFilm } from '../apps/web/src/play/film.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [file, out, count = '30', choice] = process.argv.slice(2);
const imp = importWorldJson(readFileSync(file, 'utf8'));
if (!imp.ok) throw new Error('Spielstand nicht lesbar');
const world = imp.world;
const comp = world.competitions.find((c) => c.leagueId === 'de-1')!;
const byId = new Map(world.players.map((p) => [p.id, p]));
const START: Record<string, string> = { aufbau: 'Aufbau von hinten', forecheck: 'Scheibe erobert', konter: 'Konter', frei: 'Freie Scheibe', bully: 'Nach dem Bully', mitte: 'Durch die Mitte', drittel: 'Im Drittel' };
const wanted = choice?.split(',');

interface Goal { key: string; start: string; acts: string; len: number; make: () => unknown }
const goals: Goal[] = [];
comp.fixtures.filter((f) => !f.result).slice(0, Number(count)).forEach((f, g) => {
  const result = simulateMatch({ ...matchInputFor(world, f), keepEvents: true });
  const nar = new Narrator(result, commentaryContext(world, f));
  const tl = buildTimeline(result)!, sc = result.scenes!;
  const sides = [world.clubs.find((c) => c.id === f.home)!, world.clubs.find((c) => c.id === f.away)!] as [typeof world.clubs[0], typeof world.clubs[0]];
  const old = buildScenes(tl, byId, sides, nar);
  for (const s of old) {
    if (s.kind !== 'goal') continue;
    const i = sc.findIndex((x) => x.kind === 'schuss' && x.side === s.side && x.ergebnis === 'tor' && Math.abs(x.t - s.t) <= 0.6);
    const cast = i >= 0 ? castAt(result.replay!, sc[i].t, byId) : [];
    if (i < 0 || !cast.some((c) => c.id === sc[i].shooter)) continue;
    const a = attackOf(sc, i), e = tl.goals.find((x) => x.t === s.t && x.team === s.side) as MatchEvent;
    goals.push({
      key: `${g}:${s.t}`, start: a.start, acts: a.acts.map((x) => x.art ?? x.k).join('>'), len: a.acts.length,
      make: () => {
        const slow = nar.slowMo(e) ?? [], seed = Math.round(sc[i].t * 7) + i;
        const film = makeFilm(sc, i, cast, voiceOf(nar, e, slow, seed), seed);
        const near = <T extends { t: number }>(xs: T[]) => xs.filter((x, k) => (xs[k + 1]?.t ?? 1e9) > s.t - 30 && x.t < s.t + 5);
        const ids = new Set([...film.players.map((p) => p.id), ...s.actors.map((x) => x.id)]);
        return {
          name: START[a.start], match: `${sides[0].shortName} – ${sides[1].shortName}`, clock: `${e.period}. Drittel, ${Math.floor(e.clock / 60)}:${String(e.clock % 60).padStart(2, '0')}`,
          strength: e.strength, colors: colorsOf(sides), sides: sides.map((c) => ({ shortName: c.shortName, colors: c.colors })), t: s.t,
          players: [...ids].map((id) => { const p = byId.get(id); return { id, firstName: p?.firstName ?? '', lastName: p?.lastName ?? '', number: p?.number }; }),
          result: { events: near(result.events), replay: { steps: near(result.replay!.steps), ice: near(result.replay!.ice) }, momentum: [] },
          old: { ...s, beats: s.beats.map((b) => ({ ...b, targets: [...b.targets] })) },
          film: { ...film, frames: film.frames.map((x) => ({ p: [...x.p].map((v) => Math.round(v * 100) / 100), puck: x.puck.map((v) => Math.round(v * 100) / 100), holder: x.holder })) },
        };
      },
    });
  }
});

function colorsOf(sides: { colors: { primary: string; secondary: string } }[]): [string, string] {
  const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = (h: string) => { const [r, g, b] = rgb(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const d = (x: string, y: string) => Math.hypot(...rgb(x).map((v, k) => v - rgb(y)[k]));
  const a = lum(sides[0].colors.primary) < 0.12 ? sides[0].colors.secondary : sides[0].colors.primary;
  const o = [sides[1].colors.primary, sides[1].colors.secondary].filter((c) => lum(c) >= 0.12 && lum(c) <= 0.93);
  const b = o.find((c) => d(c, a) > 120) ?? o[0] ?? '#94a3b8';
  return [a, d(b, a) > 60 ? b : '#94a3b8'];
}

const pick = wanted ? wanted.map((k) => goals.find((g) => g.key === k)!) : Object.keys(START).slice(0, 5).map((k) => goals.filter((g) => g.start === k).sort((x, y) => Math.abs(x.len - 4) - Math.abs(y.len - 4))[0]);
if (!wanted) for (const g of goals.slice(0, 60)) console.log(g.key, g.start, g.acts);
const data = pick.filter(Boolean).map((g) => g.make());
const js = await build({ entryPoints: [join(ROOT, 'apps/web/src/dev/filmLab.tsx')], bundle: true, write: false, minify: true, format: 'iife', jsx: 'automatic', outdir: 'x', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.woff2': 'dataurl', '.woff': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty' } });
const text = (ext: string) => js.outputFiles.filter((f) => f.path.endsWith(ext)).map((f) => f.text).join('\n');
writeFileSync(out, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Live-Szenen im Vergleich</title><meta name="claude:search" content="Vergleich von Eishockey-Szenen auf einer gezeichneten Eisfläche: links die heutige Darstellung, rechts der neue durchgehende Spielzug. Man wählt ein Tor aus und spielt beide Fassungen gleichzeitig ab, auch in halbem Tempo."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${text('.css')}</style></head><body><div id="root"></div><script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script>${text('.js').replace(/<\/script/g, '<\\/script')}</script></body></html>`);
console.log(goals.length, 'Tore,', data.length, 'gewählt');
void (0 as unknown as Side);
