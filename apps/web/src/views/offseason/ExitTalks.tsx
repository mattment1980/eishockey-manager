import { useMemo, useState } from 'react';
import { talkView, topicDef, toDisplay1, overall, summerOf } from '@ehm/core';
import type { ExitTalk } from '@ehm/schema';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { Scene } from '../../components/Scene.tsx';

const ROLE: Record<string, string> = { star: 'Star', top: 'Topspieler', regular: 'Stammspieler', depth: 'Ergänzung', prospect: 'Talent' };
const pct = (f: number) => `${f >= 1 ? '+' : '−'}${Math.round(Math.abs(f - 1) * 100)} %`;
const sgn = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(Math.round(v))}`;

/** Wirkung eines geführten Gesprächs als kurze Chips */
function Effects({ t }: { t: ExitTalk }) {
  return (
    <span className="talk-fx">
      {t.dev !== 1 && <span className={`tag ${t.dev > 1 ? 'up' : 'down'}`} data-tip="Wirkung auf den Entwicklungsschritt im Sommertraining">Sommer {pct(t.dev)}</span>}
      {t.startMorale !== 0 && <span className={`tag ${t.startMorale > 0 ? 'up' : 'down'}`} data-tip="Moral zum Saisonstart">Moral {sgn(t.startMorale)}</span>}
      {t.byCoach && <span className="tag" data-tip="Dieses Gespräch hat der Co-Trainer geführt">Co-Trainer</span>}
    </span>
  );
}

/** Saison-Exit-Gespräche: Liste der Spieler, aktuelles Gespräch mit Antwortkarten, Ergebnis als Meldung */
export function ExitTalks() {
  const { world, club, byId, answerTalk, coachTalks } = useStore();
  const talks = summerOf(world, club?.id).talks ?? {};
  const list = useMemo(() => Object.values(talks).sort((a, b) => (byId.get(b.playerId) ? overall(byId.get(b.playerId)!) : 0) - (byId.get(a.playerId) ? overall(byId.get(a.playerId)!) : 0)), [talks, byId]);
  const firstOpen = list.find((t) => !t.answer)?.playerId ?? null;
  const [sel, setSel] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  if (!list.length) return null;
  const open = list.filter((t) => !t.answer).length;
  const current = sel ?? last ?? firstOpen ?? list[0].playerId;
  const t = talks[current];
  const v = t ? talkView(world, current) : null;
  const p = byId.get(current) ?? world.players.find((x) => x.id === current);

  const answer = (id: string) => { answerTalk(current, id); setLast(current); setSel(null); };
  const next = () => { setLast(null); setSel(list.find((x) => !x.answer && x.playerId !== current)?.playerId ?? null); };

  return (
    <section data-tour="so-exit" className="card talks">
      <Scene img="summer/exit-gespraech" className="card-scene" />
      <div className="row-between">
        <h3>Saison-Exit-Gespräche <span className="muted small">{list.length - open} von {list.length} geführt</span></h3>
        {open > 0 && <button className="btn ghost small" onClick={coachTalks} data-tip="Der Co-Trainer gibt in allen offenen Gesprächen die Standardantwort">Restliche führt der Co-Trainer</button>}
      </div>
      <p className="muted small">Jeder Spieler kommt mit seiner Bilanz und einem Anliegen. Deine Antwort wirkt auf seine Entwicklung im Sommertraining und auf seine Moral zum Saisonstart – manches auch auf Vertrag und Kasse.</p>
      <div className="talks-grid">
        <ul className="talk-list">
          {list.map((x) => {
            const pl = byId.get(x.playerId);
            return (
              <li key={x.playerId} className={`${x.playerId === current ? 'on' : ''} ${x.answer ? `done tone-${x.tone}` : ''}`} onClick={() => { setSel(x.playerId); setLast(null); }}>
                <span className="talk-dot" aria-hidden="true">{x.answer ? '✓' : '•'}</span>
                <span className="talk-name">{pl ? `${pl.firstName[0]}. ${pl.lastName}` : x.playerId}</span>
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
            <div className="talk-topic">{topicDef(t.topic)?.title}</div>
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
                <Effects t={t} />
                {open > 0 && <button className="btn primary small" onClick={next}>Nächstes Gespräch</button>}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
