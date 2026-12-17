import { useMemo, useState } from 'react';
import { useSubPage } from '../../guide.tsx';
import type { Fixture, Series, StatLine } from '@ehm/schema';
import { regularTable, regularDays, formatDate, teamSeasonStats, seasonLabel, attendanceStats, compOfLeague, leaguesByLevel, leagueShort, type TeamSeasonStats } from '@ehm/core';
import type { Competition, League as LeagueT } from '@ehm/schema';
import type { AttendanceRow } from '@ehm/schema';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { FormStrip } from '../../components/FormStrip.tsx';
import { ClubName, PlayerNameId, useUi } from '../../ui.tsx';
import { PageBanner } from '../../components/Scene.tsx';
import { AvgGrade, avgOf } from '../../components/Grade.tsx';
import { EiszeitArchive } from '../../components/Eiszeit.tsx';
import { GRADES } from '@ehm/core';

type View = 'table' | 'games' | 'playoffs' | 'stats' | 'teams' | 'eiszeit';

/** Gewählte Liga: Liga-Objekt, Wettbewerb (bei Staffeln gemeinsam) und die Vereine der Liga/Staffel */
interface Sel { league: LeagueT; comp: Competition; ids: Set<string> }

/** Reiter „Statistiken“: oben die Liga wählen (Oberliga Nord und Süd getrennt), darunter Tabelle, Spiele, Playoffs, Statistik */
export function League() {
  const [view, setView] = useSubPage<View>('league', 'table');
  const { world, club } = useStore();
  const leagues = leaguesByLevel(world).filter((l) => l.playable && compOfLeague(world, l.id));
  const [lid, setLid] = useState<string>(club?.leagueId ?? leagues[0]?.id ?? '');
  const league = leagues.find((l) => l.id === lid) ?? leagues[0];
  const comp = league ? compOfLeague(world, league.id) : null;
  if (!league || !comp) return <section className="card"><p className="muted">Noch kein Spielbetrieb.</p></section>;
  const sel: Sel = { league, comp, ids: new Set(world.clubs.filter((c) => c.leagueId === league.id).map((c) => c.id)) };
  return (
    <div className="stack">
      <PageBanner img="ui/tab-liga" title={league.name} sub={`Saison ${comp.year}/${String(comp.year + 1).slice(2)}`} help={`league.${view}`} />
      <div className="segmented league-pick" data-tour="league-pick" role="tablist" aria-label="Liga">
        {leagues.map((l) => (
          <button key={l.id} className={l.id === league.id ? 'on' : ''} onClick={() => setLid(l.id)} data-tip={l.name}>
            <span className="cn-long">{l.name}</span><span className="cn-short">{leagueShort(l)}</span>{l.id === club?.leagueId ? ' ★' : ''}
          </button>
        ))}
      </div>
      <div className="tabs">
        {([['table', 'Tabelle'], ['games', 'Spiele'], ['playoffs', 'Playoffs'], ['stats', 'Spieler'], ['teams', 'Teams'], ['eiszeit', 'Eiszeit']] as [View, string][]).map(([id, l]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => setView(id)}>{l}</button>
        ))}
      </div>
      {view === 'table' && <Table sel={sel} />}
      {view === 'games' && <Games key={league.id} sel={sel} />}
      {view === 'playoffs' && <Playoffs sel={sel} />}
      {view === 'stats' && <Stats sel={sel} />}
      {view === 'eiszeit' && <EiszeitArchive />}
      {view === 'teams' && <TeamStats key={league.id} sel={sel} />}
    </div>
  );
}

/** Kurztext zum Modus der Nachsaison (aus dem Ligaformat) */
function formatText(l: LeagueT, groups: number): string {
  const f = l.format;
  const parts = [`Plätze ${f.directPlayoffs[0]}–${f.directPlayoffs[1]} direkt in den Playoffs`];
  if (f.prePlayoffs) parts.push(`${f.prePlayoffs[0]}–${f.prePlayoffs[1]} in den Pre-Playoffs`);
  if (f.playdowns) parts.push(`${f.playdowns[0]}–${f.playdowns[1]} in den Playdowns`);
  if (f.lastPlaceDown) parts.push(groups > 1 ? 'der Letzte jeder Staffel steigt ab' : 'der Letzte steigt ab');
  const cross = groups > 1 ? ' Ab dem Achtelfinale spielen Nord und Süd über Kreuz.' : '';
  return `${parts.join(', ')}.${cross}`;
}

function Table({ sel }: { sel: Sel }) {
  const { world, club, clubById } = useStore();
  const { openClub } = useUi();
  const table = regularTable(world, sel.league.id);
  const comp = sel.comp;
  const fmt = sel.league.format;
  const n = table.length;
  const zone = (place: number) =>
    place <= fmt.directPlayoffs[1] ? 'z-po' : fmt.prePlayoffs && place <= fmt.prePlayoffs[1] ? 'z-pre' : fmt.playdowns && place >= fmt.playdowns[0] ? 'z-pd' : fmt.lastPlaceDown && place === n ? 'z-down' : '';
  return (
    <section data-tour="league-table" className="card flush">
      <table className="stats league">
        <thead><tr><th>#</th><th>Verein</th><th data-tip="Spiele">Sp</th><th data-tip="Siege nach regulärer Spielzeit (3 Punkte)">S</th><th data-tip="Siege nach Verlängerung oder Penaltyschießen (2 Punkte)">SnV</th><th data-tip="Niederlagen nach Verlängerung oder Penaltyschießen (1 Punkt)">NnV</th><th data-tip="Niederlagen nach regulärer Spielzeit">N</th><th className="hide-sm" data-tip="Tore : Gegentore">Tore</th><th data-tip="Tordifferenz">Diff</th><th data-tip="Punkte">Pkt</th><th className="form-col" data-tip="Letzte 5 Spiele (ältestes links). Grün = Sieg, Rot = Niederlage, V = nach Verlängerung/Penaltys">Form</th></tr></thead>
        <tbody>
          {table.map((r, i) => {
            const c = clubById.get(r.clubId)!;
            return (
              <tr key={r.clubId} className={`${zone(i + 1)} ${c.id === club?.id ? 'me' : ''} clickable`} onClick={() => openClub(c.id)}>
                <td>{i + 1}</td>
                <td><ClubName c={c} crest={20} auto /></td>
                <td>{r.gp}</td><td>{r.w}</td><td>{r.otw}</td><td>{r.otl}</td><td>{r.l}</td>
                <td className="hide-sm">{r.gf}:{r.ga}</td>
                <td>{r.gf - r.ga > 0 ? '+' : ''}{r.gf - r.ga}</td>
                <td><b>{r.pts}</b></td>
                <td className="form-col"><FormStrip comp={comp} clubId={c.id} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="legend small muted pad">
        <span><i className="zone z-po" /> {comp.groups.length > 1 ? 'Achtelfinale' : 'Viertelfinale'}</span>
        {fmt.prePlayoffs && <span><i className="zone z-pre" /> Pre-Playoffs</span>}
        {fmt.playdowns && <span><i className="zone z-pd" /> Playdowns</span>}
        {fmt.lastPlaceDown && <span><i className="zone z-down" /> Abstieg</span>}
        <span>Verein anklicken für den Kader</span>
      </div>
    </section>
  );
}

function Games({ sel }: { sel: Sel }) {
  const { club, clubById } = useStore();
  const { openReport } = useUi();
  const comp = sel.comp;
  // Staffel: Hauptrunde nur die eigenen Spiele, Nachsaison alle (über Kreuz)
  const mine = (f: Fixture) => f.stage !== 'regular' || sel.ids.has(f.home) || sel.ids.has(f.away);
  const days = [...new Set(comp.fixtures.filter(mine).map((f) => f.day))].sort((a, b) => a - b);
  const [idx, setIdx] = useState(() => { const i = days.findIndex((d) => d >= (comp.day || 1)); return Math.max(0, i < 0 ? days.length - 1 : i); });
  const day = days[Math.min(idx, days.length - 1)] ?? 1;
  const list = comp.fixtures.filter((f) => f.day === day && mine(f));
  const regDays = days.filter((d) => d <= regularDays(comp));
  const label = list[0]?.stage === 'regular' ? `Spieltag ${regDays.indexOf(day) + 1} von ${regDays.length}` : `Playoffs · Tag ${days.indexOf(day) - regDays.length + 1}`;
  const own = comp.fixtures.filter((f) => f.home === club?.id || f.away === club?.id);
  return (
    <>
      <section data-tour="league-days" className="card flush">
        <div className="day-nav">
          <button className="btn" onClick={() => setIdx((d) => Math.max(0, d - 1))} disabled={idx <= 0}>‹</button>
          <strong>{label}<br /><span className="muted small">{list[0] ? formatDate(list[0].date, true) : ''}</span></strong>
          <button className="btn" onClick={() => setIdx((d) => Math.min(days.length - 1, d + 1))} disabled={idx >= days.length - 1}>›</button>
        </div>
        <FixtureList list={list} comp={comp} />
      </section>
      {own.length > 0 && <section data-tour="league-mine" className="card flush">
        <h3 className="card-title">Eure Saison</h3>
        <ul className="form-strip">
          {own.filter((f) => f.result).map((f) => {
            const side = f.home === club?.id ? 0 : 1;
            const won = f.result!.score[side] > f.result!.score[1 - side];
            const ot = f.result!.decidedIn !== 'REG';
            return <li key={f.id} className={`${won ? 'w' : ot ? 'otl' : 'l'} res-link`} onClick={() => openReport(f.id)} data-tip={`${clubById.get(f.home)!.shortName} ${f.result!.score.join(':')} ${clubById.get(f.away)!.shortName} – Spielbericht`}>{won ? 'S' : ot ? 'V' : 'N'}</li>;
          })}
        </ul>
        <p className="muted small pad">S = Sieg, V = Niederlage nach Verlängerung/Penaltys, N = Niederlage</p>
      </section>}
    </>
  );
}

function FixtureList({ list, comp }: { list: Fixture[]; comp: Competition }) {
  const { club, clubById } = useStore();
  const { openReport } = useUi();
  return (
    <ul className="results">
      {list.map((f) => {
        const h = clubById.get(f.home)!, a = clubById.get(f.away)!;
        const ser = comp.series.find((s) => s.id === f.seriesId);
        const mine = f.home === club?.id || f.away === club?.id;
        const r = f.result;
        return (
          <li key={f.id} className={mine ? 'mine' : ''}>
            <span className="res-team"><ClubName c={h} crest={22} /></span>
            {r
              ? <button className="res-score res-link" onClick={() => openReport(f.id)} data-tip="Spielbericht">{`${r.score[0]}:${r.score[1]}${r.decidedIn === 'OT' ? ' n.V.' : r.decidedIn === 'SO' ? ' n.P.' : ''}`}</button>
              : <b className="res-score">–:–</b>}
            <span className="res-team right"><ClubName c={a} /><Crest club={a} size={22} /></span>
            {ser && <small className="res-series muted">{ser.roundName}, Spiel {f.gameNo}</small>}
          </li>
        );
      })}
    </ul>
  );
}

function Playoffs({ sel }: { sel: Sel }) {
  const comp = sel.comp;
  if (!comp.finalStandings) {
    return (
      <section className="card" data-tour="league-playoffs">
        <p className="muted">Die Playoffs beginnen nach dem letzten Hauptrundenspieltag. {formatText(sel.league, comp.groups.length)}</p>
        <PlayoffPreview sel={sel} />
      </section>
    );
  }
  const groups = new Map<string, Series[]>();
  const rank = (s: Series) => (s.stage === 'playdowns' ? 100 : 0) + s.roundNo;
  // Staffel: Pre-Playoffs und Playdowns der eigenen Staffel, ab dem Achtelfinale alle
  const shown = comp.series.filter((s) => s.stage === 'playoffs' || sel.ids.has(s.high) || sel.ids.has(s.low));
  for (const s of [...shown].sort((a, b) => rank(a) - rank(b))) groups.set(s.roundName, [...(groups.get(s.roundName) ?? []), s]);
  // Runden als Spalten nebeneinander (Baum), Playdowns darunter (UI-037)
  const rounds = [...groups.entries()];
  const tree = rounds.filter(([, l]) => l[0].stage !== 'playdowns');
  const downs = rounds.filter(([, l]) => l[0].stage === 'playdowns');
  const col = ([name, list]: [string, Series[]]) => (
    <section key={name} className="po-round">
      <h3>{name}</h3>
      <div className="po-list">{list.map((s) => <SeriesRow key={s.id} s={s} comp={comp} />)}</div>
    </section>
  );
  return (
    <>
      <div className="card po-tree scroll-x" data-tour="league-playoffs">{tree.map(col)}</div>
      {downs.length > 0 && <div className="card po-tree scroll-x">{downs.map(col)}</div>}
    </>
  );
}

/** Vorschau vor den Playoffs: Paarungen nach aktuellem Tabellenstand (UI-037) */
function PlayoffPreview({ sel }: { sel: Sel }) {
  const { world, clubById } = useStore();
  const table = regularTable(world, sel.league.id);
  const fmt = sel.league.format;
  const name = (i: number) => { const c = clubById.get(table[i - 1]?.clubId ?? ''); return c ? <><b>{i}.</b> <ClubName c={c} auto /></> : null; };
  const pairs = (a: number, b: number) => Array.from({ length: Math.floor((b - a + 1) / 2) }, (_, k) => [a + k, b - k] as const);
  const direct = Array.from({ length: fmt.directPlayoffs[1] - fmt.directPlayoffs[0] + 1 }, (_, k) => fmt.directPlayoffs[0] + k);
  if (!table.length) return null;
  return (
    <div className="po-preview">
      <h4>Nach aktuellem Stand</h4>
      <p className="small"><span className="muted">Direkt in den Playoffs:</span> {direct.map((i, k) => <span key={i}>{k ? ' · ' : ''}{name(i)}</span>)}</p>
      {fmt.prePlayoffs && <p className="small"><span className="muted">Pre-Playoffs:</span> {pairs(fmt.prePlayoffs[0], fmt.prePlayoffs[1]).map(([a, b], k) => <span key={a}>{k ? ' · ' : ''}{name(a)} – {name(b)}</span>)}</p>}
      {fmt.playdowns && <p className="small"><span className="muted">Playdowns:</span> {pairs(fmt.playdowns[0], Math.min(fmt.playdowns[1], table.length)).map(([a, b], k) => <span key={a}>{k ? ' · ' : ''}{name(a)} – {name(b)}</span>)}</p>}
    </div>
  );
}

function SeriesRow({ s, comp }: { s: Series; comp: Competition }) {
  const { clubById, club, world } = useStore();
  const h = clubById.get(s.high)!, l = clubById.get(s.low)!;
  // Platz in der eigenen Staffel (bei Staffeln: Kürzel dazu)
  const placeOf = (id: string) => {
    const lid = clubById.get(id)?.leagueId ?? '';
    const order = comp.groupStandings?.[lid] ?? comp.finalStandings ?? [];
    const tag = comp.groups.length > 1 ? ` ${leagueShort(world.leagues.find((x) => x.id === lid)!).replace(/^OL\s*/, '')}` : '';
    return `${order.indexOf(id) + 1}.${tag}`;
  };
  const cls = (id: string) => `${s.winner === id ? 'winner' : s.winner ? 'loser' : ''} ${id === club?.id ? 'me' : ''}`;
  return (
    <div className="series">
      <div className={`series-team ${cls(h.id)}`}><Crest club={h} size={24} /><span>{placeOf(h.id)} <ClubName c={h} /></span><b>{s.winsHigh}</b></div>
      <div className={`series-team ${cls(l.id)}`}><Crest club={l} size={24} /><span>{placeOf(l.id)} <ClubName c={l} /></span><b>{s.winsLow}</b></div>
      <small className="muted">Best-of-{s.bestOf}</small>
    </div>
  );
}

type StatView = 'points' | 'goals' | 'goalies' | 'defense' | 'grades';

function Stats({ sel }: { sel: Sel }) {
  const { byId, clubById, club } = useStore();
  const comp = sel.comp;
  const [bucket, setBucket] = useState<'regular' | 'post'>('regular');
  const [view, setView] = useState<StatView>('points');
  // Hauptrunde: nur Spieler der gewählten Staffel; Nachsaison des gemeinsamen Wettbewerbs komplett
  const entries = useMemo(() => (Object.entries(comp.stats[bucket]) as [string, StatLine][]).filter(([, s]) => bucket === 'post' || sel.ids.has(s.clubId)), [comp, bucket, sel.ids]);
  const minGs = bucket === 'regular' ? Math.max(1, Math.floor(comp.day * 0.25)) : 1;
  // Notenliste: ab GRADES.MIN_GAMES_AVG benoteten Spielen, später in der Saison ab einem Drittel der Spieltage
  const minGraded = bucket === 'regular' ? Math.max(GRADES.MIN_GAMES_AVG, Math.floor(comp.day * 0.33)) : 2;
  const rows = useMemo(() => {
    const skaters = entries.filter(([id]) => byId.get(id)?.position !== 'G');
    const isD = (id: string) => ['LD', 'RD'].includes(byId.get(id)!.position);
    switch (view) {
      case 'points': return skaters.sort(([, a], [, b]) => b.g + b.a - (a.g + a.a) || b.g - a.g).slice(0, 25);
      case 'goals': return skaters.sort(([, a], [, b]) => b.g - a.g || b.a - a.a).slice(0, 25);
      case 'defense': return skaters.filter(([id]) => isD(id)).sort(([, a], [, b]) => b.g + b.a - (a.g + a.a)).slice(0, 25);
      case 'goalies': return entries.filter(([id, s]) => byId.get(id)?.position === 'G' && s.gs >= minGs).sort(([, a], [, b]) => (b.sa - b.ga) / Math.max(1, b.sa) - (a.sa - a.ga) / Math.max(1, a.sa));
      case 'grades': return entries.filter(([, s]) => (s.gn ?? 0) >= minGraded).sort(([, a], [, b]) => avgOf([a], 1)! - avgOf([b], 1)! || (b.gn ?? 0) - (a.gn ?? 0)).slice(0, 30);
    }
  }, [entries, view, byId, minGs, minGraded]);
  return (
    <>
      <div className="segmented small-seg">
        <button className={bucket === 'regular' ? 'on' : ''} onClick={() => setBucket('regular')}>Hauptrunde</button>
        <button className={bucket === 'post' ? 'on' : ''} onClick={() => setBucket('post')}>Playoffs</button>
      </div>
      <div className="segmented small-seg">
        {([['points', 'Scorer'], ['goals', 'Tore'], ['defense', 'Verteidiger'], ['goalies', 'Torhüter'], ['grades', 'Noten']] as [StatView, string][]).map(([id, l]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => setView(id)}>{l}</button>
        ))}
      </div>
      <section className="card flush" data-tour="league-stats">
        {rows.length === 0 && <p className="muted pad">Noch keine Daten.</p>}
        {rows.length > 0 && view === 'grades' && (
          <table className="stats">
            <thead><tr><th>#</th><th>Spieler</th><th>Pos</th><th>Verein</th><th data-tip="benotete Spiele">Sp</th><th>T</th><th>A</th><th>+/-</th><th data-tip="Notenschnitt (Schulnoten 1–6, Liste aufsteigend)">Ø Note</th></tr></thead>
            <tbody>
              {rows.map(([id, s], i) => (
                <tr key={id} className={s.clubId === club?.id ? 'me' : ''}>
                  <td>{i + 1}</td><td><PlayerNameId id={id} /></td><td className="muted">{byId.get(id)?.position}</td><td><ClubName c={clubById.get(s.clubId)!} /></td><td>{s.gn}</td><td>{s.g}</td><td>{s.a}</td><td>{s.pm > 0 ? '+' : ''}{s.pm}</td><td><AvgGrade lines={[s]} min={1} chip /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {rows.length > 0 && view !== 'goalies' && view !== 'grades' && (
          <table className="stats">
            <thead><tr><th>Spieler</th><th>Verein</th><th>Sp</th><th>T</th><th>A</th><th>P</th><th>+/-</th><th>SM</th><th data-tip="Notenschnitt (Schulnoten 1–6)">Ø Note</th></tr></thead>
            <tbody>
              {rows.map(([id, s]) => (
                <tr key={id} className={s.clubId === club?.id ? 'me' : ''}>
                  <td><PlayerNameId id={id} /></td><td><ClubName c={clubById.get(s.clubId)!} /></td><td>{s.gp}</td><td>{s.g}</td><td>{s.a}</td><td><b>{s.g + s.a}</b></td><td>{s.pm > 0 ? '+' : ''}{s.pm}</td><td>{s.pim}</td><td><AvgGrade lines={[s]} chip /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {rows.length > 0 && view === 'goalies' && (
          <table className="stats">
            <thead><tr><th>Torhüter</th><th>Verein</th><th>Sp</th><th>Fq</th><th>GAA</th><th>S</th><th>SO</th><th data-tip="Notenschnitt (Schulnoten 1–6)">Ø Note</th></tr></thead>
            <tbody>
              {rows.map(([id, s]) => (
                <tr key={id} className={s.clubId === club?.id ? 'me' : ''}>
                  <td><PlayerNameId id={id} /></td><td><ClubName c={clubById.get(s.clubId)!} /></td><td>{s.gs}</td>
                  <td>{s.sa ? (((s.sa - s.ga) / s.sa) * 100).toFixed(1).replace('.', ',') : '–'}</td>
                  <td>{s.toi ? ((s.ga * 3600) / s.toi).toFixed(2).replace('.', ',') : '–'}</td>
                  <td>{s.w}</td><td>{s.so}</td><td><AvgGrade lines={[s]} chip /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {view === 'grades' && <p className="muted small">Notenschnitt aller Spieler mit mindestens {minGraded} benoteten Spielen – Schulnoten 1–6 wie im Kicker. Ø Note in den anderen Listen ab {GRADES.MIN_GAMES_AVG} Spielen.</p>}
      {view === 'goalies' && <p className="muted small">Fq = Fangquote in %, GAA = Gegentore pro 60 Minuten, SO = Spiele ohne Gegentor. Mindestens {minGs} Einsätze.</p>}
    </>
  );
}

// ---------------------------------------------------------------- Teamstatistik

type TeamView = 'general' | 'special' | 'control' | 'crowd';
/** Mannschaftsstatistik, in der Ansicht „Zuschauer“ mit Zuschauerzahlen */
type Row = TeamSeasonStats & { a?: AttendanceRow };
type Col = { key: string; label: string; tip: string; value: (r: Row) => number | null; fmt: (v: number) => string; asc?: boolean };
const num0 = (v: number) => Math.round(v).toLocaleString('de-DE');

const per = (x: number, gp: number) => (gp ? x / gp : null);
const ratio = (a: number, b: number) => (b ? a / b : null);
const d1 = (v: number) => v.toFixed(1).replace('.', ',');
const d2 = (v: number) => v.toFixed(2).replace('.', ',');
const pc = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')}`;

const COLS: Record<TeamView, Col[]> = {
  general: [
    { key: 'gp', label: 'Sp', tip: 'Spiele', value: (r) => r.gp, fmt: String },
    { key: 'gfpg', label: 'T/Sp', tip: 'Tore pro Spiel (ohne Penaltyschießen)', value: (r) => per(r.gf, r.gp), fmt: d2 },
    { key: 'gapg', label: 'GT/Sp', tip: 'Gegentore pro Spiel', value: (r) => per(r.ga, r.gp), fmt: d2, asc: true },
    { key: 'sog', label: 'Sch/Sp', tip: 'Schüsse aufs Tor pro Spiel', value: (r) => per(r.sog, r.gp), fmt: d1 },
    { key: 'soga', label: 'SchG/Sp', tip: 'Schüsse aufs eigene Tor pro Spiel (Gegner)', value: (r) => per(r.sogA, r.gp), fmt: d1, asc: true },
    { key: 'shpct', label: 'Sch %', tip: 'Schussquote: Tore je Schuss aufs Tor', value: (r) => ratio(r.gf, r.sog), fmt: pc },
    { key: 'svpct', label: 'Fq %', tip: 'Fangquote: gehaltene Schüsse je Schuss aufs eigene Tor', value: (r) => (r.sogA ? 1 - r.ga / r.sogA : null), fmt: pc },
  ],
  special: [
    { key: 'pp', label: 'ÜZ', tip: 'Überzahlspiele', value: (r) => r.pp, fmt: String },
    { key: 'ppg', label: 'ÜZ-T', tip: 'Überzahltore', value: (r) => r.ppg, fmt: String },
    { key: 'pppct', label: 'ÜZ %', tip: 'Überzahlquote: Tore je Überzahlspiel', value: (r) => ratio(r.ppg, r.pp), fmt: pc },
    { key: 'pk', label: 'UZ', tip: 'Unterzahlsituationen', value: (r) => r.pk, fmt: String },
    { key: 'pkpct', label: 'UZ %', tip: 'Unterzahlquote: überstandene Unterzahlsituationen ohne Gegentor', value: (r) => (r.pk ? 1 - r.ppgA / r.pk : null), fmt: pc },
    { key: 'shg', label: 'SH-T', tip: 'Tore in Unterzahl (Shorthander)', value: (r) => r.shg, fmt: String },
    { key: 'shga', label: 'SH-GT', tip: 'Gegentore in Überzahl', value: (r) => r.shgA, fmt: String, asc: true },
    { key: 'pim', label: 'SM/Sp', tip: 'Strafminuten pro Spiel', value: (r) => per(r.pim, r.detailed), fmt: d1, asc: true },
  ],
  control: [
    { key: 'cf', label: 'Corsi %', tip: 'Anteil an allen Schussversuchen (eigene : gegnerische) – Maß für Spielkontrolle', value: (r) => ratio(r.att, r.att + r.attA), fmt: pc },
    { key: 'xg', label: 'xG/Sp', tip: 'Erwartete Tore pro Spiel (Qualität der Chancen)', value: (r) => per(r.xg, r.detailed), fmt: d2 },
    { key: 'xga', label: 'xGA/Sp', tip: 'Erwartete Gegentore pro Spiel', value: (r) => per(r.xgA, r.detailed), fmt: d2, asc: true },
    { key: 'fo', label: 'Bully %', tip: 'Gewonnene Bullys', value: (r) => ratio(r.fow, r.fow + r.fol), fmt: pc },
    { key: 'hits', label: 'Chk/Sp', tip: 'Checks pro Spiel', value: (r) => per(r.hits, r.detailed), fmt: d1 },
    { key: 'blk', label: 'Blk/Sp', tip: 'Geblockte gegnerische Schüsse pro Spiel', value: (r) => per(r.blocks, r.detailed), fmt: d1 },
    { key: 'pdo', label: 'PDO', tip: 'Schussquote + Fangquote (×100). Über 100 = Glück oder Klasse im Abschluss/Tor', value: (r) => (r.sog && r.sogA ? (r.gf / r.sog + 1 - r.ga / r.sogA) * 100 : null), fmt: d1 },
  ],
  // Zuschauer (Wunsch Matthias): Heim gesamt/Schnitt/Auslastung, Auswärts gesamt/Schnitt
  crowd: [
    { key: 'hg', label: 'Heimsp.', tip: 'Heimspiele', value: (r) => r.a?.hg ?? null, fmt: String },
    { key: 'home', label: 'Heim gesamt', tip: 'Zuschauer bei Heimspielen (gesamt, inkl. Gästefans)', value: (r) => r.a?.home ?? null, fmt: num0 },
    { key: 'homeAvg', label: 'Heim Ø', tip: 'Zuschauerschnitt bei Heimspielen', value: (r) => (r.a?.hg ? r.a.home / r.a.hg : null), fmt: num0 },
    { key: 'fill', label: 'Auslastung %', tip: 'Anteil verkaufter Plätze bei Heimspielen', value: (r) => (r.a?.seats ? r.a.home / r.a.seats : null), fmt: pc },
    { key: 'ag', label: 'Auswärtssp.', tip: 'Auswärtsspiele', value: (r) => r.a?.ag ?? null, fmt: String },
    { key: 'away', label: 'Auswärts gesamt', tip: 'Zuschauer bei Auswärtsspielen (in den Hallen der Gegner)', value: (r) => r.a?.away ?? null, fmt: num0 },
    { key: 'awayAvg', label: 'Auswärts Ø', tip: 'Zuschauerschnitt bei Auswärtsspielen – wie gut zieht der Verein in fremden Hallen?', value: (r) => (r.a?.ag ? r.a.away / r.a.ag : null), fmt: num0 },
  ],
};

const EMPTY: Omit<TeamSeasonStats, 'clubId'> = { gp: 0, gf: 0, ga: 0, sog: 0, sogA: 0, att: 0, attA: 0, xg: 0, xgA: 0, pp: 0, ppg: 0, pk: 0, ppgA: 0, shg: 0, shgA: 0, pim: 0, fow: 0, fol: 0, hits: 0, blocks: 0, detailed: 0 };

function TeamStats({ sel }: { sel: Sel }) {
  const { world, club, clubById } = useStore();
  const { openClub } = useUi();
  const comp = sel.comp;
  const lid = sel.league.id;
  const [bucket, setBucket] = useState<'regular' | 'post'>('regular');
  const [view, setView] = useState<TeamView>('general');
  const [sort, setSort] = useState<string>('gfpg');
  // Saison: laufende oder eine archivierte
  const past = world.archive.filter((a) => a.leagueId === lid).sort((a, b) => b.season - a.season);
  const [season, setSeason] = useState<number>(comp.year);
  const archived = season !== comp.year ? past.find((a) => a.season === season) : undefined;
  const rows: Row[] = useMemo(() => {
    if (view === 'crowd') {
      const list = archived ? archived.attendance[bucket] : attendanceStats(world, bucket, lid);
      return list.filter((a) => a.hg + a.ag > 0).map((a) => ({ ...EMPTY, clubId: a.clubId, a }));
    }
    return (archived ? archived.teams[bucket] : teamSeasonStats(world, bucket, lid)).filter((r) => r.gp > 0);
  }, [world, bucket, archived, view, lid]);
  const clubLabel = (id: string) => { const c = clubById.get(id); return c ? <ClubName c={c} crest={18} /> : <span>{archived?.clubs[id]?.shortName ?? id}</span>; };
  const cols = COLS[view];
  const col = cols.find((c) => c.key === sort) ?? cols[1] ?? cols[0];
  const sorted = [...rows].sort((a, b) => {
    const x = col.value(a) ?? -Infinity, y = col.value(b) ?? -Infinity;
    return col.asc ? x - y : y - x;
  });
  const best = new Map(cols.map((c) => {
    const vals = rows.map((r) => c.value(r)).filter((v): v is number => v !== null);
    return [c.key, vals.length ? (c.asc ? Math.min(...vals) : Math.max(...vals)) : null];
  }));
  const partial = rows.some((r) => r.detailed < r.gp);
  return (
    <>
      <div className="row-between season-row">
        <div className="segmented small-seg">
          <button className={bucket === 'regular' ? 'on' : ''} onClick={() => setBucket('regular')}>Hauptrunde</button>
          <button className={bucket === 'post' ? 'on' : ''} onClick={() => setBucket('post')}>Playoffs</button>
        </div>
        <select className="select" value={season} onChange={(e) => setSeason(Number(e.target.value))} aria-label="Saison" data-tip="Mannschaftsstatistik vergangener Saisons">
          <option value={comp.year}>Saison {seasonLabel(comp.year)}{comp.finished ? '' : ' (laufend)'}</option>
          {past.filter((a) => a.season !== comp.year).map((a) => <option key={a.season} value={a.season}>Saison {seasonLabel(a.season)}</option>)}
        </select>
      </div>
      {archived && <p className="muted small">Meister {seasonLabel(archived.season)}: <b>{archived.champion ? (clubById.get(archived.champion)?.name ?? archived.clubs[archived.champion]?.name) : '–'}</b>{archived.relegated ? <> · Absteiger: {clubById.get(archived.relegated)?.name ?? archived.clubs[archived.relegated]?.name}</> : null}</p>}
      <div className="segmented small-seg">
        {([['general', 'Allgemein'], ['special', 'Special Teams'], ['control', 'Spielkontrolle'], ['crowd', 'Zuschauer']] as [TeamView, string][]).map(([id, l]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => { setView(id); setSort(id === 'crowd' ? 'homeAvg' : COLS[id][view === 'general' ? 2 : 1]?.key ?? COLS[id][0].key); }}>{l}</button>
        ))}
      </div>
      <section className="card flush scroll-x" data-tour="league-teams">
        {sorted.length === 0 ? <p className="muted pad">Noch keine Spiele.</p> : (
          <table className="stats teamstats">
            <thead>
              <tr>
                <th>Verein</th>
                {cols.map((c) => <th key={c.key} className={`sortable ${c.key === col.key ? 'sorted' : ''}`} onClick={() => setSort(c.key)} data-tip={`${c.tip} – zum Sortieren klicken`}>{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.clubId} className={`${r.clubId === club?.id ? 'me' : ''}${clubById.has(r.clubId) ? ' clickable' : ''}`} onClick={() => clubById.has(r.clubId) && openClub(r.clubId)}>
                  <td>{clubLabel(r.clubId)}</td>
                  {cols.map((c) => {
                    const v = c.value(r);
                    return <td key={c.key} className={v !== null && v === best.get(c.key) && !['gp', 'hg', 'ag'].includes(c.key) ? 'good' : ''}>{v === null ? '–' : c.fmt(v)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <p className="muted small">Spaltenkopf anklicken zum Sortieren; grün = Ligabester. {partial ? 'Hinweis: Für Spiele aus älteren Spielständen fehlen Detailwerte (Corsi, Überzahl, Bullys) – sie zählen ab jetzt mit.' : ''}</p>
    </>
  );
}
