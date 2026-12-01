import { useState } from 'react';
import { youthOf, talentReport, academyRating, freeRosterSpots, YOUTH, retrainHint } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName } from '../../ui.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';

const NEED_TEXT = { hoch: 'Bedarf hoch', mittel: 'Bedarf mittel', gering: 'Bedarf gering' } as const;

/** Talenteabend: Der Nachwuchsjahrgang stellt sich vor – mit Scouting-Bericht je Talent */
export function TalentEvening() {
  const { world, club, signYouth, releaseYouth, coachYouth } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  if (!club) return null;
  const open = youthOf(world, club.id);
  if (!open.length) return null;
  const reports = open.map((p) => talentReport(world, club.id, p)).sort((a, b) => b.stars - a.stars);
  const spots = freeRosterSpots(world, club.id);
  return (
    <section data-tour="so-talent" className="card talent-evening">
      <Scene img="summer/talenteabend" className="card-scene" />
      <div className="row-between">
        <div>
          <h3>Talenteabend · Jahrgang {world.season + 1}</h3>
          <p className="muted small">Im Vereinsheim stellt der Nachwuchsleiter die {open.length} Talente vor. Nachwuchsarbeit {academyRating(world, club.id)}/20 · Fördervertrag {YOUTH.YEARS} Jahre, {euro(YOUTH.SALARY)} pro Jahr · noch {Math.max(0, spots)} Kaderplätze frei.</p>
        </div>
        <button className="btn ghost small" onClick={coachYouth} data-tip="Empfohlene Talente bekommen einen Fördervertrag, der Rest wird freigegeben">Co-Trainer entscheidet</button>
      </div>
      <div className="talent-grid">
        {reports.map((r) => (
          <article key={r.player.id} className={`talent-card ${r.recommend ? 'rec' : ''}`}>
            <header>
              <span className={`pos pos-${r.player.position}`}>{r.player.position}</span>
              <div>
                <b><PlayerName p={r.player} full /></b>
                <div className="muted small">{r.age} Jahre · Stärke {r.overall} · {r.potential}</div>
              </div>
              <span className="talent-stars" data-tip="Einschätzung des Nachwuchsleiters">{'★'.repeat(Math.round(r.stars))}<span className="muted">{'★'.repeat(5 - Math.round(r.stars))}</span></span>
            </header>
            <blockquote className="talk-quote">{r.quote}</blockquote>
            <dl className="talent-facts">
              <dt>Stärken</dt><dd>{r.strengths.join(', ')}</dd>
              <dt>Baustellen</dt><dd>{r.weaknesses.join(', ')}</dd>
              <dt>Trainingsfleiß</dt><dd>{r.work}</dd>
              <dt>Kader</dt><dd><span className={`tag ${r.need === 'hoch' ? 'up' : r.need === 'gering' ? 'down' : ''}`}>{NEED_TEXT[r.need]}</span> {r.depth} Spieler auf der Position{r.beats ? ` · schon heute besser als ${r.beats}` : ''}</dd>
              {r.player.position !== 'G' && <><dt>Flexibel</dt><dd className="muted small">umschulbar auf {retrainHint(r.player)}</dd></>}
            </dl>
            <footer>
              <span className="muted small">{r.recommend ? 'Empfehlung: übernehmen' : 'Empfehlung: freigeben'}</span>
              <span className="row-gap">
                <button className="btn small primary" onClick={() => setMsg(signYouth(r.player.id))}>Fördervertrag</button>
                <button className="btn small ghost" onClick={() => releaseYouth(r.player.id)}>Freigeben</button>
              </span>
            </footer>
          </article>
        ))}
      </div>
      {msg && <p className="loss small">{msg}</p>}
    </section>
  );
}
