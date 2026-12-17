import { useRef, useState, type CSSProperties } from 'react';
import { regularTable, seasonLabel, stageLabel, OFFSEASON_PHASES, formatDate, compOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { SoundCard } from '../../components/SoundCard.tsx';
import { DaySpeedCard } from '../../components/DaySpeedCard.tsx';
import { NewsSettingsCard } from '../../components/NewsDigest.tsx';
import { download } from '../../download.ts';
import { sound } from '../../sound.ts';
import logo from '../../assets/logo-large.webp';
import bg from '../../assets/menu-bg.webp';
import { HelpSheet } from '../../components/HelpSheet.tsx';
import { ConfirmBar } from '../../components/ConfirmBar.tsx';

type Panel = 'load' | 'multi' | 'settings' | null;

/**
 * Hauptmenü (V1.0 Schritt 3, Wunsch Matthias): erscheint bei jedem Start und über Logo/„Menü“ im Spiel.
 * Spiel fortsetzen · Neues Spiel · Spiel laden · Mehrspieler (später) · Editor · Einstellungen.
 */
export function MainMenu({ onContinue, onNewGame, onEditor, onTour }: { onContinue: () => void; onNewGame: () => void; onEditor: () => void; onTour: () => void }) {
  const { world, club, newGame, loadNotice, dismissLoadNotice } = useStore();
  const [panel, setPanel] = useState<Panel>(null);
  const [help, setHelp] = useState(false);
  const [askNew, setAskNew] = useState(false);
  const open = (p: Panel) => { sound.play('click'); setPanel(p); };

  const startNew = () => {
    if (club) { sound.play('click'); setAskNew(true); return; }
    onNewGame();
  };

  return (
    <div className="main-menu" style={{ '--menu-bg': `url(${bg})` } as CSSProperties}>
      <div className="mm-inner">
        <img className="mm-logo" src={logo} alt="Pro Hockey Manager" />
        {loadNotice && <div className="alert mm-notice" role="status">{loadNotice} <button className="btn ghost small" onClick={dismissLoadNotice}>OK</button></div>}
        {panel === null ? (
          <nav className="mm-list" aria-label="Hauptmenü">
            {club && <ContinueButton onClick={onContinue} />}
            <MenuItem label="Neues Spiel" sub="Verein wählen und loslegen" onClick={startNew} primary={!club} />
            {askNew && <ConfirmBar text="Neues Spiel beginnen? Der aktuelle Spielstand wird überschrieben. Tipp: vorher unter „Spiel laden“ als Datei sichern." yes="Neues Spiel" danger onYes={() => { setAskNew(false); newGame(); onNewGame(); }} onNo={() => setAskNew(false)} />}
            <MenuItem label="Spiel laden" sub="Sicherung aus einer Datei" onClick={() => open('load')} />
            <MenuItem label="Mehrspieler" sub="Private Ligen mit Freunden" onClick={() => open('multi')} soon />
            <MenuItem label="Editor" sub={club ? 'Namen und Farben anpassen' : 'Vereine, Kader und Daten bearbeiten oder laden'} onClick={onEditor} />
            <MenuItem label="Einstellungen" sub="Ton, Musik, Zeitablauf" onClick={() => open('settings')} />
            <MenuItem label="Hilfe & Feedback" sub="Nachlesen, Tour, Fehler melden" onClick={() => { sound.play('click'); setHelp(true); }} />
            {/* Entwicklerwerkzeug (X-12): vor der Freigabe für Testspieler wieder ausblenden (Matthias 02.12.2026) */}
          </nav>
        ) : (
          <div className="mm-panel">
            <button className="mm-back" onClick={() => open(null)}>‹ Hauptmenü</button>
            {panel === 'load' && <LoadPanel onLoaded={onContinue} />}
            {panel === 'multi' && (
              <section className="card">
                <h3>Mehrspieler</h3>
                <p>Private Ligen mit Freunden: Jeder führt einen Verein, die übrigen Vereine steuert die KI. Die Spiele werden vorab berechnet, deshalb legt jeder Manager seine Taktik und Coaching-Regeln vor dem Spieltag fest.</p>
                <p className="muted small">Kommt nach Version 1.0. Das Einzelspiel funktioniert weiter komplett ohne Internet.</p>
              </section>
            )}
            {panel === 'settings' && <><SoundCard /><DaySpeedCard /><NewsSettingsCard /></>}
          </div>
        )}
        {help && <HelpSheet screen="Hauptmenü" onClose={() => setHelp(false)} onTour={() => { setHelp(false); if (club) onTour(); }} />}
        <div className="mm-foot muted small">Testbuild · Spielstand wird automatisch in diesem Browser gespeichert{world.date ? ` · ${formatDate(world.date)}` : ''}</div>
      </div>
    </div>
  );
}

function MenuItem({ label, sub, onClick, primary, soon }: { label: string; sub: string; onClick: () => void; primary?: boolean; soon?: boolean }) {
  return (
    <button className={`mm-item${primary ? ' primary' : ''}${soon ? ' soon' : ''}`} onClick={onClick}>
      <b>{label}{soon && <em>bald</em>}</b>
      <span>{sub}</span>
    </button>
  );
}

/** Spiel fortsetzen mit Verein, Saison und Tabellenplatz */
function ContinueButton({ onClick }: { onClick: () => void }) {
  const { world, club } = useStore();
  if (!club) return null;
  const comp = compOf(world, club.id);
  const offseason = !!world.offseason || !!comp?.finished;
  const year = comp?.year ?? Number(world.date.slice(0, 4));
  let where = '';
  if (offseason) where = `Sommerpause · ${OFFSEASON_PHASES[world.offseason?.phase ?? 0].name}`;
  else if (comp) {
    const table = regularTable(world);
    const played = table.some((r) => r.gp > 0);
    const place = table.findIndex((r) => r.clubId === club.id) + 1;
    where = `${stageLabel(comp, club.id)}${played && place ? ` · Platz ${place}` : ''}`;
  }
  return (
    <button className="mm-item mm-continue primary" onClick={onClick} style={{ '--club': club.colors.primary } as CSSProperties}>
      <span className="mm-crest"><Crest club={club} size={46} /></span>
      <span className="mm-cont-text">
        <b>Spiel fortsetzen</b>
        <span className="mm-club">{club.name}</span>
        <span>Saison {seasonLabel(year)}{where ? ` · ${where}` : ''}</span>
      </span>
    </button>
  );
}

/** Spiel laden: heute Sicherung als Datei, später weitere Speicherplätze */
function LoadPanel({ onLoaded }: { onLoaded: () => void }) {
  const { world, club, exportSave, importSave } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState<File | null>(null);
  const load = async (f: File) => {
    setPending(null);
    const errors = importSave(await f.text());
    if (errors.length) setMsg({ ok: false, text: `Die Datei konnte nicht geladen werden: ${errors.slice(0, 3).join('; ')}` });
    else onLoaded();
  };
  return (
    <section className="card">
      <h3>Spiel laden</h3>
      <p className="muted small">Der laufende Spielstand wird automatisch in diesem Browser gespeichert. Eine Sicherung als Datei schützt vor Verlust (Browserdaten gelöscht, anderes Gerät) und lässt sich hier wieder laden.</p>
      <div className="row-gap wrap">
        <button className="btn primary" onClick={() => file.current?.click()}>Sicherung aus Datei laden …</button>
        {club && (
          <button className="btn" onClick={() => { download(`eishockey-manager_${club.shortName}_${world.date}.json`, exportSave(), 'application/json'); setMsg({ ok: true, text: 'Sicherung heruntergeladen.' }); }}>
            Aktuellen Spielstand sichern
          </button>
        )}
      </div>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; if (club) setPending(f); else void load(f); }} />
      {pending && <ConfirmBar text={`Sicherung „${pending.name}“ laden? Der aktuelle Spielstand wird ersetzt.`} yes="Laden" danger onYes={() => void load(pending)} onNo={() => { setPending(null); setMsg({ ok: false, text: 'Nicht geladen – der aktuelle Spielstand bleibt.' }); }} />}
      {msg && <p className={`small ${msg.ok ? 'win' : 'loss'}`}>{msg.text}</p>}
      <p className="muted small">Mehrere Spielstände im Spiel selbst kommen später.</p>
    </section>
  );
}
