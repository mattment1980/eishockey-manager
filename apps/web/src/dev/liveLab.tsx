/** I-75: Szenenkommentar und Faktenticker zusammen (nur Werkzeug, gebaut von `scripts/i75-kommentar.ts`, nicht Teil des Spiels) */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '../styles/base.css';
import '../styles/views/04-match.css';
import './filmLab.css';
import './scorerLab.css';
import './liveLab.css';
import { FilmRink } from '../components/FilmRink.tsx';
import { FactFeed } from '../components/FactFeed.tsx';
import { ScorerCard } from '../components/ScorerCard.tsx';

const D = JSON.parse(document.getElementById('data')!.textContent!) as any;
const byId = new Map<string, any>(D.players.map((p: any) => [p.id, p]));
/** nach dem Tor: „TOOOR!“, dann der Schütze */
const DELAY = 1.6, SHOW = 4;

function App() {
  const [i, setI] = useState(D.start as number);
  const [neu, setNeu] = useState(true);
  const [on, setOn] = useState(true);
  const [, tick] = useState(0);
  const c = useRef({ base: 0, from: performance.now(), on: true });
  const now = () => c.current.base + (c.current.on ? (performance.now() - c.current.from) / 1000 : 0);
  const go = (base: number, run: boolean) => { c.current = { base, from: performance.now(), on: run }; setOn(run); };
  useEffect(() => { let r = 0; const f = () => { tick((n) => (n + 1) % 1e6); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, []);
  const d = D.scenes[i], t = now(), scored = d.film.goalAt !== null && t >= d.film.goalAt;
  const film = useMemo(() => ({ ...d.film, lines: neu ? d.neu : d.alt }), [d, neu]);
  const card = d.info && t >= d.film.goalAt + DELAY && t < d.film.goalAt + DELAY + SHOW;
  const facts = D.facts.filter((x: any) => x.t < d.t - 1 || (scored && x.kind === 'goal' && Math.abs(x.t - d.t) <= 1)).reverse();
  return (
    <main className="fl">
      <h1>Kommentar und Faktenticker</h1>
      <p>{D.title}. Unter dem Eis wird erzählt, rechts wird festgehalten.</p>
      <nav className="fl-tabs" aria-label="Szene wählen">{D.scenes.map((x: any, k: number) => <button key={k} aria-pressed={k === i} onClick={() => { setI(k); go(0, true); }}><b>{x.name}</b><span>{x.clock}</span></button>)}</nav>
      <div className="fl-bar">
        <button className="fl-main" onClick={() => go(0, true)}>Von vorn</button>
        <button onClick={() => go(t, !on)}>{on ? 'Pause' : 'Weiter'}</button>
        <button aria-pressed={neu} onClick={() => { setNeu(true); go(0, true); }}>Kommentar neu</button>
        <button aria-pressed={!neu} onClick={() => { setNeu(false); go(0, true); }}>Kommentar bisher</button>
      </div>
      <div className="ll">
        <div className="ll-main">
          <div className="fl-score"><b>{D.teams[0]}</b><strong>{scored ? d.after : d.before}</strong><b>{D.teams[1]}</b><em>{d.clock}</em></div>
          <div className="sc-stage">
            <FilmRink key={i} film={film} colors={D.colors} byId={byId} elapsed={now} title={`ANGRIFF · ${D.teams[d.film.side]}`} goal={d.info && !card ? { scorer: d.info.last, score: d.info.score } : undefined} />
            {card && <ScorerCard s={d.info} look="full" />}
          </div>
        </div>
        <aside className="ll-side"><h2>Spielbericht</h2><FactFeed items={facts} colors={D.colors} teams={D.teams} face={(id) => D.faces[id]} /></aside>
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
