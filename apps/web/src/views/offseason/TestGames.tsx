import { useEffect, useMemo, useState } from 'react';
import type { Club, TestGame } from '@ehm/schema';
import { testSlots, testBlocked, testInput, teamStrength, formatDate, TEST, addDays, friendlyContext, friendlyPreview, type MatchPreview, type MatchResult, type Side, humanComp, humanLeague, summerOf, offseasonPhase } from '@ehm/core';
import { milestoneDate } from '@ehm/data';
import { useStore } from '../../store.tsx';
import { ClubName } from '../../ui.tsx';
import { LiveMatch } from '../../components/LiveMatch.tsx';
import { simMatch } from '../../worker.ts';
import { Scene } from '../../components/Scene.tsx';
import { savePendingLive, loadPendingLive, clearPendingLive, type PendingLive } from '../../store/persistence.ts';

const d1 = (v: number) => (v / 10).toFixed(1).replace('.', ',');
const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });

/** Ende des aktuellen Abschnitts: Spiele davor sind jetzt spielbar */
export function testWindowEnd(world: ReturnType<typeof useStore>['world']): string {
  const phase = offseasonPhase(world) ?? 0;
  return milestoneDate(world, phase + 1) ?? humanComp(world)?.fixtures.find((f) => f.day === 1)?.date ?? '9999-12-31';
}

export interface LiveTest { t: TestGame; result: MatchResult; sides: [Club, Club]; preview: MatchPreview }

/** Live-Testspiel als ganzer Bildschirm (wie ein Ligaspiel) */
export function LiveTestMatch({ live, onClose }: { live: LiveTest; onClose: () => void }) {
  const { world, club, playTest } = useStore();
  const context = useMemo(() => friendlyContext(world, live.sides, live.t.id, live.t.date), [world, live]);
  if (!club?.matchplan) return null;
  return (
    <LiveMatch
      result={live.result}
      sides={live.sides}
      mySide={(live.t.home ? 0 : 1) as Side}
      plan={club.matchplan}
      format={humanLeague(world).format}
      playoff={false}
      subtitle={`Testspiel · ${formatDate(live.t.date, true)}`}
      doneLabel="Zurück zur Sommerpause"
      book={async () => { await playTest(live.t.id, live.result); await clearPendingLive(); }}
      onDone={onClose}
      context={context}
      preview={live.preview}
    />
  );
}

/** Testspiele planen und austragen (live oder sofort) */
export function TestGames({ onLive }: { onLive: (l: LiveTest) => void }) {
  const { world, club, byId, clubById, scheduleTest, removeTest, coachPlanTests, playTest } = useStore();
  const tests = summerOf(world, club?.id).tests ?? [];
  const slots = testSlots(world);
  const free = club ? slots.filter((d) => !testBlocked(world, club.id, d)) : [];
  const [date, setDate] = useState('');
  const [opp, setOpp] = useState('');
  const [home, setHome] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  /** Unterbrochenes Live-Testspiel (nur, wenn dieses Testspiel noch offen ist) */
  const [paused, setPaused] = useState<PendingLive | null>(null);
  useEffect(() => {
    let alive = true;
    void loadPendingLive().then((p) => { if (alive && p && tests.some((t) => t.id === p.fixtureId && !t.result)) setPaused(p); });
    return () => { alive = false; };
  }, [tests]);
  const others = useMemo(() => world.clubs.filter((c) => c.id !== club?.id && c.leagueId === club?.leagueId && c.matchplan), [world.clubs, club]);
  if (!club?.matchplan) return null;
  const str = (c: Club) => teamStrength(c.matchplan!, byId);
  const mine = str(club);
  const tomorrow = addDays(world.date, 1);
  const pickDate = date && free.includes(date) ? date : free[0] ?? '';
  const pickOpp = opp || others[0]?.id || '';

  const playLive = async (t: TestGame) => {
    setBusy(t.id);
    try {
      const h = t.home ? club : clubById.get(t.opponent)!, a = t.home ? clubById.get(t.opponent)! : club;
      // Unterbrochenes Live-Testspiel (Browser geschlossen): gesichertes Ergebnis gilt
      if (paused?.fixtureId === t.id) { onLive({ t, result: paused.result, sides: [h, a], preview: paused.preview ?? friendlyPreview(world, [h, a], t.date) }); return; }
      const preview = friendlyPreview(world, [h, a], t.date);
      const result = await simMatch({ ...testInput(world, club.id, t), keepEvents: true });
      // Ergebnis sofort sichern (wie im Ligaspiel), bis es gebucht ist
      await savePendingLive({ fixtureId: t.id, date: t.date, result, context: friendlyContext(world, [h, a], t.id, t.date), preview });
      onLive({ t, result, sides: [h, a], preview });
    } finally { setBusy(null); }
  };

  const played = tests.filter((t) => t.result);
  const wins = played.filter((t) => t.result!.score[0] > t.result!.score[1]).length;
  return (
    <section data-tour="so-tests" className="card tests">
      <Scene img="match/testspiel" className="card-scene" />
      <div className="row-between">
        <h3>Testspiele <span className="muted small">{tests.length} von {TEST.MIN}–{TEST.MAX} geplant{played.length ? ` · ${wins} von ${played.length} gewonnen` : ''}</span></h3>
        {tests.length < TEST.MIN && <button className="btn ghost small" onClick={coachPlanTests} data-tip="Der Co-Trainer setzt Spiele bis zur Mindestzahl an: leichtere, gleich starke und ein starker Gegner">Co-Trainer plant</button>}
      </div>
      <p className="muted small">Testspiele zählen nicht für die Statistik, aber sie spielen Reihen und Systeme ein (Chemie, Eingespieltheit), kosten Kraft und bergen ein kleines Verletzungsrisiko. Heimspiele bringen etwas Eintritt. Termine bis {formatDate(slots[slots.length - 1] ?? world.date)}, höchstens {TEST.MAX}, nicht während des Trainingslagers. Am Vortag hält die Zeit an: live oder sofort spielen – sonst spielt der Co-Trainer.</p>
      {tests.length > 0 && (
        <ul className="test-list">
          {tests.map((t) => {
            const o = clubById.get(t.opponent)!;
            const due = t.date <= tomorrow;
            const diff = str(o) - mine;
            return (
              <li key={t.id} className={t.result ? (t.result.score[0] > t.result.score[1] ? 'w' : 'l') : due ? 'due' : ''}>
                <span className="test-date">{shortDate(t.date)}</span>
                <span className="test-opp">{t.home ? 'gegen' : 'bei'} <ClubName c={o} crest={18} /> <span className={`small ${diff > 3 ? 'down' : diff < -3 ? 'up' : 'muted'}`} data-tip="Kaderstärke des Gegners">{d1(str(o))}</span></span>
                {t.result ? (
                  <b className="test-res">{t.result.score[0]}:{t.result.score[1]}{t.result.decidedIn === 'OT' ? ' n.V.' : t.result.decidedIn === 'SO' ? ' n.P.' : ''}{t.attendance ? <span className="muted small"> · {t.attendance.toLocaleString('de-DE')} Zuschauer</span> : null}</b>
                ) : due ? (
                  <span className="test-actions">
                    <button className="btn primary small" disabled={!!busy} onClick={() => playLive(t)}>{busy === t.id ? 'Lade …' : paused?.fixtureId === t.id ? 'Fortsetzen' : 'Live'}</button>
                    <button className="btn small" disabled={!!busy} onClick={() => { if (paused?.fixtureId === t.id) { playTest(t.id, paused.result); void clearPendingLive(); setPaused(null); } else playTest(t.id); }}>Sofort</button>
                  </span>
                ) : (
                  <span className="test-actions"><span className="muted small">später</span><button className="btn ghost small" onClick={() => removeTest(t.id)} aria-label="Testspiel absagen">Absagen</button></span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {tests.length < TEST.MAX && free.length > 0 && (
        <div className="test-plan small">
          <select value={pickDate} onChange={(e) => setDate(e.target.value)} aria-label="Termin">
            {free.map((d) => <option key={d} value={d}>{formatDate(d, true)}</option>)}
          </select>
          <select value={pickOpp} onChange={(e) => setOpp(e.target.value)} aria-label="Gegner">
            {[...others].sort((a, b) => str(b) - str(a)).map((c) => <option key={c.id} value={c.id}>{c.name} ({d1(str(c))})</option>)}
          </select>
          <div className="segmented small-seg">
            <button className={home ? 'on' : ''} onClick={() => setHome(true)}>Heim</button>
            <button className={!home ? 'on' : ''} onClick={() => setHome(false)}>Auswärts</button>
          </div>
          <button className="btn small" disabled={!pickDate || !pickOpp} onClick={() => { scheduleTest(pickDate, pickOpp, home); setDate(''); }}>Ansetzen</button>
          <span className="muted">deine Kaderstärke {d1(mine)}</span>
        </div>
      )}
    </section>
  );
}
