import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { TOUR, type TourStep } from '../tutorial/tour.ts';
import type { Tab } from '../App.tsx';
import { Scene } from './Scene.tsx';

interface Box { top: number; left: number; width: number; height: number }

/** Sichtbares Ziel `[data-tour=…]` suchen (bei doppelten Zielen, z. B. Handy/PC, das sichtbare) */
function findTarget(id: string): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`)];
  const hit = all.find((el) => el.offsetParent !== null || el.getClientRects().length > 0) ?? null;
  // Handy: Reiter hinter „Mehr“ – dann den Mehr-Knopf zeigen (UI-041)
  if (!hit && id.startsWith('tab-') && id !== 'tab-more') return findTarget('tab-more');
  return hit;
}

/**
 * Geführte Tour (V1.1): Hinweisblase mit Co-Trainer-Bild, das Ziel wird hervorgehoben, der Rest abgedunkelt.
 * Schritte und Texte stehen in tutorial/tour.ts.
 */
export function Tour({ step, setStep, go, onClose, steps = TOUR, label = 'Tour' }: { step: number; setStep: (n: number) => void; go: (t: Tab) => void; onClose: () => void; steps?: Pick<TourStep, 'tab' | 'target' | 'title' | 'text'>[]; label?: string }) {
  const s = steps[step];
  const [box, setBox] = useState<Box | null>(null);

  // Reiter öffnen, Ziel ins Bild holen
  useEffect(() => {
    if (s.tab) go(s.tab);
    const t = setTimeout(() => {
      const el = s.target ? findTarget(s.target) : null;
      // hohe Bereiche (z. B. Saisonkalkulation) ab ihrem Anfang zeigen, sonst mittig
      if (el) el.scrollIntoView({ block: el.getBoundingClientRect().height > window.innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(t);
  }, [step, s]);

  // Position laufend nachführen (Scrollen, Größe, nachladende Seiten)
  useLayoutEffect(() => {
    if (!s.target) { setBox(null); return; }
    const measure = () => {
      const el = findTarget(s.target!);
      if (!el) { setBox(null); return; }
      const r = el.getBoundingClientRect();
      setBox((b) => (b && b.top === r.top && b.left === r.left && b.width === r.width && b.height === r.height ? b : { top: r.top, left: r.left, width: r.width, height: r.height }));
    };
    measure();
    const id = setInterval(measure, 200);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => { clearInterval(id); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [step, s]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && step < steps.length - 1) setStep(step + 1);
      if (e.key === 'ArrowLeft' && step > 0) setStep(step - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step, onClose, setStep, steps]);

  const last = step === steps.length - 1;
  const pad = 6;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  // Blase unter dem Ziel, wenn es in der oberen Hälfte liegt, sonst darüber; ohne Ziel mittig
  const bubbleStyle: CSSProperties = !box ? {} : box.height > vh * 0.6 ? { bottom: 10 } : box.top + box.height / 2 < vh / 2
    ? { top: Math.min(box.top + box.height + pad + 10, vh - 240) }
    : { bottom: Math.max(vh - box.top + pad + 10, 10) };

  return (
    <div className={`tour${box ? '' : ' tour-center'}`} role="dialog" aria-label="Geführte Tour" aria-live="polite">
      {box
        ? <div className="tour-spot" style={{ top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 }} />
        : <div className="tour-dim" />}
      <div className="tour-bubble card" style={bubbleStyle}>
        <Scene img="tutorial/begleiter" className="tour-guide" />
        <div className="tour-body">
          <span className="tour-count small muted">{label} · {step + 1}/{steps.length}</span>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <div className="tour-actions">
            <button className="btn ghost small" onClick={onClose}>{last ? 'Schließen' : 'Beenden'}</button>
            <span className="tour-nav">
              {step > 0 && <button className="btn small" onClick={() => setStep(step - 1)}>Zurück</button>}
              <button className="btn primary small" onClick={() => (last ? onClose() : setStep(step + 1))}>{last ? (steps === TOUR ? 'Los geht’s' : 'Alles klar') : 'Weiter'}</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
