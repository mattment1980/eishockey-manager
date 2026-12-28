/** I-75: ruhige Phasen zwischen den Szenen in drei Fassungen (nur Werkzeug, gebaut von `scripts/i75-ablauf.ts`, nicht Teil des Spiels) */
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { RinkLines } from '../components/Rink.tsx';
import { sceneMs } from '../scenes.ts';

const D = JSON.parse(document.getElementById('data')!.textContent!) as any;
type Mode = 'cuts' | 'jump' | 'today';
const CUT_RATE = 1.5, CLOCK = 40, JUMP = 1.4;
const NOTE: Record<Mode, string> = {
  cuts: 'Die Uhr läuft schnell, auf dem Eis siehst du kurze Ausschnitte echter Angriffe. Vor einer Szene bremst beides ab.',
  jump: 'Die Uhr springt in gut einer Sekunde zur nächsten Szene. Keine Spieler dazwischen, das Spiel wird kürzer.',
  today: 'Wie im Spiel: zwischen den Szenen nur Zone und Scheibe, dazu die heutigen Szenen.',
};

/** Ein Stück Bildschirmzeit: `at` … `at + len` Sekunden, Spieluhr von `c0` nach `c1` */
interface Part { at: number; len: number; c0: number; c1: number; kind: 'cut' | 'scene' | 'jump' | 'gap' | 'old'; seg?: any }
function plan(mode: Mode): Part[] {
  const out: Part[] = [];
  let at = 0, c = D.from;
  const add = (p: Omit<Part, 'at' | 'c0'>) => { out.push({ ...p, at, c0: c }); at += p.len; c = p.c1; };
  for (const s of D.segs) {
    if (mode === 'cuts') add({ kind: s.kind, seg: s, len: s.kind === 'cut' ? (s.cut[1] - s.cut[0]) / CUT_RATE : s.film.seconds, c1: s.t });
    else if (s.kind === 'scene') {
      if (mode === 'jump') { add({ kind: 'jump', len: JUMP, c1: Math.max(c, s.t - 12) }); add({ kind: 'scene', seg: s, len: s.film.seconds, c1: s.t }); }
      else { add({ kind: 'gap', len: (s.t - 0.6 - c) / CLOCK, c1: s.t - 0.6 }); add({ kind: 'old', seg: s, len: sceneMs(s.scene, 1) / 1000, c1: s.t }); }
    }
  }
  return out;
}
for (const s of D.segs) if (s.old) s.scene = { ...s.old, beats: s.old.beats.map((b: any) => ({ ...b, targets: new Map(b.targets) })) };
const byId = new Map<string, any>(D.players.map((p: any) => [p.id, p]));

function App() {
  const [mode, setMode] = useState<Mode>('cuts');
  const [playing, setPlaying] = useState(true);
  const [, tick] = useState(0);
  const clock = useRef({ base: 0, from: performance.now(), on: true });
  const now = () => clock.current.base + (clock.current.on ? (performance.now() - clock.current.from) / 1000 : 0);
  const parts = useMemo(() => plan(mode), [mode]);
  const total = parts[parts.length - 1].at + parts[parts.length - 1].len;
  const start = () => { clock.current = { base: 0, from: performance.now(), on: true }; setPlaying(true); };
  useEffect(() => { let r = 0; const f = () => { tick((n) => (n + 1) % 1e6); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, []);
  const T = Math.min(now(), total - 0.001), p = parts.find((x) => T < x.at + x.len) ?? parts[parts.length - 1];
  const k = Math.min(1, (T - p.at) / p.len), s = p.seg;
  // Spieluhr: im Ausschnitt und im Zeitsprung schnell mit Auslaufen, in der Szene bis zum Abschluss, dann steht sie
  const end = s?.film && p.kind === 'scene' ? Math.min(1, (T - p.at) / (s.film.goalAt ?? s.film.shooter?.t ?? s.film.seconds)) : k;
  const ease = p.kind === 'gap' ? k : p.kind === 'old' ? 0 : 1 - (1 - end) ** 3;
  const sec = p.c0 + (p.c1 - p.c0) * ease;
  const inPeriod = Math.floor(sec - D.period * 1200), mmss = `${Math.floor(inPeriod / 60)}:${String(inPeriod % 60).padStart(2, '0')}`;
  const goals = [...D.score];
  for (const x of parts) if (x.seg?.goal && (x.kind === 'scene' ? T >= x.at + (x.seg.film.goalAt ?? 99) : x.kind === 'old' && T >= x.at + x.len * 0.7)) goals[x.seg.film.side]++;
  const lines = D.ticker.filter((x: any) => x.t <= sec).slice(-1);
  const local = () => { const t = Math.min(now(), total - 0.001) - p.at; return p.kind === 'cut' ? s.cut[0] + t * CUT_RATE : t; };
  return (
    <main className="fl">
      <h1>Zwischen den Szenen</h1>
      <p>Dieselben Minuten eines echten Spiels in drei Fassungen: ruhige Phase, große Chance, ruhige Phase, Tor.</p>
      <nav className="fl-tabs" aria-label="Fassung wählen">
        {([['cuts', 'Ausschnitte'], ['jump', 'Zeitsprung'], ['today', 'Heute']] as [Mode, string][]).map(([m, l]) => <button key={m} aria-pressed={m === mode} onClick={() => { setMode(m); start(); }}><b>{l}</b><span>{Math.round((plan(m).at(-1)!.at + plan(m).at(-1)!.len))} Sekunden</span></button>)}
      </nav>
      <p className="fl-note">{NOTE[mode]}</p>
      <div className="fl-bar">
        <button className="fl-main" onClick={start}>Von vorn</button>
        <button onClick={() => { const c = clock.current; clock.current = { base: now(), from: performance.now(), on: !c.on }; setPlaying(!playing); }}>{playing ? 'Pause' : 'Weiter'}</button>
        <div className="fl-score"><b>{D.sides[0].shortName}</b><strong>{goals[0]}:{goals[1]}</strong><b>{D.sides[1].shortName}</b><em>{D.period + 1}. Drittel {mmss}</em></div>
      </div>
      <div className="fl-one">
        {p.kind === 'cut' || p.kind === 'scene'
          ? <FilmRink key={p.at + mode} film={s.film} colors={D.colors} byId={byId} elapsed={local} title={s.title ?? ''} goal={s.goal} cut={s.cut} bannerAt={p.kind === 'cut' ? null : s.film.shooter?.t ?? 0} />
          : p.kind === 'jump'
            ? <figure className="live-rink"><svg viewBox="-4 -13 208 102" className="rink"><RinkLines /><text x="100" y="50" textAnchor="middle" className="fl-jump">{mmss}</text></svg><ol className="lr-commentary">{lines.map((l: any) => <li key={l.t} className="now">{l.text}</li>)}</ol></figure>
            : <LiveRink key={'today'} result={D.result} now={sec} run={p.kind === 'old' ? { scene: s.scene, factor: 1, elapsed: () => Math.max(0, Math.min((now() - p.at) * 1000, p.len * 1000 - 1)) } as any : null} sides={D.sides} colors={D.colors} byId={byId} caption={lines[0]?.text} />}
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
