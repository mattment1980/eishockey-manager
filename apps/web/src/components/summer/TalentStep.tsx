import { useMemo, useState } from 'react';
import { youthPlayers, talentReport, toDisplay1, overall } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Stars } from '../Talent.tsx';
import { fmt1 } from '../../format.ts';
import { POSITION_LABEL } from '../../labels.ts';

/**
 * Talenteabend (Z-6): Der Nachwuchsleiter stellt den neuen Jahrgang (Kandidaten aus der U15) einzeln vor, mit seiner Einschätzung.
 * „Übernehmen“ ist mit seiner Empfehlung vorbelegt; die Kader U17/U20 im nächsten Schritt.
 */
export function TalentStep() {
  const { world, club, setYouthKeep } = useStore();
  const [ids] = useState(() => (club ? youthPlayers(world, club.id, 'cand').map((p) => talentReport(world, club.id, p)).sort((a, b) => b.stars - a.stars).map((r) => r.player.id) : []));
  const [i, setI] = useState(0);
  const coach = useMemo(() => club && (world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'youthCoach') ?? world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'headCoach')), [world, club]);
  if (!club) return null;
  if (!ids.length) return <p className="muted">In diesem Jahr stellt der Nachwuchsleiter keinen neuen Jahrgang vor.</p>;
  const p = world.players.find((x) => x.id === ids[i]);
  if (!p?.youth) return <p className="muted">Talent nicht mehr verfügbar.</p>;
  const r = talentReport(world, club.id, p);
  const keep = p.youth.keep !== false;
  const coachName = coach ? `${coach.firstName} ${coach.lastName}, Nachwuchsleiter` : 'Der Nachwuchsleiter';
  return (
    <div className="tf-talent">
      <div className="xw-progress"><span className="small muted">Talent {i + 1} von {ids.length} · Jahrgang {p.birthDate.slice(0, 4)}</span></div>
      <div className="td-who">
        <span className={`pos pos-${p.position}`}>{p.position}</span>
        <div>
          <h2>{p.firstName} {p.lastName}</h2>
          <div className="muted small">{POSITION_LABEL[p.position]} · {r.age} Jahre · Stärke {fmt1(toDisplay1(overall(p)))}</div>
        </div>
        <Stars value={r.stars} />
      </div>
      <blockquote className="td-quote">{/^[„"]/.test(r.quote) ? r.quote : `„${r.quote}“`}<cite>– {coachName}</cite></blockquote>
      <div className="tf-report small">
        <div><span className="muted">Stärken</span> {r.strengths.join(', ')}</div>
        <div><span className="muted">Baustellen</span> {r.weaknesses.join(', ')}</div>
        <div><span className="muted">Perspektive</span> {r.potential}</div>
        <div><span className="muted">Trainingsfleiß</span> {r.work}</div>
        <div><span className="muted">Bedarf auf der Position</span> {r.need}</div>
      </div>
      <div className="row-between wrap">
        <label className="switch"><input type="checkbox" checked={keep} onChange={(e) => setYouthKeep(p.id, e.target.checked)} /> in die U17 übernehmen</label>
        <span className="row-gap">
          {i > 0 && <button className="btn ghost small" onClick={() => setI(i - 1)}>‹ Voriges Talent</button>}
          {i + 1 < ids.length && <button className="btn small" onClick={() => setI(i + 1)}>Nächstes Talent ›</button>}
        </span>
      </div>
    </div>
  );
}
