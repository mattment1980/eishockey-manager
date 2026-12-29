/** I-75: derselbe Angriff gegen verschiedene Systeme (nur Werkzeug, gebaut von `scripts/i75-formation.ts`, nicht Teil des Spiels) */
import { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '../styles/base.css';
import '../styles/views/04-match.css';
import './filmLab.css';
import './systemLab.css';
import { FilmRink } from '../components/FilmRink.tsx';

const D = JSON.parse(document.getElementById('data')!.textContent!) as any[];

function Side({ d, k, set, now, lines }: { d: any; k: number; set: (k: number) => void; now: () => number; lines: boolean }) {
  const o = d.options[k], cast = o.cast ?? d.cast, players = o.players ?? d.players;
  const byId = useMemo(() => new Map<string, any>(players.map((p: any) => [p.id, p])), [players]);
  // Linien: Riege im Forecheck, sonst Umriss der Formation bzw. Gegenspieler
  const links = (f: any): [number, number][] => {
    const team = d.show === 'att' ? d.side : 1 - d.side, flip = d.side === 1;
    const x = flip ? 200 - f.puck[0] : f.puck[0];
    const own = cast.map((c: any, i: number) => ({ ...c, i })).filter((c: any) => c.side === team && !c.goalie);
    const at = (slot: number, side = team) => cast.findIndex((c: any) => c.slot === slot && c.side === side && !c.goalie);
    if (d.topic === 'forecheck') return x > 122 ? [] : (({ '1-2-2': [[0, 2], [3, 4]], '2-1-2': [[3, 4]], leftWingLock: [[0, 3], [3, 4]], '1-3-1': [[0, 3], [3, 2]] } as any)[o.value]).map(([a, b]: number[]) => [at(a), at(b)]);
    if (x < 128) return [];
    // Dreieck der Stürmer und das Verteidigerpaar
    if (d.topic === 'attack') return [[0, 1], [1, 2], [2, 0], [3, 4]].map(([a, b]) => [at(a), at(b)] as [number, number]);
    if (o.value === 'man') return [[4, 0], [1, 1], [3, 2], [2, 3], [0, 4]].map(([a, b]) => [at(a), at(b, 1 - team)] as [number, number]);
    const cx = own.reduce((s: number, c: any) => s + f.p[c.i * 4], 0) / own.length, cy = own.reduce((s: number, c: any) => s + f.p[c.i * 4 + 1], 0) / own.length;
    const ring = own.sort((a: any, b: any) => Math.atan2(f.p[a.i * 4 + 1] - cy, f.p[a.i * 4] - cx) - Math.atan2(f.p[b.i * 4 + 1] - cy, f.p[b.i * 4] - cx));
    return ring.map((c: any, n: number) => [c.i, ring[(n + 1) % ring.length].i]);
  };
  return (
    <section>
      <div className="sy-pick">{d.options.map((x: any, n: number) => <button key={n} aria-pressed={n === k} onClick={() => set(n)}>{x.label}</button>)}</div>
      <h2>{o.label}{o.real ? ` · spielt ${d.team} wirklich` : ''}<small>{o.note}</small></h2>
      <FilmRink key={o.value} film={o.film} colors={d.colors} byId={byId} elapsed={now} title={`ANGRIFF · ${d.sides[d.side]}`} links={lines ? links : undefined} />
    </section>
  );
}

function App() {
  const [i, setI] = useState(0);
  const [a, setA] = useState(0);
  const [b, setB] = useState(D[0].options.length - 1);
  const [on, setOn] = useState(true);
  const [slow, setSlow] = useState(false);
  const [lines, setLines] = useState(true);
  const c = useRef({ base: 0, from: performance.now(), on: true, speed: 1 });
  const now = () => c.current.base + (c.current.on ? (performance.now() - c.current.from) / 1000 * c.current.speed : 0);
  const set = (x: Partial<{ base: number; on: boolean; speed: number }>) => { c.current = { base: x.base ?? now(), from: performance.now(), on: x.on ?? c.current.on, speed: x.speed ?? c.current.speed }; };
  const again = () => { set({ base: 0, on: true }); setOn(true); };
  const d = D[i];
  return (
    <main className="fl">
      <h1>Formationen in den Szenen</h1>
      <p>{d.topic === 'attack' ? 'Hier hat jedes System seinen eigenen Angriff, weil das Spiel je nach System andere Szenen hervorbringt.' : 'Derselbe echte Angriff, links und rechts mit einem anderen System. Beide laufen gleichzeitig.'}</p>
      <nav className="fl-tabs" aria-label="Thema wählen">{D.map((x, k) => <button key={k} aria-pressed={k === i} onClick={() => { setI(k); setA(0); setB(x.options.length - 1); again(); }}><b>{x.name}</b><span>{x.hint}</span></button>)}</nav>
      <div className="fl-bar">
        <button className="fl-main" onClick={again}>Von vorn</button>
        <button onClick={() => { set({ on: !on }); setOn(!on); }}>{on ? 'Pause' : 'Weiter'}</button>
        <button aria-pressed={slow} onClick={() => { set({ speed: slow ? 1 : 0.5 }); setSlow(!slow); }}>Halbes Tempo</button>
        <button aria-pressed={lines} onClick={() => setLines(!lines)}>Formation einzeichnen</button>
      </div>
      <div className="fl-pair">
        <Side key={`a${i}`} d={d} k={a} set={(k) => { setA(k); again(); }} now={now} lines={lines} />
        <Side key={`b${i}`} d={d} k={b} set={(k) => { setB(k); again(); }} now={now} lines={lines} />
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
