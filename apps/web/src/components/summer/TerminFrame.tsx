import { useState, type ReactNode } from 'react';
import { formatDate } from '@ehm/core';
import type { SummerTermin } from '@ehm/data';
import { useStore } from '../../store.tsx';
import { Scene } from '../Scene.tsx';
import { Post } from '../../views/matchday/Feed.tsx';

export interface TerminStep {
  label: string;
  node: ReactNode;
}

/** Reaktionen im Feed und Meldung am Tag des Termins (Z-6) */
function Echo({ date }: { date: string }) {
  const { world, club } = useStore();
  if (!club) return null;
  const posts = club.feed.posts.filter((p) => p.date === date && p.def.includes('-som-')).slice(0, 4);
  const news = world.market.news.find((n) => n.mine && n.topic === 'summer' && n.date === date);
  if (!posts.length && !news) return null;
  return (
    <section className="tf-echo">
      <h4>Echo</h4>
      {news && <p className="tf-news small"><span className="tag">Meldung</span> {news.text}</p>}
      {posts.length > 0 && <ul className="feed-list tf-feed">{posts.map((p, i) => <Post key={i} post={p} today={world.date} />)}</ul>}
    </section>
  );
}

/**
 * Rahmen der Termin-Fenster (Z-6) im Stil der Exit-Gespräche: Kopfbild mit Titel, bei mehreren Teilen Schritt für Schritt
 * („Weiter“), im letzten Schritt das Echo in Feed und Meldungen. Schließen geht jederzeit; offene Entscheidungen bleiben bis zur Frist.
 */
export function TerminFrame({ t, kicker, scene, steps, onClose }: { t: SummerTermin; kicker: string; scene?: string; steps: TerminStep[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const cur = Math.min(i, steps.length - 1);
  const last = cur === steps.length - 1;
  return (
    <div className="td-backdrop" role="dialog" aria-label={t.title}>
      <div className="td-sheet wide tf-sheet">
        <button className="sheet-x" onClick={onClose} aria-label="Schließen">✕</button>
        <header className="tf-head">
          {scene && <Scene img={scene} className="tf-scene" />}
          <div className="tf-title">
            <span className="td-kicker">{kicker} · {formatDate(t.date)}</span>
            <h2>{t.title}</h2>
          </div>
        </header>
        {steps.length > 1 && (
          <nav className="tf-steps">
            {steps.map((s, j) => (
              <button key={s.label} className={j === cur ? 'on' : j < cur ? 'done' : ''} onClick={() => setI(j)}>
                <b>{j + 1}</b> {s.label}
              </button>
            ))}
          </nav>
        )}
        <div className="tf-body" key={cur}>{steps[cur]?.node}</div>
        {last && <Echo date={t.date} />}
        <footer className="tf-foot">
          <span className="muted small">{t.due ? `Entscheidungen bis ${formatDate(t.due)} – danach übernimmt der Standard.` : ''}</span>
          <span className="row-gap">
            {cur > 0 && <button className="btn ghost" onClick={() => setI(cur - 1)}>Zurück</button>}
            {last
              ? <button className="btn primary" onClick={onClose}>Fertig</button>
              : <button className="btn primary" onClick={() => setI(cur + 1)}>Weiter: {steps[cur + 1].label}</button>}
          </span>
        </footer>
      </div>
    </div>
  );
}
