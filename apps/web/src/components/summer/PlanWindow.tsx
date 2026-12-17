import { useEffect, useMemo } from 'react';
import type { Player } from '@ehm/schema';
import { PLAN_GROUPS, plansFor, planOf, isRestPlan, suggestTraining, ageOn, summerOf, talkDrive } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Scene } from '../Scene.tsx';
import { Avatar } from '../Avatar.tsx';
import { fmt1 } from '../../format.ts';

const POS_ORDER: Record<string, number> = { G: 0, LD: 1, RD: 2, C: 3, LW: 4, RW: 5 };

/**
 * Fenster „Sommerpläne“ (Z-6): eigener Termin nach den Exit-Gesprächen. Je Spieler „Entspannen“ oder Trainingsplan mit
 * Schwerpunkt (Athletik); alles vom Co-Trainer vorbefüllt. Ersetzt die Urlaubswahl der Vorstandssitzung.
 */
export function PlanWindow({ onClose }: { onClose: () => void }) {
  const { world, club, players, setPlan, setGroupPlan, coachPlans, resetPlans } = useStore();
  const plans = summerOf(world, club?.id).plans ?? {};
  const review = summerOf(world, club?.id).review;
  const delta = useMemo(() => new Map((review?.lines ?? []).map((l) => [l.playerId, (l.after - l.before) / 10])), [review]);
  // Vorbefüllen: Spieler ohne Plan bekommen den Vorschlag des Co-Trainers
  const missing = players.some((p) => !plans[p.id]);
  useEffect(() => { if (missing) coachPlans(); }, [missing]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!club) return null;
  // nur Spieler, die bleiben (wer schon woanders unterschrieben hat, fährt nicht mit uns in die Vorbereitung)
  const roster = players.filter((p) => !(p.nextContract && p.nextContract.clubId !== club.id)).sort((a, b) => POS_ORDER[a.position] - POS_ORDER[b.position] || a.lastName.localeCompare(b.lastName));
  const resting = roster.filter((p) => isRestPlan(planOf(world, p))).length;

  const setMode = (p: Player, rest: boolean) => setPlan(p.id, rest ? 'urlaub' : suggestTraining(world, p).id);

  return (
    <div className="td-backdrop" role="dialog" aria-label="Sommerpläne">
      <div className="td-sheet wide xw-sheet pw-sheet">
        <button className="sheet-x" onClick={onClose} aria-label="Schließen">✕</button>
        <Scene img="summer/sommerplan" className="xw-banner" />
        <div className="td-kicker">Vor dem Abflug in den Urlaub</div>
        <h2>Sommerpläne</h2>
        <p className="small">Wer soll im Sommer einfach abschalten, wer bekommt einen Trainingsplan mit? Entspannte Spieler kommen frischer zurück, wer trainiert, legt beim Leistungstest am 01.08. mehr zu. Der Co-Trainer hat alles vorbereitet.</p>
        <div className="pw-groups">
          {PLAN_GROUPS.map((g) => (
            <label key={g.id} className="small">
              <b>{g.name}</b>{' '}
              <select className="select" value="" onChange={(e) => e.target.value && setGroupPlan(g.id, e.target.value)}>
                <option value="">alle auf …</option>
                {plansFor(g.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
          ))}
          <button className="btn ghost small" onClick={resetPlans}>Vorschlag des Co-Trainers</button>
        </div>
        <table className="stats pw-table">
          <thead><tr><th /><th>Spieler</th><th data-tip="Veränderung der Gesamtstärke in der abgelaufenen Saison">Saison ±</th><th>Stimmung</th><th>Sommer</th><th>Schwerpunkt</th></tr></thead>
          <tbody>
            {roster.map((p) => {
              const plan = planOf(world, p);
              const rest = isRestPlan(plan);
              const d = delta.get(p.id);
              const drive = talkDrive(world, p.id);
              return (
                <tr key={p.id} className={rest ? 'pw-rest' : ''}>
                  <td><Avatar p={p} size={30} /></td>
                  <td><b>{p.firstName[0]}. {p.lastName}</b> <span className="muted small">{p.position} · {ageOn(p.birthDate, world.date)} J.</span></td>
                  <td className={`small td-d ${d !== undefined && d >= 0.2 ? 'up' : d !== undefined && d <= -0.2 ? 'down' : ''}`}>{d === undefined ? '–' : `${d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±'}${fmt1(Math.abs(d))}`}</td>
                  <td className="small">{drive >= 1.05 ? <span className="win">motiviert</span> : drive <= 0.95 ? <span className="loss">lustlos</span> : <span className="muted">normal</span>}</td>
                  <td>
                    <select className="select" value={rest ? 'rest' : 'plan'} onChange={(e) => setMode(p, e.target.value === 'rest')}>
                      <option value="rest">Entspannen</option>
                      <option value="plan">Trainingsplan</option>
                    </select>
                  </td>
                  <td>
                    {rest ? <span className="muted small">–</span> : (
                      <select className="select" value={plan.id} onChange={(e) => setPlan(p.id, e.target.value)} data-tip={plan.text}>
                        {plansFor(p).filter((x) => !isRestPlan(x)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="row-between pw-foot">
          <span className="muted small">{resting} entspannen · {roster.length - resting} mit Trainingsplan</span>
          <button className="btn primary" onClick={onClose}>Fertig</button>
        </div>
      </div>
    </div>
  );
}
