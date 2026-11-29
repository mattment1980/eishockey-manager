import { useSyncExternalStore } from 'react';
import { sound, type SoundSettings } from '../sound.ts';

type Channel = 'music' | 'game' | 'click';
const ROWS: { id: Channel; label: string; tip: string }[] = [
  { id: 'music', label: 'Hintergrundmusik', tip: 'Läuft leise, solange das Spiel offen ist; im Live-Spiel noch leiser' },
  { id: 'game', label: 'Spielgeräusche', tip: 'Halle, Torhorn, Jubel, Pfiff und Sirene im Live-Spiel' },
  { id: 'click', label: 'Klick', tip: 'Dezenter Klick beim Wechsel der Reiter' },
];

/** Ton-Einstellungen (zieht später ins Hauptmenü) */
export function SoundCard() {
  const s: SoundSettings = useSyncExternalStore((fn) => sound.subscribe(fn), () => sound.settings);
  return (
    <section className="card">
      <h3>Ton</h3>
      <div className="sound-rows">
        {ROWS.map((r) => (
          <div key={r.id} className="sound-row">
            <label className="check" data-tip={r.tip}>
              <input type="checkbox" checked={s[r.id]} onChange={(e) => sound.update({ [r.id]: e.target.checked })} />
              {r.label}
            </label>
            <input
              type="range" min={0} max={100} step={5} value={Math.round(s.volume[r.id] * 100)} disabled={!s[r.id]}
              aria-label={`Lautstärke ${r.label}`}
              onChange={(e) => sound.update({ volume: { ...s.volume, [r.id]: Number(e.target.value) / 100 } })}
            />
            <span className="muted small">{Math.round(s.volume[r.id] * 100)} %</span>
          </div>
        ))}
      </div>
      <p className="muted small">Der Ton startet nach dem ersten Klick (Regel der Browser).</p>
    </section>
  );
}
