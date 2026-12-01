import { useMemo } from 'react';
import { stageLabel, regularTable, nextFixtureOf, formatDate, OFFSEASON_PHASES, lastResults, humanComp, humanLeague } from '@ehm/core';
import { FormStrip } from './FormStrip.tsx';
import type { Fixture } from '@ehm/schema';
import { useStore } from '../store.tsx';
import { Crest } from './Crest.tsx';
import { useUi } from '../uiContext.ts';
import { euro } from '../labels.ts';
import logo from '../assets/logo.webp';
import type { Tab } from '../App.tsx';

const WEEKDAY = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const weekday = (iso: string) => WEEKDAY[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const shortDate = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

/** Kopfzeile im TV-Look: Ergebnisleiste mit Spiel-Logo, Vereinsblock, Kennzahlen. */
export function Header({ tab, go, onMenu, onHelp }: { tab: Tab; go: (t: Tab) => void; onMenu: () => void; onHelp: () => void }) {
  const { openReport } = useUi();
  const { world, club, clubById, simulating } = useStore();
  const comp = humanComp(world)!;
  const league = humanLeague(world);

  // Ergebnisleiste: zuletzt gespielter Spieltag, sonst die Paarungen des nächsten (Hauptrunde: nur die eigene Staffel)
  const ticker = useMemo(() => {
    const own = new Set(world.clubs.filter((c) => c.leagueId === league.id).map((c) => c.id));
    const mine = (f: { stage: string; home: string }) => f.stage !== 'regular' || own.has(f.home);
    // Spieltagsnummer der eigenen Staffel (Staffeln mit weniger Vereinen haben weniger Spieltage)
    const ownDays = [...new Set(comp.fixtures.filter((f) => f.stage === 'regular' && own.has(f.home)).map((f) => f.day))].sort((a, b) => a - b);
    const roundLabel = (games: Fixture[]) => games[0].stage === 'regular' ? `${ownDays.indexOf(games[0].day) + 1}. Spieltag` : comp.series.find((s) => s.id === games[0].seriesId)?.roundName ?? 'Nachsaison';
    const played = comp.fixtures.filter((f) => f.day === comp.day && f.result && mine(f));
    if (played.length) return { label: roundLabel(played), games: played };
    const nextDay = Math.min(...comp.fixtures.filter((f) => f.day > comp.day && mine(f)).map((f) => f.day));
    const upcoming = comp.fixtures.filter((f) => f.day === nextDay && mine(f));
    return { label: upcoming.length ? `Vorschau ${roundLabel(upcoming)}` : '', games: upcoming };
  }, [comp, world.clubs, league.id]);

  if (!club) return null;
  const offseason = !!world.offseason || comp.finished;
  const sub = offseason ? `Sommerpause · ${OFFSEASON_PHASES[world.offseason?.phase ?? 0].name}` : stageLabel(comp, club.id);
  const table = regularTable(world);
  const place = table.findIndex((r) => r.clubId === club.id) + 1;
  const next = offseason ? null : nextFixtureOf(comp, club.id);
  const opp = next ? clubById.get(next.home === club.id ? next.away : next.home) : null;
  const last = lastResults(comp, club.id, 1)[0]?.fixture;
  const lastOpp = last ? clubById.get(last.home === club.id ? last.away : last.home) : null;
  const lastText = last && lastOpp ? (() => {
    const home = last.home === club.id, r = last.result!;
    const ext = r.decidedIn === 'OT' ? ' n.V.' : r.decidedIn === 'SO' ? ' n.P.' : '';
    return { text: `${home ? 'vs.' : '@'} ${lastOpp.shortName} ${home ? r.score[0] : r.score[1]}:${home ? r.score[1] : r.score[0]}${ext}`, won: (home ? r.score[0] > r.score[1] : r.score[1] > r.score[0]) };
  })() : null;
  const balance = club.finances.balance;
  const trust = club.boardConfidence;

  return (
    <header className="bc-head" data-tour="header">
      <div className="bc-ticker">
        <div className="bc-brand">
          <button className="bc-logo" onClick={onMenu} data-tip="Hauptmenü"><img src={logo} alt="Pro Hockey Manager – Hauptmenü" /></button>
          {ticker.label && <span>{offseason ? 'Sommerpause' : ticker.label}</span>}
        </div>
        <ul className="bc-games">
          {ticker.games.map((f) => {
            const h = clubById.get(f.home), a = clubById.get(f.away);
            const mine = f.home === club.id || f.away === club.id;
            return (
              <li key={f.id} className={`${mine ? 'mine' : ''}${f.result ? ' res-link' : ''}`} onClick={f.result ? () => openReport(f.id) : undefined} data-tip={f.result ? 'Spielbericht' : undefined}>
                <i style={{ background: h?.colors.primary }} />
                <span>{h?.shortName}</span>
                <b>{f.result ? `${f.result.score[0]}:${f.result.score[1]}` : '–:–'}</b>
                <span>{a?.shortName}</span>
                <i style={{ background: a?.colors.primary }} />
                {f.result && f.result.decidedIn !== 'REG' && <small>{f.result.decidedIn === 'OT' ? 'n.V.' : 'n.P.'}</small>}
              </li>
            );
          })}
        </ul>
        <button className="bc-link" onClick={() => go('league')}>Tabelle ›</button>
      </div>

      <div className="bc-bar">
        <div className="bc-club arena">
          <span className="bc-crest"><Crest club={club} size={42} /></span>
          <div className="bc-club-text">
            <strong>{club.name}</strong>
            <span>{league.name} · Saison {comp.year}/{String(comp.year + 1).slice(2)} · {sub}</span>
          </div>
        </div>
        <div className="bc-stats">
          <div><span>Tabelle</span><b>{place}.</b></div>
          <div><span>Kontostand</span><b className={balance < 0 ? 'neg' : ''}>{euro(balance)}</b></div>
          <div className="bc-opt"><span>Vorstand</span><b className={trust < 30 ? 'warn' : ''}>{trust} %</b></div>
          {/* letztes Spiel und Trend nur am PC (Wunsch Matthias), bei schmalem Fenster ausgeblendet */}
          {lastText && <div className="bc-opt"><span>Letztes Spiel</span><button className={`bc-last ${lastText.won ? 'win' : 'loss'}`} onClick={() => last && openReport(last.id)} data-tip={last ? `${formatDate(last.date)} – Spielbericht` : undefined}>{lastText.text}</button></div>}
          {lastText && <div className="bc-opt bc-trend"><span>Trend</span><FormStrip comp={comp} clubId={club.id} /></div>}
          <div className="bc-opt"><span>Nächstes Spiel</span><b>{opp ? `${next!.home === club.id ? 'vs.' : '@'} ${opp.shortName} · ${weekday(next!.date)}` : '–'}</b></div>
          <div className="bc-date"><span>{weekday(world.date)}</span><b>{shortDate(world.date)}<em>{world.date.slice(0, 4)}</em></b></div>
        </div>
        {simulating && <span className="sim-badge" data-tip="Spieltage werden im Hintergrund berechnet. Du kannst weiter Aufstellung, Markt und Scouting bedienen – deine Eingaben bleiben erhalten.">Simuliere …</span>}
        <button className="bc-help" aria-label="Hilfe" onClick={onHelp} data-tour="help" data-tip="Hilfe, Tour und Feedback">?</button>
        {tab !== 'match' && (
          <button className="bc-go" aria-label="Weiter" onClick={() => go('match')} data-tip={offseason ? 'Zur Sommerpause' : `Zur Woche${next ? ` (${formatDate(next.date)})` : ''}`}>
            <span className="bc-go-label">Weiter </span><span aria-hidden="true">▸</span>
          </button>
        )}
      </div>
    </header>
  );
}

