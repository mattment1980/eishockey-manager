import type { CSSProperties } from 'react';
import { inkOn } from './LiveRink.tsx';

export interface ScorerInfo {
  photo: string; first: string; last: string; number?: number;
  club: string; color: string; accent: string; score: string;
  /** Saisontor mit diesem Treffer und Tor Nummer n in diesem Spiel */
  season: number; tonight: number;
  assists: string[];
}
export type ScorerLook = 'bar' | 'card' | 'full';

/** Torschützen-Einblendung über der Eisfläche (I-75, Prototyp, drei Fassungen) */
export function ScorerCard({ s, look }: { s: ScorerInfo; look: ScorerLook }) {
  const facts = [s.tonight === 2 ? 'Zweites Tor heute' : s.tonight === 3 ? 'Dreierpack' : s.tonight > 3 ? `${s.tonight}. Tor heute` : null, s.season === 1 ? 'Erstes Saisontor' : `${s.season}. Saisontor`].filter(Boolean).join(' · ');
  return (
    <div className={`sc sc-${look}`} style={{ '--club': s.color, '--club2': s.accent, '--ink': inkOn(s.color) } as CSSProperties} role="status">
      {s.number !== undefined && <span className="sc-no" aria-hidden="true">{s.number}</span>}
      <img src={s.photo} alt="" />
      <div className="sc-text">
        <small>Tor für {s.club}</small>
        <strong><span>{s.first} </span>{s.last}</strong>
        <em>{facts}</em>
        <span>{s.assists.length ? `Vorlage: ${s.assists.join(', ')}` : 'Ohne Vorlage'}</span>
      </div>
      <b className="sc-score">{s.score}</b>
    </div>
  );
}
