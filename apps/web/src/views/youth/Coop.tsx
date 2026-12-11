/**
 * Nachwuchs › Kooperation (K-18 Stufe 2): Partner nach unten und oben, Angebote, Förderspieler abgeben und zurückrufen.
 * Regeln in `core/coop.ts`; Texte ohne Engine-Zahlen.
 */
import { useState } from 'react';
import type { CoopIce, CoopTerms, Player } from '@ehm/schema';
import {
  coopDown, coopUp, coopWindowOpen, partnerProblem, loanedOut, loanedIn, loanEligible, loanProblem, recallProblem, recallFreeUntil, rosterOf,
  levelOfClub, nextLeagueOf, leagueOfClub, overall, toDisplay, formatDate, seasonLabel, k18, K18, DEV,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, ClubName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';

const ICE: Record<CoopIce, string> = { none: 'keine Zusage', regular: 'Stammspieler', top: 'mindestens zweite Reihe' };
const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
const disp = (p: Player) => toDisplay(overall(p));

export function CoopPage() {
  const { world, club } = useStore();
  if (!club) return null;
  if (!k18('COOP')) return <section className="card"><p className="muted">Kooperationen sind in diesem Spiel abgeschaltet.</p></section>;
  return (
    <div className="stack">
      <section className="card" data-tour="coop-info">
        <Scene img="youth/tab-akademie" className="card-scene" />
        <p className="small">Mit einem Kooperationspartner eine oder zwei Ligen tiefer bekommen eure jungen Deutschen Eiszeit, statt auf der Tribüne zu sitzen. Förderspieler bleiben bei euch unter Vertrag, spielen und trainieren aber beim Partner; der Partner zahlt die Hälfte dessen, was der Spieler in seiner Liga verdienen würde – den Rest ihr. Abgeschlossen wird in der Sommerpause für die nächste Saison.</p>
      </section>
      <Offers />
      <Down />
      <Up />
    </div>
  );
}

function Offers() {
  const { world, club, answerCoop } = useStore();
  const offers = club?.coopOffers ?? [];
  if (!club || !offers.length) return null;
  return (
    <section className="card" data-tour="coop-offers">
      <h3 className="card-title">Angebote an euch</h3>
      <ul className="plain">
        {offers.map((o) => (
          <li key={o.id} className="row-between">
            <span><ClubName c={world.clubs.find((c) => c.id === o.fromId)!} /> · {o.minCount} Förderspieler ab Stärke {fmt1(o.minStrength)} · {o.years} {o.years === 1 ? 'Saison' : 'Saisons'} · Eiszeit: {ICE[o.ice]} <small className="muted">bis {formatDate(o.until)}</small></span>
            <span><button className="btn small" onClick={() => answerCoop(o.id, true)}>Annehmen</button> <button className="btn small ghost" onClick={() => answerCoop(o.id, false)}>Ablehnen</button></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Down() {
  const { world, club, offerCoop, sendOnLoan, recallLoan } = useStore();
  const [partner, setPartner] = useState('');
  const [t, setT] = useState<CoopTerms>({ years: 2, minCount: 2, minStrength: 8, ice: 'none' });
  if (!club) return null;
  const now = coopDown(world, club.id);
  const next = club.coop && club.coop.fromSeason > world.season ? club.coop : null;
  const open = coopWindowOpen(world);
  const choices = open ? world.clubs.filter((c) => c.matchplan && !partnerProblem(world, club.id, c.id)) : [];
  const out = loanedOut(world, club.id);
  const eligible = now ? rosterOf(world, club.id).filter((p) => !p.loan && loanEligible(world, p, club.id)).sort((a, b) => overall(b) - overall(a)) : [];
  const cap = now ? DEV.LEVEL_CAP[levelOfClub(world, now.partnerId)] : undefined;
  return (
    <section className="card" data-tour="coop-down">
      <h3 className="card-title">Partner nach unten</h3>
      {now ? (
        <p className="small">
          <ClubName c={world.clubs.find((c) => c.id === now.partnerId)!} /> bis {seasonLabel(now.untilSeason)} · zugesagt: {now.minCount} Förderspieler ab Stärke {fmt1(now.minStrength)}, Eiszeit: {ICE[now.ice]}.
          {' '}Diese Saison geschickt: {now.sentIds.length} von {now.minCount}{now.sentIds.length < now.minCount ? ' – sonst endet die Kooperation zum Saisonwechsel' : ''}.
          {now.strikes > 0 && <span className="neg"> Eiszeit-Zusage {now.strikes}× gebrochen.</span>}
          {' '}Zurückrufen frei bis {formatDate(recallFreeUntil(world, club.id, now.partnerId))}.
        </p>
      ) : <p className="muted small">In dieser Saison habt ihr keinen Partner nach unten.</p>}
      {next && <p className="small">Ab {seasonLabel(next.fromSeason)}: <ClubName c={world.clubs.find((c) => c.id === next.partnerId)!} /> ({next.minCount} Förderspieler ab Stärke {fmt1(next.minStrength)}, {next.years} {next.years === 1 ? 'Saison' : 'Saisons'}, Eiszeit: {ICE[next.ice]}).</p>}
      {now && (
        <div className="scroll-x" data-tour="coop-players"><table className="stats">
          <thead><tr><th>Spieler</th><th>Stärke</th><th>Status</th><th /></tr></thead>
          <tbody>
            {out.map((p) => {
              const why = recallProblem(world, p);
              const near = cap !== undefined && overall(p) >= cap - 5;
              return (
                <tr key={p.id}>
                  <td><PlayerName p={p} pos /></td><td>{fmt1(disp(p))}</td>
                  <td className="small">beim Partner{p.loan!.recallOn ? ` · zurück am ${formatDate(p.loan!.recallOn)}` : ''}{near && <span className="tag" data-tip="Er ist bald zu stark für die Partnerliga – dort entwickelt er sich dann kaum noch">bald zu stark</span>}</td>
                  <td>{!p.loan!.recallOn && <button className="btn small" disabled={!!why} data-tip={why ?? 'Kommt nach dem Vorlauf zurück'} onClick={() => recallLoan(p.id)}>Zurückrufen</button>}</td>
                </tr>
              );
            })}
            {eligible.map((p) => {
              const why = loanProblem(world, club.id, p);
              return (
                <tr key={p.id}>
                  <td><PlayerName p={p} pos /></td><td>{fmt1(disp(p))}</td><td className="small muted">bei euch</td>
                  <td><button className="btn small" disabled={!!why} data-tip={why ?? 'Spielt ab sofort beim Partner'} onClick={() => sendOnLoan(p.id)}>Abgeben</button></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      )}
      {open && !next && (
        <div className="stack" data-tour="coop-offer">
          <h4>Kooperation für {seasonLabel(world.season + 1)} anbieten</h4>
          {!choices.length ? <p className="muted small">Kein freier Partner eine oder zwei Ligen tiefer.</p> : (
            <>
              <label className="small">Partner <select className="select" value={partner} onChange={(e) => setPartner(e.target.value)}>
                <option value="">– wählen –</option>
                {choices.map((c) => <option key={c.id} value={c.id}>{c.name} ({nextLeagueOf(world, c.id).name})</option>)}
              </select></label>
              <label className="small">Laufzeit <select className="select" value={t.years} onChange={(e) => setT({ ...t, years: Number(e.target.value) })}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'Saison' : 'Saisons'}</option>)}</select></label>
              <label className="small">Mindestzahl <select className="select" value={t.minCount} onChange={(e) => setT({ ...t, minCount: Number(e.target.value) })}>{Array.from({ length: K18.COOP_MAX }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
              <label className="small">Mindeststärke <input className="input" type="number" min={5} max={14} step={0.5} value={t.minStrength} onChange={(e) => setT({ ...t, minStrength: Number(e.target.value) })} /></label>
              <label className="small">Eiszeit-Zusage <select className="select" value={t.ice} onChange={(e) => setT({ ...t, ice: e.target.value as CoopIce })}>{(Object.keys(ICE) as CoopIce[]).map((k) => <option key={k} value={k}>{ICE[k]}</option>)}</select></label>
              <button className="btn" disabled={!partner} onClick={() => offerCoop(partner, t)}>Anbieten</button>
              <p className="muted small">Je stärker die zugesagten Spieler und je weniger Eiszeit ihr verlangt, desto eher sagt ein Verein zu. Wer die Mindestzahl in einer Saison nicht schickt, verliert den Partner zum Saisonwechsel.</p>
            </>
          )}
        </div>
      )}
      {!open && !now && !next && <p className="muted small">Angebote macht ihr in der Sommerpause vor dem Saisonwechsel.</p>}
    </section>
  );
}

function Up() {
  const { world, club } = useStore();
  if (!club) return null;
  const up = coopUp(world, club.id), upNext = coopUp(world, club.id, world.season + 1);
  const coop = up?.coop;
  const inc = loanedIn(world, club.id);
  if (!up && !upNext) return <section className="card" data-tour="coop-up"><h3 className="card-title">Partner nach oben</h3><p className="muted small">Kein Partner nach oben. Vereine aus höheren Ligen machen ihre Angebote in der Sommerpause.</p></section>;
  return (
    <section className="card" data-tour="coop-up">
      <h3 className="card-title">Partner nach oben</h3>
      {up && coop && <p className="small"><ClubName c={up} /> ({leagueOfClub(world, up.id).name}) · Eiszeit-Zusage: {ICE[coop.ice]}{coop.strikes ? <span className="neg"> · {coop.strikes}× gebrochen</span> : null}. Förderspieler zählen bei euch für die U23-Pflichtplätze, aber nicht für das Saisonziel.</p>}
      {upNext && upNext.id !== up?.id && <p className="small">Ab {seasonLabel(world.season + 1)}: <ClubName c={upNext} />.</p>}
      {inc.length > 0 && <ul className="plain">{inc.map((p) => <li key={p.id}><PlayerName p={p} pos /> <span className="muted small">{fmt1(disp(p))}{p.loan!.recallOn ? ` · wird zum ${formatDate(p.loan!.recallOn)} zurückgerufen` : ''}</span></li>)}</ul>}
    </section>
  );
}
