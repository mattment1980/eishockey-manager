import { SiteStrip } from '../../components/SiteStrip.tsx';
import { useState } from 'react';
import { addDays, mondayOf, weekDays, formatDate, summerOf, inCamp, uncoveredNeeds, directorOf, daysBetween, SUMMER, OFFSEASON_PHASES, offseasonPhase } from '@ehm/core';
import { summerTermine, milestoneDate, youthDeadline, type SummerTermin } from '@ehm/data';
import { useStore } from '../../store.tsx';
import { simSummerNext, simSummerDay } from '../../worker.ts';
import { PageHelp } from '../../guide.tsx';
import { ClubName } from '../../ui.tsx';
import { SearchChip } from '../../components/SearchChip.tsx';
import { openTermin } from '../../components/summer/TerminHost.tsx';
import { TestGames, LiveTestMatch, type LiveTest } from '../offseason/TestGames.tsx';
import { FamiliaritySummary } from '../lineup/Tactics.tsx';
import { dm } from './Week.tsx';

const DAY = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/** Abschnitt der Sommerpause nach Datum (nur Anzeige) */
function section(date: string, termine: SummerTermin[]): string {
  const at = (id: SummerTermin['id']) => termine.find((t) => t.id === id)?.date;
  if (at('talks') && date < at('talks')!) return 'Saisonausklang';
  if (at('departure') && date < at('departure')!) return 'Kaderplanung';
  if (date.slice(5) < '08-01') return 'Urlaub';
  return 'Vorbereitung';
}

/**
 * Sommerpause im normalen Kalender (Z-6): dieselbe Wochenleiste wie in der Saison – die Tage laufen, jeder Termin liegt an
 * seinem Tag und öffnet dort sein Fenster (`TerminHost`); Fristen, Trainingslager und Testspiele stehen im Streifen.
 */
export function SummerWeek() {
  const { world, club, clubById, simulate, simulating, ticker } = useStore();
  const [live, setLive] = useState<LiveTest | null>(null);
  if (!club) return null;
  if (live) return <LiveTestMatch live={live} onClose={() => setLive(null)} />;
  const phase = offseasonPhase(world) ?? 0;
  const newSeason = OFFSEASON_PHASES[phase]?.newSeason;
  const today = ticker ?? world.date;
  const start = mondayOf(today);
  const days = weekDays(start);
  const termine = summerTermine(world, club.id);
  const seen = new Set(summerOf(world, club.id).seen);
  const tests = summerOf(world, club.id).tests ?? [];
  const nextT = termine.find((t) => t.date > world.date);
  const seasonEnd = milestoneDate(world, OFFSEASON_PHASES.length);
  const next = nextT?.date ?? seasonEnd;
  const needs = uncoveredNeeds(world, club.id, newSeason ? world.season : world.season + 1);
  const jump = next ? daysBetween(world.date, next) : 0;
  const fristen = termine.filter((t) => t.due && t.date <= world.date && t.due > world.date && t.due >= start && t.due < addDays(start, 7));
  const upcoming = termine.filter((t) => t.date >= start && t.date < addDays(start, 14));
  const go = (oneDay: boolean) => void simulate((w) => (oneDay ? simSummerDay(w) : simSummerNext(w, club.id)));

  return (
    <div className="stack cockpit wk summerwk">
      <div className="wk-head">
        <div className="wk-date" data-tour="page-banner">
          <div data-tour="week-bar">
            <span className="muted small">Sommerpause · {section(today, termine)}</span>
            <b>{`Woche ${dm(start)} – ${dm(addDays(start, 6))}${addDays(start, 6).slice(0, 4)}`}</b>
          </div>
          <div className="wk-tags">
            <span className={`tag wk-today${ticker ? ' ticking' : ''}`} data-tip="Heutiges Datum – „Weiter“ lässt die Tage laufen">heute {formatDate(today)}</span>
            <SearchChip />
          </div>
          <PageHelp id="match.summer" />
        </div>
        <div className="cockpit-actions wk-actions" data-tour="week-actions">
          <button className="btn primary" disabled={simulating} onClick={() => go(false)} data-tip="Die Tage laufen bis zum nächsten Termin (oder Testspiel); dort öffnet sich sein Fenster.">
            {simulating ? 'Tage laufen …' : nextT ? `Weiter: ${nextT.title} (${dm(nextT.date)})` : 'Weiter bis zum Saisonstart'}
          </button>
          <button className="btn" disabled={simulating} onClick={() => go(true)} data-tip="Genau einen Tag weiter">1 Tag</button>
        </div>
      </div>
      {needs.length > 0 && jump >= SUMMER.AWAY_DAYS && (
        <p className="alert small" data-tour="so-needs">Offene Stellen für die neue Saison ohne Suchauftrag: {needs.map((n) => `${n.label} (${n.missing})`).join(', ')}. {directorOf(world, club.id) ? 'Der Sportdirektor sucht nur mit Auftrag (Kader › Planer).' : 'Ohne Sportdirektor sucht niemand für dich (Staff › Markt).'}</p>
      )}

      <SiteStrip />
      <div className="week-strip sw-strip" data-tour="so-calendar">
        {days.map((d, i) => {
          const items = termine.filter((t) => t.date === d);
          const dueToday = termine.filter((t) => t.due === d);
          const game = tests.find((t) => t.date === d);
          const camp = newSeason && inCamp(world, club.id, d);
          const empty = !items.length && !dueToday.length && !game && !camp && d !== youthDeadline(world);
          return (
            <div key={d} className={`wday${d === today ? ' today' : ''}${d < today ? ' past' : ''}${camp ? ' sw-campday' : ''}${game ? ' game' : ''}${empty ? ' empty' : ''}`}>
              <div className="wday-head"><b>{DAY[i]}</b><span>{dm(d)}</span></div>
              {empty && <span className="muted small">frei</span>}
              {items.map((t) => (
                <button key={t.key} className={`tag termin sw-termin${seen.has(t.key) ? ' seen' : ''}${t.date > world.date ? ' future' : ''}`} disabled={t.date > world.date} onClick={() => openTermin(t.key)} data-tip={t.date > world.date ? `Am ${formatDate(t.date)}` : 'Fenster öffnen'}>
                  {seen.has(t.key) ? '✓ ' : ''}{t.title}
                </button>
              ))}
              {dueToday.map((t) => <span key={`f${t.key}`} className="sw-due small" data-tip={`Bis heute: ${t.title} – danach entscheiden Co-Trainer bzw. Vorstand`}>Frist: {t.title}</span>)}
              {d === youthDeadline(world) && !dueToday.some((t) => t.id === 'youth') && <span className="sw-due small">Frist Nachwuchs</span>}
              {game && (
                <span className={`sw-game small ${game.result ? (game.result.score[0] > game.result.score[1] ? 'win' : 'loss') : ''}`}>
                  Testspiel {game.home ? 'vs.' : '@'} <ClubName c={clubById.get(game.opponent)!} />{game.result ? ` ${game.result.score[0]}:${game.result.score[1]}` : ''}
                </span>
              )}
              {camp && <span className="sw-camp small">Trainingslager</span>}
            </div>
          );
        })}
      </div>

      <section className="card" data-tour="so-termine">
        <h3>Termine</h3>
        {fristen.length > 0 && <p className="small">Fristen diese Woche: {fristen.map((t) => `${t.title} bis ${formatDate(t.due!)}`).join(' · ')}</p>}
        <ul className="sw-list">
          {upcoming.length === 0 && <li className="muted small sw-empty">In den nächsten zwei Wochen keine Termine{nextT ? ` – nächster: ${nextT.title} am ${formatDate(nextT.date)}` : ''}.</li>}
          {upcoming.map((t) => (
            <li key={t.key} className={seen.has(t.key) ? 'seen' : ''}>
              <span className="muted small">{DAY[(new Date(`${t.date}T12:00:00Z`).getUTCDay() + 6) % 7]} {dm(t.date)}</span>
              <b>{t.title}</b>
              {t.due && <span className="muted small">Frist {dm(t.due)}</span>}
              {t.date <= world.date ? <button className="btn ghost small" onClick={() => openTermin(t.key)}>{seen.has(t.key) ? 'Noch einmal' : 'Öffnen'}</button> : <span className="muted small">kommt</span>}
            </li>
          ))}
        </ul>
      </section>

      {newSeason && <TestGames onLive={setLive} />}
      {newSeason && <FamiliaritySummary />}

      {world.market.news.length > 0 && (
        <section className="card flush">
          <h3 className="card-title">Nachrichten</h3>
          <ul className="news">
            {world.market.news.slice(0, 10).map((n, i) => (
              <li key={i} className={n.mine ? 'mine' : ''}><small className="muted">{formatDate(n.date)}</small><span>{n.text}</span></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
