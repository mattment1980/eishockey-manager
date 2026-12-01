import { useMemo, useState } from 'react';
import { offseasonPhase } from '@ehm/data';
import { useStore } from '../store.tsx';
import { useGuide } from '../guide.tsx';
import { loadUiFlag, saveUiFlag } from '../store/persistence.ts';
import { FIRST_HINTS, hintPage } from '../tutorial/hints.ts';
import { Scene } from './Scene.tsx';

/**
 * Hinweis beim ersten Auftreten (T-12): kleine Karte des Co-Trainers unten links, nicht blockierend.
 * Jeder Hinweis erscheint einmal; „Keine Tipps mehr“ schaltet alle ab. Inhalte: tutorial/hints.ts.
 */
export function FirstHints() {
  const { world, club } = useStore();
  const g = useGuide();
  const [seen, bump] = useState(0);
  const off = loadUiFlag('hintsOff');
  const hint = useMemo(() => {
    if (!club || off) return null;
    const ph = offseasonPhase(world);
    return FIRST_HINTS.find((h) => !loadUiFlag(`hint:${h.id}`) && h.when(world, club, ph)) ?? null;
  }, [world, club, off, seen]);
  if (!hint || !club || g?.page) return null;
  const page = hintPage(hint, world, club);
  const done = () => { saveUiFlag(`hint:${hint.id}`, true); bump((x) => x + 1); };
  return (
    <aside className="first-hint card" role="status" aria-live="polite">
      <Scene img="tutorial/begleiter" className="first-hint-guide" />
      <div className="first-hint-body">
        <span className="muted small">Tipp vom Co-Trainer</span>
        <h3>{hint.title}</h3>
        <p className="small">{hint.text}</p>
        <div className="first-hint-actions">
          {page && <button className="btn primary small" onClick={() => { done(); g?.startPage(page); }}>Zeig mir</button>}
          <button className="btn small" onClick={done}>Verstanden</button>
          <button className="btn ghost small" onClick={() => { saveUiFlag('hintsOff', true); bump((x) => x + 1); }}>Keine Tipps mehr</button>
        </div>
      </div>
    </aside>
  );
}
