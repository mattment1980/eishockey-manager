import { useState } from 'react';
import { leaguesByLevel } from '@ehm/core';
import { useStore } from '../../store.tsx';

/** Ligen umbenennen (Name und Kürzel) – auch im laufenden Spiel erlaubt (Entscheidung Matthias) */
export function LeagueEditor() {
  const { world, editWorld } = useStore();
  const [names, setNames] = useState(() => Object.fromEntries(world.leagues.map((l) => [l.id, { name: l.name, shortName: l.shortName ?? '' }])));
  const [msg, setMsg] = useState<string | null>(null);
  const save = () => {
    if (Object.values(names).some((n) => !n.name.trim())) return setMsg('Ligennamen dürfen nicht leer sein.');
    editWorld((w) => ({ ...w, leagues: w.leagues.map((l) => (names[l.id] ? { ...l, name: names[l.id].name.trim(), shortName: names[l.id].shortName.trim() || l.shortName } : l)) }));
    setMsg('Gespeichert.');
  };
  return (
    <section className="card editor-form">
      <h3>Ligen</h3>
      <p className="muted small">Name und Kürzel jeder Liga. Spielmodus und Ausländerregeln bleiben unverändert.</p>
      <div className="form-grid">
        {leaguesByLevel(world).map((l) => (
          <div key={l.id} className="league-edit-row">
            <label>Stufe {l.level}{l.region ? (l.region === 'north' ? ' · Nord' : ' · Süd') : ''}<input value={names[l.id]?.name ?? ''} onChange={(e) => setNames({ ...names, [l.id]: { ...names[l.id], name: e.target.value } })} /></label>
            <label>Kürzel<input value={names[l.id]?.shortName ?? ''} maxLength={10} onChange={(e) => setNames({ ...names, [l.id]: { ...names[l.id], shortName: e.target.value } })} /></label>
          </div>
        ))}
      </div>
      <div className="row-gap"><button className="btn primary" onClick={save}>Speichern</button>{msg && <span className="small">{msg}</span>}</div>
    </section>
  );
}
