import { useState } from 'react';
import type { Player } from '@ehm/schema';
import { combineRows, combineLeaders, combineRiser, combineDelta, disciplineFor, DISCIPLINES, type Discipline, type CombineRow } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';

const fmt = (v: number, d: Discipline) => v.toLocaleString('de-DE', { minimumFractionDigits: d.digits, maximumFractionDigits: d.digits });

/** Combine zum Trainingsauftakt: Leistungsdaten des Kaders mit Vorjahresvergleich */
export function Combine() {
  const { world, club } = useStore();
  const [sort, setSort] = useState<Discipline['key']>('sprint');
  if (!club) return null;
  const rows = combineRows(world, club.id);
  if (!rows.length) return null;
  const leaders = combineLeaders(rows);
  const riser = combineRiser(rows);
  const d = DISCIPLINES.find((x) => x.key === sort)!;
  // Torhüter bei der Schussstation getrennt ans Ende
  const sorted = [...rows].sort((a, b) => {
    if (sort === 'shot' && (a.player.position === 'G') !== (b.player.position === 'G')) return a.player.position === 'G' ? 1 : -1;
    const da = disciplineFor(d, a.player);
    return da.lowerBetter ? a.now[sort] - b.now[sort] : b.now[sort] - a.now[sort];
  });
  return (
    <section data-tour="so-combine" className="card combine">
      <Scene img="summer/combine" className="card-scene" />
      <h3>Combine zum Trainingsauftakt</h3>
      <p className="muted small">Erster Tag nach dem Sommer: Sprint auf dem Eis, Kraftraum, Pendellauf und Schussradar (Torhüter: Reaktionszeit). Die Zahlen zeigen, wer im Sommer gearbeitet hat – verglichen mit dem Vorjahr.</p>
      <div className="combine-leaders">
        {leaders.map(({ discipline, row }) => (
          <div key={discipline.name} className="combine-tile">
            <span className="muted small">{discipline.name}</span>
            <b>{fmt(row.now[discipline.key], discipline)} <small>{discipline.unit}</small></b>
            <span className="small"><PlayerName p={row.player} /></span>
          </div>
        ))}
        {riser && (
          <div className="combine-tile riser">
            <span className="muted small">Sommer-Aufsteiger</span>
            <b>↑</b>
            <span className="small"><PlayerName p={riser.row.player} /></span>
          </div>
        )}
      </div>
      <table className="stats combine-table">
        <thead>
          <tr>
            <th>Spieler</th>
            {DISCIPLINES.map((x) => (
              <th key={x.key} className={`sortable ${sort === x.key ? 'active' : ''}`} onClick={() => setSort(x.key)} data-tip={x.key === 'shot' ? 'Feldspieler: Schusshärte km/h · Torhüter: Reaktionszeit ms' : `${x.name} (${x.unit})`}>
                {x.key === 'shot' ? 'Schuss / Reaktion' : x.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => <CombineLine key={r.player.id} r={r} />)}
        </tbody>
      </table>
    </section>
  );
}

function CombineLine({ r }: { r: CombineRow }) {
  return (
    <tr>
      <td><span className={`pos pos-${r.player.position}`}>{r.player.position}</span> <PlayerName p={r.player} /></td>
      {DISCIPLINES.map((x) => {
        const dd = disciplineFor(x, r.player);
        const delta = combineDelta(r, x);
        const sig = delta == null ? 0 : Math.abs(delta) < (x.key === 'sprint' ? 0.03 : x.key === 'endurance' ? 0.2 : 1) ? 0 : Math.sign(delta);
        return (
          <td key={x.key}>
            {fmt(r.now[x.key], dd)} <small className="muted">{dd.unit}</small>
            {delta != null && sig !== 0 && <span className={`combine-delta ${sig > 0 ? 'up' : 'down'}`} data-tip={`Vorjahr ${fmt(r.prev![x.key], dd)} ${dd.unit}`}>{sig > 0 ? '▲' : '▼'}</span>}
          </td>
        );
      })}
    </tr>
  );
}

/** Letzte Combine-Werte im Spielerprofil */
export function CombineCard({ p }: { p: Player }) {
  const last = p.combine[p.combine.length - 1];
  if (!last) return null;
  const prev = p.combine.length > 1 ? p.combine[p.combine.length - 2] : null;
  return (
    <div className="sheet-combine">
      <span className="muted small">Combine {last.season}</span>
      {DISCIPLINES.map((x) => {
        const d = disciplineFor(x, p);
        return <span key={x.key} className="small" data-tip={`${d.name}${prev ? ` · Vorjahr ${fmt(prev[x.key], d)} ${d.unit}` : ''}`}>{fmt(last[x.key], d)} {d.unit}</span>;
      })}
    </div>
  );
}
