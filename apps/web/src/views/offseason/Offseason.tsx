import { talkDone, uncoveredNeeds, directorOf, daysBetween, SUMMER, restructureStatus, OFFSEASON_PHASES, phaseDate, regularTable, formatDate, youthOf, TEST, pressQuestions, expiringStaff, compOf, importSurplus, addDays, summerOf } from '@ehm/core';
import { PageHelp } from '../../guide.tsx';
import { offseasonPhase, milestoneDate, galaDate, youthDeadline } from '@ehm/data';
import { simSummerNext, simSummerDay } from '../../worker.ts';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { FamiliaritySummary } from '../lineup/Tactics.tsx';
import { TestDayShow } from '../../components/testday/TestDayShow.tsx';
import { PhaseReportCard } from '../../components/PhaseReportCard.tsx';
import { useEffect, useState } from 'react';
import { ExitWindow } from '../../components/summer/ExitWindow.tsx';
import { TestGames, LiveTestMatch, testWindowEnd, type LiveTest } from './TestGames.tsx';
import { SeasonFinale } from './SeasonFinale.tsx';
import { BoardMeeting } from './BoardMeeting.tsx';
import { MediaDay, CampBooking } from './MediaDay.tsx';
import { CampEvents } from './CampEvents.tsx';
import { PlanWindow } from '../../components/summer/PlanWindow.tsx';
import { Combine } from './Combine.tsx';
import { SearchChip } from '../../components/SearchChip.tsx';
import { Planning as YouthPlanning } from '../youth/YouthView.tsx';

/** Saisonwechsel: Kaderplanung Nachwuchs (S-01, Z-3: Jahrgang am 01.08., Frist 10.08.) – kompakt, Details im Reiter Nachwuchs › Talente */
function YouthPlanningCard({ deadline }: { deadline: string }) {
  return (
    <section data-tour="so-talent" className="card talent-evening">
      <Scene img="summer/talenteabend" className="card-scene" />
      <h3>Kaderplanung Nachwuchs</h3>
      <p className="muted small">Im Vereinsheim stellt der Nachwuchsleiter den neuen Jahrgang vor und schlägt die Kader von U17 und U20 für die neue Saison vor. Umgesetzt wird am {formatDate(deadline)}.</p>
      <YouthPlanning compact />
    </section>
  );
}
import { Magazine } from './Magazine.tsx';
import { StaffTalks, CaptainChoice } from './StaffTalks.tsx';
import { ImportChoice } from './ImportChoice.tsx';
import { Restructuring } from './Restructuring.tsx';
import { PageBanner, Scene } from '../../components/Scene.tsx';
import { phaseImage } from '../../images.ts';

const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

interface Task { label: string; done: boolean; note?: string; action?: { label: string; run: () => void } }

/** Sommerpause als eigener Spielmodus: Kopfleiste, Sommerkalender, Aufgaben je Phase, Inhalte der Phase */
export function Offseason() {
  const { world, club, clubById, players, simulate, simulating, ticker, coachTalks, coachPlanTests, playTest, countFanVote, coachPlans, coachYouth } = useStore();
  const phase = offseasonPhase(world) ?? 0;
  const testDay = summerOf(world, club?.id).testDay;
  const review = summerOf(world, club?.id).review;
  const [showTests, setShowTests] = useState<'review' | 'athletic' | null>(null);
  const [showPlans, setShowPlans] = useState(false);
  const reports = summerOf(world, club?.id).reports ?? {};
  // angezeigter Bericht: standardmäßig der der aktuellen Phase, ältere per Klick auf den Kalender
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [live, setLive] = useState<LiveTest | null>(null);
  useEffect(() => { setViewing(null); setConfirm(false); }, [phase]);
  // Z-3: Saisonbewertung öffnet sich mit den Exit-Gesprächen, der Tag der Leistungstests am 01.08. von selbst
  const phId = OFFSEASON_PHASES[phase]?.id;
  const reviewNow = !!review && (phId === 'talks' || phId === 'summer');
  const testNow = !!testDay && !!OFFSEASON_PHASES[phase]?.newSeason;
  useEffect(() => { if (reviewNow && review && !review.seen) setShowTests('review'); }, [reviewNow, review?.seen, review?.lines.length]);
  useEffect(() => { if (testNow && testDay && !testDay.seen) setShowTests('athletic'); }, [testNow, testDay?.seen, testDay?.lines.length]);
  if (!club) return null;
  if (live) return <LiveTestMatch live={live} onClose={() => setLive(null)} />;
  const comp = compOf(world, club.id)!;
  const ph = OFFSEASON_PHASES[phase];
  const next = OFFSEASON_PHASES[phase + 1];
  const oldSeason = ph.newSeason ? world.season - 1 : world.season;
  // Sommerpause in Tagen (Z-2): nächster Meilenstein mit Datum
  const target = milestoneDate(world, phase + 1);
  const nextDay = addDays(world.date, 1);
  const nextLabel = next ? 'Weiter bis zum nächsten Ereignis' : 'Saison starten';
  const shown = viewing ?? (reports[ph.id] ? ph.id : null);
  const shownPhase = OFFSEASON_PHASES.find((p) => p.id === shown);
  const firstGame = ph.newSeason ? comp.fixtures.find((f) => f.day === 1)?.date : null;
  const tests = summerOf(world, club?.id).tests ?? [];
  const talks = Object.values(summerOf(world, club?.id).talks ?? {});
  const until = testWindowEnd(world);

  // Aufgaben der aktuellen Phase
  const tasks: Task[] = [];
  const off = summerOf(world, club.id);
  if (ph.id === 'end') {
    tasks.push({ label: 'Fanwahl „Spieler der Saison“ auszählen', done: !!off?.show.fanVote, action: off?.show.fanVote ? undefined : { label: 'Auszählen', run: countFanVote } });
    tasks.push({ label: 'Trikotversteigerung (freiwillig)', done: true, note: off?.show.auction ? 'erledigt' : 'unten im Saisonfinale' });
  }
  if (ph.id === 'review') {
    tasks.push({ label: 'Paket des Vorstands wählen', done: !!off?.board.pkg, note: off?.board.pkg ? 'gewählt' : 'sonst Kontinuität' });
  }
  const deadline = youthDeadline(world);
  if (ph.id === 'kickoff') {
    if (testDay && !testDay.seen) tasks.push({ label: 'Tag der Leistungstests ansehen', done: false, action: { label: 'Ansehen', run: () => setShowTests('athletic') } });
    tasks.push({ label: 'Combine-Ergebnisse ansehen', done: true, note: 'unten' });
    if (world.date < deadline) {
      const youth = youthOf(world, club.id).length;
      tasks.push({ label: `Nachwuchs: Kader U17/U20 einteilen (bis ${formatDate(deadline)})`, done: youth === 0, note: youth ? `${youth} Talente offen` : 'Vorschlag des Nachwuchsleiters steht', action: youth ? { label: 'Co-Trainer entscheidet', run: coachYouth } : undefined });
    }
    const qs = pressQuestions(world, club.id).length;
    const answered = Object.keys(off?.media.press ?? {}).length;
    tasks.push({ label: 'Pressekonferenz', done: answered >= qs, note: `${answered} von ${qs} Fragen` });
    tasks.push({ label: 'Trikotvorstellung', done: !!off?.media.jersey });
    tasks.push({ label: 'Dauerkarten: Rabatt und Kampagne', done: club.stadium.seasonTickets.season === world.season && !!club.stadium.seasonTickets.holders, note: 'Verkauf spätestens zum Trainingslager' });
    tasks.push({ label: 'Trainingslager buchen (08.08.–05.09.)', done: !!off.camp.start, note: off.camp.start ? `ab ${formatDate(off.camp.start)}, ${off.camp.days} Tage` : 'sonst eine Woche zu Hause' });
  }
  if (off.camp.events.length) {
    const ev = off.camp.events;
    tasks.push({ label: 'Ereignisse im Trainingslager', done: ev.every((e) => !!e.result), note: `${ev.filter((e) => e.result).length} von ${ev.length}` });
  }
  if (ph.id === 'talks') {
    const open = talks.filter((t) => !talkDone(t)).length;
    tasks.push({ label: 'Saison-Exit-Gespräche führen', done: open === 0, note: `${talks.length - open} von ${talks.length}`, action: open ? { label: 'Gespräche führen', run: () => setShowTests('review') } : undefined });
    const expiring = world.players.filter((p) => p.contract?.clubId === club.id && p.contract.untilSeason <= world.season && !p.nextContract).length;
    const planned = players.filter((p) => off?.plans?.[p.id]).length;
    tasks.push({ label: 'Sommerpläne festlegen', done: planned > 0, note: `${planned} von ${players.length} mit Schwerpunkt`, action: { label: 'Festlegen', run: () => setShowPlans(true) } });
    tasks.push({ label: 'Auslaufende Verträge klären (Kader › Planer)', done: expiring === 0, note: expiring ? `${expiring} offen` : 'alle geklärt' });
    const staffOpen = expiringStaff(world, club.id).filter((s) => !off?.staffLeave.includes(s.id)).length;
    tasks.push({ label: 'Staff-Verträge verlängern oder auslaufen lassen', done: staffOpen === 0, note: staffOpen ? `${staffOpen} offen – sonst verlängert der Vorstand um ein Jahr` : 'geklärt' });
    const sx = importSurplus(world, club.id);
    if (sx.surplus > 0) {
      const picked = (off?.importRelease ?? []).filter((id) => sx.imports.includes(id)).length;
      tasks.push({ label: `Ausländer abgeben (${sx.limit} Lizenzen in der ${sx.league.shortName || sx.league.name})`, done: picked >= sx.surplus, note: `${picked} von ${sx.surplus} gewählt – sonst gehen die schwächsten` });
    }
    tasks.push({ label: 'Kapitän für die neue Saison wählen', done: !!off?.captainSet, note: off?.captainSet ? 'gewählt' : 'sonst bleibt es beim bisherigen' });
  }
  const rs = restructureStatus(world, club.id);
  if (rs && (ph.id === 'talks' || ph.id === 'summer')) tasks.push({ label: 'Sanierungsziel erreichen (Gehälter senken)', done: rs.ok, note: rs.ok ? 'erreicht' : `noch ${Math.round(rs.gap / 1000)} T€ – sonst Zwangsabstieg` });

  if (ph.id === 'preseason') tasks.push({ label: `Saisonvorschau im Magazin lesen`, done: true, note: 'Sonderheft unten' });
  if (ph.newSeason) {
    tasks.push({ label: `Testspiele planen (${TEST.MIN}–${TEST.MAX})`, done: tests.length >= TEST.MIN, note: `${tests.length} geplant`, action: tests.length < TEST.MIN ? { label: 'Co-Trainer plant', run: coachPlanTests } : undefined });
    const due = tests.filter((t) => !t.result && t.date < until);
    if (due.length) tasks.push({ label: 'Testspiele dieses Abschnitts austragen', done: false, note: `${due.length} offen`, action: { label: 'Alle sofort spielen', run: () => due.forEach((t) => playTest(t.id)) } });
    tasks.push({ label: 'Reihen und Taktik für die Saison einstellen', done: true, note: 'spielen sich im Trainingslager und in den Testspielen ein' });
  }
  const openTasks = tasks.filter((t) => !t.done);
  // Z-4: Hinweis vor langen Sprüngen – offene Kaderstellen ohne Suchauftrag
  const needs = uncoveredNeeds(world, club.id, ph.newSeason ? world.season : world.season + 1);
  // Erreicht der Schritt den nächsten Meilenstein, übernehmen offene Aufgaben Co-Trainer und Vorstand – vorher nachfragen
  const testBefore = (summerOf(world, club?.id).tests ?? []).some((t) => !t.result && t.date > nextDay && (!target || t.date < target));
  const go = (oneDay: boolean) => {
    const reaches = !target || (oneDay ? nextDay >= target : !testBefore);
    if (reaches && openTasks.length && !confirm) { setConfirm(true); return; }
    setConfirm(false);
    void simulate((w) => (oneDay ? simSummerDay(w) : simSummerNext(w, club.id)));
  };
  const onNext = () => go(false);

  // Sommerkalender: Phasen als Kacheln mit Datum, Testspielen und Status
  const start = (i: number) => (i >= phase && i > 0 ? milestoneDate(world, i) ?? phaseDate(oldSeason, i) : phaseDate(oldSeason, i));
  const endOf = (i: number) => (i + 1 < OFFSEASON_PHASES.length ? (i + 1 > phase ? milestoneDate(world, i + 1) : null) ?? phaseDate(oldSeason, i + 1) : comp.fixtures.find((f) => f.day === 1)?.date ?? null);

  return (
    <div className="stack summer">
      <div className="cockpit-bar" data-tour="so-bar">
        <div className="cockpit-title">
          <b>Sommerpause · {ph.name}</b>
          <span className="muted small">heute {formatDate(ticker ?? world.date)}{next && target ? ` · als Nächstes: ${next.name} am ${formatDate(target)}` : ''}{phase === 0 && galaDate(world) ? ` · Ligagala ${formatDate(galaDate(world)!)}` : ''}{firstGame ? ` · erster Spieltag ${formatDate(firstGame)}` : ''}</span>
        </div>
        <div className="cockpit-actions">
          <SearchChip />
          {openTasks.length > 0 && <span className="tag down" data-tip={openTasks.map((t) => t.label).join(' · ')}>{openTasks.length} {openTasks.length === 1 ? 'Aufgabe' : 'Aufgaben'} offen</span>}
          <button className="btn primary" onClick={onNext} disabled={simulating} data-tip="Die Tage laufen (Markt, Heilung, Baustellen) bis zum nächsten Termin der Sommerpause oder bis zu deinem nächsten Testspiel.">{confirm ? 'Trotzdem weiter' : simulating ? 'Tage laufen …' : nextLabel}</button>
          {next && <button className="btn" onClick={() => go(true)} disabled={simulating} data-tip="Genau einen Tag weiter">1 Tag</button>}
        </div>
      </div>
      {needs.length > 0 && (!target || daysBetween(world.date, target) >= SUMMER.AWAY_DAYS) && (
        <p className="alert small" data-tour="so-needs">Offene Stellen für die neue Saison ohne Suchauftrag: {needs.map((n) => `${n.label} (${n.missing})`).join(', ')}. {directorOf(world, club.id) ? 'Der Sportdirektor sucht nur mit Auftrag (Kader › Planer).' : 'Ohne Sportdirektor sucht niemand für dich (Staff › Markt).'}</p>
      )}
      {confirm && <p className="alert small">Noch offen: {openTasks.map((t) => t.label).join(', ')}. Wenn du weitergehst, übernehmen Co-Trainer, Vorstand und Pressestelle mit Standardentscheidungen.</p>}

      <div className="summer-cal" data-tour="so-calendar">
        {OFFSEASON_PHASES.map((p, i) => {
          const from = start(i), to = endOf(i);
          const inPhase = tests.filter((t) => p.newSeason && from && to && t.date >= from && t.date < to);
          return (
            <div key={p.id} className={`scal ${i < phase ? 'done' : i === phase ? 'now' : ''}${reports[p.id] ? ' has-report' : ''}${shown === p.id ? ' viewing' : ''}`}
              onClick={reports[p.id] ? () => setViewing(p.id) : undefined} data-tip={`${p.text}${reports[p.id] ? ' – Klick zeigt den Bericht' : ''}`}>
              <div className="scal-head"><i>{i < phase ? '✓' : i + 1}</i><span className="muted small">{from ? shortDate(from) : i === 0 ? 'Mai' : '–'}</span></div>
              <b>{p.name}</b>
              {p.id === 'talks' && <span className="small muted">Saisonbewertung{talks.length > 0 ? ` · ${talks.filter((t) => talkDone(t)).length}/${talks.length} Gespräche` : ''}</span>}
              {p.id === 'summer' && <span className="small muted">Urlaub · Sommerpläne</span>}
              {p.id === 'kickoff' && <span className="small muted">Leistungstest · Combine · Talente</span>}
              {p.id === 'preseason' && <span className="small muted">Saisonvorschau</span>}
              {inPhase.map((t) => (
                <span key={t.id} className={`tag ${t.result ? (t.result.score[0] > t.result.score[1] ? 'up' : 'down') : ''}`} data-tip={`Testspiel ${formatDate(t.date)}`}>
                  {shortDate(t.date)} {clubById.get(t.opponent)?.shortName}{t.result ? ` ${t.result.score[0]}:${t.result.score[1]}` : ''}
                </span>
              ))}
            </div>
          );
        })}
        <div className={`scal start ${phase >= OFFSEASON_PHASES.length ? 'now' : ''}`}>
          <div className="scal-head"><i>▶</i><span className="muted small">{comp.fixtures.find((f) => f.day === 1) && ph.newSeason ? shortDate(comp.fixtures.find((f) => f.day === 1)!.date) : 'Sep.'}</span></div>
          <b>Saisonstart</b>
        </div>
      </div>

      <section className="card phase-banner" data-tour="phase-banner">
        <Scene img={phaseImage(ph.id, off?.camp.choice)} className="card-scene tall" />
        <PageHelp id={`match.${ph.id}`} />
        <div className="muted small">{phase === 0 ? 'Saisonende' : `seit ${formatDate(start(phase) ?? world.date)}`}</div>
        <h2>{ph.name}</h2>
        <p className="small">{ph.text}</p>
        {tasks.length > 0 && (
          <ul className="task-list">
            {tasks.map((t, i) => (
              <li key={i} className={t.done ? 'done' : ''}>
                <span className="task-check" aria-hidden="true">{t.done ? '✓' : '○'}</span>
                <span>{t.label}{t.note && <span className="muted small"> · {t.note}</span>}</span>
                {t.action && <button className="btn ghost small" onClick={t.action.run}>{t.action.label}</button>}
              </li>
            ))}
          </ul>
        )}
        {ph.id === 'summer' && <p className="muted small">Am 01.08. greift der Saisonwechsel: Verträge enden, Vorverträge treten in Kraft, neue vereinslose Spieler kommen auf den Markt. Am selben Tag zeigen Leistungstest und Combine, wer im Sommer gearbeitet hat.</p>}
      </section>

      {ph.id === 'end' && comp.finished && <SeasonSummary />}
      {ph.id === 'end' && <SeasonFinale />}
      {ph.id === 'review' && <BoardMeeting />}
      {(ph.id === 'talks' || ph.id === 'summer' || ph.id === 'review') && <Restructuring />}
      {ph.id === 'talks' && <ImportChoice />}
      {ph.id === 'talks' && <CaptainChoice />}
      {ph.id === 'talks' && <StaffTalks />}
      {ph.id === 'talks' && (
        <section className="card td-teaser" data-tour="so-plans">
          <div className="row-between">
            <div>
              <h3>Sommerpläne</h3>
              <p className="muted small">Entspannen oder Trainingsplan – für jeden Spieler, vom Co-Trainer vorbereitet.</p>
            </div>
            <button className="btn" onClick={() => setShowPlans(true)}>Sommerpläne festlegen</button>
          </div>
        </section>
      )}
      {ph.id === 'preseason' && <Magazine />}
      {ph.id === 'kickoff' && <Combine />}
      {ph.id === 'kickoff' && <MediaDay />}
      {ph.newSeason && <CampBooking />}
      {ph.newSeason && <CampEvents />}
      {ph.newSeason && <TestGames onLive={setLive} />}

      {shown && shownPhase && reports[shown] && (
        <PhaseReportCard title={`${shown === 'review' ? 'Der Vorstand bewertet die Saison' : `Bericht: ${shownPhase.name}`}${shown !== ph.id ? ' (frühere Phase)' : ''}`} report={reports[shown]} />
      )}
      {shown === 'talks' && reports.transfer && <PhaseReportCard title="Bilanz der Kaderplanung: Zu- und Abgänge" report={reports.transfer} />}


      {ph.id === 'talks' && talks.length > 0 && (
        <section className={`card td-teaser ${talks.some((t) => !talkDone(t)) ? 'fresh' : ''}`} data-tour="so-review-teaser">
          <div className="row-between">
            <div>
              <h3>Saison-Exit-Gespräche <span className="muted small">{talks.filter((t) => talkDone(t)).length} von {talks.length} geführt</span></h3>
              <p className="muted small">Spieler für Spieler: Wie hat ihn das Trainerteam nach der Saison bewertet – und was sagst du ihm dazu?</p>
            </div>
            <button className={`btn ${talks.some((t) => !talkDone(t)) ? 'primary' : ''}`} onClick={() => setShowTests('review')}>{talks.some((t) => !talkDone(t)) ? 'Gespräche führen' : 'Noch einmal ansehen'}</button>
          </div>
        </section>
      )}
      {testNow && testDay && (
        <section className={`card td-teaser ${testDay.seen ? '' : 'fresh'}`} data-tour="so-testday">
          <div className="row-between">
            <div>
              <h3>Tag der Leistungstests {!testDay.seen && <span className="badge-dot">neu</span>}</h3>
              <p className="muted small">Wer hat im Sommer gearbeitet? Der Trainer stellt Combine und Leistungstests Spieler für Spieler vor – danach der neue Nachwuchsjahrgang.</p>
            </div>
            <button className={`btn ${testDay.seen ? '' : 'primary'}`} onClick={() => setShowTests('athletic')}>{testDay.seen ? 'Noch einmal ansehen' : 'Ergebnisse ansehen'}</button>
          </div>
        </section>
      )}
      {showTests === 'review' && <ExitWindow onClose={() => { setShowTests(null); if (talks.every((t) => talkDone(t))) setShowPlans(true); }} />}
      {showPlans && <PlanWindow onClose={() => setShowPlans(false)} />}
      {showTests === 'athletic' && <TestDayShow kind="athletic" onClose={() => setShowTests(null)} />}
      {ph.id === 'kickoff' && world.date < deadline && <YouthPlanningCard deadline={deadline} />}
      {ph.newSeason && <FamiliaritySummary />}

      {world.market.news.length > 0 && (
        <section className="card flush">
          <h3 className="card-title">Nachrichten</h3>
          <ul className="news">
            {world.market.news.slice(0, 8).map((n, i) => (
              <li key={i} className={n.mine ? 'mine' : ''}><small className="muted">{formatDate(n.date)}</small><span>{n.text}</span></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SeasonSummary() {
  const { world, club, clubById } = useStore();
  if (!club) return null;
  const comp = compOf(world, club.id)!;
  const table = regularTable(world);
  const place = table.findIndex((r) => r.clubId === club.id) + 1;
  const champ = clubById.get(comp.champion!)!;
  const releg = comp.relegated ? clubById.get(comp.relegated)! : null;
  const mySeries = comp.series.filter((s) => s.high === club.id || s.low === club.id);
  const lastSeries = mySeries[mySeries.length - 1];
  const outcome = comp.champion === club.id ? 'Meister! 🏆'
    : comp.down.includes(club.id) ? 'Abgestiegen'
    : lastSeries ? `${lastSeries.winner === club.id ? 'Gewonnen' : 'Aus'} in: ${lastSeries.roundName}` : '–';
  return (
    <>
      {comp.champion === club.id && <PageBanner img="match/meister" title="Meister!" sub={`Saison ${comp.year}/${String(comp.year + 1).slice(2)}`} />}
      {comp.down.includes(club.id) && <PageBanner img="match/abstieg" title="Abgestiegen" sub={`Saison ${comp.year}/${String(comp.year + 1).slice(2)}`} />}
      <section className="card champion">
        <Crest club={champ} size={84} />
        <div><div className="muted small">Meister {comp.year}/{String(comp.year + 1).slice(2)}</div><h2>{champ.name}</h2></div>
      </section>
      <section className="kpis">
        <div className="kpi"><span>Hauptrunde</span><strong>Platz {place}</strong></div>
        <div className="kpi"><span>Playoffs</span><strong>{outcome}</strong></div>
        {releg && <div className="kpi"><span>Absteiger</span><strong>{releg.name}</strong></div>}
        <div className="kpi"><span>Vorstand</span><strong>{club.boardConfidence} % Vertrauen</strong></div>
      </section>
    </>
  );
}
