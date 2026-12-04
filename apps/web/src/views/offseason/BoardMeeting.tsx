import { boardPackages, GOALS, GOAL_TEXT, BOARD, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';

/** Vorstandssitzung: Pakete Gehaltsrahmen gegen Ziel, Nachverhandeln, Ultimatum, Urlaub */
export function BoardMeeting() {
  const { world, club, choosePackage, negotiateBoard, setVacation } = useStore();
  const b = summerOf(world, club?.id).board;
  if (!club || !b) return null;
  const pkgs = boardPackages(world, club.id);
  const base = club.seasonGoal ?? 'survival';
  const goalAfter = (shift: number) => GOALS[Math.max(0, Math.min(GOALS.length - 1, GOALS.indexOf(base) + shift))];
  return (
    <section data-tour="so-board" className="card board-meeting">
      {b.ultimatum && <Scene img="summer/ultimatum" className="card-scene" />}
      <h3>Vorstandssitzung</h3>
      {b.ultimatum && (
        <div className="alert small"><b>Ultimatum:</b> Der Vorstand gibt dir noch eine Saison. Wird das Saisonziel verfehlt, ist Schluss.</div>
      )}
      <p className="muted small">Der Vorstand legt seine Pakete für die neue Saison auf den Tisch. Das endgültige Ziel richtet sich nach der Kaderstärke zum Saisonwechsel – das Paket verschiebt es um eine Stufe. {club.boardConfidence < BOARD.AMBITION_FROM && `Mehr Geld gibt es erst ab ${BOARD.AMBITION_FROM} % Vertrauen.`}</p>
      <div className="pkg-grid">
        {pkgs.map((p) => {
          const on = b.pkg === p.id;
          return (
            <button key={p.id} className={`pkg ${on ? 'on' : ''}`} disabled={b.negotiated !== 'no' && !on} onClick={() => choosePackage(p.id)}>
              <b>{p.label}</b>
              <span className="small">{p.text}</span>
              <span className="small">Gehaltsrahmen {p.salaryFactor === 1 ? 'wie geplant' : `${p.salaryFactor > 1 ? '+' : '−'}${Math.round(Math.abs(p.salaryFactor - 1) * 100)} %`}{p.grantShare ? ` · Zuschuss ca. ${euro(Math.round((club.finances.salaryBudget * p.grantShare) / 10_000) * 10_000)}` : ''}</span>
              <span className="small">Ziel {p.goalShift > 0 ? 'eine Stufe höher' : p.goalShift < 0 ? 'eine Stufe tiefer' : 'nach Kaderstärke'} <span className="muted">(heute: {GOAL_TEXT[goalAfter(p.goalShift)]})</span></span>
            </button>
          );
        })}
      </div>
      {b.pkg && b.negotiated === 'no' && (
        <div className="st-row small">
          <span>Mehr herausholen? Ein Versuch – klappt eher bei hohem Vertrauen und mit einem guten Geschäftsführer, sonst kostet es Vertrauen.</span>
          <button className="btn small" onClick={negotiateBoard}>Nachverhandeln: 5 % mehr</button>
        </div>
      )}
      {b.outcome && <p className={`talk-outcome tone-${b.negotiated === 'won' ? 'good' : 'bad'}`}>{b.outcome}</p>}

      <h3>Urlaub</h3>
      <div className="pkg-grid two">
        <button className={`pkg ${b.vacation === 'rest' ? 'on' : ''}`} onClick={() => setVacation('rest')}>
          <Scene img="summer/urlaub" className="pkg-img" />
          <b>Abschalten lassen</b>
          <span className="small">Die Spieler bekommen echten Urlaub – Moral +{BOARD.REST_MORALE} zum Saisonstart.</span>
        </button>
        <button className={`pkg ${b.vacation === 'plans' ? 'on' : ''}`} onClick={() => setVacation('plans')}>
          <Scene img="summer/sommertraining" className="pkg-img" />
          <b>Sommerpläne mitgeben</b>
          <span className="small">Individuelle Pläne für den Urlaub – Sommerentwicklung +{Math.round((BOARD.PLANS_DEV - 1) * 100)} %, Moral {BOARD.PLANS_MORALE.toString().replace('.', ',')}.</span>
        </button>
      </div>
      <p className="muted small">Offene Entscheidungen trifft der Vorstand beim Weiterklicken (Kontinuität, Urlaub).</p>
    </section>
  );
}
