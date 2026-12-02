import { useState } from 'react';
import type { Stand } from '@ehm/schema';
import { STANDS } from '@ehm/schema';
import { pressQuestions, JERSEYS, seasonTicketOffer, ST, STAND_LABEL, CAMPS, campCost, campDef } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';
import { campImage } from '../../images.ts';
import { JerseyPreview } from '../../components/SponsorLogo.tsx';

/** Medientag: Pressekonferenz, Trikotvorstellung, Dauerkarten und Buchung des Trainingslagers */
export function MediaDay() {
  return (
    <>
      <PressConference />
      <Jersey />
      <SeasonTickets />
      <CampBooking />
    </>
  );
}

function PressConference() {
  const { world, club, answerPress } = useStore();
  if (!club) return null;
  const qs = pressQuestions(world, club.id);
  const press = world.offseason?.media.press ?? {};
  return (
    <section data-tour="so-media" className="card">
      <Scene img="media/pressekonferenz" className="card-scene" />
      <h3>Pressekonferenz <span className="muted small">{Object.keys(press).length} von {qs.length} Fragen</span></h3>
      <div className="press">
        {qs.map(({ q, ctx }) => {
          const r = press[q.id];
          return (
            <div key={q.id} className="talk-card">
              <div className="talk-topic">{q.who}</div>
              <blockquote className="talk-quote">{q.ask(ctx)}</blockquote>
              {!r ? (
                <div className="talk-answers">
                  {q.answers.map((a) => (
                    <button key={a.id} className="talk-answer" onClick={() => answerPress(q.id, a.id)}><b>{a.label}</b><span className="muted small">{a.hint}</span></button>
                  ))}
                </div>
              ) : (
                <div className={`talk-outcome tone-${r.tone}`}>
                  <div className="small muted">Deine Antwort: {q.answers.find((a) => a.id === r.answer)?.label}</div>
                  <p>{r.outcome}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Jersey() {
  const { world, club, presentJersey } = useStore();
  const j = world.offseason?.media.jersey;
  return (
    <section className="card">
      <Scene img="summer/trikotvorstellung" className="card-scene" />
      <h3>Trikotvorstellung</h3>
      {club && <div className="jersey-preview"><JerseyPreview club={club} season={world.season} label="Neues Trikot" /></div>}
      {j ? <p className={`talk-outcome tone-${j.tone}`}>{j.outcome}</p> : (
        <>
          <p className="muted small">Das neue Trikot wird gemeinsam mit dem Hauptsponsor vorgestellt (zählt als Pflichttermin). Welches Design geht in Serie?</p>
          <div className="pkg-grid">
            {JERSEYS.map((d) => <button key={d.id} className="pkg" onClick={() => presentJersey(d.id)}><b>{d.label}</b><span className="small">{d.hint}</span></button>)}
          </div>
        </>
      )}
    </section>
  );
}

function SeasonTickets() {
  const { world, club, setSeasonTicketTerms, sellSeasonTickets } = useStore();
  const [show, setShow] = useState(false);
  if (!club) return null;
  const st = club.stadium.seasonTickets;
  const sold = st.season === world.season && !!st.holders;
  const offer = seasonTicketOffer(world, club, st.discount, st.campaign);
  const total = (v: Record<Stand, number>) => STANDS.reduce((t, s) => t + v[s], 0);
  return (
    <section className="card">
      <Scene img="summer/dauerkarten" className="card-scene" />
      <div className="row-between">
        <h3>Dauerkarten</h3>
        {sold && <span className="tag up">{total(st.holders!).toLocaleString('de-DE')} verkauft · {euro(st.revenue)}</span>}
      </div>
      <p className="muted small">Dauerkarten gelten für alle Heimspiele, auch in den Playoffs. Das Geld kommt sofort, die Inhaber kommen auch zu schwachen Spielen – Einzelkarten verkaufst du nur noch für die übrigen Plätze. Mehr Rabatt und eine Kampagne verkaufen mehr, Fanstimmung und Kampfansage helfen. Verkauft wird spätestens zum Trainingslager.</p>
      {!sold && (
        <>
          <div className="st-row small">
            <span>Rabatt gegenüber Einzelkarten</span>
            <div className="segmented small-seg">
              {[0.1, 0.15, 0.2, 0.25, 0.3].map((d) => <button key={d} className={Math.abs(st.discount - d) < 0.001 ? 'on' : ''} onClick={() => setSeasonTicketTerms(d, st.campaign)}>{Math.round(d * 100)} %</button>)}
            </div>
          </div>
          <div className="st-row small">
            <span>Kampagne</span>
            <div className="segmented small-seg">
              {(Object.keys(ST.ST_CAMPAIGN) as (keyof typeof ST.ST_CAMPAIGN)[]).map((k) => <button key={k} className={st.campaign === k ? 'on' : ''} onClick={() => setSeasonTicketTerms(st.discount, k)}>{ST.ST_CAMPAIGN[k].label}{ST.ST_CAMPAIGN[k].cost ? ` (${euro(ST.ST_CAMPAIGN[k].cost)})` : ''}</button>)}
            </div>
          </div>
        </>
      )}
      <table className="stats st-table">
        <thead><tr><th>Bereich</th><th>Preis</th><th>{sold ? 'Verkauft' : 'Prognose'}</th></tr></thead>
        <tbody>
          {STANDS.map((s) => <tr key={s}><td>{STAND_LABEL[s]}</td><td>{euro(offer.price[s])}</td><td>{(sold ? st.holders![s] : offer.holders[s]).toLocaleString('de-DE')}</td></tr>)}
        </tbody>
      </table>
      {!sold && (
        <div className="st-row small">
          <span>Erlös ca. <b>{euro(offer.revenue)}</b>{offer.cost ? `, Kampagne ${euro(offer.cost)}` : ''}</span>
          <button className="btn primary small" onClick={() => setShow(true)}>Verkauf starten</button>
        </div>
      )}
      {show && !sold && (
        <div className="alert small">Verkauf mit {Math.round(st.discount * 100)} % Rabatt{st.campaign !== 'none' ? ` und ${ST.ST_CAMPAIGN[st.campaign].label}` : ''} starten? Danach sind die Bedingungen fest. <button className="btn primary small" onClick={() => { sellSeasonTickets(); setShow(false); }}>Ja, starten</button> <button className="btn ghost small" onClick={() => setShow(false)}>Abbrechen</button></div>
      )}
    </section>
  );
}

function CampBooking() {
  const { world, bookCamp } = useStore();
  const camp = world.offseason?.camp;
  if (!camp) return null;
  const choice = camp.choice;
  return (
    <section className="card">
      <div className="row-between">
        <h3>Trainingslager buchen</h3>
        <div className="segmented small-seg">
          {[1, 2].map((w) => <button key={w} className={camp.weeks === w ? 'on' : ''} onClick={() => bookCamp(choice ?? 'home', w)}>{w} {w === 1 ? 'Woche' : 'Wochen'}</button>)}
        </div>
      </div>
      <div className="pkg-grid">
        {CAMPS.map((c) => (
          <button key={c.id} className={`pkg ${choice === c.id ? 'on' : ''}`} onClick={() => bookCamp(c.id, camp.weeks)}>
            <Scene img={campImage(c.id)} className="pkg-img" />
            <b>{c.label}</b>
            <span className="small">{c.text}</span>
            <span className="small muted">{campCost(c.id, camp.weeks) ? euro(campCost(c.id, camp.weeks)) : 'keine Kosten'}</span>
          </button>
        ))}
      </div>
      {!choice && <p className="muted small">Ohne Buchung trainiert die Mannschaft zu Hause ({campDef(null).label}).</p>}
    </section>
  );
}
