import { euro } from '../labels.ts';

/** Zeile eines Gehaltsbudgets: Ausgaben gegen Budget mit Balken */
export function BudgetRow({ label, hint, used, budget }: { label: string; hint?: string; used: number; budget: number }) {
  const share = budget > 0 ? used / budget : used > 0 ? 2 : 0;
  return (
    <div>
      <div className="row-between small"><span data-tip={hint}>{label}</span><b>{euro(used)} / {euro(budget)}</b></div>
      <div className="meter"><div className={share > 1 ? 'over' : ''} style={{ width: `${Math.min(100, share * 100)}%` }} /></div>
    </div>
  );
}
