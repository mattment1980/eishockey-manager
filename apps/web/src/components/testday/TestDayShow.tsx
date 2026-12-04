import { useEffect, useMemo, useRef, useState } from 'react';
import type { TestDay } from '@ehm/schema';
import { seasonLabel, ageOn, talentStars, playerView, youthOf, YOUTH, summerOf, planById, combineRows, combineDelta, DISCIPLINES, disciplineFor } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Talent } from '../Talent.tsx';
import { OverallBadge } from '../Badges.tsx';
import { fmt1 } from '../../format.ts';
import { euro, POSITION_LABEL } from '../../labels.ts';
import { coachComment, youthComment, attrLabel, reasonChip, reviewComment } from './comments.ts';
import { gradeTone } from '../Grade.tsx';

/** Welcher Bericht: Saisonbewertung (Exit-Gespräche) oder Tag der Leistungstests mit Combine (01.08.) */
export type DevKind = 'review' | 'athletic';

type Line = TestDay['lines'][number];
type Step = { k: 'intro' } | { k: 'list'; instant: boolean } | { k: 'summary' } | { k: 'youth'; i: number } | { k: 'end' };

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Zahl, die nach einer kurzen „Messung“ vom alten auf den neuen Wert zählt (≈ 2 s wie früher je Spieler) */
export function Reveal({ from, to, onDone }: { from: number; to: number; onDone: () => void }) {
  const [v, setV] = useState(from);
  const [measuring, setMeasuring] = useState(!reduced());
  useEffect(() => {
    if (reduced()) { setV(to); onDone(); return; }
    let raf = 0;
    const t0 = performance.now() + 900;
    const tick = (t: number) => {
      if (t < t0) { raf = requestAnimationFrame(tick); return; }
      setMeasuring(false);
      const x = Math.min(1, (t - t0) / 1300);
      const e = 1 - Math.pow(1 - x, 3);
      setV(from + (to - from) * e);
      if (x < 1) raf = requestAnimationFrame(tick); else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);
  return <span className={`td-num ${measuring ? 'measuring' : ''}`}>{measuring ? 'Messung …' : fmt1(v / 10)}</span>;
}

const tone = (l: Line) => {
  const d = (l.after - l.before) / 10;
  return l.jump ? 'jump' : d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : 'flat';
};

/**
 * Alle Spieler untereinander; die Ergebnisse werden Zeile für Zeile automatisch aufgedeckt
 * (Messung, dann Hochzählen). Aufgedeckte Zeilen lassen sich aufklappen: Werte und Kommentar des Trainers.
 */
function TestList({ kind, lines, season, coachName, instant, onSummary }: { kind: DevKind; lines: Line[]; season: string; coachName: string; instant: boolean; onSummary: () => void }) {
  const { world, byId, club } = useStore();
  const combine = useMemo(() => new Map((kind === 'athletic' && club ? combineRows(world, club.id) : []).map((r) => [r.player.id, r])), [kind, world, club]);
  const [cur, setCur] = useState(instant || reduced() ? lines.length : 0);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const done = cur >= lines.length;
  useEffect(() => {
    if (done) return;
    rowRefs.current[cur]?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }, [cur, done]);
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allOpen = done && lines.length > 0 && open.size === lines.length;
  return (
    <div className="td-listwrap">
      <div className="td-kicker">{kind === 'review' ? `Saisonbewertung ${season}` : `Leistungstest ${season}`}</div>
      <h2>{kind === 'review' ? 'So hat sich der Kader in der Saison entwickelt' : 'Ergebnisse der Leistungstests'}</h2>
      <div className="td-progress">{done ? `Alle ${lines.length} Ergebnisse da – antippen für Details` : `${cur + 1} / ${lines.length} · Messung läuft`}</div>
      <div className="td-list" role="list">
        {lines.map((l, i) => {
          const p = byId.get(l.playerId)!;
          const age = ageOn(p.birthDate, world.date);
          const d = (l.after - l.before) / 10;
          const shown = i < cur;
          const active = i === cur;
          const isOpen = shown && open.has(l.playerId);
          const ups = Object.entries(l.attrs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
          const downs = Object.entries(l.attrs).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2);
          return (
            <div key={l.playerId} ref={(el) => { rowRefs.current[i] = el; }} role="listitem"
              className={`td-row ${shown ? `shown ${tone(l)}` : active ? 'active' : 'waiting'} ${isOpen ? 'open' : ''}`}>
              <button type="button" className="td-rowhead" disabled={!shown} onClick={() => toggle(l.playerId)} aria-expanded={isOpen}>
                <span className={`pos pos-${p.position}`}>{p.position}</span>
                <span className="td-rowname">
                  <b>{p.firstName} {p.lastName}</b>
                  <small className="muted">{age} J. · <Talent view={{ stars: talentStars(p.hidden.potential) }} compact /></small>
                </span>
                <span className="td-rowbefore">{fmt1(l.before / 10)}</span>
                <span className="td-arrow">→</span>
                {shown ? <span className="td-num">{fmt1(l.after / 10)}</span>
                  : active ? <Reveal from={l.before} to={l.after} onDone={() => setCur((c) => Math.max(c, i + 1))} />
                  : <span className="td-num muted">–</span>}
                <span className={`td-d ${d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : ''}`}>
                  {shown ? (l.jump ? '⚡ ' : '') + (d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±') + fmt1(Math.abs(d)) : ''}
                </span>
                <span className="td-caret" aria-hidden>{shown ? (isOpen ? '▾' : '▸') : ''}</span>
              </button>
              {isOpen && (
                <div className="td-rowbody">
                  {l.jump && <div className="td-banner">Entwicklungssprung!</div>}
                  <div className="td-chips">
                    {l.grade !== null && <span className={`grade avg ${gradeTone(l.grade)}`} data-tip={`Notenschnitt aus ${l.games} Spielen`}>{l.grade.toFixed(2).replace('.', ',')}</span>}
                    {l.verdict === 'limit' && <span className="tag up">{l.after > l.before ? 'Limit verschoben' : 'Starke Saison'}</span>}
                    {l.verdict === 'flop' && <span className="tag down">Leistung nicht gebracht</span>}
                    {ups.map(([k, v]) => <span key={k} className="chip top">{attrLabel(k)} +{fmt1(v / 10)}</span>)}
                    {downs.map(([k, v]) => <span key={k} className="chip low">{attrLabel(k)} −{fmt1(-v / 10)}</span>)}
                    {!ups.length && !downs.length && <span className="muted small">Keine nennenswerten Veränderungen</span>}
                  </div>
                  {l.reasons.length > 0 && (
                    <div className="td-chips">
                      {l.reasons.map((r) => reasonChip(r, (id) => planById(id).name)).filter((c) => c !== null && (c.label !== 'Entwicklungssprung' || l.jump)).map((c) => <span key={c!.label} className={`chip ${c!.tone}`} data-tip={c!.tip}>{c!.label}</span>)}
                    </div>
                  )}
                  {combine.get(l.playerId) && (
                    <div className="td-combine small">
                      {DISCIPLINES.map((d0) => {
                        const row = combine.get(l.playerId)!;
                        const d = disciplineFor(d0, row.player);
                        const delta = combineDelta(row, d0);
                        const v = row.now[d0.key];
                        return (
                          <span key={d0.key} className="td-cm">
                            <span className="muted">{d.name}</span> <b>{v.toLocaleString('de-DE', { minimumFractionDigits: d.digits, maximumFractionDigits: d.digits })} {d.unit}</b>
                            {delta !== null && Math.abs(delta) > 1e-9 && <span className={delta > 0 ? 'win' : 'loss'}> {delta > 0 ? '▲' : '▼'}</span>}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <blockquote className="td-quote">„{kind === 'review' ? reviewComment(p, l, age, `${l.playerId}:${season}:rev`) : coachComment(p, l, age, `${l.playerId}:${season}`)}“<cite>– {coachName}</cite></blockquote>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="row-gap wrap center td-listbtns">
        {!done && <button className="btn ghost" onClick={() => setCur(lines.length)}>Alles aufdecken</button>}
        {done && <button className="btn ghost" onClick={() => setOpen(allOpen ? new Set() : new Set(lines.map((l) => l.playerId)))}>{allOpen ? 'Alle zuklappen' : 'Alle aufklappen'}</button>}
        <button className="btn primary" disabled={!done} onClick={onSummary}>Zur Bilanz</button>
      </div>
    </div>
  );
}

/**
 * Entwicklungsbericht (Z-3) in zwei Fassungen:
 * - `review`: Saisonbewertung zu Beginn der Exit-Gespräche (Eishockey-Werte, Notenschnitt)
 * - `athletic`: Tag der Leistungstests am 01.08. mit Combine (Athletik), danach die Vorstellung des Nachwuchsjahrgangs
 * Die Ergebnisse aller Spieler werden in einer Liste nacheinander aufgedeckt (vom kleinsten zum größten Fortschritt), dann folgt die Bilanz.
 */
export function TestDayShow({ onClose, kind = 'athletic' }: { onClose: () => void; kind?: DevKind }) {
  const { world, club, byId, markTestDaySeen, markReviewSeen, signYouth, releaseYouth } = useStore();
  const td = kind === 'review' ? summerOf(world, club?.id).review : summerOf(world, club?.id).testDay;
  const [step, setStep] = useState<Step>({ k: 'intro' });
  const [msg, setMsg] = useState<string | null>(null);
  const lines = useMemo(() => (td?.lines ?? []).filter((l) => byId.has(l.playerId)).sort((a, b) => a.after - a.before - (b.after - b.before)), [td, byId]);
  const youth = useMemo(() => (club && kind === 'athletic' ? youthOf(world, club.id).sort((a, b) => a.hidden.potential - b.hidden.potential) : []), [world, club, kind]);
  const [youthIds] = useState(() => youth.map((p) => p.id));
  if (!td || !club) return null;
  const coach = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'assistantCoach') ?? world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'headCoach');
  const coachName = coach ? `${coach.firstName} ${coach.lastName}` : 'Das Trainerteam';
  const season = !world.offseason ? '' : kind === 'review' ? seasonLabel(world.season) : world.date.slice(0, 4);
  const finish = () => { if (kind === 'review') markReviewSeen(); else markTestDaySeen(); onClose(); };
  const go = (s: Step) => { setMsg(null); setStep(s); };
  const afterPlayers: Step = { k: 'summary' };
  const afterSummary: Step = youthIds.length ? { k: 'youth', i: 0 } : { k: 'end' };

  const top20 = (key: 'before' | 'after') => {
    const v = lines.map((l) => l[key]).sort((a, b) => b - a).slice(0, 20);
    return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  };

  let body: JSX.Element;
  if (step.k === 'intro') {
    body = (
      <div className="td-intro">
        <div className="td-kicker">{kind === 'review' ? `Saisonbewertung ${season}` : `Sommertraining ${season}`}</div>
        <h2>{kind === 'review' ? 'Das Trainerteam bewertet die Saison' : 'Tag der Leistungstests'}</h2>
        {kind === 'review'
          ? <p>Vor den Exit-Gesprächen hat {coachName} jeden Spieler bewertet: Technik, Defensive, Spielverständnis – und wie er in der Saison gespielt hat. {lines.length} Spieler – wer hat sich weiterentwickelt, wer hat seine Leistung nicht gebracht?</p>
          : <p>{coachName} hat den ganzen Kader durch Combine und Leistungstests geschickt: Sprint, Kraftraum, Pendellauf, Schussradar. {lines.length} Spieler, {lines.length} Ergebnisse – wer hat im Sommer gearbeitet, wer hat ihn verbummelt?</p>}
        <p className="muted small">Die Ergebnisse kommen der Reihe nach in einer Liste, das Beste zum Schluss. Antippen zeigt Details und den Kommentar.</p>
        <div className="row-gap wrap center">
          <button className="btn primary big" onClick={() => go(lines.length ? { k: 'list', instant: false } : afterPlayers)}>Los geht’s</button>
          <button className="btn ghost" onClick={() => go({ k: 'list', instant: true })}>Alles sofort zeigen</button>
          <button className="btn ghost" onClick={() => go(afterPlayers)}>Gleich zur Bilanz</button>
        </div>
      </div>
    );
  } else if (step.k === 'list') {
    body = (
      <TestList
        kind={kind} lines={lines} season={season} coachName={coachName} instant={step.instant}
        onSummary={() => go(afterPlayers)}
      />
    );
  } else if (step.k === 'summary') {
    const delta = (l: Line) => l.after - l.before;
    const winners = [...lines].sort((a, b) => delta(b) - delta(a)).filter((l) => delta(l) > 0).slice(0, 3);
    const losers = [...lines].sort((a, b) => delta(a) - delta(b)).filter((l) => delta(l) < 0).slice(0, 3);
    const nm = (l: Line) => { const p = byId.get(l.playerId)!; return `${p.firstName[0]}. ${p.lastName}`; };
    const b = top20('before'), a = top20('after');
    body = (
      <div className="td-summary">
        <div className="td-kicker">Bilanz</div>
        <h2>{kind === 'review' ? 'So kommt der Kader aus der Saison' : 'So kommt der Kader aus dem Sommer'}</h2>
        <div className="kpis">
          <div className="kpi"><span>Kaderstärke (beste 20)</span><strong>{fmt1(b / 10)} → {fmt1(a / 10)}</strong></div>
          <div className="kpi"><span>Verbessert</span><strong>{lines.filter((l) => delta(l) >= 2).length}</strong></div>
          <div className="kpi"><span>Nachgelassen</span><strong>{lines.filter((l) => delta(l) <= -2).length}</strong></div>
        </div>
        <div className="td-columns">
          <section><h4>Gewinner</h4>{winners.length ? winners.map((l) => <div key={l.playerId} className="row-between"><span>{nm(l)}{l.jump ? ' ⚡' : ''}</span><b className="win">+{fmt1(delta(l) / 10)}</b></div>) : <p className="muted small">–</p>}</section>
          <section><h4>Verlierer</h4>{losers.length ? losers.map((l) => <div key={l.playerId} className="row-between"><span>{nm(l)}</span><b className="loss">−{fmt1(-delta(l) / 10)}</b></div>) : <p className="muted small">–</p>}</section>
        </div>
        <div className="row-gap wrap center">
          <button className="btn primary" onClick={() => (kind === 'review' ? finish() : go(afterSummary))}>{kind === 'review' ? 'Zu den Exit-Gesprächen' : youthIds.length ? 'Weiter: Nachwuchsjahrgang' : 'Fertig'}</button>
        </div>
      </div>
    );
  } else if (step.k === 'youth') {
    const id = youthIds[step.i];
    const p = byId.get(id);
    const open = !!p && p.youthClub === club.id && !p.contract;
    const signed = !!p && p.contract?.clubId === club.id;
    const last = step.i === youthIds.length - 1;
    const v = p ? playerView(world, club.id, p, ageOn(p.birthDate, world.date)) : null;
    const mid = v && 'range' in v.talent ? (v.talent.range[0] + v.talent.range[1]) / 2 : v && 'stars' in v.talent ? v.talent.stars : null;
    body = p && v ? (
      <div key={id} className="td-player youth">
        <div className="td-progress">Nachwuchs {step.i + 1} / {youthIds.length}</div>
        <div className="td-who">
          <span className={`pos pos-${p.position}`}>{p.position}</span>
          <div>
            <h2>{p.firstName} {p.lastName}</h2>
            <div className="muted small">{POSITION_LABEL[p.position]} · {ageOn(p.birthDate, world.date)} Jahre · aus dem eigenen Nachwuchs</div>
          </div>
          <OverallBadge v={v} />
        </div>
        <div className="td-talent"><span className="muted small">Einschätzung Talent</span> <Talent view={v.talent} /></div>
        <blockquote className="td-quote">„{youthComment(p, mid, `${id}:${season}`)}“<cite>– {coachName}</cite></blockquote>
        {open && (
          <div className="row-gap wrap center">
            <button className="btn primary" onClick={() => setMsg(signYouth(p.id) ?? `Fördervertrag für ${p.lastName}: ${YOUTH.YEARS} Jahre, ${euro(YOUTH.SALARY)} pro Jahr.`)}>Fördervertrag geben</button>
            <button className="btn ghost" onClick={() => { releaseYouth(p.id); setMsg(`${p.lastName} wird freigegeben.`); }}>Freigeben</button>
          </div>
        )}
        {!open && <p className="center small">{signed ? `✓ ${p.lastName} bekommt einen Fördervertrag.` : `${p.lastName} wurde freigegeben.`}</p>}
        {msg && <p className="center small">{msg}</p>}
        <div className="row-gap wrap center">
          <button className="btn" onClick={() => go(last ? { k: 'end' } : { k: 'youth', i: step.i + 1 })}>{last ? 'Abschließen' : open ? 'Später entscheiden · Nächstes Talent' : 'Nächstes Talent'}</button>
        </div>
      </div>
    ) : <div className="td-intro"><p>Talent nicht mehr verfügbar.</p><button className="btn" onClick={() => go(last ? { k: 'end' } : { k: 'youth', i: step.i + 1 })}>Weiter</button></div>;
  } else {
    const open = club ? youthOf(world, club.id).length : 0;
    body = (
      <div className="td-intro">
        <h2>Das war der Tag der Leistungstests</h2>
        <p>Alle Ergebnisse stehen jetzt auch im Kader (Ansicht „Entwicklung“) und an den Pfeilen im Spielerprofil. Die Kadereinteilung des Nachwuchsjahrgangs läuft bis zum 10.08. (unten in der Sommerpause).</p>
        {open > 0 && <p className="small">{open} Talent{open === 1 ? '' : 'e'} warten noch auf deine Entscheidung (Kader › Nachwuchs).</p>}
        <button className="btn primary big" onClick={finish}>Zurück zur Sommerpause</button>
      </div>
    );
  }

  return (
    <div className="td-backdrop" role="dialog" aria-label={kind === 'review' ? 'Saisonbewertung' : 'Tag der Leistungstests'}>
      <div className={`td-sheet ${step.k === 'list' ? 'wide' : ''}`}>
        <button className="sheet-x" onClick={finish} aria-label="Schließen" data-tip="Schließen – die Ergebnisse bleiben in der Sommerpause abrufbar">✕</button>
        {body}
      </div>
    </div>
  );
}
