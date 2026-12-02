import { useEffect, useState, type CSSProperties } from 'react';
import type { Club, Fixture } from '@ehm/schema';
import { withTempPlayers, nextFixtureOf, matchInputFor, commentaryContext, openSponsorTermine, weekStatus, stageLabel, stageName, isImport, formatDate, addDays, pendingCtx, type MatchResult, type Side, type CommentaryContext, compOf, rulesOf, leagueOfClub, finalPlaceOf, matchPreview, type MatchPreview, prepareMatchday, lineupQuestion, lineupStuck, mondayOf, fixturesOfClub, homeGameForecast } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { LiveMatch } from '../../components/LiveMatch.tsx';
import { simMatch, simDay, simDays } from '../../worker.ts';
import { Offseason } from '../offseason/Offseason.tsx';
import { offseasonPhase } from '@ehm/data';
import { dm, WeekStrip, WeekInfo, NextGameTile, LeagueTable } from './Week.tsx';
import { FeedPanel } from './Feed.tsx';
import { DayGames, NewsCard } from './DayGames.tsx';
import { PendingEventCard } from '../club/Events.tsx';
import { Alerts } from './Alerts.tsx';
import { PageHelp } from '../../guide.tsx';
import { digestHold } from '../../digest.ts';
import { savePendingLive, loadPendingLive, clearPendingLive, type PendingLive } from '../../store/persistence.ts';

export function Matchday({ onLeague, onLineup }: { onLeague: () => void; onLineup: () => void }) {
  const { world, club, byId, clubById, simulate, simulating, startWeek, decideEvent, prepareMatchday: prepareStore } = useStore();
  /** Rückfrage zur Aufstellung für diesen vorbereiteten Spieltag geschlossen (Hinweis bleibt in der Leiste) */
  const [askClosed, setAskClosed] = useState<string | null>(null);
  /** Abgeschlossene Woche bestätigt (Montag) – erst danach zeigt die Seite die nächste Woche (T-06) */
  const [ackWeek, setAckWeek] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  /** Streifen zeigt die kommende Woche zum Vorplanen */
  const [ahead, setAhead] = useState(false);
  /** Handy: eingeschobene Leiste (Feed links, Tabelle rechts) */
  const [drawer, setDrawer] = useState<'left' | 'right' | null>(null);
  const [live, setLive] = useState<{ result: MatchResult; fixture: Fixture; sides: [Club, Club]; context: CommentaryContext; preview: MatchPreview; spectators?: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Unterbrochenes Live-Spiel (Browser während des Spiels geschlossen) */
  const [paused, setPaused] = useState<PendingLive | null>(null);
  // Info-Fenster warten, solange ein Live-Spiel läuft oder unterbrochen ist (Ergebnis steht beim Anpfiff fest)
  const watching = !!live || !!paused;
  useEffect(() => (watching ? digestHold.add() : undefined), [watching]);
  const nextId = club && compOf(world, club.id) ? nextFixtureOf(compOf(world, club.id)!, club.id)?.id : undefined;
  useEffect(() => {
    let alive = true;
    void loadPendingLive().then((p) => {
      if (!alive || !p) return;
      if (p.fixtureId === nextId) setPaused(p);
      // längst gebucht oder veraltet (gesicherte Testspiele der Sommerpause bleiben liegen, die verwaltet TestGames)
      else { setPaused(null); if (!(world.offseason?.tests ?? []).some((t) => t.id === p.fixtureId)) void clearPendingLive(); }
    });
    return () => { alive = false; };
  }, [nextId]);
  if (!club || !club.matchplan) return null;
  const comp = compOf(world, club.id)!;
  const plan = club.matchplan;
  const rules = rulesOf(world, club.id);
  const format = leagueOfClub(world, club.id).format;
  const next = nextFixtureOf(comp, club.id);
  const importsDressed = [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies].filter((id) => isImport(byId.get(id)!, 'DE')).length;
  // Aufstellung zum Anpfiff (S-11/S-12): verletzte, gesperrte oder abgegebene Spieler → Rückfrage statt stiller Änderung
  const issues = lineupQuestion(world, club.id);
  // Dünner Kader: kein gesunder Ersatz – der Spieler muss trotzdem ran (sperrt nicht, nur Hinweis)
  const stuck = world.prepared && world.prepared > world.date ? lineupStuck(world, club.id) : [];
  const importsOk = importsDressed <= rules.importSlotsGame;
  const lineupOk = importsOk && !issues.length;
  /** Spieltag bis zum Anpfiff vorbereiten; null, wenn die Aufstellung erst geklärt werden muss */
  const kickoff = () => {
    const ready = prepareMatchday(world);
    if (ready !== world) prepareStore();
    if (lineupQuestion(ready, club.id).length) { setAskClosed(null); return null; }
    return ready;
  };
  const seriesOf = (f: Fixture) => comp.series.find((s) => s.id === f.seriesId);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError(null);
    try { await fn(); } catch (err) { setError(err instanceof Error ? err.message : String(err)); } finally { setBusy(null); }
  }

  const resumeLive = (p: PendingLive) => {
    if (!next || p.fixtureId !== next.id) return;
    setLive({ result: p.result, fixture: next, sides: [clubById.get(next.home)!, clubById.get(next.away)!], context: p.context, preview: p.preview!, spectators: p.spectators });
  };
  const bookPaused = (p: PendingLive) => run('day', async () => {
    await simulate((w) => simDay(w, { [p.fixtureId]: p.result }));
    await clearPendingLive();
    setPaused(null);
  });

  const playLive = () => run('live', async () => {
    if (!next) return;
    if (paused?.fixtureId === next.id) { resumeLive(paused); return; } // gesichertes Ergebnis gilt
    // Erst bis zum Anpfiff vorbereiten (Training, Heilung, Ereignisse der Woche) – sonst spielen Verletzte mit (S-11)
    const ready = kickoff();
    if (!ready) return;
    const input = { ...matchInputFor(ready, next), keepEvents: true };
    // Kontext vor dem Spiel festhalten (Tabelle und Saisonzahlen ohne dieses Spiel)
    const context = withTempPlayers(commentaryContext(ready, next), input);
    const preview = matchPreview(ready, next);
    // Zuschauer wie in der Abrechnung (Prognose am Spieltag) – für die Anzeigetafel (T-05)
    const spectators = homeGameForecast(ready, next, { gameDay: true }).total;
    const result = await simMatch(input);
    // Ergebnis sofort sichern: wird der Browser im Spiel geschlossen, geht es beim nächsten Start weiter
    await savePendingLive({ fixtureId: next.id, date: next.date, result, context, preview, spectators });
    setLive({ result, fixture: next, sides: [clubById.get(next.home)!, clubById.get(next.away)!], context, preview, spectators });
  });


  if (live) {
    const ser = seriesOf(live.fixture);
    return (
      <LiveMatch
        result={live.result}
        sides={live.sides}
        mySide={(live.sides[0].id === club.id ? 0 : 1) as Side}
        plan={plan}
        format={format}
        playoff={live.fixture.stage !== 'regular'}
        subtitle={ser ? `${ser.roundName} · Spiel ${live.fixture.gameNo}` : `Spieltag ${live.fixture.day}`}
        doneLabel="Zurück zur Woche"
        bookingLabel="Simuliere übrige Spiele …"
        book={async () => { await simulate((w) => simDay(w, { [live.fixture.id]: live.result })); await clearPendingLive(); }}
        onDone={() => { setLive(null); setPaused(null); }}
        context={live.context}
        preview={live.preview}
        spectators={live.spectators}
      />
    );
  }

  // --- Sommerpause (Saisonende bis Saisonstart)
  if (offseasonPhase(world) !== null) return <Offseason />;

  // Wochenablauf: erst „Zum nächsten Spiel“ (Training bis zum Spieltag), dann die Spieltage der Woche
  const week = weekStatus(world, club.id);
  // Nur ein gültiges Ereignis blockiert (ein veraltetes ohne Karte darf die Woche nicht festhalten)
  const pend = pendingCtx(world, club.id);
  const pending = !!pend;
  const pendingTitle = pend ? pend.def.title(pend.ctx) : '';
  const toDecision = () => {
    const el = document.getElementById('entscheidung');
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('flash');
    void el.offsetWidth; // Animation neu starten
    el.classList.add('flash');
  };
  // T-06: Nach dem letzten eigenen Spiel bleibt die Woche stehen, bis „Nächste Woche starten“ geklickt wird
  const curStart = mondayOf(world.date);
  const curGames = fixturesOfClub(world, club.id).filter((f) => f.date >= curStart && f.date < addDays(curStart, 7));
  const weekDone = !!week && week.start > curStart && curGames.length > 0 && curGames.every((f) => f.result) && ackWeek !== curStart && !pending;
  const shown = weekDone ? { start: curStart, fixtures: curGames, started: true, needsStart: false } : week;
  const needsStart = !!week?.needsStart;
  const regularRunning = !comp.finalStandings;
  const mySeries = comp.series.filter((s) => s.high === club.id || s.low === club.id);
  const inActiveSeries = mySeries.some((s) => !s.winner);
  const place = finalPlaceOf(world, club.id) ?? 0;
  const waitingForQuarter = !!comp.finalStandings && mySeries.length === 0 && place <= format.directPlayoffs[1];
  const eliminated = !!comp.finalStandings && !next && !inActiveSeries && !waitingForQuarter;
  const survived = eliminated && mySeries.some((s) => s.stage === 'playdowns') && !comp.down.includes(club.id);
  const locked = !!busy || simulating;
  const status = !next ? (comp.down.includes(club.id) ? 'Abgestiegen' : survived ? 'Klassenerhalt geschafft' : eliminated ? 'Saison beendet – die übrigen Serien laufen noch' : waitingForQuarter ? `Platz ${place}: direkt im ${comp.groups.length > 1 ? 'Achtelfinale' : 'Viertelfinale'} – ihr wartet auf die Pre-Playoffs` : 'An diesem Spieltag spielfrei') : null;
  const week0 = shown ? dm(shown.start) : '';
  const week1 = shown ? `${dm(addDays(shown.start, 6))}${addDays(shown.start, 6).slice(0, 4)}` : '';
  const opp = next ? (next.home === club.id ? next.away : next.home) : null;
  const openTermine = openSponsorTermine(club, world.season);
  const mood = next && next.stage !== 'regular' ? stageName(next.stage) : opp && club.rivals.includes(opp) ? 'Derby-Woche' : null;
  // Termine planen: vor dem Start die anstehende Woche; läuft die Woche, wahlweise schon die nächste (Vorplanen)
  const canAhead = !!week && week.started && !weekDone;
  const aheadWeek = canAhead ? (() => {
    const start = addDays(week.start, 7);
    const fixtures = fixturesOfClub(world, club.id).filter((f) => f.date >= start && f.date < addDays(start, 7));
    return { start, fixtures, started: false, needsStart: true };
  })() : null;
  const stripWeek = ahead && aheadWeek ? aheadWeek : shown;
  const planning = !!stripWeek && ((ahead && !!aheadWeek) || (!!week && needsStart && !weekDone));

  return (
    <div className={`stack cockpit wk${drawer ? ` open-${drawer}` : ''}`}>
      <div className="wk-head">
        <div className="wk-date" data-tour="page-banner" style={{ '--club': club.colors.primary } as CSSProperties}>
          <div data-tour="week-bar">
            <span className="muted small">{stageLabel(comp, club.id)}</span>
            <b>{week ? `Woche ${week0} – ${week1}` : 'Woche'}</b>
          </div>
          <div className="wk-tags">
            {mood && <span className="tag wk-mood">{mood}</span>}
            {week && comp.day === 0 && world.date < week.start && <span className="tag" data-tip="Bis zum ersten Spieltag läuft die Zeit (Training, Monatsabrechnung, Markt) beim ersten Spiel automatisch ab.">Saisonstart · heute {formatDate(world.date)}</span>}
            {openTermine > 0 && <span className="tag cockpit-sponsor" data-tip="Pflichttermine aus den Sponsorenverträgen: Termin „Werbedreh“ oder Spieltagsaktion „Business-Spieltag“ – offene Termine kosten Zufriedenheit">Sponsoren: {openTermine} Pflichttermin{openTermine > 1 ? 'e' : ''} offen</span>}
          </div>
          <PageHelp id="match" />
        </div>
        <div className="cockpit-actions wk-actions" data-tour="week-actions">
          {pending ? (
            <>
              <button className="btn primary cockpit-decision" onClick={toDecision} data-tip="Zuerst diese Entscheidung treffen – die Antworten stehen in der Karte darunter.">
                Entscheidung: {pendingTitle} ↓
              </button>
              <button className="btn" onClick={() => decideEvent()} disabled={locked} data-tip={`Der Co-Trainer wählt „${pend!.def.options.find((o) => o.id === pend!.def.fallback)?.label}“, danach geht es weiter.`}>
                Co-Trainer entscheidet
              </button>
            </>
          ) : weekDone ? (
            <button className="btn primary" onClick={() => { setAckWeek(curStart); setAhead(false); }} disabled={locked} data-tip="Die Woche ist gespielt – weiter zur Planung der nächsten Woche">Nächste Woche starten</button>
          ) : needsStart ? (
            <button className="btn primary" onClick={() => { startWeek(); setAhead(false); }} disabled={locked} data-tip="Spielt die Trainingstage (und Termine) bis zum nächsten Spiel durch – danach kommt die Aufstellung, dann das Spiel.">Zum nächsten Spiel</button>
          ) : next ? (
            <>
              <button className="btn primary" onClick={playLive} disabled={locked || !lineupOk}>{busy === 'live' ? 'Lade …' : `Live: ${next.home === club.id ? 'gegen' : 'bei'} ${clubById.get(next.home === club.id ? next.away : next.home)!.shortName}`}</button>
              <button className="btn" onClick={() => (paused?.fixtureId === next.id ? bookPaused(paused) : kickoff() && run('day', () => simulate((w) => simDay(w))))} disabled={locked || !lineupOk}>{busy === 'day' ? 'Simuliere …' : 'Sofort'}</button>
            </>
          ) : (
            <button className="btn primary" onClick={() => kickoff() && run('day', () => simulate((w) => simDay(w)))} disabled={locked || !!issues.length}>{busy === 'day' ? 'Simuliere …' : 'Spieltag simulieren'}</button>
          )}
          <div className="cockpit-more">
            <button className="btn" onClick={() => setMore(!more)} aria-expanded={more} disabled={locked || !!paused} data-tip={paused ? 'Erst das unterbrochene Live-Spiel abschließen' : undefined}>Schnell weiter ▾</button>
            {more && (
              <div className="cockpit-menu" onClick={() => setMore(false)}>
                {!next && !eliminated && <button onClick={() => run('own', () => simulate((w) => simDays(w, 100, { untilOwnGameOf: club.id, coverLineupOf: club.id })))}>Bis zum nächsten eigenen Spiel</button>}
                <button onClick={() => run('5', () => simulate((w) => simDays(w, 5, { coverLineupOf: club.id })))} disabled={!importsOk}>5 Spieltage</button>
                {regularRunning && <button onClick={() => run('reg', () => simulate((w) => simDays(w, 200, { untilRegularEnd: true, coverLineupOf: club.id })))} disabled={!importsOk}>Bis Hauptrundenende</button>}
                {!regularRunning && <button onClick={() => run('all', () => simulate((w) => simDays(w, 200, { coverLineupOf: club.id })))} disabled={!importsOk}>Bis Saisonende</button>}
                <p className="muted small">Eigene Spiele laufen mit deiner Aufstellung und Taktik, das Training nach deinem Plan oder dem des Co-Trainers; offene Entscheidungen trifft der Co-Trainer. Fällt ein aufgestellter Spieler aus, stellt der Co-Trainer ohne Rückfrage um.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Alerts issues={issues} askClosed={askClosed} setAskClosed={setAskClosed} stuck={stuck} next={next} paused={paused} resumeLive={resumeLive} bookPaused={bookPaused} locked={locked} onLineup={onLineup} />
      {error && <div className="alert">Die Simulation wurde wegen eines Fehlers abgebrochen ({error}). Der Spielstand ist unverändert.</div>}
      {busy && busy !== 'live' && <p className="muted small">Simuliere …</p>}
      {next && importsDressed > rules.importSlotsGame && <div className="alert">Zu viele Ausländer aufgestellt ({importsDressed}/{rules.importSlotsGame}). Bitte unter „Reihen“ korrigieren.</div>}
      {status && <p className="cockpit-status small">{status}</p>}
      <div id="entscheidung"><PendingEventCard /></div>

      {stripWeek && (
        <div className="wk-strip">
          {canAhead && (
            <div className="segmented small-seg wk-weeksel">
              <button className={!ahead ? 'on' : ''} onClick={() => setAhead(false)}>Diese Woche</button>
              <button className={ahead ? 'on' : ''} onClick={() => setAhead(true)} data-tip="Training und Termine der kommenden Woche schon jetzt planen – gilt bei „Zum nächsten Spiel“">Nächste Woche planen</button>
            </div>
          )}
          <WeekStrip st={stripWeek} next={weekDone ? null : next} plan={planning} ahead={ahead && !!aheadWeek} />
          {shown && !ahead && <WeekInfo st={shown} />}
        </div>
      )}

      <div className="wk-grid">
        <div className="wk-news-col"><NewsCard /></div>
        <div className="wk-mid">
          {next ? <NextGameTile fixture={next} /> : <section className="card tile"><h3>Nächstes Spiel</h3><p className="small muted">{status}</p></section>}
          <DayGames next={next} />
        </div>
        <aside className="wk-side wk-right" aria-label="Tabelle"><LeagueTable go={onLeague} /></aside>
      </div>

      <aside className="wk-side wk-left wk-feedrow" aria-label="Social-Media-Feed"><FeedPanel /></aside>
      <button className="wk-grip left" onClick={() => setDrawer(drawer === 'left' ? null : 'left')} aria-expanded={drawer === 'left'}>Feed</button>
      <button className="wk-grip right" onClick={() => setDrawer(drawer === 'right' ? null : 'right')} aria-expanded={drawer === 'right'}>Tabelle</button>
      {drawer && <div className="wk-backdrop" onClick={() => setDrawer(null)} />}
    </div>
  );
}
