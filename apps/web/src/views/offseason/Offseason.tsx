import { restructureStatus, OFFSEASON_PHASES, phaseDate, regularTable, formatDate, youthOf, TEST, pressQuestions, expiringStaff, compOf, importSurplus, addDays, summerOf } from '@ehm/core';
import { PageHelp } from '../../guide.tsx';
import { offseasonPhase, milestoneDate, galaDate } from '@ehm/data';
import { simSummerNext, simSummerDay } from '../../worker.ts';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { FamiliaritySummary } from '../lineup/Tactics.tsx';
import { TestDayShow } from '../../components/testday/TestDayShow.tsx';
import { PhaseReportCard } from '../../components/PhaseReportCard.tsx';
import { useEffect, useState } from 'react';
import { ExitTalks } from './ExitTalks.tsx';
import { TestGames, LiveTestMatch, testWindowEnd, type LiveTest } from './TestGames.tsx';
import { SeasonFinale } from './SeasonFinale.tsx';
import { BoardMeeting } from './BoardMeeting.tsx';
import { MediaDay, CampBooking } from './MediaDay.tsx';
import { CampEvents } from './CampEvents.tsx';
import { SummerPlans } from './SummerPlans.tsx';
import { Combine } from './Combine.tsx';
import { Planning as YouthPlanning } from '../youth/YouthView.tsx';

/** Sommertraining: Kaderplanung Nachwuchs (S-01) – kompakt, Details im Reiter Nachwuchs › Talente */
function YouthPlanningCard() {
  return (
    <section data-tour="so-talent" className="card talent-evening">
      <Scene img="summer/talenteabend" className="card-scene" />
      <h3>Kaderplanung Nachwuchs</h3>
      <p className="muted small">Im Vereinsheim stellt der Nachwuchsleiter den neuen Jahrgang vor und schlägt die Kader von U17 und U20 für die kommende Saison vor. Umgesetzt wird beim Saisonwechsel.</p>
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
  const [showTests, setShowTests] = useState(false);
  const reports = summerOf(world, club?.id).reports ?? {};
  // angezeigter Bericht: standardmäßig der der aktuellen Phase, ältere per Klick auf den Kalender
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [live, setLive] = useState<LiveTest | null>(null);
  useEffect(() => { setViewing(null); setConfirm(false); }, [phase]);
  // Beim Erreichen des Sommertrainings öffnet sich der Tag der Leistungstests von selbst
  useEffect(() => { if (testDay && !testDay.seen) setShowTests(true); }, [testDay?.seen, testDay?.lines.length]);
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
    tasks.push({ label: 'Urlaub festlegen', done: !!off?.board.vacation, note: off?.board.vacation ? (off.board.vacation === 'rest' ? 'abschalten' : 'Sommerpläne') : 'sonst abschalten' });
  }
  if (ph.id === 'kickoff') {
    tasks.push({ label: 'Combine-Ergebnisse ansehen', done: true, note: 'unten' });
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
    const open = talks.filter((t) => !t.answer).length;
    tasks.push({ label: 'Saison-Exit-Gespräche führen', done: open === 0, note: `${talks.length - open} von ${talks.length}`, action: open ? { label: 'Co-Trainer führt sie', run: coachTalks } : undefined });
    const expiring = world.players.filter((p) => p.contract?.clubId === club.id && p.contract.untilSeason <= world.season && !p.nextContract).length;
    const planned = players.filter((p) => off?.plans?.[p.id]).length;
    tasks.push({ label: 'Sommerpläne festlegen', done: planned > 0, note: `${planned} von ${players.length} mit Schwerpunkt`, action: planned ? undefined : { label: 'Co-Trainer schlägt vor', run: coachPlans } });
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
  if (ph.id === 'summer') {
    const youth = youthOf(world, club.id).length;
    tasks.push({ label: 'Talenteabend: Nachwuchsjahrgang entscheiden', done: youth === 0, note: youth ? `${youth} Talente offen` : 'erledigt', action: youth ? { label: 'Co-Trainer entscheidet', run: coachYouth } : undefined });
    if (testDay && !testDay.seen) tasks.push({ label: 'Tag der Leistungstests ansehen', done: false, action: { label: 'Ansehen', run: () => setShowTests(true) } });
  }
  if (ph.id === 'preseason') tasks.push({ label: `Saisonvorschau im Magazin lesen`, done: true, note: 'Sonderheft unten' });
  if (ph.newSeason) {
    tasks.push({ label: `Testspiele planen (${TEST.MIN}–${TEST.MAX})`, done: tests.length >= TEST.MIN, note: `${tests.length} geplant`, action: tests.length < TEST.MIN ? { label: 'Co-Trainer plant', run: coachPlanTests } : undefined });
    const due = tests.filter((t) => !t.result && t.date < until);
    if (due.length) tasks.push({ label: 'Testspiele dieses Abschnitts austragen', done: false, note: `${due.length} offen`, action: { label: 'Alle sofort spielen', run: () => due.forEach((t) => playTest(t.id)) } });
    tasks.push({ label: 'Reihen und Taktik für die Saison einstellen', done: true, note: 'spielen sich im Trainingslager und in den Testspielen ein' });
  }
  const openTasks = tasks.filter((t) => !t.done);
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
  const start = (i: number) => (i > phase ? milestoneDate(world, i) : i === phase && ph.date ? (phase > 0 ? milestoneDate(world, i) ?? phaseDate(oldSeason, i) : null) : phaseDate(oldSeason, i));
  const endOf = (i: number) => (i + 1 < OFFSEASON_PHASES.length ? phaseDate(oldSeason, i + 1) : comp.fixtures.find((f) => f.day === 1)?.date ?? null);

  return (
    <div className="stack summer">
      <div className="cockpit-bar" data-tour="so-bar">
        <div className="cockpit-title">
          <b>Sommerpause · {ph.name}</b>
          <span className="muted small">heute {formatDate(ticker ?? world.date)}{next && target ? ` · als Nächstes: ${next.name} am ${formatDate(target)}` : ''}{phase === 0 && galaDate(world) ? ` · Ligagala ${formatDate(galaDate(world)!)}` : ''}{firstGame ? ` · erster Spieltag ${formatDate(firstGame)}` : ''}</span>
        </div>
        <div className="cockpit-actions">
          {openTasks.length > 0 && <span className="tag down" data-tip={openTasks.map((t) => t.label).join(' · ')}>{openTasks.length} {openTasks.length === 1 ? 'Aufgabe' : 'Aufgaben'} offen</span>}
          <button className="btn primary" onClick={onNext} disabled={simulating} data-tip="Die Tage laufen (Markt, Heilung, Baustellen) bis zum nächsten Termin der Sommerpause oder bis zu deinem nächsten Testspiel.">{confirm ? 'Trotzdem weiter' : simulating ? 'Tage laufen …' : nextLabel}</button>
          {next && <button className="btn" onClick={() => go(true)} disabled={simulating} data-tip="Genau einen Tag weiter">1 Tag</button>}
        </div>
      </div>
      {confirm && <p className="alert small">Noch offen: {openTasks.map((t) => t.label).join(', ')}. Wenn du weitergehst, übernehmen Co-Trainer, Vorstand und Pressestelle mit Standardentscheidungen.</p>}

      <div className="summer-cal" data-tour="so-calendar">
        {OFFSEASON_PHASES.map((p, i) => {
          const from = start(i), to = endOf(i);
          const inPhase = tests.filter((t) => p.newSeason && from && to && t.date >= from && t.date < to);
          return (
            <div key={p.id} className={`scal ${i < phase ? 'done' : i === phase ? 'now' : ''}${reports[p.id] ? ' has-report' : ''}${shown === p.id ? ' viewing' : ''}`}
              onClick={reports[p.id] ? () => setViewing(p.id) : undefined} data-tip={`${p.text}${reports[p.id] ? ' – Klick zeigt den Bericht' : ''}`}>
              <div className="scal-head"><i>{i < phase ? '✓' : i + 1}</i><span className="muted small">{from ? shortDate(from) : 'Mai'}</span></div>
              <b>{p.name}</b>
              {p.id === 'talks' && talks.length > 0 && <span className="small muted">{talks.filter((t) => t.answer).length}/{talks.length} Gespräche</span>}
              {p.id === 'summer' && <span className="small muted">Leistungstests · Talenteabend</span>}
              {p.id === 'kickoff' && <span className="small muted">Combine · Medientag</span>}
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
        {ph.id === 'summer' && <p className="muted small">Mit der nächsten Phase greift der Saisonwechsel: Verträge enden, Vorverträge treten in Kraft, neue vereinslose Spieler kommen auf den Markt.</p>}
      </section>

      {ph.id === 'end' && comp.finished && <SeasonSummary />}
      {ph.id === 'end' && <SeasonFinale />}
      {ph.id === 'review' && <BoardMeeting />}
      {(ph.id === 'talks' || ph.id === 'summer' || ph.id === 'review') && <Restructuring />}
      {ph.id === 'talks' && <ImportChoice />}
      {ph.id === 'talks' && <ExitTalks />}
      {ph.id === 'talks' && <CaptainChoice />}
      {ph.id === 'talks' && <StaffTalks />}
      {ph.id === 'talks' && <SummerPlans />}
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


      {testDay && (
        <section className={`card td-teaser ${testDay.seen ? '' : 'fresh'}`} data-tour="so-testday">
          <div className="row-between">
            <div>
              <h3>Tag der Leistungstests {!testDay.seen && <span className="badge-dot">neu</span>}</h3>
              <p className="muted small">Wie haben sich deine Spieler im Sommer entwickelt? Der Trainer stellt die Ergebnisse Spieler für Spieler vor – danach der neue Nachwuchsjahrgang.</p>
            </div>
            <button className={`btn ${testDay.seen ? '' : 'primary'}`} onClick={() => setShowTests(true)}>{testDay.seen ? 'Noch einmal ansehen' : 'Ergebnisse ansehen'}</button>
          </div>
        </section>
      )}
      {showTests && <TestDayShow onClose={() => setShowTests(false)} />}
      {ph.id === 'summer' && <YouthPlanningCard />}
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
