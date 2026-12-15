import { useMemo } from 'react';
import type { Player } from '@ehm/schema';
import { teamClimate, climateIssues, captainOf, unitChemistry, hasTrait, injuryStatus, injuryLabel, prognosisText, daysBetween, addDays } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, useUi } from '../../ui.tsx';
import { FamiliaritySummary } from '../lineup/Tactics.tsx';
import { TRAIT_LABEL } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';
import { CabinMap } from '../../components/CabinMap.tsx';
import { InjuryWays } from '../../components/Load.tsx';
import { CALM_LABEL, cabinMood, calmOf, p12On, p25On } from '@ehm/core';

export const chemLabel = (c: number) => (c >= 75 ? 'eingespielt' : c >= 58 ? 'gut' : c >= 42 ? 'neutral' : c >= 28 ? 'holprig' : 'Reibung');
export const chemClass = (c: number) => (c >= 58 ? 'top' : c < 42 ? 'low' : '');
export const chemTip = (c: number) => `Eingespieltheit der Reihe ${Math.round(c)}/100 (${chemLabel(c)}): wächst mit gemeinsamen Spielen und im Trainingslager, Charaktere können helfen oder stören. Wirkung ${((c - 50) / 50 * 3).toFixed(1).replace('.', ',')} %.`;
const moodLabel = (m: number) => (m >= 75 ? 'Euphorisch' : m >= 62 ? 'Gut' : m >= 48 ? 'Okay' : m >= 35 ? 'Gereizt' : 'Unzufrieden');

/** Lazarett: Verletzte und Angeschlagene mit Schonen/Einsetzen (vorher Kachel „Kabine“ in der Woche, T-15) */
function Infirmary() {
  const { world, club, players, setInjuryPlay } = useStore();
  if (!club?.matchplan) return null;
  const date = world.date;
  const hurt = players.filter((p) => injuryStatus(p, date) !== 'fit').sort((a, b) => (a.injury!.out < b.injury!.out ? -1 : 1));
  const plan = club.matchplan;
  const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
  const back = players.filter((p) => !p.injury && !dressed.has(p.id) && p.injuries.length > 0 && daysBetween(addDays(p.injuries.at(-1)!.date, p.injuries.at(-1)!.days), date) <= 10);
  return (
    <section data-tour="lk-injuries" className={`card${hurt.length ? ' tile hurt' : ''}`}>
      <h3>Lazarett</h3>
      {hurt.length === 0 ? <div className="empty-state"><Scene img="ui/leer-lazarett" /><p className="small muted">Lazarett leer – alle fit.</p></div> : (
        <ul className="mini-injuries">
          {hurt.map((p) => {
            const st = injuryStatus(p, date);
            const inj = p.injury!;
            return (
              <li key={p.id} className={`${st}${p25On() ? ' ways' : ''}`}>
                <span><PlayerName p={p} /> <span className="muted small">{injuryLabel(inj.kind)} · {prognosisText(inj, date)}</span></span>
                {p25On() ? <InjuryWays p={p} /> : (
                  <span className="segmented small-seg inj-toggle" data-tip="Angeschlagen spielen: spürbar weniger Leistung und ein Rückfallrisiko. Ausfälle ersetzt der Co-Trainer automatisch.">
                    <button className={!inj.play ? 'on' : ''} onClick={() => setInjuryPlay(p.id, false)}>Schonen</button>
                    <button className={inj.play ? 'on' : ''} onClick={() => setInjuryPlay(p.id, true)}>{st === 'knock' ? 'Einsetzen' : 'Früh'}</button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {back.length > 0 && <p className="small">Wieder fit, nicht aufgestellt: {back.map((p, i) => <span key={p.id}>{i > 0 && ', '}<PlayerName p={p} /></span>)}</p>}
    </section>
  );
}

/** Kabine: Lazarett, Teamklima, Moral, Reihenchemie und Konflikte */
export function Locker() {
  const { world, club, players, byId } = useStore();
  const { openPlayer } = useUi();
  const setSheet = (p: Player) => openPlayer(p.id);
  const plan = club?.matchplan;
  const data = useMemo(() => {
    if (!club || !plan) return null;
    return {
      climate: teamClimate(world, club.id),
      issues: climateIssues(world, club.id),
      captain: captainOf(world, club),
      lines: plan.forwardLines.map((l) => unitChemistry(world, l, byId)),
      pairs: plan.defensePairs.map((l) => unitChemistry(world, l, byId)),
    };
  }, [world, club, plan, byId]);
  if (!club || !plan || !data) return null;
  const sorted = [...players].sort((a, b) => a.condition.morale - b.condition.morale);
  const personality = players.filter((p) => p.traits.some((t) => t.strength >= 50 && ['leader', 'diva', 'egoist', 'freigeist', 'hitzkopf', 'kabinenclown', 'teamplayer'].includes(t.id)));
  const unit = (ids: string[]) => ids.map((id, i) => { const p = byId.get(id); return <span key={id}>{i > 0 ? ' – ' : ''}{p ? <PlayerName p={p} /> : '?'}</span>; });

  return (
    <div className="stack">
      {p12On() && (
        <section data-tour="lk-map" className="card cmap-card">
          <div className="row-between"><h3>Kabine</h3><span className="small">Ruhe im Verein <b>{CALM_LABEL(calmOf(world, club.id))}</b> · Kabine <b>{CALM_LABEL(cabinMood(world, club.id))}</b> · Kapitän {data.captain ? <PlayerName p={data.captain} /> : '–'}</span></div>
          <CabinMap world={world} clubId={club.id} />
        </section>
      )}
      <Infirmary />
      {!p12On() && <section data-tour="lk-climate" className="card">
        <div className="row-between"><h3>Teamklima</h3><b className="rating">{data.climate}</b></div>
        <div className="meter big"><div style={{ width: `${data.climate}%` }} /></div>
        <p className="muted small">{moodLabel(data.climate)} · Kapitän: {data.captain ? <PlayerName p={data.captain} full /> : '–'}{plan.captain ? '' : ' (automatisch)'}</p>
      </section>}

      {data.issues.length > 0 && (
        <section data-tour="lk-hints" className="card">
          <h3>Hinweise</h3>
          <ul className="plain">{data.issues.map((i, k) => <li key={k} className={i.level === 'bad' ? 'neg small' : 'small'}>{i.level === 'bad' ? '⚠ ' : '• '}{i.text}</li>)}</ul>
        </section>
      )}

      <section data-tour="lk-chem" className="card">
        <h3>Reihen-Eingespieltheit (Chemie)</h3>
        <ul className="plain">
          {plan.forwardLines.map((l, i) => (
            <li key={`f${i}`} className="row-between small"><span>{i + 1}. Sturm · {unit(l)}</span><span className={`chip ${chemClass(data.lines[i])}`} data-tip={chemTip(data.lines[i])}>{chemLabel(data.lines[i])}</span></li>
          ))}
          {plan.defensePairs.map((l, i) => (
            <li key={`d${i}`} className="row-between small"><span>{i + 1}. Verteidigung · {unit(l)}</span><span className={`chip ${chemClass(data.pairs[i])}`} data-tip={chemTip(data.pairs[i])}>{chemLabel(data.pairs[i])}</span></li>
          ))}
        </ul>
        <p className="muted small">Die Eingespieltheit einer Reihe wächst mit jedem gemeinsamen Spiel und im Trainingslager, verblasst bei Trennung und hängt von den Charakteren ab. Eingespielte Reihen spielen etwas besser, Reibung kostet entsprechend.</p>
      </section>

      <section data-tour="lk-morale" className="card">
        <h3>Moral</h3>
        <ul className="plain">
          {sorted.map((p) => (
            <li key={p.id} className="row-between small" onClick={() => setSheet(p)}>
              <span><PlayerName p={p} /> <span className="muted">· {p.position}</span></span>
              <span className="row-gap"><span className="muted">{moodLabel(p.condition.morale)}</span>
                <span className="meter" style={{ width: 70, display: 'inline-block' }}><div style={{ width: `${p.condition.morale}%`, background: p.condition.morale < 40 ? 'var(--goal)' : undefined }} /></span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section data-tour="lk-chars" className="card">
        <h3>Charaktere</h3>
        <ul className="plain">
          {personality.map((p) => (
            <li key={p.id} className="row-between small" onClick={() => setSheet(p)}>
              <span><PlayerName p={p} /></span>
              <span>{p.traits.filter((t) => t.strength >= 50).map((t) => <span key={t.id} data-tip={TRAIT_LABEL[t.id].text} className={`chip ${TRAIT_LABEL[t.id].tone === 'pos' ? 'top' : TRAIT_LABEL[t.id].tone === 'neg' ? 'low' : ''}`}>{TRAIT_LABEL[t.id].name}</span>)}</span>
            </li>
          ))}
        </ul>
        <p className="muted small">{personality.some((p) => hasTrait(p, 'diva')) ? 'Diven reagieren empfindlich auf Tribüne und wenig Eiszeit. ' : ''}Leader pushen ihre Reihe bei Rückstand im letzten Drittel und in den Playoffs.</p>
      </section>
      <FamiliaritySummary />
    </div>
  );
}
