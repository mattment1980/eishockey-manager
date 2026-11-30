import { useState } from 'react';
import { restructureStatus, terminationCandidates, terminationChance, contractCost, marketSalary, ageOn } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { euro } from '../../labels.ts';

/**
 * Sanierungsfall (Schulden-Stufe 4): Gehälter der neuen Saison unter das Ziel senken – Spielern eine kostenlose
 * Vertragsauflösung wegen drohender Insolvenz anbieten, Lücken mit Talenten füllen. Sonst Zwangsabstieg bzw. Insolvenz.
 */
export function Restructuring() {
  const { world, club, offerTermination } = useStore();
  const [msg, setMsg] = useState<string[]>([]);
  if (!club) return null;
  const st = restructureStatus(world, club.id);
  if (!st) return null;
  const cands = terminationCandidates(world, club.id)
    .map((p) => ({ p, cost: contractCost(p.contract!), chance: terminationChance(world, p), market: marketSalary(world, p) }))
    .sort((a, b) => b.cost - a.cost);
  const pct = Math.min(100, (st.target / Math.max(1, st.payroll)) * 100);
  const chanceLabel = (c: number) => (c >= 0.65 ? 'wahrscheinlich' : c >= 0.35 ? 'offen' : 'unwahrscheinlich');
  return (
    <section className={`card restructuring ${st.ok ? 'ok' : ''}`} data-tour="restructuring">
      <h3>Sanierungsfall</h3>
      <p className="small">Der Verein steht tief im Minus. Bis zum Saisonwechsel müssen die Gehälter der neuen Saison unter <b>{euro(st.target)}</b> sinken – sonst gibt es keine Lizenz für die bisherige Liga (Zwangsabstieg, in der untersten Profiliga Insolvenz).</p>
      <div className="row-between small"><span>Gehälter neue Saison</span><b className={st.ok ? 'win' : 'loss'}>{euro(st.payroll)}</b></div>
      <div className="row-between small"><span>Sanierungsziel</span><b>{euro(st.target)}</b></div>
      <div className="meter big"><div className={st.ok ? '' : 'over'} style={{ width: `${pct}%` }} /></div>
      <p className={`small ${st.ok ? 'win' : 'loss'}`}>{st.ok ? 'Ziel erreicht – die Lizenz ist gesichert.' : `Es fehlen noch ${euro(st.gap)}.`}</p>
      {msg.length > 0 && <ul className="plain small restr-log">{msg.map((m, i) => <li key={i}>{m}</li>)}</ul>}
      {!st.ok && (
        <>
          <p className="muted small">Kostenlose Vertragsauflösung wegen drohender Insolvenz: keine Abfindung. Der Spieler stimmt eher zu, wenn er woanders ähnlich verdienen kann; Ältere bleiben lieber. Jeder Spieler kann einmal gefragt werden. Lücken füllst du mit Talenten (Talenteabend) oder günstigen vereinslosen Spielern.</p>
          <table className="stats">
            <thead><tr><th>Spieler</th><th>Kosten/Saison</th><th>Marktgehalt</th><th>Zusage</th><th /></tr></thead>
            <tbody>
              {cands.map(({ p, cost, chance, market }) => (
                <tr key={p.id}>
                  <td><PlayerName p={p} /> <span className="muted small">{p.position} · {ageOn(p.birthDate, world.date)}</span></td>
                  <td>{euro(cost)}</td><td>{euro(market)}</td><td className="small">{chanceLabel(chance)}</td>
                  <td><button className="btn small" onClick={() => setMsg((m) => [offerTermination(p.id), ...m])}>Auflösung anbieten</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
