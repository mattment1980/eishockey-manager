import { boardPackages, GOALS, goalName, BOARD, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';

/** Vorstandssitzung: Pakete Gehaltsrahmen gegen Ziel, Nachverhandeln, Ultimatum, Urlaub */
export function BoardMeeting() {
  const { world, club, choosePackage, negotiateBoard } = useStore();
  const b = summerOf(world, club?.id).board;
  if (!club || !b) return null;
  const pkgs = boardPackages(world, club.id);
  const base = club.seasonGoal ?? 'survival';
  const goalAfter = (shift: number) => GOALS[Math.max(0, Math.min(GOALS.length - 1, GOALS.indexOf(base) + shift))];
  // K-22: voraussichtliche Budgets der neuen Saison; das Paket verändert das Spielerbudget, der Staff bleibt
  const plan = club.plan?.season === world.season + 1 ? club.plan : null;
  const staff = plan ? plan.money.staffCore + plan.money.staffExtra : 0;
  const round = (v: number) => Math.round(v / 10_000) * 10_000;
  return (
    <section data-tour="so-board" className="card board-meeting">
      {b.ultimatum && <Scene img="summer/ultimatum" className="card-scene" />}
      <h3>Vorstandssitzung</h3>
      {b.ultimatum && (
        <div className="alert small"><b>Ultimatum:</b> Der Vorstand gibt dir noch eine Saison. Wird das Saisonziel verfehlt, ist Schluss.</div>
      )}
      <p className="muted small">Der Vorstand legt seine Pakete für die neue Saison auf den Tisch. Das endgültige Ziel steht Ende August fest: vor allem nach der Kaderstärke, dazu nach Anspruch und Geld des Vereins – das Paket kann es um eine Stufe verschieben. Die Fans messen dich weiter am Ziel ohne dieses Paket. {club.boardConfidence < BOARD.AMBITION_FROM && `Mehr Geld gibt es erst ab ${BOARD.AMBITION_FROM} % Vertrauen.`}</p>
      {plan?.announced && <p className="small"><b>Planziel des Vorstands: {goalName(world, club.id, plan.announced)}</b> – nach Anspruch, Geld und heutigem Kader. Reicht dein Kader Ende August nur für ein niedrigeres Ziel, kostet das Vertrauen.</p>}
      {club.dynasty && <p className="small"><b>Dynastie:</b> Nach {club.dynasty.titles} {club.dynasty.titles === 1 ? 'Titel' : 'Titeln'} verlangt der Vorstand jedes Jahr den Titel. Bleibt er aus, kostet das Vertrauen; verpasst ihr das Finale, ist die Dynastie vorbei.</p>}
      <div className="pkg-grid">
        {pkgs.map((p) => {
          const on = b.pkg === p.id;
          return (
            <button key={p.id} className={`pkg ${on ? 'on' : ''}`} disabled={b.negotiated !== 'no' && !on} onClick={() => choosePackage(p.id)}>
              <b>{p.label}</b>
              <span className="small">{p.text}</span>
              <span className="small">Gehaltsrahmen {p.salaryFactor === 1 ? 'wie geplant' : `${p.salaryFactor > 1 ? '+' : '−'}${Math.round(Math.abs(p.salaryFactor - 1) * 100)} %`}{p.grantShare ? ` · Zuschuss ca. ${euro(Math.round((club.finances.salaryBudget * p.grantShare) / 10_000) * 10_000)}` : ''}</span>
              {plan && <span className="small">Spieler {euro(round(plan.frame * p.salaryFactor - staff))} · Staff {euro(round(staff))} <span className="muted">(voraussichtlich)</span></span>}
              <span className="small">Ziel {p.goalShift > 0 ? 'eine Stufe höher' : p.goalShift < 0 ? 'eine Stufe tiefer' : 'nach Plan'} <span className="muted">(heute: {goalName(world, club.id, goalAfter(p.goalShift))})</span></span>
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

      <p className="muted small">Offene Entscheidungen trifft der Vorstand beim Weiterklicken (Kontinuität).</p>
    </section>
  );
}
