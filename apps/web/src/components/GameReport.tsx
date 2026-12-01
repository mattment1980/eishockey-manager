import type { Competition, Fixture } from '@ehm/schema';
import { formatDate, fmtNum } from '@ehm/core';
import { useStore } from '../store.tsx';
import { Sheet } from './Sheet.tsx';
import { Crest } from './Crest.tsx';
import { PlayerName } from './Names.tsx';
import { ThreeStars } from './MatchInfo.tsx';

const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
const SIT: Record<string, string> = { PP: 'Überzahl', SH: 'Unterzahl' };

/** Spiel in allen Wettbewerben suchen */
export function findFixture(comps: Competition[], id: string): { comp: Competition; f: Fixture } | null {
  for (const comp of comps) {
    const f = comp.fixtures.find((x) => x.id === id);
    if (f) return { comp, f };
  }
  return null;
}

/** Spielbericht eines gespielten Spiels (L-06): Ergebnis, Drittel, Torfolge, Strafen, Torhüter, Statistik, Three Stars */
export function GameReport({ fixtureId, onClose }: { fixtureId: string; onClose: () => void }) {
  const { world, byId, clubById } = useStore();
  const hit = findFixture(world.competitions, fixtureId);
  if (!hit?.f.result) return null;
  const { comp, f } = hit;
  const r = f.result!;
  const h = clubById.get(f.home)!, a = clubById.get(f.away)!;
  const sides = [h, a];
  const ser = f.seriesId ? comp.series.find((s) => s.id === f.seriesId) : undefined;
  const regular = comp.fixtures.filter((x) => x.stage === 'regular').map((x) => x.day);
  const label = ser ? `${ser.roundName} · Spiel ${f.gameNo}` : `Spieltag ${[...new Set(regular)].sort((x, y) => x - y).indexOf(f.day) + 1}`;
  const game = h.stadium.games.find((g) => g.fixtureId === f.id);
  const crowd = game ? Object.values(game.attendance).reduce((t, v) => t + v, 0) : null;
  const temp = new Map((r.nw ?? []).map((x) => [x.id, x]));
  const who = (id: string) => (byId.get(id) ? <PlayerName p={byId.get(id)!} />
    : temp.get(id) ? <span data-tip="Nachwuchs-Platzhalter: sprang wegen Personalnot nur für dieses Spiel ein">{temp.get(id)!.n} <span className="muted">(Nachwuchs)</span></span>
    : <span className="muted">ehemaliger Spieler</span>);
  // Spielstand nach jedem Tor
  let run: [number, number] = [0, 0];
  const goals = (r.goals ?? []).map((g) => { run = g.s === 0 ? [run[0] + 1, run[1]] : [run[0], run[1] + 1]; return { ...g, score: run }; });
  const t = r.team;
  const statRows: [string, string, string][] = t ? [
    ['Schüsse aufs Tor', String(r.shots[0]), String(r.shots[1])],
    ['Schussversuche (Corsi)', String(t[0].att), String(t[1].att)],
    ['Expected Goals (xG)', t[0].xg.toFixed(2), t[1].xg.toFixed(2)],
    ['Überzahl (Tore/Chancen)', `${t[0].ppg}/${t[0].pp}`, `${t[1].ppg}/${t[1].pp}`],
    ['Unterzahltore', String(t[0].shg), String(t[1].shg)],
    ['Strafminuten', String(t[0].pim), String(t[1].pim)],
    ['Bullys gewonnen', String(t[0].fow), String(t[1].fow)],
    ['Checks', String(t[0].hits), String(t[1].hits)],
    ['Geblockte Schüsse', String(t[0].blocks), String(t[1].blocks)],
  ] : [['Schüsse aufs Tor', String(r.shots[0]), String(r.shots[1])]];
  return (
    <Sheet onClose={onClose} label="Spielbericht" wide>
      <div className="gr-head">
        <div className="gr-team"><Crest club={h} size={44} /><b>{h.shortName}</b></div>
        <div className="gr-score">
          <b>{r.score[0]}:{r.score[1]}</b>
          {r.decidedIn !== 'REG' && <span>{r.decidedIn === 'OT' ? 'n. V.' : 'n. P.'}</span>}
        </div>
        <div className="gr-team away"><b>{a.shortName}</b><Crest club={a} size={44} /></div>
      </div>
      <p className="gr-sub muted small">
        {label} · {formatDate(f.date)}{crowd ? ` · ${fmtNum(crowd)} Zuschauer` : ''}
        {r.periods && <> · Drittel {r.periods.map((p) => `${p[0]}:${p[1]}`).join(', ')}</>}
      </p>

      {r.goals ? (
        <section className="gr-block">
          <h4>Tore</h4>
          {goals.length ? (
            <table className="stats gr-goals">
              <tbody>
                {goals.map((g, i) => (
                  <tr key={i}>
                    <td className="num">{mmss(g.t)}</td>
                    <td className="num"><b>{g.score[0]}:{g.score[1]}</b></td>
                    <td>{sides[g.s].shortName}</td>
                    <td>{who(g.p)}{g.a.length ? <span className="muted"> ({g.a.map((x, j) => <span key={x}>{j ? ', ' : ''}{who(x)}</span>)})</span> : <span className="muted"> (ohne Vorlage)</span>}</td>
                    <td className="muted small">{SIT[g.k] ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="muted small">Keine Tore.</p>}
          {r.so && r.so.length > 0 && (
            <p className="small">Penaltyschießen: {r.so.map((x, i) => <span key={i}>{i ? ' · ' : ''}{sides[x.s].shortName} {who(x.p)} {x.g ? '✓' : '✗'}</span>)}</p>
          )}
        </section>
      ) : <p className="muted small">Torfolge, Strafen und Torhüter werden für Spiele ab dem 1. Dezember 2026 gespeichert – für dieses Spiel gibt es nur Ergebnis, Statistik und Three Stars.</p>}

      <section className="gr-block">
        <h4>Statistik</h4>
        <table className="stats gr-stats">
          <thead><tr><th>{h.shortName}</th><th /><th>{a.shortName}</th></tr></thead>
          <tbody>{statRows.map(([l, x, y]) => <tr key={l}><td className="num">{x}</td><td className="muted">{l}</td><td className="num">{y}</td></tr>)}</tbody>
        </table>
      </section>

      {r.gk && r.gk.length > 0 && (
        <section className="gr-block">
          <h4>Torhüter</h4>
          <table className="stats">
            <thead><tr><th>Torhüter</th><th>Team</th><th className="num">Schüsse</th><th className="num">Paraden</th><th className="num">Quote</th></tr></thead>
            <tbody>{r.gk.map((g) => <tr key={g.p}><td>{who(g.p)}</td><td>{sides[g.s].shortName}</td><td className="num">{g.sa}</td><td className="num">{g.sa - g.ga}</td><td className="num">{g.sa ? `${(((g.sa - g.ga) / g.sa) * 100).toFixed(1)} %` : '–'}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {r.pens && r.pens.length > 0 && (
        <section className="gr-block">
          <h4>Strafen</h4>
          <table className="stats">
            <tbody>{r.pens.map((x, i) => <tr key={i}><td className="num">{mmss(x.t)}</td><td>{sides[x.s].shortName}</td><td>{who(x.p)}</td><td className="muted">2 Min. · {x.r}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {r.stars && r.stars.length > 0 && <ThreeStars stars={r.stars.map((x) => ({ playerId: x.p, reason: x.r }))} />}
    </Sheet>
  );
}
