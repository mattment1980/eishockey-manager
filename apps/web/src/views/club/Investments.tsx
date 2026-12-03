import { INVEST, INVEST_LABEL, youthPerSeason, marketingPerSeason, type InvestLevel } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';

const LEVELS: InvestLevel[] = ['low', 'normal', 'high'];

/** Investitionen in Nachwuchs und Marketing (Stufe wählen; Kosten laufen monatlich) */
export function InvestmentsCard() {
  const { club, world, setInvestment } = useStore();
  if (!club) return null;
  const inv = club.investments;
  const areas = [
    { key: 'marketing' as const, label: 'Marketing & Fanbetreuung', cost: (l: InvestLevel) => marketingPerSeason({ ...club, investments: { ...inv, marketing: l } }),
      effect: (l: InvestLevel) => (INVEST.MARKETING_LOYALTY[l] > 0 ? 'Fans werden treuer (Zuschauer, Ansehen bei Sponsoren)' : INVEST.MARKETING_LOYALTY[l] < 0 ? 'Fans verlieren etwas an Bindung' : 'Fanbindung wie bisher') },
  ];
  return (
    <section className="card investments" data-tour="investments">
      <h3>Investitionen</h3>
      {areas.map((a) => (
        <div key={a.key} className="inv-row">
          <div className="row-between"><b>{a.label}</b><span className="small">{euro(Math.round(a.cost(inv[a.key]) / 1000) * 1000)} / Saison</span></div>
          <div className="tabs">
            {LEVELS.map((l) => <button key={l} className={inv[a.key] === l ? 'on' : ''} onClick={() => setInvestment(a.key, l)}>{INVEST_LABEL[l]}</button>)}
          </div>
          <p className="muted small">{a.effect(inv[a.key])}</p>
        </div>
      ))}
      <div className="row-between small"><span>Nachwuchs (Akademie, Reiter Nachwuchs)</span><b>{euro(Math.round(youthPerSeason(club, world.season) / 1000) * 1000)} / Saison</b></div>
      <p className="muted small">Die Kosten laufen monatlich und stehen in der Saisonkalkulation. Marketing wirkt beim Saisonwechsel.</p>
    </section>
  );
}
