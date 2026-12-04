import { siteProgress, formatDate } from '@ehm/core';
import { useStore } from '../store.tsx';
import { navigate } from '../nav.ts';

/**
 * Z-5: Baustellen-Band unter der Wochenleiste (Saison und Sommer): Absperrband mit kleinem Kran, Fortschritt und Fertigstellung;
 * bei Verzug orange blinkend. Klick → Verein › Ausbau.
 */
export function SiteStrip() {
  const { world, club } = useStore();
  if (!club || !club.venue.builds.length) return null;
  return (
    <div className="site-strips" data-tour="site-strip">
      {club.venue.builds.map((b) => {
        const pct = Math.round(siteProgress(b, world.date) * 100);
        const late = (b.delayDays ?? 0) > 0;
        return (
          <button key={`${b.key}@${b.start}`} type="button" className={`site-strip${late ? ' late' : ''}`} onClick={() => navigate('overview', 'venue')}
            data-tip={`${b.label}: fertig am ${formatDate(b.ready)}${late ? ` (${Math.round(b.delayDays / 7) || 1} Wochen Verzug)` : ''} – zur Halle`}>
            <span className="site-tape" aria-hidden="true"><span className="site-fill" style={{ width: `${pct}%` }} /></span>
            <svg className="site-crane" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V4h2v18M3 22h6M6 5h15l-3 3M6 5l4 4M17 5v6M15.5 11h3v2h-3z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            <span className="site-label">{b.label}</span>
            <span className="site-pct">{pct} %</span>
            <span className="site-ready muted">bis {formatDate(b.ready)}{late ? ' · Verzug' : ''}</span>
          </button>
        );
      })}
    </div>
  );
}
