import { useState } from 'react';
import type { Player, Search } from '@ehm/schema';
import { openReports, playerView, formatView, ageOn, expectedSalary } from '@ehm/core';
import { useStore } from '../store.tsx';
import { PlayerName } from '../ui.tsx';
import { Talent } from './Talent.tsx';
import { Negotiation } from './Negotiation.tsx';
import { euro, SKATER_LABEL, GOALIE_LABEL } from '../labels.ts';

const attrName = (k: string) => (SKATER_LABEL as Record<string, string>)[k] ?? (GOALIE_LABEL as Record<string, string>)[k] ?? k;
const fmt = (v: number) => (Math.round(v * 10) / 10).toString().replace('.', ',');

/** Kurzbeschreibung eines Suchauftrags („C/LW, Deutscher, bis 25, Stärke ab 12, Schuss ab 14, bis 120 T€“) */
export function searchLabel(s: Search): string {
  const parts = [
    s.positions.length ? s.positions.join('/') : 'alle Positionen',
    s.origin === 'domestic' ? 'Deutscher' : s.origin === 'import' ? 'Ausländer' : null,
    s.ageMax < 40 ? `bis ${s.ageMax} J.` : null,
    s.overallMin > 0 ? `Stärke ab ${fmt(s.overallMin)}` : null,
    ...s.attrs.map((a) => `${attrName(a.key)} ab ${fmt(a.min)}`),
    s.maxSalary > 0 ? `bis ${Math.round(s.maxSalary / 1000)} T€` : null,
  ];
  return parts.filter(Boolean).join(', ');
}

/** Eine Zeile je gemeldetem Spieler: Einschätzung der Scouts, Forderung, Auftrag, Verhandeln */
export function ReportRow({ p, search, onNegotiate }: { p: Player; search?: Search; onNegotiate: (p: Player) => void }) {
  const { world, club } = useStore();
  if (!club) return null;
  const age = ageOn(p.birthDate, world.date);
  const v = playerView(world, club.id, p, age);
  return (
    <li className="dr-row">
      <span className={`pos pos-${p.position}`}>{p.position}</span>
      <span className="dr-who">
        <b><PlayerName p={p} /></b>
        <small className="muted">{age} J. · {p.nationalities[0]} · {p.contract ? 'Vertrag läuft aus' : 'vereinslos'}{search ? ` · Auftrag: ${searchLabel(search)}` : ''}</small>
      </span>
      <span className="dr-est" data-tip="Einschätzung der Scouts">Stärke <b>{formatView(v.overall)}</b></span>
      <Talent view={v.talent} compact />
      <span className="dr-sal small muted" data-tip="Was er etwa verlangen wird">≈ {euro(expectedSalary(world, p, club.id))}</span>
      <button className="btn small primary" onClick={() => onNegotiate(p)}>Verhandeln</button>
    </li>
  );
}

/** Fenster „Meldung des Sportdirektors“: fertig gescoutete Treffer der Suchaufträge */
export function DirectorReportCard({ onDone, onLater }: { onDone: () => void; onLater?: () => void }) {
  const { world, club, byId, markReportsSeen } = useStore();
  const [nego, setNego] = useState<Player | null>(null);
  if (!club) return null;
  const reps = openReports(world, club.id);
  const searches = new Map((world.scouting[club.id]?.searches ?? []).map((s) => [s.id, s]));
  const director = world.staff.find((s) => s.role === 'sportsDirector' && s.contract?.clubId === club.id);
  if (nego) return <Negotiation player={nego} onClose={() => setNego(null)} />;
  return (
    <div className="director-report">
      <h2>Meldung des Sportdirektors</h2>
      <p className="small">{director ? `${director.firstName} ${director.lastName}` : 'Der Sportdirektor'}: „{reps.length === 1 ? 'Ich habe jemanden für dich gefunden. Die Scouts haben ihn sich genau angesehen.' : `Ich habe ${reps.length} Spieler gefunden, die zu deinen Suchaufträgen passen.`}“</p>
      <ul className="dr-list">
        {reps.map((r) => { const p = byId.get(r.playerId) ?? world.players.find((x) => x.id === r.playerId); return p ? <ReportRow key={r.playerId} p={p} search={searches.get(r.searchId)} onNegotiate={setNego} /> : null; })}
      </ul>
      <p className="muted small">Die Treffer bleiben bei den Suchaufträgen (Kader › Planer) stehen. Die Einschätzung stammt von deinen Scouts – sie kann danebenliegen.</p>
      <div className="st-row">
        <button className="btn primary" onClick={() => { markReportsSeen(); onDone(); }}>Gesehen</button>
        {onLater && <button className="btn ghost" onClick={onLater} data-tip="Die Treffer stehen weiter bei den Suchaufträgen (Kader › Planer).">Später</button>}
      </div>
    </div>
  );
}

