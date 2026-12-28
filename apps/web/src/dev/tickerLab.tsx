/** I-75: Ticker heute und mit Schlagzeilen (nur Werkzeug, gebaut von `scripts/i75-ticker.ts`, nicht Teil des Spiels) */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '../styles/base.css';
import '../styles/views/04-match.css';
import './filmLab.css';
import './tickerLab.css';
import { TickerFeed } from '../components/TickerFeed.tsx';

const D = JSON.parse(document.getElementById('data')!.textContent!) as any;
const RATE = 45, END = D.old.at(-1).t + 1;

function App() {
  const c = useRef({ base: 0, from: performance.now(), on: true });
  const [, tick] = useState(0);
  const [on, setOn] = useState(true);
  const now = () => Math.min(END, c.current.base + (c.current.on ? (performance.now() - c.current.from) / 1000 * RATE : 0));
  useEffect(() => { const i = setInterval(() => tick((n) => n + 1), 100); return () => clearInterval(i); }, []);
  const go = (base: number, run: boolean) => { c.current = { base, from: performance.now(), on: run }; setOn(run); tick((n) => n + 1); };
  const t = now(), cut = (xs: any[]) => xs.filter((x) => x.t <= t).reverse();
  return (
    <main className="fl">
      <h1>Ticker im Vergleich</h1>
      <p>{D.title}. Dieselben Sätze, neu mit Schlagzeilen und Rangordnung.</p>
      <div className="fl-bar">
        <button className="fl-main" onClick={() => go(0, true)}>Von vorn</button>
        <button onClick={() => go(t, !on)}>{on ? 'Pause' : 'Weiter'}</button>
        <button onClick={() => go(END, false)}>Ganzes Spiel zeigen</button>
      </div>
      <div className="tl-cols">
        <section><h2>Neu</h2><div className="tl-box"><TickerFeed items={cut(D.items)} colors={D.colors} face={(id) => D.faces[id]} /></div></section>
        <section><h2>Heute</h2><div className="tl-box"><ul className="ticker">{cut(D.old).map((x: any) => <li key={x.t + x.text} className={`tk-${x.type}`}><span className="tk-time">{x.period <= 3 ? `${x.period}.` : 'OT'} {x.clock}</span><span className="tk-text">{x.text}</span></li>)}</ul></div></section>
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
