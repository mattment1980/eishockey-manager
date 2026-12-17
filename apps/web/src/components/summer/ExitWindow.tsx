import { useMemo, useState } from 'react';
import type { ExitTalk, TestDay } from '@ehm/schema';
import { talkView, reviewView, talkDone, talkDrive, summerOf, ageOn, planById, seasonLabel } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Avatar } from '../Avatar.tsx';
import { Reveal } from '../testday/TestDayShow.tsx';
import { attrLabel, reasonChip, reviewComment } from '../testday/comments.ts';
import { gradeTone } from '../Grade.tsx';
import { fmt1 } from '../../format.ts';

type Line = TestDay['lines'][number];
const ROLE: Record<string, string> = { star: 'Star', top: 'Topspieler', regular: 'Stammspieler', depth: 'Ergänzung', prospect: 'Talent' };
const sign = (d: number) => `${d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±'}${fmt1(Math.abs(d))}`;
const verdictLabel = (l: Line) => (l.verdict === 'flop' ? 'Leistung nicht gebracht' : l.after > l.before ? 'Limit verschoben' : 'Starke Saison');

/** Auf- bzw. Abwertung eines Spielers: Stärke vorher → nachher (aufgedeckt), Werte, Noten, Gründe, Kommentar */
function Aaw({ line, revealed, onRevealed, coach }: { line: Line; revealed: boolean; onRevealed: () => void; coach: string }) {
  const { world, byId } = useStore();
  const p = byId.get(line.playerId)!;
  // Differenz aus den angezeigten (gerundeten) Werten, sonst steht „12,8 → 12,8 −0,1“ da (UI-049)
  const d = Math.round(Math.round(line.after) - Math.round(line.before)) / 10;
  const ups = Object.entries(line.attrs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const downs = Object.entries(line.attrs).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2);
  const chips = line.reasons.map((r) => reasonChip(r, (id) => planById(id).name)).filter((c) => c !== null && (c.label !== 'Entwicklungssprung' || line.jump));
  return (
    <div className={`xw-aaw ${revealed ? (d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : 'flat') : ''}`}>
      <div className="xw-aaw-head">
        <span className="small muted">Saisonbewertung</span>
        <span className="xw-num">
          <span className="muted">{fmt1(line.before / 10)} → </span>
          {revealed ? <b>{fmt1(line.after / 10)}</b> : <Reveal from={line.before} to={line.after} onDone={onRevealed} />}
          {revealed && <span className={`td-d ${d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : ''}`}> {sign(d)}</span>}
        </span>
      </div>
      {revealed && (
        <>
          <div className="td-chips">
            {line.grade !== null && <span className={`grade avg ${gradeTone(line.grade)}`} data-tip={`Notenschnitt aus ${line.games} Spielen`}>Ø Note {line.grade.toFixed(2).replace('.', ',')}</span>}
            {line.verdict && <span className={`tag ${line.verdict === 'flop' ? 'down' : 'up'}`}>{verdictLabel(line)}</span>}
            {ups.map(([k, v]) => <span key={k} className="chip top">{attrLabel(k)} +{fmt1(v / 10)}</span>)}
            {downs.map(([k, v]) => <span key={k} className="chip low">{attrLabel(k)} −{fmt1(-v / 10)}</span>)}
            {chips.map((c) => <span key={c!.label} className={`chip ${c!.tone}`} data-tip={c!.tip}>{c!.label}</span>)}
          </div>
          <blockquote className="td-quote small">„{reviewComment(p, line, ageOn(p.birthDate, world.date), `${p.id}:${world.season}:rev`)}“<cite>– {coach}</cite></blockquote>
        </>
      )}
    </div>
  );
}

/** Eine Frage im Gespräch: Aussage des Spielers, Antworten (ohne Wirkungstexte), danach das Ergebnis */
function Question({ title, say, answers, chosen, outcome, tone, onAnswer }: {
  title: string; say: string; answers: { id: string; label: string }[]; chosen: string | null; outcome: string | null; tone: ExitTalk['tone']; onAnswer: (id: string) => void;
}) {
  return (
    <div className="xw-q">
      <div className="talk-topic">{title}</div>
      <blockquote className="talk-quote">{say}</blockquote>
      {!chosen ? (
        <div className="talk-answers">
          {answers.map((a) => <button key={a.id} className="talk-answer" onClick={() => onAnswer(a.id)}><b>{a.label}</b></button>)}
        </div>
      ) : (
        <div className={`talk-outcome tone-${tone}`}>
          <div className="small muted">Deine Antwort: {answers.find((a) => a.id === chosen)?.label ?? chosen}</div>
          <p>{outcome}</p>
        </div>
      )}
    </div>
  );
}

/**
 * Fenster „Saison-Exit-Gespräche“ (Z-6): Spieler für Spieler – erst wird die Auf- bzw. Abwertung der Saison aufgedeckt,
 * dann zwei Fragen (Rückblick auf die Entwicklung, Anliegen des Spielers), dann der Nächste. Reihenfolge: kleinster Fortschritt
 * zuerst, die Besten zum Schluss. Am Ende eine kurze Bilanz.
 */
export function ExitWindow({ onClose }: { onClose: () => void }) {
  const { world, club, byId, answerTalk, answerReview, coachTalks, markReviewSeen } = useStore();
  const talks = summerOf(world, club?.id).talks ?? {};
  const review = summerOf(world, club?.id).review;
  const lineOf = useMemo(() => new Map((review?.lines ?? []).map((l) => [l.playerId, l])), [review]);
  // feste Reihenfolge beim Öffnen: Fortschritt aufsteigend
  const [order] = useState(() => Object.values(talks).map((t) => t.playerId).filter((id) => byId.has(id))
    .sort((a, b) => { const la = lineOf.get(a), lb = lineOf.get(b); return (la ? la.after - la.before : 0) - (lb ? lb.after - lb.before : 0); }));
  const firstOpen = Math.max(0, order.findIndex((id) => talks[id] && !talkDone(talks[id])));
  const [i, setI] = useState(firstOpen);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set(order.filter((id) => talks[id]?.reviewAnswer || talks[id]?.answer)));
  if (!club) return null;
  const coach = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'assistantCoach') ?? world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'headCoach');
  const coachName = coach ? `${coach.firstName} ${coach.lastName}` : 'Das Trainerteam';
  const close = () => { markReviewSeen(); onClose(); };
  const done = order.filter((id) => talks[id] && talkDone(talks[id])).length;
  const atEnd = i >= order.length;

  let body: JSX.Element;
  if (atEnd || !order.length) {
    const lines = order.map((id) => lineOf.get(id)).filter((l): l is Line => !!l);
    const delta = (l: Line) => l.after - l.before;
    const top = (k: 'before' | 'after') => { const v = lines.map((l) => l[k]).sort((a, b) => b - a).slice(0, 20); return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length); };
    const ts = order.map((id) => talks[id]).filter(Boolean);
    const motivated = order.filter((id) => talkDrive(world, id) >= 1.05).length;
    const sulky = order.filter((id) => talkDrive(world, id) <= 0.95).length;
    body = (
      <div className="td-summary">
        <div className="td-kicker">Bilanz der Exit-Gespräche</div>
        <h2>So geht der Kader in den Sommer</h2>
        <div className="kpis">
          <div className="kpi"><span>Kaderstärke (beste 20)</span><strong>{fmt1(top('before') / 10)} → {fmt1(top('after') / 10)}</strong></div>
          <div className="kpi"><span>Aufgewertet</span><strong>{lines.filter((l) => delta(l) >= 2).length}</strong></div>
          <div className="kpi"><span>Abgewertet</span><strong>{lines.filter((l) => delta(l) <= -2).length}</strong></div>
        </div>
        <div className="kpis">
          <div className="kpi"><span>Gute Gespräche</span><strong>{ts.filter((t) => t.tone === 'good').length}</strong></div>
          <div className="kpi"><span>Schwierige Gespräche</span><strong>{ts.filter((t) => t.tone === 'bad' || t.reviewTone === 'bad').length}</strong></div>
          <div className="kpi"><span>Motiviert / lustlos</span><strong>{motivated} / {sulky}</strong></div>
        </div>
        <div className="row-gap wrap center">
          {done < order.length && <button className="btn" onClick={() => setI(firstOpen)}>Offene Gespräche führen ({order.length - done})</button>}
          <button className="btn primary" onClick={close}>{done < order.length ? 'Später' : 'Fertig'}</button>
        </div>
      </div>
    );
  } else {
    const id = order[i];
    const t = talks[id];
    const p = byId.get(id)!;
    const line = lineOf.get(id);
    const rv = reviewView(world, id);
    const tv = talkView(world, id);
    const isRevealed = revealed.has(id) || !line;
    const reviewDone = !t.review || !!t.reviewAnswer;
    const m = t.startMorale + t.reviewMorale;
    const drive = talkDrive(world, id);
    body = (
      <div className="xw">
        <div className="xw-progress">
          <span className="td-kicker">Saison-Exit-Gespräche {seasonLabel(world.season)}</span>
          <span className="small muted">Spieler {i + 1} von {order.length} · {done} geführt</span>
        </div>
        <div className="xw-who">
          <Avatar p={p} size={64} />
          <div>
            <h2>{p.firstName} {p.lastName}</h2>
            <div className="muted small">{p.position} · {ageOn(p.birthDate, world.date)} J. · {ROLE[p.contract?.role ?? 'regular']}{tv ? ` · ${tv.ctx.s.gp} Sp` : ''}{tv && p.position !== 'G' ? ` · ${tv.ctx.s.goals} T · ${tv.ctx.s.points} P` : ''}{tv && p.position === 'G' && tv.ctx.s.svp !== null ? ` · ${(tv.ctx.s.svp * 100).toFixed(1).replace('.', ',')} % Fq` : ''}</div>
          </div>
        </div>
        {line && <Aaw line={line} revealed={isRevealed} onRevealed={() => setRevealed((s) => new Set(s).add(id))} coach={coachName} />}
        {isRevealed && rv && (
          <Question title={`Rückblick · ${rv.topic.title}`} say={rv.topic.say(rv.ctx)} answers={rv.answers} chosen={t.reviewAnswer} outcome={t.reviewOutcome} tone={t.reviewTone} onAnswer={(a) => answerReview(id, a)} />
        )}
        {isRevealed && reviewDone && tv && (
          <Question title={`Anliegen · ${tv.topic.title}`} say={tv.topic.say(tv.ctx)} answers={tv.answers} chosen={t.answer} outcome={t.outcome} tone={t.tone} onAnswer={(a) => answerTalk(id, a)} />
        )}
        {talkDone(t) && (
          <div className="xw-foot">
            <span className="talk-fx">
              {drive >= 1.05 && <span className="tag up">motiviert für den Sommer</span>}
              {drive <= 0.95 && <span className="tag down">wenig Lust auf den Sommer</span>}
              {m !== 0 && <span className={`tag ${m > 0 ? 'up' : 'down'}`}>Stimmung {m > 0 ? 'gestiegen' : 'gesunken'}</span>}
              {t.byCoach && <span className="tag">Co-Trainer</span>}
            </span>
            <button className="btn primary" onClick={() => setI(i + 1)}>{i + 1 < order.length ? 'Nächster Spieler' : 'Zur Bilanz'}</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="td-backdrop" role="dialog" aria-label="Saison-Exit-Gespräche">
      <div className="td-sheet wide xw-sheet">
        <button className="sheet-x" onClick={close} aria-label="Schließen" data-tip="Schließen – offene Gespräche kannst du bis zum Abflug in den Urlaub führen">✕</button>
        {body}
        {!atEnd && order.length > 0 && (
          <div className="xw-bar">
            <div className="xw-dots" aria-hidden="true">{order.map((x, j) => <i key={x} className={`${j === i ? 'on' : ''} ${talks[x] && talkDone(talks[x]) ? `done tone-${talks[x].tone}` : ''}`} onClick={() => setI(j)} />)}</div>
            <button className="btn ghost small" onClick={() => { coachTalks(); setI(order.length); }} data-tip="Der Co-Trainer führt alle offenen Gespräche mit seinen Standardantworten">Rest führt der Co-Trainer</button>
          </div>
        )}
      </div>
    </div>
  );
}
