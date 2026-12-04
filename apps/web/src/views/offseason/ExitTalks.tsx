import { useMemo, useState } from 'react';
import { talkView, reviewView, topicDef, reviewTopicDef, talkDone, talkDrive, toDisplay1, overall, summerOf, ageOn } from '@ehm/core';
import type { ExitTalk, TestDay } from '@ehm/schema';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';
import { gradeTone } from '../../components/Grade.tsx';
import { attrLabel, reasonChip, reviewComment } from '../../components/testday/comments.ts';
import { planById } from '@ehm/core';

const ROLE: Record<string, string> = { star: 'Star', top: 'Topspieler', regular: 'Stammspieler', depth: 'Ergänzung', prospect: 'Talent' };
const sgn = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(Math.round(v))}`;
const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
type RevLine = TestDay['lines'][number];

/** Urteil der Saisonbewertung: „Limit verschoben“ nur, wenn er auch zugelegt hat (am Potenzial: „Starke Saison“) */
export const verdictLabel = (l: RevLine) => (l.verdict === 'flop' ? 'Leistung nicht gebracht' : l.after > l.before ? 'Limit verschoben' : 'Starke Saison');

/** Wirkung eines geführten Gesprächs als kurze Chips (ohne Zahlen der Spielberechnung) */
function Effects({ t, drive }: { t: ExitTalk; drive: number }) {
  const m = t.startMorale + t.reviewMorale;
  return (
    <span className="talk-fx">
      {drive >= 1.05 && <span className="tag up" data-tip="Wie fleißig er im Sommer trainiert – zeigt sich beim Leistungstest am 01.08.">motiviert für den Sommer</span>}
      {drive <= 0.95 && <span className="tag down" data-tip="Wie fleißig er im Sommer trainiert – zeigt sich beim Leistungstest am 01.08.">wenig Lust auf den Sommer</span>}
      {m !== 0 && <span className={`tag ${m > 0 ? 'up' : 'down'}`} data-tip="Moral zum Saisonstart">Moral {sgn(m)}</span>}
      {t.byCoach && <span className="tag" data-tip="Dieses Gespräch hat der Co-Trainer geführt">Co-Trainer</span>}
    </span>
  );
}

/** Saisonbewertung eines Spielers: Stärke vorher/nachher, größte Veränderungen, Notenschnitt, Urteil, Kommentar */
export function ReviewStrip({ line, coach }: { line: RevLine; coach?: string }) {
  const { world, byId } = useStore();
  const p = byId.get(line.playerId);
  if (!p) return null;
  const d = (line.after - line.before) / 10;
  const ups = Object.entries(line.attrs).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const downs = Object.entries(line.attrs).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 2);
  const chips = line.reasons.map((r) => reasonChip(r, (id) => planById(id).name)).filter((c) => c !== null);
  return (
    <div className="talk-review" data-tour="so-review">
      <div className="row-between">
        <span className="small muted">Saisonbewertung</span>
        <span>
          <span className="muted">{fmt1(line.before / 10)} → </span><b>{fmt1(line.after / 10)}</b>{' '}
          <span className={`td-d ${d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : ''}`}>{d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±'}{fmt1(Math.abs(d))}</span>
        </span>
      </div>
      <div className="td-chips">
        {line.grade !== null && <span className={`grade avg ${gradeTone(line.grade)}`} data-tip={`Notenschnitt aus ${line.games} Spielen`}>{line.grade.toFixed(2).replace('.', ',')}</span>}
        {line.verdict === 'limit' && <span className="tag up" data-tip="Deutlich besser als der Ligaschnitt – das zahlt sich bei der Entwicklung aus">{verdictLabel(line)}</span>}
        {line.verdict === 'flop' && <span className="tag down" data-tip="Deutlich schlechter als der Ligaschnitt – das bremst die Entwicklung">Leistung nicht gebracht</span>}
        {ups.map(([k, v]) => <span key={k} className="chip top">{attrLabel(k)} +{fmt1(v / 10)}</span>)}
        {downs.map(([k, v]) => <span key={k} className="chip low">{attrLabel(k)} −{fmt1(-v / 10)}</span>)}
        {chips.filter((c) => c.label !== 'Entwicklungssprung' || line.jump).map((c) => <span key={c.label} className={`chip ${c.tone}`} data-tip={c.tip}>{c.label}</span>)}
      </div>
      {coach && <blockquote className="td-quote small">„{reviewComment(p, line, ageOn(p.birthDate, world.date), `${p.id}:${world.season}:rev`)}“<cite>– {coach}</cite></blockquote>}
    </div>
  );
}

/** Saison-Exit-Gespräche: Liste der Spieler, Saisonbewertung, Rückblick und Anliegen mit Antwortkarten, Ergebnis als Meldung */
export function ExitTalks() {
  const { world, club, byId, answerTalk, answerReview, coachTalks } = useStore();
  const talks = summerOf(world, club?.id).talks ?? {};
  const review = summerOf(world, club?.id).review;
  const list = useMemo(() => Object.values(talks).sort((a, b) => (byId.get(b.playerId) ? overall(byId.get(b.playerId)!) : 0) - (byId.get(a.playerId) ? overall(byId.get(a.playerId)!) : 0)), [talks, byId]);
  const firstOpen = list.find((t) => !talkDone(t))?.playerId ?? null;
  const [sel, setSel] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  if (!list.length || !club) return null;
  const open = list.filter((t) => !talkDone(t)).length;
  const current = sel ?? last ?? firstOpen ?? list[0].playerId;
  const t = talks[current];
  const v = t ? talkView(world, current) : null;
  const rv = t ? reviewView(world, current) : null;
  const p = byId.get(current) ?? world.players.find((x) => x.id === current);
  const line = review?.lines.find((l) => l.playerId === current);
  const coach = world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'assistantCoach') ?? world.staff.find((s) => s.contract?.clubId === club.id && s.role === 'headCoach');
  const coachName = coach ? `${coach.firstName} ${coach.lastName}` : 'Das Trainerteam';
  const needReview = !!t?.review && !t.reviewAnswer && !!rv;

  const answer = (id: string) => { answerTalk(current, id); setLast(current); setSel(null); };
  const answerRev = (id: string) => { answerReview(current, id); setLast(current); setSel(null); };
  const next = () => { setLast(null); setSel(list.find((x) => !talkDone(x) && x.playerId !== current)?.playerId ?? null); };

  return (
    <section data-tour="so-exit" className="card talks">
      <Scene img="summer/exit-gespraech" className="card-scene" />
      <div className="row-between">
        <h3>Saison-Exit-Gespräche <span className="muted small">{list.length - open} von {list.length} geführt</span></h3>
        {open > 0 && <button className="btn ghost small" onClick={coachTalks} data-tip="Der Co-Trainer gibt in allen offenen Gesprächen die Standardantworten">Restliche führt der Co-Trainer</button>}
      </div>
      <p className="muted small">Jeder Spieler erfährt zuerst, wie ihn das Trainerteam nach der Saison bewertet – dann kommt sein Anliegen. Deine Antworten bestimmen seine Moral zum Saisonstart und wie fleißig er im Sommer trainiert (Leistungstest am 01.08.) – manches wirkt auch auf Vertrag und Kasse.</p>
      <div className="talks-grid">
        <ul className="talk-list">
          {list.map((x) => {
            const pl = byId.get(x.playerId);
            const l = review?.lines.find((y) => y.playerId === x.playerId);
            const d = l ? (l.after - l.before) / 10 : null;
            const done = talkDone(x);
            return (
              <li key={x.playerId} className={`${x.playerId === current ? 'on' : ''} ${done ? `done tone-${x.tone}` : ''}`} onClick={() => { setSel(x.playerId); setLast(null); }}>
                <span className="talk-dot" aria-hidden="true">{done ? '✓' : '•'}</span>
                <span className="talk-name">{pl ? `${pl.firstName[0]}. ${pl.lastName}` : x.playerId}</span>
                {d !== null && <span className={`td-d small ${d >= 0.2 ? 'up' : d <= -0.2 ? 'down' : ''}`}>{d >= 0.05 ? '+' : d <= -0.05 ? '−' : '±'}{fmt1(Math.abs(d))}</span>}
                <span className="muted small">{topicDef(x.topic)?.title}</span>
              </li>
            );
          })}
        </ul>
        {t && p && (
          <div className="talk-card">
            <div className="talk-head">
              <div>
                <b><PlayerName p={p} /></b>
                <div className="muted small">{p.position} · {v ? `${v.ctx.age} J.` : ''} · {ROLE[p.contract?.role ?? 'regular']} · Stärke {toDisplay1(overall(p)).toFixed(1).replace('.', ',')}</div>
              </div>
              {v && (
                <div className="talk-stats small">
                  <span><b>{v.ctx.s.gp}</b> Sp</span>
                  {p.position === 'G'
                    ? <span><b>{v.ctx.s.svp !== null ? `${(v.ctx.s.svp * 100).toFixed(1).replace('.', ',')} %` : '–'}</b> Fq</span>
                    : <><span><b>{v.ctx.s.goals}</b> T</span><span><b>{v.ctx.s.points}</b> P</span><span><b>{v.ctx.s.toi.toFixed(1).replace('.', ',')}</b> Min</span></>}
                  <span><b>{Math.round(p.condition.morale)}</b> Moral</span>
                </div>
              )}
            </div>
            {line && <ReviewStrip line={line} coach={coachName} />}

            {/* Teil 1: Rückblick auf die Saisonbewertung */}
            {rv && (
              <>
                <div className="talk-topic">Rückblick: {reviewTopicDef(t.review)?.title}</div>
                <blockquote className="talk-quote">{rv.topic.say(rv.ctx)}</blockquote>
                {needReview && (
                  <div className="talk-answers">
                    {rv.answers.map((a) => (
                      <button key={a.id} className="talk-answer" onClick={() => answerRev(a.id)}>
                        <b>{a.label}</b>
                        <span className="muted small">{a.hint}</span>
                      </button>
                    ))}
                  </div>
                )}
                {t.reviewAnswer && (
                  <div className={`talk-outcome tone-${t.reviewTone}`}>
                    <div className="small muted">Deine Antwort: {rv.topic.answers.find((a) => a.id === t.reviewAnswer)?.label ?? t.reviewAnswer}</div>
                    <p>{t.reviewOutcome}</p>
                  </div>
                )}
              </>
            )}

            {/* Teil 2: Anliegen des Spielers */}
            {!needReview && (
              <>
                <div className="talk-topic">Anliegen: {topicDef(t.topic)?.title}</div>
                {v && <blockquote className="talk-quote">{v.topic.say(v.ctx)}</blockquote>}
                {!t.answer && v && (
                  <div className="talk-answers">
                    {v.answers.map((a) => (
                      <button key={a.id} className="talk-answer" onClick={() => answer(a.id)}>
                        <b>{a.label}</b>
                        <span className="muted small">{a.hint}</span>
                      </button>
                    ))}
                  </div>
                )}
                {t.answer && (
                  <div className={`talk-outcome tone-${t.tone}`}>
                    <div className="small muted">Deine Antwort: {v?.topic.answers.find((a) => a.id === t.answer)?.label ?? t.answer}</div>
                    <p>{t.outcome}</p>
                    <Effects t={t} drive={talkDrive(world, current)} />
                    {open > 0 && <button className="btn primary small" onClick={next}>Nächstes Gespräch</button>}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
