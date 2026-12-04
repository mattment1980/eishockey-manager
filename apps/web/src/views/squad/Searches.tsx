import { useState } from 'react';
import type { Player, Position, Search } from '@ehm/schema';
import { SKATER_ATTRIBUTES, GOALIE_ATTRIBUTES } from '@ehm/schema';
import { directorOf, DIRECTOR, levelOf, openReports } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { Negotiation } from '../../components/Negotiation.tsx';
import { searchLabel } from '../../components/DirectorReport.tsx';
import { SKATER_LABEL, GOALIE_LABEL } from '../../labels.ts';

const POSITIONS: Position[] = ['C', 'LW', 'RW', 'LD', 'RD', 'G'];
const ROLE: Record<Search['role'], string> = { star: 'Star', top: 'Topspieler', regular: 'Stammspieler', depth: 'Ergänzung', prospect: 'Talent' };
const ATTRS: { key: string; label: string }[] = [
  ...SKATER_ATTRIBUTES.filter((k) => k !== 'discipline' && k !== 'leadership').map((k) => ({ key: k, label: SKATER_LABEL[k] })),
  ...GOALIE_ATTRIBUTES.filter((k) => k !== 'agility' && k !== 'composure').map((k) => ({ key: k, label: `${GOALIE_LABEL[k]} (Tor)` })),
];
const EMPTY: Omit<Search, 'id'> = { positions: [], origin: 'all', ageMax: 40, overallMin: 0, attrs: [], maxSalary: 0, years: 2, role: 'regular', active: true };

/** Eingabemaske eines Suchauftrags */
function SearchForm({ init, onSave, onCancel }: { init: Omit<Search, 'id'>; onSave: (s: Omit<Search, 'id'>) => void; onCancel: () => void }) {
  const [s, setS] = useState(init);
  const set = (patch: Partial<Search>) => setS({ ...s, ...patch });
  const setAttr = (i: number, patch: Partial<{ key: string; min: number }>) => {
    const attrs = [...s.attrs];
    attrs[i] = { ...(attrs[i] ?? { key: 'shotAccuracy', min: 12 }), ...patch };
    set({ attrs: attrs.filter((a) => a.key) });
  };
  return (
    <div className="search-form">
      <div className="sf-row">
        <span className="muted small">Position</span>
        {POSITIONS.map((p) => (
          <label key={p} className="check small"><input type="checkbox" checked={s.positions.includes(p)} onChange={(e) => set({ positions: e.target.checked ? [...s.positions, p] : s.positions.filter((x) => x !== p) })} />{p}</label>
        ))}
        <span className="muted small">{s.positions.length ? '' : '(alle)'}</span>
      </div>
      <div className="sf-row">
        <label className="small">Herkunft <select className="select" value={s.origin} onChange={(e) => set({ origin: e.target.value as Search['origin'] })}><option value="all">egal</option><option value="domestic">Deutscher</option><option value="import">Ausländer</option></select></label>
        <label className="small">Höchstalter <input className="input num" type="number" min={16} max={40} value={s.ageMax} onChange={(e) => set({ ageMax: Number(e.target.value) || 40 })} /></label>
        <label className="small">Mindeststärke <input className="input num" type="number" min={0} max={20} step={0.5} value={s.overallMin} onChange={(e) => set({ overallMin: Number(e.target.value) || 0 })} /></label>
      </div>
      <div className="sf-row">
        {[0, 1].map((i) => (
          <label key={i} className="small">Mindestwert {i + 1}{' '}
            <select className="select" value={s.attrs[i]?.key ?? ''} onChange={(e) => (e.target.value ? setAttr(i, { key: e.target.value }) : set({ attrs: s.attrs.filter((_, j) => j !== i) }))}>
              <option value="">–</option>
              {ATTRS.map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}
            </select>
            {s.attrs[i] && <input className="input num" type="number" min={1} max={20} step={0.5} value={s.attrs[i].min} onChange={(e) => setAttr(i, { min: Number(e.target.value) || 1 })} />}
          </label>
        ))}
      </div>
      <div className="sf-row">
        <label className="small">Höchstgehalt (T€) <input className="input num" type="number" min={0} step={5} value={Math.round(s.maxSalary / 1000)} onChange={(e) => set({ maxSalary: (Number(e.target.value) || 0) * 1000 })} /></label>
        <label className="small">Laufzeit <select className="select" value={s.years} onChange={(e) => set({ years: Number(e.target.value) })}>{[1, 2, 3].map((y) => <option key={y} value={y}>{y} {y === 1 ? 'Jahr' : 'Jahre'}</option>)}</select></label>
        <label className="small">Rolle <select className="select" value={s.role} onChange={(e) => set({ role: e.target.value as Search['role'] })}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <div className="row-gap">
        <button className="btn primary small" onClick={() => onSave(s)}>Speichern</button>
        <button className="btn ghost small" onClick={onCancel}>Abbrechen</button>
      </div>
    </div>
  );
}

/** Kader › Planer: Suchaufträge an den Sportdirektor (Z-4) */
export function Searches() {
  const { world, club, byId, addSearch, updateSearch, removeSearch, moveSearch } = useStore();
  const [edit, setEdit] = useState<string | 'new' | null>(null);
  const [nego, setNego] = useState<Player | null>(null);
  if (!club) return null;
  const st = world.scouting[club.id];
  const director = directorOf(world, club.id);
  const searches = st?.searches ?? [];
  const open = new Set(openReports(world, club.id).map((r) => r.playerId));
  const name = (id: string) => { const p = byId.get(id) ?? world.players.find((x) => x.id === id); return p ? <PlayerName p={p} /> : id; };
  return (
    <section className="card searches" data-tour="searches">
      <div className="row-between">
        <h3>Suchaufträge <span className="muted small">{searches.length} von {DIRECTOR.MAX_SEARCHES}</span></h3>
        {director && searches.length < DIRECTOR.MAX_SEARCHES && edit !== 'new' && <button className="btn small" onClick={() => setEdit('new')}>Neuer Suchauftrag</button>}
      </div>
      {director
        ? <p className="muted small">{director.firstName} {director.lastName} sucht jede Woche passende Spieler (Vereinslose und auslaufende Verträge) und schickt die Scouts los. Ist ein Treffer gut gescoutet, meldet er sich. Stärke und Werte prüft er mit der Einschätzung der Scouts – die kann danebenliegen.</p>
        : <p className="alert small">Ohne Sportdirektor gibt es keine Suchaufträge{searches.length ? ' – deine Aufträge ruhen' : ''}. Einen Sportdirektor findest du im Reiter Staff › Markt.</p>}
      {edit === 'new' && <SearchForm init={EMPTY} onSave={(s) => { addSearch(s); setEdit(null); }} onCancel={() => setEdit(null)} />}
      <ol className="search-list">
        {searches.map((s, i) => {
          const queue = st?.queue[s.id] ?? [];
          const reps = (st?.reports ?? []).filter((r) => r.searchId === s.id).slice(-5).reverse();
          return (
            <li key={s.id} className={s.active && director ? '' : 'paused'}>
              {edit === s.id
                ? <SearchForm init={s} onSave={(x) => { updateSearch(s.id, x); setEdit(null); }} onCancel={() => setEdit(null)} />
                : (
                  <>
                    <div className="row-between">
                      <span><b>{i + 1}.</b> {searchLabel(s)} <span className="muted small">· {s.years} J. · {ROLE[s.role]}</span></span>
                      <span className="row-gap">
                        <button className="btn ghost small" disabled={i === 0} onClick={() => moveSearch(s.id, -1)} data-tip="Höhere Priorität">↑</button>
                        <button className="btn ghost small" disabled={i === searches.length - 1} onClick={() => moveSearch(s.id, 1)} data-tip="Niedrigere Priorität">↓</button>
                        <button className="btn ghost small" onClick={() => updateSearch(s.id, { active: !s.active })}>{s.active ? 'Pausieren' : 'Aktivieren'}</button>
                        <button className="btn ghost small" onClick={() => setEdit(s.id)}>Ändern</button>
                        <button className="btn ghost small" onClick={() => removeSearch(s.id)}>Löschen</button>
                      </span>
                    </div>
                    {queue.length > 0 && <div className="small muted">Bei den Scouts: {queue.map((id, j) => <span key={id}>{j ? ', ' : ''}{name(id)} (Stufe {levelOf(st!.knowledge[id] ?? 0)})</span>)}</div>}
                    {reps.length > 0 && (
                      <div className="small">Gemeldet: {reps.map((r, j) => {
                        const p = byId.get(r.playerId) ?? world.players.find((x) => x.id === r.playerId);
                        return <span key={r.playerId}>{j ? ', ' : ''}{name(r.playerId)}{open.has(r.playerId) ? ' (neu)' : ''}{p && <button className="btn ghost small" onClick={() => setNego(p)}>Verhandeln</button>}</span>;
                      })}</div>
                    )}
                    {!queue.length && !reps.length && s.active && director && <div className="small muted">Noch keine Kandidaten – die Suche läuft montags.</div>}
                  </>
                )}
            </li>
          );
        })}
      </ol>
      {nego && <Negotiation player={nego} onClose={() => setNego(null)} />}
    </section>
  );
}
