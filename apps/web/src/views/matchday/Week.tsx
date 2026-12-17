import { SiteStrip } from '../../components/SiteStrip.tsx';
import type { Fixture, Club, TrainingUnit } from '@ehm/schema';
import { useState, type CSSProperties } from 'react';
import {
  weekStatus, rosterAverages, teamStrength, regularTable,
  INTENSITY, FOCUS, loadLabel, coachPlan, formatDate, addDays, terminDef, ACTIONS, actionBlocked, actionDef, homeGameForecast, attendanceOutlook,
  trainingDays, terminCostsUnit, unitsDropped, terminSlots, weekDays,
  type WeekStatus,
  compOf,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { ClubName } from '../../ui.tsx';
import { Crest } from '../../components/Crest.tsx';
import { FormStrip } from '../../components/FormStrip.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { TerminPicker, TerminChip } from '../club/Events.tsx';
import { SponsorPick } from '../../components/SponsorPick.tsx';
import { ownRound } from '../../labels.ts';

const d1 = (v: number) => v.toFixed(1).replace('.', ',');
const DAY = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
/** 23.11. */
export const dm = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const score = (f: Fixture, clubId: string) => {
  const r = f.result!;
  const home = f.home === clubId;
  return `${home ? r.score[0] : r.score[1]}:${home ? r.score[1] : r.score[0]}${r.decidedIn === 'OT' ? ' n.V.' : r.decidedIn === 'SO' ? ' n.P.' : ''}`;
};
const won = (f: Fixture, clubId: string) => !!f.result && (f.home === clubId ? f.result.score[0] > f.result.score[1] : f.result.score[1] > f.result.score[0]);

type Item = { kind: 'unit'; label: string; cls: string; tip: string } | { kind: 'termin'; index: number } | { kind: 'done'; label: string };

/**
 * Was an welchem Tag passiert: Trainingseinheiten auf die Trainingstage, Termine auf ihren Tag (alte Spielstände ohne Tag:
 * auf freie Trainingstage). Vor dem Start die Planung, danach was gelaufen ist.
 */
function dayItems(club: Club, start: string, gameDates: string[], planning: boolean, world: Parameters<typeof coachPlan>[0]): Map<string, Item[]> {
  const t = club.training;
  const train = trainingDays(start, gameDates);
  const out = new Map<string, Item[]>();
  const put = (d: string, it: Item) => out.set(d, [...(out.get(d) ?? []), it]);
  const unitItem = (u: TrainingUnit): Item => ({ kind: 'unit', label: FOCUS[u.focus].short, cls: `int-${u.intensity}`, tip: `${FOCUS[u.focus].label} · ${INTENSITY[u.intensity].label}` });
  let units: TrainingUnit[];
  const taken = new Set<string>();
  if (planning) {
    const plan = club.events.plan;
    units = (t.plan ?? coachPlan(world, club, start)).slice(0, 3 - unitsDropped(plan, start, gameDates));
    const dated = plan.map((e, i) => ({ e, i })).filter((x) => x.e.day && x.e.day >= start && x.e.day < addDays(start, 7));
    for (const x of dated) { put(x.e.day!, { kind: 'termin', index: x.i }); if (train.includes(x.e.day!)) taken.add(x.e.day!); }
    const free = train.filter((d) => !taken.has(d));
    plan.forEach((e, i) => {
      if (dated.some((x) => x.i === i)) return;
      const d = free.shift() ?? train[train.length - 1];
      if (d) { put(d, { kind: 'termin', index: i }); taken.add(d); }
    });
  } else {
    units = t.week && t.week.start === start ? t.week.units : [];
    const end = addDays(start, 7);
    const games = new Set(gameDates);
    for (const d of club.events.done.filter((x) => x.date >= start && x.date < end && terminDef(x.id))) {
      let day = d.date;
      while (games.has(day) && day > start) day = addDays(day, -1);
      put(day, { kind: 'done', label: terminDef(d.id)!.label });
      taken.add(day);
    }
  }
  const slots = train.filter((d) => !taken.has(d));
  units.forEach((u, i) => { const d = slots[Math.min(i, slots.length - 1)] ?? train[train.length - 1]; if (d) put(d, unitItem(u)); });
  return out;
}

/**
 * Wochenstreifen Mo–So: Training, Termine, Spiele (Heimspiel mit Spieltagsaktion).
 * `plan` = in dieser Woche dürfen Termine geplant werden (Klick auf einen spielfreien Tag).
 */
export function WeekStrip({ st, next, plan, ahead, today }: { st: WeekStatus; next: Fixture | null; plan: boolean; ahead?: boolean; today?: string }) {
  const { world, club, clubById, setMatchdayAction, setActionSponsor } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  if (!club) return null;
  const days = weekDays(st.start);
  const gameDay = new Map(st.fixtures.map((f) => [f.date, f]));
  const gameDates = st.fixtures.map((f) => f.date);
  const items = dayItems(club, st.start, gameDates, plan, world);
  const train = new Set(trainingDays(st.start, gameDates));
  const slots = terminSlots(st.fixtures.length);
  const full = club.events.plan.length >= slots;

  return (
    <>
      <SiteStrip />
      <div className={`week-strip${plan ? ' planning' : ''}${ahead ? ' ahead' : ''}`} data-tour="week-termine">
        {days.map((d, i) => {
          const f = gameDay.get(d);
          const now = today ?? world.date;
          const past = !ahead && (d < now || (f && !!f.result));
          const isToday = !ahead && d === now;
          if (f) {
            const home = f.home === club.id;
            const opp = clubById.get(home ? f.away : f.home)!;
            const isNext = next?.id === f.id;
            const chosen = club.stadium.actions[f.id] ?? '';
            return (
              <div key={d} className={`wday game${isNext ? ' next' : ''}${isToday ? ' today' : ''}${f.result ? (won(f, club.id) ? ' w' : ' l') : ''}`} style={{ '--club': club.colors.primary } as CSSProperties}>
                <div className="wday-head"><b>{DAY[i]}</b><span>{dm(d)}</span></div>
                <div className="wday-opp">{home ? 'gegen' : 'bei'} <ClubName c={opp} crest={16} /></div>
                {f.result ? <div className="wday-res">{score(f, club.id)}</div> : isNext ? <div className="small accent">als Nächstes</div> : <div className="small muted">{home ? 'Heimspiel' : 'Auswärts'}</div>}
                {home && !f.result && (
                  <select className="wday-action" value={chosen} onChange={(e) => setMatchdayAction(f.id, e.target.value || null)} aria-label="Spieltagsaktion"
                    data-tip={chosen ? `${actionDef(chosen)?.pros} – Nachteil: ${actionDef(chosen)?.cons}` : 'Spieltagsaktion für dieses Heimspiel (Details unter Verein › Zuschauer)'}>
                    <option value="">Aktion: keine</option>
                    {ACTIONS.map((a) => { const why = actionBlocked(world, club, f, a); return <option key={a.id} value={a.id} disabled={!!why}>{a.label}{why ? ` – ${why}` : ''}</option>; })}
                  </select>
                )}
                {home && !f.result && actionDef(chosen)?.sponsorTermin && (
                  <SponsorPick className="wday-action" value={club.stadium.actionSponsors[f.id]} onChange={(x) => setActionSponsor(f.id, x)} />
                )}
                {home && f.result && (() => { const g = club.stadium.games.find((x) => x.fixtureId === f.id); return g ? <div className="small muted">{(g.attendance.standing + g.attendance.seated + g.attendance.business).toLocaleString('de-DE')} Zuschauer</div> : null; })()}
              </div>
            );
          }
          const its = items.get(d) ?? [];
          const canAdd = plan && !full && d > (today ?? world.date);
          const offDay = !train.has(d);
          return (
            <div key={d} className={`wday${past ? ' past' : ''}${isToday ? ' today' : ''}${canAdd ? ' can-add' : ''}${offDay ? ' off' : ''}`}
              onClick={canAdd ? () => setPick(d) : undefined} role={canAdd ? 'button' : undefined} tabIndex={canAdd ? 0 : undefined}
              onKeyDown={canAdd ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(d); } } : undefined}
              data-tip={canAdd ? (offDay ? 'Termin planen – trainingsfreier Tag, es fällt kein Training weg' : 'Termin planen – ersetzt die Trainingseinheit an diesem Tag') : undefined}>
              <div className="wday-head"><b>{DAY[i]}</b><span>{dm(d)}</span></div>
              {its.map((it, k) => it.kind === 'termin' ? (plan ? <TerminChip key={k} index={it.index} /> : null)
                : it.kind === 'done' ? <span key={k} className="tag termin">{it.label}</span>
                : <span key={k} className={`tag ${it.cls}`} data-tip={it.tip}>{it.label}</span>)}
              {!its.length && <span className="small muted">{offDay ? 'trainingsfrei' : 'frei'}</span>}
              {canAdd && <span className="wday-add">+ Termin</span>}
            </div>
          );
        })}
      </div>
      {plan && <p className="week-hint small muted">Termine ({club.events.plan.length}/{slots}): Klick auf einen Tag. An Trainingstagen ersetzt ein Termin die Einheit, an trainingsfreien Tagen nicht.</p>}
      {pick && (
        <Sheet onClose={() => setPick(null)} label="Termin planen" wide>
          <TerminPicker start={st.start} day={pick} costs={terminCostsUnit(pick, st.start, gameDates)} onDone={() => setPick(null)} />
        </Sheet>
      )}
    </>
  );
}

/** Eine Zeile unter dem Streifen: Rückblick auf die Vorwoche bzw. Stand der laufenden Woche */
export function WeekInfo({ st }: { st: WeekStatus }) {
  const { world, club, players } = useStore();
  if (!club) return null;
  const t = club.training;
  const now = rosterAverages(players);
  if (st.started && t.week) {
    const b = t.week.before;
    return (
      <p className="week-info small">
        <span className="tag pos">Training erledigt</span> {t.week.byCoach ? 'Plan des Co-Trainers' : 'Dein Plan'} · Belastung {loadLabel(t.week.load)}
        {b && <span className="muted"> · Frische Ø {d1(b.fitness)} → {d1(now.fitness)} · Moral Ø {d1(b.morale)} → {d1(now.morale)} · Form Ø {d1(b.form)} → {d1(now.form)}</span>}
      </p>
    );
  }
  const last = t.week && t.week.start < st.start ? t.week : null;
  if (!last) return null;
  const end = addDays(last.start, 7);
  const games = compOf(world, club.id)!.fixtures.filter((f) => f.date >= last.start && f.date < end && (f.home === club.id || f.away === club.id) && f.result);
  const wins = games.filter((f) => won(f, club.id)).length;
  const tone = !games.length ? '' : wins === games.length ? 'good' : wins === 0 ? 'bad' : 'mixed';
  const b = last.before;
  return (
    <p className={`week-info small tone-${tone}`}>
      <b>Vorwoche:</b> {games.length ? `${wins} von ${games.length} gewonnen (${games.map((f) => score(f, club.id)).join(', ')})` : 'spielfrei'}
      {b && <span className="muted"> · Frische Ø {d1(b.fitness)} → {d1(now.fitness)} · Moral Ø {d1(b.morale)} → {d1(now.morale)} · Form Ø {d1(b.form)} → {d1(now.form)}</span>}
    </p>
  );
}

/** Nächster Gegner kompakt */
export function NextGameTile({ fixture }: { fixture: Fixture | null }) {
  const { world, club, byId, clubById } = useStore();
  if (!club) return null;
  const comp = compOf(world, club.id)!;
  if (!fixture) return null;
  const home = clubById.get(fixture.home)!, away = clubById.get(fixture.away)!;
  const opp = home.id === club.id ? away : home;
  const sHome = teamStrength(home.matchplan!, byId), sAway = teamStrength(away.matchplan!, byId);
  const table = regularTable(world);
  const rank = (id: string) => table.findIndex((r) => r.clubId === id) + 1;
  const ser = comp.series.find((s) => s.id === fixture.seriesId);
  let head = `Spieltag ${ownRound(comp, club.id, fixture.day)} · ${home.id === club.id ? 'Heimspiel' : 'Auswärts'}`;
  if (ser) {
    const [me, them] = ser.high === club.id ? [ser.winsHigh, ser.winsLow] : [ser.winsLow, ser.winsHigh];
    head = `${ser.roundName} · Spiel ${fixture.gameNo} · Serie ${me}:${them}`;
  }
  const fc = home.id === club.id ? homeGameForecast(world, fixture) : null;
  const total = sHome + sAway || 1;
  return (
    <section className="card tile matchup" data-tour="week-next">
      <div className="mu-head"><span>Nächstes Spiel</span><span>{head} · {formatDate(fixture.date, true)}</span></div>
      <div className="mu-teams">
        {[home, away].map((c, i) => (
          <div key={c.id} className={`mu-team arena${i ? ' away' : ''}`} style={{ '--club': c.colors.primary } as CSSProperties}>
            <span className="mu-crest"><Crest club={c} size={52} /></span>
            <span className="mu-name"><ClubName c={c} /><small>Platz {rank(c.id)} · Stärke {d1((i ? sAway : sHome) / 10)}</small></span>
          </div>
        ))}
        <b className="mu-vs">VS</b>
      </div>
      <div className="mu-compare">
        <span>{d1(sHome / 10)}</span>
        <i style={{ '--a': home.colors.primary, '--b': away.colors.primary, '--p': `${(sHome / total) * 100}%` } as CSSProperties} data-tip="Kaderstärke der Aufstellung (1–20)" />
        <span>{d1(sAway / 10)}</span>
        <FormStrip comp={comp} clubId={home.id} />
        <small>Form</small>
        <FormStrip comp={comp} clubId={away.id} />
      </div>
      {fc && (() => { const o = attendanceOutlook(world, fixture, fc); return <div className="mu-foot" data-tip="Die genaue Zahl gibt es am Spieltag (±5 %)">Erwartung <b>{o.low.toLocaleString('de-DE')}–{o.high.toLocaleString('de-DE')}</b> Zuschauer · Vorverkauf {o.presale.toLocaleString('de-DE')}{fc.derby ? ' · Derby' : ''}</div>; })()}
      {!fc && opp && <div className="mu-foot">Auswärts bei <ClubName c={opp} full /></div>}
    </section>
  );
}

/** Tabelle der eigenen Liga (ganz) bzw. die Serien in den Playoffs */
export function LeagueTable({ go }: { go: () => void }) {
  const { world, club, clubById } = useStore();
  if (!club) return null;
  const comp = compOf(world, club.id)!;
  if (comp.finalStandings) {
    // Staffeln: Pre-Playoffs und Playdowns nur der eigenen Staffel, ab dem Achtelfinale alle
    const mine = (id: string) => clubById.get(id)?.leagueId === club.leagueId;
    const shown = comp.series.filter((s) => s.stage === 'playoffs' || mine(s.high) || mine(s.low));
    const rounds = shown.filter((s) => !s.winner);
    const list = rounds.length ? rounds : shown.slice(-8);
    return (
      <section className="card flush wk-tablecard" data-tour="week-table">
        <div className="row-between card-title"><h3>Playoffs</h3><button className="btn ghost small" onClick={go}>Statistiken</button></div>
        <ul className="mini-table series">
          {list.map((s) => (
            <li key={s.id} className={s.high === club.id || s.low === club.id ? 'me' : ''}>
              <span className="muted small">{s.roundName.replace(/^Pre-Playoffs.*/, 'Pre-PO').replace(/^Playdown-Finale/, 'PD-Finale')}</span>
              <span>{clubById.get(s.high)!.shortName} {s.winsHigh}:{s.winsLow} {clubById.get(s.low)!.shortName}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  const table = regularTable(world);
  return (
    <section className="card flush wk-tablecard" data-tour="week-table" style={{ '--club': club.colors.primary } as CSSProperties}>
      <div className="row-between card-title"><h3>Tabelle</h3><button className="btn ghost small" onClick={go}>Statistiken</button></div>
      <ul className="mini-table full">
        <li className="mt-head muted small"><span>#</span><span>Team</span><span>Sp</span><span>Diff</span><span>Pkt</span></li>
        {table.map((r, k) => {
          const c = clubById.get(r.clubId)!;
          return (
            <li key={r.clubId} className={r.clubId === club.id ? 'me' : ''}>
              <span className="mt-rank">{k + 1}.</span>
              <span className="mt-club"><ClubName c={c} crest={16} /></span>
              <span className="muted small">{r.gp}</span>
              <span className="muted small">{r.gf - r.ga > 0 ? '+' : ''}{r.gf - r.ga}</span>
              <b>{r.pts}</b>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export { weekStatus };
