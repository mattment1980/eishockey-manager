import { useState } from 'react';
import { useStore } from '../store.tsx';
import { download } from '../download.ts';
import { HELP } from '../tutorial/tour.ts';
import { PAGE_GUIDES, type PageGuide } from '../tutorial/pages.ts';
import { OFFSEASON_PHASES } from '@ehm/core';
import { offseasonPhase } from '@ehm/data';
import { useGuide } from '../guide.tsx';
import { Sheet } from './Sheet.tsx';
import { Scene } from './Scene.tsx';

const CATEGORIES = ['Fehler / Absturz', 'Falsche Anzeige oder Zahl', 'Balancing (zu leicht/schwer)', 'Bedienung unklar', 'Idee / Wunsch'];

/** Handbuch (T-12), Einstiegs-Tour neu starten, Feedback-Datei erstellen (V1.1 Phase 1) */
export function HelpSheet({ onClose, onTour, screen, initial = 'help' }: { onClose: () => void; onTour: () => void; screen: string; initial?: 'help' | 'feedback' }) {
  const [mode, setMode] = useState<'help' | 'feedback'>(initial);
  return (
    <Sheet onClose={onClose} label="Hilfe" wide>
      <div className="help-sheet">
        <div className="tabs">
          <button className={mode === 'help' ? 'on' : ''} onClick={() => setMode('help')}>Handbuch</button>
          <button className={mode === 'feedback' ? 'on' : ''} onClick={() => setMode('feedback')}>Feedback senden</button>
        </div>
        {mode === 'help' ? <HelpPage onTour={onTour} onClose={onClose} /> : <FeedbackForm screen={screen} onDone={onClose} />}
      </div>
    </Sheet>
  );
}

/** Handbuch (T-12): Seiten-Erklärungen aus tutorial/pages.ts nach Bereichen, dazu häufige Fragen; mit Suche */
function HelpPage({ onTour, onClose }: { onTour: () => void; onClose: () => void }) {
  const g = useGuide();
  const { world } = useStore();
  const ph = offseasonPhase(world);
  const phaseId = ph === null ? null : OFFSEASON_PHASES[ph].id;
  // Sommerpausen-Seiten nur in ihrer Phase, die Woche nur während der Saison
  const available = (p: PageGuide) => (p.offseason ? p.sub === phaseId : p.tab === 'match' ? phaseId === null : true);
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const hit = (...xs: string[]) => !needle || xs.some((x) => x.toLowerCase().includes(needle));
  const groups = [...new Set(PAGE_GUIDES.map((p) => p.group))];
  const show = (id: string) => { onClose(); g?.startPage(id); };
  return (
    <div className="stack">
      <section className="card help-intro">
        <Scene img="tutorial/begleiter-team" className="help-photo" />
        <div>
          <h3>Handbuch</h3>
          <p className="small">Was du auf jeder Seite siehst und tun kannst. „Auf der Seite zeigen“ führt dich direkt hin – oder klick auf einer Seite oben rechts auf „?“. Die Einstiegs-Tour zeigt dir einmal alle Reiter.</p>
          <button className="btn primary small" onClick={onTour}>Einstiegs-Tour starten</button>
        </div>
      </section>
      <input className="help-search" type="search" placeholder="Suchen, z. B. Lizenz, Einzeltraining, Überzahl …" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Im Handbuch suchen" />
      {groups.map((grp) => {
        const pages = PAGE_GUIDES.filter((p) => p.group === grp && hit(p.title, ...p.steps.flatMap((s) => [s.title, s.text])));
        if (!pages.length) return null;
        return (
          <section key={grp} className="card">
            <h3>{grp}</h3>
            {pages.map((p) => (
              <details key={p.id} className="help-item" open={!!needle}>
                <summary>{p.title}</summary>
                {p.steps.map((s) => <p key={s.title} className="small"><b>{s.title}:</b> {s.text}</p>)}
                {available(p)
                  ? <button className="btn small" onClick={() => show(p.id)}>Auf der Seite zeigen</button>
                  : <p className="muted small">{p.offseason ? 'Zu sehen, wenn diese Phase der Sommerpause läuft.' : 'Zu sehen während der Saison.'}</p>}
              </details>
            ))}
          </section>
        );
      })}
      {HELP.map((sec) => {
        const items = sec.items.filter((it) => hit(it.q, it.a));
        if (!items.length) return null;
        return (
          <section key={sec.title} className="card">
            <h3>{sec.title}</h3>
            {items.map((it) => (
              <details key={it.q} className="help-item" open={!!needle}>
                <summary>{it.q}</summary>
                <p className="small">{it.a}</p>
              </details>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function FeedbackForm({ screen, onDone }: { screen: string; onDone: () => void }) {
  const { world, exportFeedback } = useStore();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  const ok = text.trim().length >= 10;
  const send = () => {
    const created = new Date().toISOString();
    const device = `${navigator.userAgent} · Fenster ${window.innerWidth}×${window.innerHeight}`;
    const stamp = created.slice(0, 16).replace(/[-:T]/g, '').replace(/^(\d{8})(\d{4})$/, '$1-$2');
    download(`phm-feedback-${stamp}.json`, exportFeedback({ description: text.trim(), category, screen, device, created }), 'application/json');
    setDone(true);
  };
  if (done) {
    return (
      <section className="card">
        <h3>Danke!</h3>
        <p>Die Datei <b>phm-feedback-….json</b> liegt jetzt in deinem Download-Ordner. Bitte schick sie an den Entwickler (Mail oder Messenger) – sie enthält deine Beschreibung und den Spielstand, damit sich der Fehler genau nachstellen lässt.</p>
        <div className="st-row"><button className="btn primary" onClick={onDone}>Zurück zum Spiel</button><button className="btn ghost" onClick={() => { setDone(false); setText(''); }}>Noch ein Feedback</button></div>
      </section>
    );
  }
  return (
    <section className="card feedback-form">
      <h3>Feedback senden</h3>
      <p className="small muted">Beschreibe kurz, was passiert ist oder was dir auffällt. Es entsteht eine Datei mit deiner Beschreibung und dem aktuellen Spielstand ({world.date}), die du an den Entwickler schickst. Es wird nichts automatisch verschickt.</p>
      <label className="field">
        <span>Worum geht es?</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label className="field">
        <span>Beschreibung</span>
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Was hast du gemacht, was ist passiert, was hättest du erwartet?" />
      </label>
      <div className="st-row">
        <button className="btn primary" onClick={send} disabled={!ok} data-tip={ok ? undefined : 'Bitte mindestens ein paar Worte schreiben'}>Datei erstellen</button>
        <span className="muted small">Bereich: {screen}</span>
      </div>
    </section>
  );
}
