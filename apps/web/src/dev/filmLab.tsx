/** I-75: Vergleichsseite „Szene heute / Szene neu“ (nur Werkzeug, gebaut von `scripts/i75-vergleich.ts`, nicht Teil des Spiels) */
import { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '../styles/base.css';
import '../styles/views/04-match.css';
import './filmLab.css';
import { LiveRink } from '../components/LiveRink.tsx';
import { FilmRink } from '../components/FilmRink.tsx';
import { sceneMs } from '../scenes.ts';

const raw = JSON.parse(document.getElementById('data')!.textContent!) as any[];

function Compare({ d }: { d: any }) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [round, setRound] = useState(0);
  // Szenenzeit: läuft mit dem Tempo, steht bei Pause
  const clock = useRef({ base: 0, from: performance.now(), speed: 1, on: true });
  const now = () => { const c = clock.current; return c.base + (c.on ? (performance.now() - c.from) / 1000 * c.speed : 0); };
  const set = (x: Partial<{ on: boolean; speed: number; base: number }>) => { const c = clock.current; clock.current = { base: x.base ?? now(), from: performance.now(), speed: x.speed ?? c.speed, on: x.on ?? c.on }; };
  const byId = useMemo(() => new Map(d.players.map((p: any) => [p.id, p])), [d]) as Map<string, any>;
  const scene = useMemo(() => ({ ...d.old, beats: d.old.beats.map((b: any) => ({ ...b, targets: new Map(b.targets) })) }), [d]);
  const run = useMemo(() => ({ scene, factor: 1, elapsed: () => Math.min(now() * 1000, sceneMs(scene, 1) - 1) }), [scene]);
  const again = () => { set({ base: 0, on: true }); setPlaying(true); setRound((r) => r + 1); };
  const ms = sceneMs(scene, 1) / 1000;
  return (
    <>
      <div className="fl-bar">
        <button className="fl-main" onClick={again}>Von vorn</button>
        <button onClick={() => { set({ on: !playing }); setPlaying(!playing); }}>{playing ? 'Pause' : 'Weiter'}</button>
        <button aria-pressed={speed === 0.5} onClick={() => { const s = speed === 1 ? 0.5 : 1; set({ speed: s }); setSpeed(s); }}>Halbes Tempo</button>
        <span>{d.match} · {d.clock}{d.strength !== '5v5' ? ` · ${d.strength.replace('v', ' gegen ')}` : ''}</span>
      </div>
      <div className="fl-pair" key={round}>
        <section><h2>Neu <small>{d.film.seconds.toFixed(0)} Sekunden, ganzer Angriff</small></h2>
          <FilmRink film={d.film} colors={d.colors} byId={byId} elapsed={now} title={`ANGRIFF · ${d.sides[d.film.side].shortName}`} goal={d.old.goal} /></section>
        <section><h2>Heute <small>{ms.toFixed(0)} Sekunden</small></h2>
          <LiveRink result={d.result} now={d.t - 0.6} run={run as any} sides={d.sides} colors={d.colors} byId={byId} /></section>
      </div>
    </>
  );
}

function App() {
  const [i, setI] = useState(0);
  return (
    <main className="fl">
      <h1>Live-Szenen im Vergleich</h1>
      <p>Dieselben echten Tore, einmal neu und einmal wie heute. Beide starten gleichzeitig.</p>
      <nav className="fl-tabs" aria-label="Tor auswählen">
        {raw.map((d, k) => <button key={k} aria-pressed={k === i} onClick={() => setI(k)}><b>{d.name}</b><span>{d.old.goal?.scorer} zum {d.old.goal?.score}</span></button>)}
      </nav>
      <Compare key={i} d={raw[i]} />
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
