import { useEffect, useState } from 'react';
import type { Club, Fixture } from '@ehm/schema';
import { withTempPlayers, nextFixtureOf, matchInputFor, commentaryContext, openSponsorTermine, weekStatus, stageLabel, fixturesOfDay, isImport, formatDate, addDays, pendingCtx, type MatchResult, type Side, type CommentaryContext, compOf, rulesOf, leagueOfClub, finalPlaceOf, matchPreview, type MatchPreview, prepareMatchday, lineupQuestion, lineupStuck, shortageFor, SHORTAGE, mondayOf, fixturesOfClub, homeGameForecast } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { LiveMatch } from '../../components/LiveMatch.tsx';
import { simMatch, simDay, simDays } from '../../worker.ts';
import { Offseason } from '../offseason/Offseason.tsx';
import { offseasonPhase } from '@ehm/data';
import { ClubName, PlayerName, useUi } from '../../ui.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { dm, WeekStrip, WeekInfo, WeekPlanning, NextGameTile, TableTile, SquadTile } from './Week.tsx';
import { PendingEventCard } from '../club/Events.tsx';
import { PageBanner, Scene } from '../../components/Scene.tsx';
import { ThreeStars } from '../../components/MatchInfo.tsx';
import { digestHold } from '../../digest.ts';
import { savePendingLive, loadPendingLive, clearPendingLive, type PendingLive } from '../../store/persistence.ts';

const resultText = (f: Fixture) =>
  f.result ? `${f.result.score[0]}:${f.result.score[1]}${f.result.decidedIn === 'OT' ? ' n.V.' : f.result.decidedIn === 'SO' ? ' n.P.' : ''}` : '–';

export function Matchday({ onTraining, onLeague, onLineup }: { onTraining: () => void; onLeague: () => void; onLineup: () => void }) {
  const { world, club, byId, clubById, simulate, simulating, startWeek, decideEvent, prepareMatchday: prepareStore, coverLineup } = useStore();
  /** Rückfrage zur Aufstellung für diesen vorbereiteten Spieltag geschlossen (Hinweis bleibt in der Leiste) */
  const [askClosed, setAskClosed] = useState<string | null>(null);
  const { openReport } = useUi();
  /** Abgeschlossene Woche bestätigt (Montag) – erst danach zeigt die Seite die nächste Woche (T-06) */
  const [ackWeek, setAckWeek] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [allNews, setAllNews] = useState(false);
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
  const lineupOk = importsDressed <= rules.importSlotsGame && !issues.length;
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
  const lastDay = comp.day;
  const lastResults = lastDay > 0 ? fixturesOfDay(comp, lastDay) : [];
  const myLast = lastResults.find((f) => f.home === club.id || f.away === club.id);
  const regularRunning = !comp.finalStandings;
  const mySeries = comp.series.filter((s) => s.high === club.id || s.low === club.id);
  const inActiveSeries = mySeries.some((s) => !s.winner);
  const place = finalPlaceOf(world, club.id) ?? 0;
  const waitingForQuarter = !!comp.finalStandings && mySeries.length === 0 && place <= format.directPlayoffs[1];
  const eliminated = !!comp.finalStandings && !next && !inActiveSeries && !waitingForQuarter;
  const survived = eliminated && mySeries.some((s) => s.stage === 'playdowns') && !comp.down.includes(club.id);
  const locked = !!busy || simulating;
  const status = !next ? (comp.down.includes(club.id) ? 'Abgestiegen' : survived ? 'Klassenerhalt geschafft' : eliminated ? 'Saison beendet – die übrigen Serien laufen noch' : waitingForQuarter ? `Platz ${place}: direkt im ${comp.groups.length > 1 ? 'Achtelfinale' : 'Viertelfinale'} – ihr wartet auf die Pre-Playoffs` : 'An diesem Spieltag spielfrei') : null;
  const step = needsStart ? 0 : 1;
  const week0 = shown ? dm(shown.start) : '';
  const week1 = shown ? `${dm(addDays(shown.start, 6))}${addDays(shown.start, 6).slice(0, 4)}` : '';

  const opp = next ? (next.home === club.id ? next.away : next.home) : null;
  const openTermine = openSponsorTermine(club, world.season);
  const banner = next && next.stage !== 'regular' ? { img: 'match/playoffs', title: 'Nachsaison' }
    : opp && club.rivals.includes(opp) ? { img: 'match/derby', title: 'Derby-Woche' }
    : { img: 'ui/tab-spieltag', title: 'Woche' };
  return (
    <div className="stack cockpit">
      <PageBanner img={banner.img} title={banner.title} sub={club.name} help="match" />
      <div className="cockpit-bar" data-tour="week-bar">
        <div className="cockpit-title">
          <b>{week ? `Woche ${week0} – ${week1}` : 'Woche'}</b>
          <span className="muted small">{stageLabel(comp, club.id)}</span>
          {week && comp.day === 0 && world.date < week.start && <span className="muted small" data-tip="Bis zum ersten Spieltag läuft die Zeit (Training, Monatsabrechnung, Markt) beim ersten Spiel automatisch ab.">Heute ist der {formatDate(world.date)} – das ist die erste Woche der Saison</span>}
          {openTermine > 0 && <span className="tag cockpit-sponsor" data-tip="Pflichttermine aus den Sponsorenverträgen: Termin „Werbedreh“ oder Spieltagsaktion „Business-Spieltag“ – offene Termine kosten Zufriedenheit">Sponsoren: {openTermine} Pflichttermin{openTermine > 1 ? 'e' : ''} offen</span>}
        </div>
        {week && (
          <div className="cockpit-steps small" aria-label="Ablauf der Woche">
            <span className={weekDone ? 'done' : step === 0 ? 'on' : 'done'}>1 · Woche planen</span>
            <span className={weekDone ? 'done' : step === 1 ? 'on' : ''}>2 · Spiele</span>
            {weekDone && <span className="on">3 · Abgeschlossen</span>}
          </div>
        )}
        <div className="cockpit-actions" data-tour="week-actions">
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
            <button className="btn primary" onClick={() => setAckWeek(curStart)} disabled={locked} data-tip="Die Woche ist gespielt – weiter zur Planung der nächsten Woche">Nächste Woche starten</button>
          ) : needsStart ? (
            <button className="btn primary" onClick={startWeek} disabled={locked} data-tip="Spielt die Trainingstage (und Termine) bis zum nächsten Spiel durch – danach kommt die Aufstellung, dann das Spiel.">Zum nächsten Spiel</button>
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
                {!next && !eliminated && <button onClick={() => run('own', () => simulate((w) => simDays(w, 100, { untilOwnGameOf: club.id, askLineupOf: club.id })))}>Bis zum nächsten eigenen Spiel</button>}
                <button onClick={() => run('5', () => simulate((w) => simDays(w, 5, { askLineupOf: club.id })))} disabled={!lineupOk}>5 Spieltage</button>
                {regularRunning && <button onClick={() => run('reg', () => simulate((w) => simDays(w, 200, { untilRegularEnd: true, askLineupOf: club.id })))} disabled={!lineupOk}>Bis Hauptrundenende</button>}
                {!regularRunning && <button onClick={() => run('all', () => simulate((w) => simDays(w, 200, { askLineupOf: club.id })))} disabled={!lineupOk}>Bis Saisonende</button>}
                <p className="muted small">Eigene Spiele laufen mit deiner Aufstellung und Taktik, das Training nach deinem Plan oder dem des Co-Trainers; offene Entscheidungen trifft der Co-Trainer. Fällt ein aufgestellter Spieler aus, hält die Simulation vor dem Spiel an und fragt.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {issues.length > 0 && (
        <section className="card lineup-ask" role="alert">
          <h3>Aufstellung prüfen</h3>
          <p className="small">So können wir nicht spielen: {issues.map((x, i) => <span key={x.playerId}>{i ? ', ' : ''}{byId.get(x.playerId) ? <PlayerName p={byId.get(x.playerId)!} /> : 'ein Spieler'} ({x.reason})</span>)}.</p>
          <div className="st-row">
            <button className="btn primary" onClick={coverLineup} disabled={locked}>KI stellt auf</button>
            <button className="btn" onClick={onLineup}>Selbst anpassen</button>
          </div>
        </section>
      )}
      {issues.length > 0 && askClosed !== world.prepared && (
        <Sheet onClose={() => setAskClosed(world.prepared)} label="Aufstellung prüfen">
          <h3>So können wir nicht spielen</h3>
          <p>Vor dem Anpfiff fallen aus deiner gespeicherten Aufstellung aus:</p>
          <ul className="lineup-ask-list">
            {issues.map((x) => <li key={x.playerId}>{byId.get(x.playerId) ? <PlayerName p={byId.get(x.playerId)!} /> : 'Ein Spieler'} – {x.reason}</li>)}
          </ul>
          <p className="muted small">„KI stellt auf“ ersetzt nur die Ausfälle durch die besten freien Spieler, der Rest deiner Aufstellung bleibt. Oder du stellst selbst um.</p>
          <div className="st-row">
            <button className="btn primary" onClick={() => { coverLineup(); setAskClosed(world.prepared); }}>KI stellt auf</button>
            <button className="btn" onClick={() => { setAskClosed(world.prepared); onLineup(); }}>Selbst anpassen</button>
          </div>
        </Sheet>
      )}

      {stuck.length > 0 && issues.length === 0 && next && (() => {
        const sh = shortageFor(world, club.id, next);
        const [lo, hi] = SHORTAGE.TEMP_STRENGTH[club.investments?.youth ?? 'normal'];
        return (
          <div className="alert" data-tip="Die Platzhalter gibt es nur für dieses Spiel – sie stehen nie im Kader. Ihre Stärke hängt von der Nachwuchs-Investition ab (Verein › Finanzen).">
            Personalnot – kein gesunder Ersatz für {stuck.map((id, i) => <span key={id}>{i ? ', ' : ''}{byId.get(id) ? <PlayerName p={byId.get(id)!} /> : 'einen Spieler'}</span>)}.
            {sh.threeLines && ' Wir spielen mit drei Sturmreihen.'}
            {sh.temps.length > 0 && ` ${sh.temps.length === 1 ? 'Ein Nachwuchsspieler hilft' : `${sh.temps.length} Nachwuchsspieler helfen`} aus (${sh.temps.map((p) => p.position).join(', ')}; Stärke ${lo}–${hi}).`}
            {' '}Verstärkung gibt es im Kader › Markt.
          </div>
        );
      })()}
      {paused && next && paused.fixtureId === next.id && (
        <section className="card resume-live" role="alert">
          <h3>Live-Spiel unterbrochen</h3>
          <p className="small">Das Spiel gegen {clubById.get(next.home === club.id ? next.away : next.home)!.shortName} wurde nicht zu Ende geschaut. Das Ergebnis stand beim Anpfiff schon fest und ist gesichert.</p>
          <div className="st-row">
            <button className="btn primary" onClick={() => resumeLive(paused)} disabled={locked}>Weiterschauen</button>
            <button className="btn" onClick={() => bookPaused(paused)} disabled={locked}>Ergebnis übernehmen</button>
          </div>
        </section>
      )}
      {error && <div className="alert">Die Simulation wurde wegen eines Fehlers abgebrochen ({error}). Der Spielstand ist unverändert.</div>}
      {busy && busy !== 'live' && <p className="muted small">Simuliere …</p>}
      {next && importsDressed > rules.importSlotsGame && <div className="alert">Zu viele Ausländer aufgestellt ({importsDressed}/{rules.importSlotsGame}). Bitte unter „Reihen“ korrigieren.</div>}
      {status && <p className="cockpit-status small">{status}</p>}
      <div id="entscheidung"><PendingEventCard /></div>

      {shown && <WeekStrip st={shown} next={weekDone ? null : next} />}
      {shown && <WeekInfo st={shown} />}
      {week && !weekDone && <WeekPlanning st={week} onTraining={onTraining} />}

      <div className="cockpit-tiles">
        {next ? <NextGameTile fixture={next} /> : <section className="card tile"><h3>Nächstes Spiel</h3><p className="small muted">{status}</p></section>}
        <TableTile go={onLeague} />
        <SquadTile />
      </div>

      <div className="cockpit-bottom">
        {myLast?.result?.stars && <ThreeStars stars={myLast.result.stars.map((x) => ({ playerId: x.p, reason: x.r }))} title={`Three Stars · ${clubById.get(myLast.home)!.shortName} ${myLast.result.score[0]}:${myLast.result.score[1]} ${clubById.get(myLast.away)!.shortName}`} />}
        {lastResults.length > 0 && (
          <section className="card flush">
            <h3 className="card-title">{lastResults[0].stage === 'regular' ? `Spieltag ${lastDay}` : 'Letzter Spieltag'} <span className="muted small">· {formatDate(lastResults[0].date)}</span></h3>
            <ul className="results compact">
              {lastResults.map((f) => {
                const h = clubById.get(f.home)!, a = clubById.get(f.away)!;
                const ser = seriesOf(f);
                const mine = f.home === club.id || f.away === club.id;
                return (
                  <li key={f.id} className={mine ? 'mine' : ''}>
                    <span className="res-team"><ClubName c={h} crest={18} /></span>
                    {f.result ? <button className="res-score res-link" onClick={() => openReport(f.id)} data-tip="Spielbericht">{resultText(f)}</button> : <b className="res-score">{resultText(f)}</b>}
                    <span className="res-team right"><ClubName c={a} /><Crest club={a} size={18} /></span>
                    {ser && <small className="res-series muted">{ser.roundName}: {clubById.get(ser.high)!.shortName} {ser.winsHigh}:{ser.winsLow} {clubById.get(ser.low)!.shortName}{ser.winner ? ` – ${clubById.get(ser.winner)!.shortName} weiter` : ''}</small>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {world.market.news.length > 0 && (
          <section className="card flush" data-tour="week-news">
            <div className="row-between card-title"><h3>Nachrichten</h3>{world.market.news.length > 6 && <button className="btn ghost small" onClick={() => setAllNews(!allNews)}>{allNews ? 'weniger' : 'alle anzeigen'}</button>}</div>
            <ul className="news">
              {world.market.news.slice(0, allNews ? 40 : 6).map((n, i) => (
                <li key={i} className={n.mine ? 'mine' : ''}><small className="muted">{formatDate(n.date)}</small><span>{n.text}</span></li>
              ))}
            </ul>
          </section>
        )}
        {world.market.news.length === 0 && (
          <section className="card empty-state"><Scene img="ui/leer-nachrichten" /><p className="small muted">Noch keine Nachrichten. Verletzungen, Transfers und Meldungen aus dem Verein erscheinen hier.</p></section>
        )}
      </div>
    </div>
  );
}
