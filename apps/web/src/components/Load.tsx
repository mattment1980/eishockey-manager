import type { Player } from '@ehm/schema';
import { conditioningView, fitnessLabel, formatDate, rehabView } from '@ehm/core';
import { useStore } from '../store.tsx';
import { euro } from '../labels.ts';
import { loadIcon } from '../images.ts';

/**
 * Kondition und Frische (P-25): Anzeige-Bausteine für Kader, Spielerprofil und Lazarett.
 * Kondition = Zahl mit Richtung (läuft sie gerade zu einem höheren oder tieferen Ziel?), Frische = Prozent mit Balken.
 * Texte ohne Wirkungszahlen.
 */

const TREND = { 1: ['▲', 'up', 'steigt'], 0: ['', 'flat', 'bleibt'], [-1]: ['▼', 'down', 'sinkt'] } as const;

/** Kader-Zeile: Kondition (Zahl, Richtung) und Frische (%, Balken) */
export function LoadCells({ p }: { p: Player }) {
  const { world, clubById } = useStore();
  const club = p.contract ? clubById.get(p.contract.clubId) : undefined;
  const k = conditioningView(club, p, world.date);
  const fresh = p.condition.freshness;
  const [arrow, cls, word] = TREND[k.trend];
  return (
    <span className="loadcells">
      <span className={`loadk ${cls}${k.untrained ? ' low' : ''}`} data-tip={`Kondition ${Math.round(k.value)} – ${word}${k.untrained ? '. Nicht austrainiert: Er liegt unter seinem Grundniveau und ist anfälliger für Verletzungen.' : '. Das Höchstniveau über Wochen: Training und Spiele bauen sie auf, Pausen bauen sie ab.'}`}>
        {k.untrained && <LoadIcon name="nicht-austrainiert" mono="!" />}<b>{Math.round(k.value)}</b>{arrow}
      </span>
      <span className={`fitbar ${fresh >= 92 ? '' : fresh >= 82 ? 'warn' : 'bad'}`} data-tip={`Frische ${Math.round(fresh)} % (${fitnessLabel(fresh)}) – sinkt mit Eiszeit und dichtem Spielplan, erholt sich an freien Tagen`}><i style={{ width: `${fresh}%` }} /></span>
      <small className="loadf">{Math.round(fresh)} %</small>
    </span>
  );
}

/** Verlauf der letzten Wochen als zwei kleine Linien (Kondition, Frische) */
export function LoadTrail({ p }: { p: Player }) {
  const trail = [...(p.condition.trail ?? []), { d: 'heute', k: p.condition.conditioning, f: p.condition.freshness }];
  if (trail.length < 3) return null;
  const w = 150, h = 30;
  const line = (vals: number[]) => {
    const lo = Math.min(...vals) - 2, hi = Math.max(...vals) + 2;
    return vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - ((v - lo) / (hi - lo)) * h}`).join(' ');
  };
  const row = (label: string, vals: number[], unit: string, cls: string) => (
    <div className="loadtrail-row">
      <span className="muted small">{label}</span>
      <svg className={`sparkline ${cls}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label={`Verlauf ${label}`}><polyline points={line(vals)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
      <span className="small">{Math.round(vals[0])}{unit} → <b>{Math.round(vals.at(-1)!)}{unit}</b></span>
    </div>
  );
  return (
    <div className="loadtrail" data-tip="Stand zu Beginn der letzten Trainingswochen bis heute">
      {row('Kondition', trail.map((t) => t.k), '', 'k')}
      {row('Frische', trail.map((t) => t.f), ' %', 'f')}
    </div>
  );
}

/**
 * Wege eines angeschlagenen eigenen Spielers auf einen Blick: einsetzen · warten · Aufbau mit dem Physio · Spezialklinik.
 * Eine Zeile mit vier Knöpfen, darunter ein Satz zur gewählten Option – kein weiteres Fenster.
 */
export function InjuryWays({ p }: { p: Player }) {
  const { world, club, setInjuryPlay, startRehab, stopRehab } = useStore();
  if (!club || p.contract?.clubId !== club.id && p.loan?.clubId !== club.id) return null;
  const v = rehabView(world, club.id, p.id);
  if (!v) return null;
  if (!v.open) {
    return <p className="small muted injways-note">Sobald er wieder belastbar ist, entscheidet die medizinische Abteilung: in der Hauptrunde Aufbau, in den Playoffs Einsatz. Du kannst das dann hier ändern.</p>;
  }
  const full = v.slots.used >= v.slots.total && v.way !== 'physio';
  const pick = (way: typeof v.way) => {
    if (way === v.way) return;
    if (way === 'play') setInjuryPlay(p.id, true);
    else if (way === 'wait') { if (v.way === 'physio' || v.way === 'clinic') stopRehab(p.id); else setInjuryPlay(p.id, false); }
    else startRehab(p.id, way);
  };
  const note = {
    play: 'Spielt angeschlagen: früh zurück, aber müde und mit Rückfallrisiko.',
    wait: `Wartet bis ${formatDate(v.back)}: pünktlich zurück, aber nicht austrainiert und kurz anfälliger.`,
    physio: `Aufbau mit dem Physio bis ${formatDate(v.back)}: kommt ${v.extraDays} Tage später, dafür austrainiert.${v.stopDate ? ` Bei Abbruch heute zurück am ${formatDate(v.stopDate)}.` : ''}`,
    clinic: `Spezialklinik bis ${formatDate(v.back)}: austrainiert und ohne Verspätung – ${euro(v.clinicPerDay)} je Tag.`,
  }[v.way];
  return (
    <div className="injways">
      <span className="segmented small-seg">
        <button className={v.way === 'play' ? 'on' : ''} onClick={() => pick('play')} data-tip="Früh zurück, mit Rückfallrisiko">Einsetzen</button>
        <button className={v.way === 'wait' ? 'on' : ''} onClick={() => pick('wait')} data-tip="Pünktlich zurück, aber nicht austrainiert">Warten</button>
        <button className={v.way === 'physio' ? 'on' : ''} disabled={full} onClick={() => pick('physio')} data-tip={full ? 'Beim Physio ist kein Platz frei – ein besserer Physio betreut mehr Spieler gleichzeitig' : `Kommt ${v.extraDays} Tage später zurück, dafür austrainiert`}>Aufbau <small>{v.slots.used}/{v.slots.total}</small></button>
        <button className={v.way === 'clinic' ? 'on' : ''} onClick={() => pick('clinic')} data-tip="Aufbau ohne Verspätung, kostet je Tag">Klinik <small>{euro(v.clinicPerDay)}/Tag</small></button>
      </span>
      <p className="small muted">{v.way === 'physio' && <LoadIcon name="aufbau" mono="A" />}{v.way === 'clinic' && <LoadIcon name="klinik" mono="K" />} {note}</p>
    </div>
  );
}

/** Symbol der Belastungssteuerung im TV-Look (Paket 41); solange das Bild fehlt, eine eckige Kachel mit Kürzel */
export function LoadIcon({ name, mono, tip }: { name: string; mono: string; tip?: string }) {
  const img = loadIcon(name);
  return <span className={`loadicon${img ? ' img' : ''}`} data-tip={tip}>{img ? <img src={img.src} alt="" /> : mono}</span>;
}

const LEVELS = [['full', 'voll', 'V', 'Voll: Es gilt die Regel des Co-Trainers'], ['dosed', 'dosiert', 'D', 'Dosiert: eine Reihe tiefer, keine Über- und Unterzahl'], ['rest', 'Pause', 'P', 'Pause im nächsten Spiel, danach wieder voll'], ['protected', 'geschützt', 'G', 'Geschützt: wird nie automatisch rotiert']] as const;

/** Belastungsstufe eines aufgestellten Spielers: ein Knopf, der durch die vier Stufen schaltet (Aufstellung) */
export function LoadLevelButton({ p }: { p: Player }) {
  const { club, setLoadLevel } = useStore();
  if (!club) return null;
  const cur = club.loadLevels?.[p.id] ?? 'full';
  const i = LEVELS.findIndex((l) => l[0] === cur);
  const [, label, mono, tip] = LEVELS[i];
  const next = LEVELS[(i + 1) % LEVELS.length];
  return (
    <button className={`loadlevel lv-${cur}`} onClick={(e) => { e.stopPropagation(); setLoadLevel(p.id, next[0]); }} data-tip={`${tip}. Antippen: ${next[1]}.`} aria-label={`Belastungsstufe ${label}`}>
      <LoadIcon name={`stufe-${cur}`} mono={mono} />
    </button>
  );
}
