import { campDef, campEventView, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Scene } from '../../components/Scene.tsx';
import { campImage } from '../../images.ts';

/** Trainingslager: Camp und Ereignisse mit Antwortkarten */
export function CampEvents() {
  const { world, club, answerCampEvent } = useStore();
  const camp = summerOf(world, club?.id).camp;
  if (!club || !camp.events.length) return null;
  const def = campDef(camp.choice);
  return (
    <section data-tour="so-camp" className="card">
      <Scene img={campImage(camp.choice)} className="card-scene" />
      <h3>Im Trainingslager: {def.label} <span className="muted small">{camp.days} {camp.days === 1 ? 'Tag' : 'Tage'}</span></h3>
      <p className="muted small">{def.text}</p>
      <div className="press">
        {camp.events.map((e) => {
          const v = campEventView(world, club.id, e.id);
          if (!v) return null;
          return (
            <div key={e.id} className="talk-card">
              <div className="talk-topic">{v.ev.title}</div>
              <blockquote className="talk-quote">{v.ev.text(v.ctx)}</blockquote>
              {!e.result ? (
                <div className="talk-answers">
                  {v.ev.answers.map((a) => <button key={a.id} className="talk-answer" onClick={() => answerCampEvent(e.id, a.id)}><b>{a.label}</b><span className="muted small">{a.hint}</span></button>)}
                </div>
              ) : (
                <div className={`talk-outcome tone-${e.result.tone}`}>
                  <div className="small muted">Deine Entscheidung: {v.ev.answers.find((a) => a.id === e.result!.answer)?.label}</div>
                  <p>{e.result.outcome}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
