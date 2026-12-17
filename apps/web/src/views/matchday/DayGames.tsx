import { useState } from 'react';
import type { Fixture } from '@ehm/schema';
import { compOf, fixturesOfDay, formatDate } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { ClubName, useUi } from '../../ui.tsx';
import { Crest } from '../../components/Crest.tsx';
import { Scene } from '../../components/Scene.tsx';
import { ownRound } from '../../labels.ts';

const resultText = (f: Fixture) =>
  f.result ? `${f.result.score[0]}:${f.result.score[1]}${f.result.decidedIn === 'OT' ? ' n.V.' : f.result.decidedIn === 'SO' ? ' n.P.' : ''}` : '–';

/**
 * Die anderen Spiele: vor dem eigenen Spiel die Paarungen des nächsten Spieltags, danach die Ergebnisse des letzten.
 * Umschaltbar, solange es beides gibt.
 */
export function DayGames({ next }: { next: Fixture | null }) {
  const { world, club, clubById } = useStore();
  const { openReport } = useUi();
  const comp = club ? compOf(world, club.id) : undefined;
  const lastDay = comp?.day ?? 0;
  const last = comp && lastDay > 0 ? fixturesOfDay(comp, lastDay) : [];
  const upcoming = comp && next ? fixturesOfDay(comp, next.day) : [];
  // gerade gespielt (Datum des letzten Spieltags = heute) → Ergebnisse, sonst die nächsten Paarungen
  const auto: 'last' | 'next' = !upcoming.length || (last.length > 0 && last[0].date === world.date) ? 'last' : 'next';
  const [pick, setPick] = useState<'last' | 'next' | null>(null);
  if (!club || !comp) return null;
  const mode = pick ?? auto;
  const list = mode === 'last' ? last : upcoming;
  const seriesOf = (f: Fixture) => comp.series.find((s) => s.id === f.seriesId);
  const title = mode === 'last' ? (last[0]?.stage === 'regular' ? `Spieltag ${ownRound(comp, club.id, lastDay)}` : 'Letzter Spieltag') : next?.stage === 'regular' ? `Spieltag ${ownRound(comp, club.id, next.day)}` : 'Nächster Spieltag';
  return (
    <section className="card flush wk-daygames" data-tour="week-games">
      <div className="row-between card-title">
        <h3>{title} {list[0] && <span className="muted small">· {formatDate(list[0].date)}</span>}</h3>
        {last.length > 0 && upcoming.length > 0 && (
          <div className="segmented small-seg">
            <button className={mode === 'last' ? 'on' : ''} onClick={() => setPick('last')}>Ergebnisse</button>
            <button className={mode === 'next' ? 'on' : ''} onClick={() => setPick('next')}>Nächste</button>
          </div>
        )}
      </div>
      {list.length ? (
        <ul className="results compact">
          {list.map((f) => {
            const h = clubById.get(f.home)!, a = clubById.get(f.away)!;
            const ser = seriesOf(f);
            const mine = f.home === club.id || f.away === club.id;
            return (
              <li key={f.id} className={mine ? 'mine' : ''}>
                <span className="res-team"><ClubName c={h} crest={18} /></span>
                {f.result ? <button className="res-score res-link" onClick={() => openReport(f.id)} data-tip="Spielbericht">{resultText(f)}</button> : <b className="res-score muted">–:–</b>}
                <span className="res-team right"><ClubName c={a} /><Crest club={a} size={18} /></span>
                {ser && <small className="res-series muted">{ser.roundName}: {clubById.get(ser.high)!.shortName} {ser.winsHigh}:{ser.winsLow} {clubById.get(ser.low)!.shortName}{ser.winner ? ` – ${clubById.get(ser.winner)!.shortName} weiter` : ''}</small>}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty-state"><Scene img="ui/leer-nachrichten" /><p className="small muted">Noch keine Spiele.</p></div>
      )}
    </section>
  );
}

/** Nachrichten aus Verein und Liga (volle Breite unten) */
export function NewsCard() {
  const { world } = useStore();
  const [all, setAll] = useState(false);
  const news = world.market.news;
  if (!news.length) {
    return <section className="card empty-state" data-tour="week-news"><Scene img="ui/leer-nachrichten" /><p className="small muted">Noch keine Nachrichten. Verletzungen, Transfers und Meldungen aus dem Verein erscheinen hier.</p></section>;
  }
  return (
    <section className="card flush wk-news" data-tour="week-news">
      <div className="row-between card-title"><h3>Nachrichten</h3>{news.length > 12 && <button className="btn ghost small" onClick={() => setAll(!all)}>{all ? 'weniger' : 'alle anzeigen'}</button>}</div>
      <ul className="news">
        {news.slice(0, all ? 40 : 12).map((n, i) => (
          <li key={i} className={n.mine ? 'mine' : ''}><small className="muted">{formatDate(n.date)}</small><span>{n.text}</span></li>
        ))}
      </ul>
    </section>
  );
}
