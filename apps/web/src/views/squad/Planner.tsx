import { useState } from 'react';
import type { Player } from '@ehm/schema';
import { overall, toDisplay, ageOn, marketInfo, contractCost, TARGET, formatDate, payrollOf, humanComp, rulesOfFor, humanClub } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Negotiation } from '../../components/Negotiation.tsx';
import { PlayerName, ClubName, useUi } from '../../ui.tsx';
import { RatingBadge } from '../../components/Badges.tsx';
import { euro, stageTone } from '../../labels.ts';
import { endsWithSeason, groupOf, leavesAfter, nextSeasonContract, planningStart } from '@ehm/core';
import { Searches } from './Searches.tsx';
import { BudgetRow } from '../../components/BudgetRow.tsx';

const group = groupOf;
const GROUP_LABEL = { F: 'Sturm', D: 'Verteidigung', G: 'Tor' } as const;

export function Planner() {
  const { world, club, clubById } = useStore();
  const [nego, setNego] = useState<Player | null>(null);
  const { openPlayer } = useUi();
  if (!club) return null;
  const season = world.season;
  const next = season + 1;
  const rules = humanClub(world) ? rulesOfFor(world, humanClub(world)!.id, season) : world.countries[0].rules;
  const all = world.players;
  const staying = all.filter((p) => p.contract?.clubId === club.id && !endsWithSeason(world, p) && !leavesAfter(world, p) && !(p.nextContract && p.nextContract.clubId !== club.id));
  const arriving = all.filter((p) => p.nextContract?.clubId === club.id && nextSeasonContract(world, p));
  const expiring = all.filter((p) => p.contract?.clubId === club.id && endsWithSeason(world, p) && !p.nextContract && !leavesAfter(world, p));
  const leaving = all.filter((p) => p.contract?.clubId === club.id && (leavesAfter(world, p) || (p.nextContract && p.nextContract.clubId !== club.id)));
  const nextRoster = [...staying, ...arriving];
  const imports = nextRoster.filter((p) => !p.nationalities.includes('DE')).length;
  const cost = staying.reduce((s, p) => s + contractCost(nextSeasonContract(world, p)!), 0) + arriving.reduce((s, p) => s + contractCost(nextSeasonContract(world, p)!), 0);
  const staff = payrollOf(world, club.id).staff;
  // K-22: Plan der kommenden Saison (ab Oktober), vorher die laufenden Budgets
  const plan = club.plan?.season === next ? club.plan : null;
  const f = club.finances, staffPlan = plan ? plan.money.staffCore + plan.money.staffExtra : f.staffBudget;
  const budget = { players: Math.round(((plan ? plan.frame : f.salaryBudget) - staffPlan) / 1000) * 1000, staff: staffPlan };
  const open = world.market.offers.filter((o) => o.clubId === club.id && o.status === 'open');
  const negotiationsOpen = world.date >= planningStart(season) || !!humanComp(world)?.finished;

  const row = (p: Player, extra: React.ReactNode, onClick?: () => void) => (
    <li key={p.id} onClick={onClick ?? (() => openPlayer(p.id))}>
      <span className={`pos pos-${p.position}`}>{p.position}</span>
      <div className="roster-main">
        <strong><PlayerName p={p} /></strong>
        <small className="muted">{ageOn(p.birthDate, world.date)} J · {extra}</small>
      </div>
      {p.contract?.clubId === club.id ? <RatingBadge p={p} /> : <span className="rating">{toDisplay(overall(p))}</span>}
    </li>
  );

  return (
    <div className="stack">
      <section data-tour="pl-summary" className="card">
        <h3>Kader {next}/{String(next + 1).slice(2)}</h3>
        <div className="kpis inner">
          {(['F', 'D', 'G'] as const).map((g) => {
            const n = nextRoster.filter((p) => group(p) === g).length;
            return <div key={g} className="kpi"><span>{GROUP_LABEL[g]}</span><strong className={n < TARGET[g] ? 'loss' : ''}>{n} / {TARGET[g]}</strong></div>;
          })}
          <div className="kpi"><span>Ausländerlizenzen</span><strong className={imports > rules.importSlotsRoster ? 'loss' : ''}>{imports} / {rules.importSlotsRoster}</strong></div>
        </div>
        <BudgetRow label="Spieler (gebunden)" used={cost} budget={budget.players} />
        <BudgetRow label="Staff (heute)" used={staff} budget={budget.staff} />
        <p className="muted small">{plan ? `Voraussichtliche Budgets ${next}/${String(next + 1).slice(2)}, Stand ${formatDate(plan.date)}. Endgültig stehen sie zum Saisonstart.` : 'Budgets der laufenden Saison. Die Planung für die nächste Saison steht im Oktober.'}</p>
        <p className="muted small">{negotiationsOpen ? 'Verhandlungsphase läuft – andere Vereine bieten auch für deine Spieler mit auslaufendem Vertrag.' : `Verhandlungen über Vorverträge starten am 1. November. Offene Angebote: ${open.length}.`}</p>
      </section>

      <Searches />

      <section data-tour="pl-expiring" className="card flush">
        <h3 className="card-title">Vertrag läuft aus ({expiring.length})</h3>
        <ul className="roster">
          {expiring.length === 0 && <li className="muted static">Keine.</li>}
          {expiring.sort((a, b) => overall(b) - overall(a)).map((p) => {
            const m = marketInfo(world, p, club.id);
            const others = m.interested - (m.myOffer ? 1 : 0);
            const extra = <>
              {m.myOffer ? <span className={`tag ${stageTone(m.tendency.code)}`}>Angebot läuft</span> : <span className="tag dim">kein Angebot</span>}
              {others > 0 && <span className="tag neg">{others} {others === 1 ? 'anderer Verein' : 'andere Vereine'}</span>}
              {m.final && <span className="tag mix" data-tip="Er verhandelt nur noch mit den besten Angeboten. Neue Vereine kommen nicht mehr dazu.">letzte Runde</span>}
              {m.decideBy && <span className="tag dim">bis {formatDate(m.decideBy)}</span>}
            </>;
            return row(p, extra, () => setNego(p));
          })}
        </ul>
        <p className="muted small pad">Antippen zum Verlängern. Eigene Spieler haben einen Loyalitätsbonus – gebrochene Versprechen schmälern ihn.</p>
      </section>

      <section data-tour="pl-new" className="card flush">
        <h3 className="card-title">Neuzugänge ({arriving.length})</h3>
        <ul className="roster">
          {arriving.length === 0 && <li className="muted static">Noch keine.</li>}
          {arriving.map((p) => row(p, <>{p.contract ? <>kommt von <ClubName c={clubById.get(p.contract.clubId)!} /></> : 'war vereinslos'} · {euro(p.nextContract!.salary)}</>))}
        </ul>
      </section>

      <section className="card flush">
        <h3 className="card-title">Abgänge ({leaving.length})</h3>
        <ul className="roster">
          {leaving.length === 0 && <li className="muted static">Keine.</li>}
          {leaving.map((p) => row(p, leavesAfter(world, p) ? (p.leaving?.why === 'abroad' ? 'geht im Sommer in eine stärkere Liga' : 'hört nach dieser Saison auf') : <>wechselt zu <ClubName c={clubById.get(p.nextContract!.clubId)!} full /></>))}
        </ul>
      </section>

      <section data-tour="pl-contracted" className="card flush">
        <h3 className="card-title">Unter Vertrag ({staying.length})</h3>
        <ul className="roster">
          {staying.sort((a, b) => overall(b) - overall(a)).map((p) => row(p, <>bis {p.contract!.untilSeason + 1} · {euro(p.contract!.salary)}</>))}
        </ul>
      </section>

      {nego && <Negotiation player={nego} onClose={() => setNego(null)} />}
    </div>
  );
}
