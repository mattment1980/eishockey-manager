/** I-75: Torschützen-Einblendung in drei Fassungen (nur Werkzeug, gebaut von `scripts/i75-torschuetze.ts`, nicht Teil des Spiels) */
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
import { FilmRink } from '../components/FilmRink.tsx';
import { ScorerCard, type ScorerLook } from '../components/ScorerCard.tsx';

const raw = JSON.parse(document.getElementById('data')!.textContent!) as any[];
const LOOKS: [ScorerLook, string, string][] = [['bar', 'Bauchbinde', 'Streifen unten, das Eis bleibt sichtbar'], ['card', 'Karte', 'Großes Foto neben dem Jubel'], ['full', 'Ganzes Bild', 'Das Eis verschwindet kurz']];
/** erst „TOOOR!“, dann der Schütze */
const DELAY = 1.5, SHOW = 4, LEAD = 3.5;

function App() {
  const [look, setLook] = useState<ScorerLook>('card');
  const [i, setI] = useState(0);
  const [, tick] = useState(0);
  const t0 = useRef(performance.now());
  const d = raw[i], goalAt = d.film.goalAt as number, from = Math.max(0, goalAt - LEAD), end = goalAt + DELAY + SHOW;
  const again = () => { t0.current = performance.now(); };
  const now = () => Math.min(end + 0.6, from + (performance.now() - t0.current) / 1000);
  useEffect(() => { let r = 0; const f = () => { tick((n) => (n + 1) % 1e6); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, []);
  const byId = useMemo(() => new Map<string, any>(d.players.map((p: any) => [p.id, p])), [d]);
  const t = now(), scored = t >= goalAt, show = t >= goalAt + DELAY && t < end;
  // Karte auf der Seite, auf der nicht gejubelt wird
  const right = d.film.side === 1;
  return (
    <main className="fl">
      <h1>Torschütze mit Foto</h1>
      <p>Drei Fassungen auf echte Tore. Zuerst „TOOOR!“, dann der Schütze.</p>
      <nav className="fl-tabs" aria-label="Fassung wählen">{LOOKS.map(([k, l, n]) => <button key={k} aria-pressed={k === look} onClick={() => { setLook(k); again(); }}><b>{l}</b><span>{n}</span></button>)}</nav>
      <div className="fl-bar">
        <button className="fl-main" onClick={again}>Noch einmal</button>
        {raw.map((x, k) => <button key={k} aria-pressed={k === i} onClick={() => { setI(k); again(); }}>{x.info.last}</button>)}
        <span>{d.sides[0]} {scored ? d.info.score : d.before} {d.sides[1]} · {d.clock}</span>
      </div>
      <div className="sc-stage">
        <FilmRink key={i} film={d.film} colors={d.colors} byId={byId} elapsed={now} title={`ANGRIFF · ${d.sides[d.film.side]}`} goal={show ? undefined : { scorer: d.info.last, score: d.info.score }} />
        {show && <div className={right && look === 'card' ? 'sc-flip' : ''}><ScorerCard key={look + i + t0.current} s={d.info} look={look} /></div>}
      </div>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
