import { useEffect, useMemo, useState } from 'react';
import type { TestDay } from '@ehm/schema';
import { summerOf, ageOn, planById, combineRows, combineDelta, combineLeaders, DISCIPLINES, disciplineFor, type CombineRow, type Discipline } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Scene } from '../Scene.tsx';
import { Avatar } from '../Avatar.tsx';
import { PlayerName } from '../../ui.tsx';
import { Reveal } from '../testday/TestDayShow.tsx';
import { attrLabel, reasonChip, fitnessComment } from '../testday/comments.ts';
import { fmt1 } from '../../format.ts';

type Line = TestDay['lines'][number];
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const fmt = (v: number, d: Discipline) => v.toLocaleString('de-DE', { minimumFractionDigits: d.digits, maximumFractionDigits: d.digits });
const sign = (d: number) => `${d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±'}${fmt1(Math.abs(d))}`;
/** spürbare Veränderung je Station (sonst „gleich“) */
const MIN_DELTA: Record<string, number> = { sprint: 0.03, bench: 1, endurance: 0.2, shot: 1 };

/** Die vier Stationen eines Spielers, nacheinander eingeblendet, mit Veränderung zum Vorjahr */
function Stations({ row, shown }: { row: CombineRow; shown: number }) {
  return (
    <div className="rw-stations">
      {DISCIPLINES.map((x, i) => {
        const d = disciplineFor(x, row.player);
        const delta = combineDelta(row, x);
        const sig = delta == null || Math.abs(delta) < MIN_DELTA[x.key] ? 0 : Math.sign(delta);
        const diff = row.prev ? row.now[x.key] - row.prev[x.key] : null;
        return (
          <div key={x.key} className={`rw-station ${i < shown ? 'on' : ''} ${sig > 0 ? 'up' : sig < 0 ? 'down' : ''}`}>
            <span className="muted small">{d.name}</span>
            <b>{i < shown ? `${fmt(row.now[x.key], d)} ${d.unit}` : '…'}</b>
            <span className="small">
              {i < shown && (diff === null ? <span className="muted">erster Test</span>
                : sig === 0 ? <span className="muted">wie im Vorjahr</span>
                : <>{sig > 0 ? '▲' : '▼'} {diff > 0 ? '+' : '−'}{fmt(Math.abs(diff), d)} {d.unit} <span className="muted">({sig > 0 ? '+' : '−'}{Math.max(1, Math.round(Math.abs(diff / row.prev![x.key]) * 100))} %)</span></>)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Fenster „Rückkehr: Leistungstest und Combine“ (Z-6, 01.08.): Spieler für Spieler – erst die vier Stationen des Combine
 * mit der Veränderung zum Vorjahr, daraus die athletische Auf- bzw. Abwertung mit Gründen und Kommentar des Trainers.
 * Reihenfolge: kleinster Fortschritt zuerst. Am Ende Bilanz und Bestwerte.
 */
export function ReturnWindow({ onClose }: { onClose: () => void }) {
  const { world, club, byId, markTestDaySeen } = useStore();
  const td = summerOf(world, club?.id).testDay;
  const rows = useMemo(() => new Map((club ? combineRows(world, club.id) : []).map((r) => [r.player.id, r])), [world, club]);
  const [order] = useState(() => (td?.lines ?? []).filter((l) => byId.has(l.playerId)).sort((a, b) => a.after - a.before - (b.after - b.before)));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [instant, setInstant] = useState(reduced());
  const line: Line | undefined = order[i];
  const row = line ? rows.get(line.playerId) : undefined;
  // Stationen nacheinander einblenden, danach die Aufwertung
  useEffect(() => {
    setShown(instant ? 4 : 0);
    setRevealed(instant);
  }, [i, instant]);
  useEffect(() => {
    if (instant || !line || shown >= 4) return;
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 1600 : 450);
    return () => clearTimeout(t);
  }, [shown, instant, line]);
  if (!club || !td) return null;
  const fit = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'athleticsCoach');
  const fitName = fit ? `${fit.firstName} ${fit.lastName}, Athletiktrainer` : 'Das Athletikteam';
  const close = () => { markTestDaySeen(); onClose(); };
  const atEnd = i >= order.length;

  let body: JSX.Element;
  if (atEnd) {
    const delta = (l: Line) => l.after - l.before;
    const top = (k: 'before' | 'after') => { const v = order.map((l) => l[k]).sort((a, b) => b - a).slice(0, 20); return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length); };
    const winners = [...order].sort((a, b) => delta(b) - delta(a)).filter((l) => delta(l) >= 1).slice(0, 3);
    const losers = [...order].sort((a, b) => delta(a) - delta(b)).filter((l) => delta(l) <= -1).slice(0, 3);
    const leaders = combineLeaders([...rows.values()]);
    const nm = (l: Line) => { const p = byId.get(l.playerId)!; return `${p.firstName[0]}. ${p.lastName}`; };
    body = (
      <div className="td-summary">
        <div className="td-kicker">Bilanz des Leistungstests</div>
        <h2>So kommt der Kader aus dem Sommer</h2>
        <div className="kpis">
          <div className="kpi"><span>Athletik (beste 20)</span><strong>{fmt1(top('before') / 10)} → {fmt1(top('after') / 10)}</strong></div>
          <div className="kpi"><span>Aufgewertet</span><strong>{order.filter((l) => delta(l) >= 2).length}</strong></div>
          <div className="kpi"><span>Abgewertet</span><strong>{order.filter((l) => delta(l) <= -2).length}</strong></div>
        </div>
        <div className="td-columns">
          <section><h4>Gewinner</h4>{winners.length ? winners.map((l) => <div key={l.playerId} className="row-between"><span>{nm(l)}</span><b className="win">+{fmt1(delta(l) / 10)}</b></div>) : <p className="muted small">–</p>}</section>
          <section><h4>Verlierer</h4>{losers.length ? losers.map((l) => <div key={l.playerId} className="row-between"><span>{nm(l)}</span><b className="loss">−{fmt1(-delta(l) / 10)}</b></div>) : <p className="muted small">–</p>}</section>
        </div>
        {leaders.length > 0 && (
          <div className="rw-leaders">
            <h4>Bestwerte im Combine</h4>
            {leaders.map(({ discipline, row: r }) => <div key={discipline.name} className="row-between small"><span className="muted">{discipline.name}</span><span><PlayerName p={r.player} /> · <b>{fmt(r.now[discipline.key], discipline)} {discipline.unit}</b></span></div>)}
          </div>
        )}
        <div className="row-gap wrap center"><button className="btn primary" onClick={close}>Fertig</button></div>
      </div>
    );
  } else {
    const p = byId.get(line.playerId)!;
    const d = (line.after - line.before) / 10;
    const ups = Object.entries(line.attrs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const downs = Object.entries(line.attrs).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2);
    const chips = line.reasons.map((r) => reasonChip(r, (id) => planById(id).name)).filter((c) => c !== null && (c.label !== 'Entwicklungssprung' || line.jump));
    const aawReady = !row || shown >= 4;
    const planId = line.reasons.find((r) => r.startsWith('plan:'))?.slice(5);
    const planName = planId ? planById(planId).name : '';
    body = (
      <div className="xw">
        <div className="xw-progress">
          <span className="td-kicker">Rückkehr · Leistungstest und Combine</span>
          <span className="small muted">Spieler {i + 1} von {order.length}</span>
        </div>
        <div className="xw-who">
          <Avatar p={p} size={64} />
          <div>
            <h2>{p.firstName} {p.lastName}</h2>
            <div className="muted small">{p.position} · {ageOn(p.birthDate, world.date)} J.</div>
          </div>
        </div>
        <blockquote className="td-quote rw-comment">„{fitnessComment(p, line, ageOn(p.birthDate, world.date), `${p.id}:${world.season}:fit`, planName)}“<cite>– {fitName}</cite></blockquote>
        {row ? <Stations row={row} shown={shown} /> : <p className="muted small">Neu im Kader – noch keine Combine-Werte.</p>}
        {aawReady && (
          <div className={`xw-aaw ${revealed ? (d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : 'flat') : ''}`}>
            <div className="xw-aaw-head">
              <span className="small muted">Athletik nach dem Sommer</span>
              <span className="xw-num">
                <span className="muted">{fmt1(line.before / 10)} → </span>
                {revealed ? <b>{fmt1(line.after / 10)}</b> : <Reveal from={line.before} to={line.after} onDone={() => setRevealed(true)} />}
                {revealed && <span className={`td-d ${d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : ''}`}> {sign(d)}</span>}
              </span>
            </div>
            {revealed && (
              <>
                <div className="td-chips">
                  {ups.map(([k, v]) => <span key={k} className="chip top">{attrLabel(k)} +{fmt1(v / 10)}</span>)}
                  {downs.map(([k, v]) => <span key={k} className="chip low">{attrLabel(k)} −{fmt1(-v / 10)}</span>)}
                  {chips.map((c) => <span key={c!.label} className={`chip ${c!.tone}`} data-tip={c!.tip}>{c!.label}</span>)}
                </div>
              </>
            )}
          </div>
        )}
        {revealed && (
          <div className="xw-foot">
            <span />
            <button className="btn primary" onClick={() => setI(i + 1)}>{i + 1 < order.length ? 'Nächster Spieler' : 'Zur Bilanz'}</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="td-backdrop" role="dialog" aria-label="Leistungstest und Combine">
      <div className="td-sheet wide xw-sheet">
        <button className="sheet-x" onClick={close} aria-label="Schließen" data-tip="Schließen – die Ergebnisse stehen im Kader und im Spielerprofil">✕</button>
        <Scene img="summer/leistungstest" className="xw-banner" />
        {body}
        {!atEnd && (
          <div className="xw-bar">
            <div className="xw-dots" aria-hidden="true">{order.map((x, j) => <i key={x.playerId} className={`${j === i ? 'on' : ''} ${j < i ? `done tone-${x.after - x.before >= 2 ? 'good' : x.after - x.before <= -2 ? 'bad' : 'mixed'}` : ''}`} onClick={() => setI(j)} />)}</div>
            <span className="row-gap">
              {!instant && <button className="btn ghost small" onClick={() => setInstant(true)}>Schneller</button>}
              <button className="btn ghost small" onClick={() => setI(order.length)}>Gleich zur Bilanz</button>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
