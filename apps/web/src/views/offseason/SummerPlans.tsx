import type { Player, Position } from '@ehm/schema';
import {
  PLAN_GROUPS, plansFor, planOf, suggestPlan, groupOf, ageOn, overall, toDisplay, retrainOptions, retrainPace, overallAt, retrainMonthsLeft,
  type PlanGroup, summerOf,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';

const POS_ORDER: Record<string, number> = { G: 0, LD: 1, RD: 2, C: 3, LW: 4, RW: 5 };

/** Kaderplanung: Sommerpläne für Gruppen und einzelne Spieler, dazu Positionsumschulungen */
export function SummerPlans() {
  const { world, club, roster: players, setPlan, setGroupPlan, coachPlans } = useStore();
  if (!club) return null;
  const vacation = summerOf(world, club?.id).board.vacation;
  const roster = [...players].sort((a, b) => POS_ORDER[a.position] - POS_ORDER[b.position] || overall(b) - overall(a));
  const plans = summerOf(world, club?.id).plans ?? {};
  const groupPlan = (g: PlanGroup) => {
    const ids = roster.filter((p) => groupOf(p) === g).map((p) => plans[p.id] ?? 'balanced');
    return ids.length && ids.every((x) => x === ids[0]) ? ids[0] : '';
  };
  return (
    <section data-tour="so-plans" className="card">
      <Scene img="summer/sommertraining" className="card-scene" />
      <div className="row-between">
        <h3>Sommerpläne <span className="muted small">{Object.keys(plans).length} von {roster.length} mit Schwerpunkt</span></h3>
        <button className="btn ghost small" onClick={coachPlans} data-tip="Spieler ohne Plan bekommen den Vorschlag des Co-Trainers">Co-Trainer schlägt vor</button>
      </div>
      <p className="muted small">
        Was soll jeder Spieler im Sommer trainieren? Der Schwerpunkt entscheidet, welche Athletik-Werte bis zum Leistungstest am 01.08. wachsen – die Entwicklung insgesamt bleibt etwa gleich.
        Technik und Spielverständnis entstehen in der Saison (Saisonbewertung). „Regeneration“ bremst den Abbau älterer Spieler. {vacation === 'plans' ? 'Mit den Sommerplänen aus der Vorstandssitzung gibt es zusätzlich +3 % Entwicklung.' : 'Tipp: Mit „Sommerpläne“ statt „Abschalten“ im Urlaub gäbe es +3 % Entwicklung (dafür etwas weniger Moral).'}
        {' '}Offene Spieler übernimmt der Co-Trainer, wenn die Mannschaft in den Urlaub fliegt.
      </p>
      <div className="plan-groups">
        {PLAN_GROUPS.map((g) => (
          <label key={g.id} className="plan-group">
            <b>{g.name}</b>
            <select value={groupPlan(g.id)} onChange={(e) => e.target.value && setGroupPlan(g.id, e.target.value)}>
              <option value="">gemischt</option>
              {plansFor(g.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <table className="stats plans">
        <thead><tr><th>Pos</th><th>Spieler</th><th>Alter</th><th>Stärke</th><th>Sommerplan</th><th>Vorschlag</th><th>Umschulung</th></tr></thead>
        <tbody>
          {roster.map((p) => {
            const plan = planOf(world, p);
            const sug = suggestPlan(world, p);
            return (
              <tr key={p.id}>
                <td><span className={`pos pos-${p.position}`}>{p.position}</span></td>
                <td><PlayerName p={p} /></td>
                <td>{ageOn(p.birthDate, world.date)}</td>
                <td>{toDisplay(overall(p))}</td>
                <td>
                  <select value={plan.id} onChange={(e) => setPlan(p.id, e.target.value)} data-tip={plan.text}>
                    {plansFor(p).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </td>
                <td className="muted small">{sug.id === plan.id ? '✓' : <button className="linkbtn" onClick={() => setPlan(p.id, sug.id)} data-tip={sug.text}>{sug.name}</button>}</td>
                <td><RetrainCell p={p} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

/** Umschulung starten oder Fortschritt anzeigen */
export function RetrainCell({ p }: { p: Player }) {
  const { world, startRetrain, cancelRetrain } = useStore();
  if (p.position === 'G') return <span className="muted small">–</span>;
  if (p.retrain) {
    const left = retrainMonthsLeft(world, p);
    return (
      <span className="retrain" data-tip={`Umschulung auf ${p.retrain.to} seit ${p.retrain.since}: noch etwa ${left} ${left === 1 ? 'Monat' : 'Monate'} (Sommer zählt dreifach). Stärke dort danach ≈ ${toDisplay(overallAt(p, p.retrain.to))}.`}>
        <span className="small">→ {p.retrain.to}</span>
        <span className="retrain-bar"><i style={{ width: `${Math.round(p.retrain.progress * 100)}%` }} /></span>
        <button className="linkbtn small" onClick={() => cancelRetrain(p.id)}>abbrechen</button>
      </span>
    );
  }
  const opts = retrainOptions(p);
  return (
    <select value="" onChange={(e) => e.target.value && startRetrain(p.id, e.target.value as Position)} className="small">
      <option value="">–</option>
      {opts.map((o) => {
        const months = Math.ceil(1 / retrainPace(world, p, o.to));
        return <option key={o.to} value={o.to}>{o.to} · {o.label} · ≈{months} Mon. · Stärke {toDisplay(overallAt(p, o.to))}</option>;
      })}
    </select>
  );
}
