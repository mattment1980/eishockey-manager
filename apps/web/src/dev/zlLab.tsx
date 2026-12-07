/** Zeitlupen-Labor (nur Entwicklung, nicht im Spiel): eine Szene eines K-08-Spiels auf der Eisfläche abspielen – für Bildschirmfotos/GIFs. */
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import '@fontsource/barlow-condensed/800.css';
import '../styles/base.css';
import '../styles/views.css';
import '../styles/components.css';
import '../styles/features.css';
import { generateWorld } from '@ehm/data';
import { Narrator, simulateMatch, matchInputFor, compOf, commentaryContext } from '@ehm/core';
import { buildTimeline } from '../rinkShow.ts';
import { buildScenes } from '../scenes.ts';
import { LiveRink } from '../components/LiveRink.tsx';

const q = new URLSearchParams(location.search);
const w = generateWorld(2026);
const club = w.clubs.find((c) => c.matchplan)!;
const fx = compOf(w, club.id)!.fixtures.filter((x) => x.home === club.id || x.away === club.id);
const kinds = (q.get('art') ?? 'goal,chance').split(',');
const all: { f: typeof fx[number]; s: ReturnType<typeof buildScenes>[number]; r: ReturnType<typeof simulateMatch>; nar: Narrator }[] = [];
for (const f of fx.slice(0, 6)) {
  const r = simulateMatch({ ...matchInputFor(w, f), keepEvents: true });
  const nar = new Narrator(r, commentaryContext(w, f));
  const sides = [w.clubs.find((c) => c.id === f.home)!, w.clubs.find((c) => c.id === f.away)!];
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const s of buildScenes(buildTimeline(r)!, byId, sides as never, nar)) if (kinds.includes(s.kind)) all.push({ f, s, r, nar });
}
const k = Number(q.get('n') ?? 0) % all.length;
const { f, s, r } = all[k];
const sides = [w.clubs.find((c) => c.id === f.home)!, w.clubs.find((c) => c.id === f.away)!] as never;
const byId = new Map(w.players.map((p) => [p.id, p]));
const t0 = performance.now() + 400;
const total = s.beats.reduce((x, b) => x + b.ms, 0);
(window as unknown as { zl: object }).zl = { total, beats: s.beats.length, scenes: all.length, title: s.title, texts: s.beats.filter((b) => !b.sub).map((b) => b.text), dump: s.beats.map((b) => ({ t: b.text.slice(0, 30), sub: b.sub, ms: b.ms, c: b.carrier, to: b.to, p: b.puck.map((q) => q.map(Math.round)), tg: Object.fromEntries([...b.targets].filter(([id]) => id === b.carrier || id === b.to || Math.hypot(b.targets.get(id)![0] - b.puck[1][0], b.targets.get(id)![1] - b.puck[1][1]) < 12).map(([id, q]) => [id.slice(-4), q.map(Math.round)])) })) };
createRoot(document.getElementById('root')!).render(
  <div style={{ maxWidth: 420, margin: '0 auto', padding: 8 }}>
    <LiveRink result={r} now={s.t - 1} sides={sides} colors={['#e11d48', '#94a3b8']} byId={byId}
      run={{ scene: s, factor: 1, elapsed: () => Math.max(0, performance.now() - t0) }} />
  </div>,
);
