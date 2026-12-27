import { useState } from 'react';
import { backerOptions, hasPatron, patronMoodLabel, patronWealthLabel, BACKER } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';

/** Geldgeber je Vereinstyp: Mäzen, Konzern, Spendenaufruf, toleranter Vorstand */
export function BackerCard() {
  const { world, club, askBacker } = useStore();
  const [ask, setAsk] = useState<number | null>(null);
  if (!club) return null;
  const opts = backerOptions(world, club);
  const b = club.backer;
  const relief = b.relief?.season === world.season ? b.relief.amount : 0;
  const tolerant = club.profile === 'development' || club.profile === 'promoted';
  return (
    <section className="card backers" data-tour="backers">
      <h3>Geldgeber</h3>
      {club.profile === 'patron' && (
        <p className="small">
          {hasPatron(club)
            ? <>Der Mäzen – ein <b>{patronWealthLabel(club)}</b> – ist <b>{patronMoodLabel(b.mood)}</b> {relief > 0 && <>und hat zu Saisonbeginn <b>{euro(relief)}</b> gegeben, um euer Minus auszugleichen{b.grant > 0 ? <>. Dazu kommen in dieser Saison <b>{euro(b.grant)}</b> (stecken schon im Etat).</> : '.'}</>}
              {!relief && (b.grant > 0 ? <>und gibt in dieser Saison <b>{euro(b.grant)}</b> dazu (steckt schon im Etat).</> : <>und gibt in dieser Saison nichts dazu.</>)} Fürs Saisonziel springt er erst ein, wenn es sonst deutlich sinken müsste. Seine Laune folgt dem Vertrauen des Vorstands; fällt sie unter {BACKER.PATRON_QUIT_BELOW}, steigt er aus.{b.mood < BACKER.PATRON_QUIT_BELOW && <> <b>Jede weitere Bitte wäre jetzt die letzte.</b></>}</>
            : <>Der Mäzen hat sich zurückgezogen – es gibt keinen festen Zuschuss mehr.</>}
        </p>
      )}
      {club.profile === 'corporate' && <p className="small">Der Konzern im Rücken hilft in der Not – der Vorstand sieht das aber als Schwäche.</p>}
      {club.profile === 'tradition' && <p className="small">Ein Traditionsverein kann in der Not auf seine Fans zählen.</p>}
      {tolerant && <p className="small">Ein {club.profile === 'promoted' ? 'Aufsteiger' : 'Ausbildungsverein'} hat einen geduldigen Vorstand: Schulden kosten nur halb so viel Vertrauen. Einen Geldgeber für die Not gibt es nicht.</p>}
      {opts.map((o) => (
        <div key={o.action} className="backer-opt">
          <div className="row-between">
            <b>{o.label}</b>
            {o.action === 'patron' ? (
              <span className="backer-ask">
                <input type="number" min={10} step={10} value={Math.round((ask ?? o.amount) / 1000)} disabled={!o.available}
                  onChange={(e) => setAsk(Math.max(10, Number(e.target.value) || 0) * 1000)} aria-label="Betrag in Tausend Euro" data-tip="Betrag in Tausend Euro" /> T€
                <button className="btn" disabled={!o.available} onClick={() => { askBacker(o.action, ask ?? o.amount); setAsk(null); }} data-tip={o.reason ?? o.text}>Bitten</button>
              </span>
            ) : (
              <button className="btn" disabled={!o.available} onClick={() => askBacker(o.action)} data-tip={o.reason ?? o.text}>
                {o.action === 'donation' ? `ca. ${euro(o.amount)}` : euro(o.amount)}
              </button>
            )}
          </div>
          <p className="muted small">{o.reason ? `${o.reason} ` : ''}{o.text}</p>
        </div>
      ))}
    </section>
  );
}
