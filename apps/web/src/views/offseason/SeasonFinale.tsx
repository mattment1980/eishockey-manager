import { useMemo, useState } from 'react';
import { seasonAwards, allStarTeam, fanVoteNominees, clubHonors, yearbook, departures, auctionCandidates, toDisplay1, overall, compOf, summerOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerNameId, ClubName } from '../../ui.tsx';
import { Crest } from '../../components/Crest.tsx';
import { euro } from '../../labels.ts';
import { Scene } from '../../components/Scene.tsx';

const ICON: Record<string, string> = { mvp: '★', scorer: '🏒', goals: '🎯', goalie: '🧤', defense: '🛡', rookie: '🌱', coach: '📋' };

/** Saisonfinale: Ligaehrungen, All-Star-Team, Vereinsehrungen, Jahrbuch, Abschiede, Trikotversteigerung */
export function SeasonFinale() {
  return <><LeagueAwards /><ClubFinale /></>;
}

/** Saisonabschlussfeier des Vereins (Z-6, eigener Termin): Vereinsehrungen, Jahrbuch, Abschiede, Trikotversteigerung */
export function ClubFinale() {
  return <><ClubAwards /><Yearbook /><Farewells /><Auction /></>;
}

/** Ligagala (Z-6, eigener Termin): Ligaehrungen und All-Star-Team */
export function LeagueAwards() {
  const { world, club, clubById } = useStore();
  const awards = useMemo(() => seasonAwards(world), [world]);
  const stars = useMemo(() => allStarTeam(world), [world]);
  const comp = club ? compOf(world, club.id) : null;
  if (!club || !comp?.finished) return null;
  const mine = (id: string) => id === club.id;
  return (
    <>
      <section data-tour="so-finale" className="card">
        <Scene img="summer/ehrung" className="card-scene" />
        <h3>Ligaehrungen {comp.year}/{String(comp.year + 1).slice(2)}</h3>
        <div className="award-grid">
          {awards.map((a) => {
            const c = clubById.get(a.clubId)!;
            return (
              <div key={a.key} className={`award ${mine(a.clubId) ? 'mine' : ''}`}>
                <span className="award-icon" aria-hidden="true">{ICON[a.key] ?? '★'}</span>
                <div className="muted small">{a.label}</div>
                <b>{a.playerId ? <PlayerNameId id={a.playerId} full /> : a.name}</b>
                <div className="small"><ClubName c={c} crest={14} /></div>
                <div className="muted small">{a.value}</div>
              </div>
            );
          })}
        </div>
        <h3 className="allstar-title">All-Star-Team</h3>
        <div className="allstar">
          {stars.map((a) => (
            <div key={a.key} className={`allstar-slot ${mine(a.clubId) ? 'mine' : ''}`}>
              <span className="muted small">{a.label}</span>
              <b>{a.playerId ? <PlayerNameId id={a.playerId} /> : a.name}</b>
              <span className="small"><Crest club={clubById.get(a.clubId)!} size={14} /> {a.value}</span>
            </div>
          ))}
        </div>
        <p className="muted small">Ausgezeichnete Spieler gehen mit mehr Moral in den Sommer.</p>
      </section>
    </>
  );
}

export function ClubAwards() {
  const { world, club, countFanVote } = useStore();
  if (!club) return null;
  const nominees = fanVoteNominees(world, club.id);
  const voted = summerOf(world, club?.id).show.fanVote;
  const h = clubHonors(world, club.id);
  return (
    <section className="card">
      <h3>Vereinsehrungen</h3>
      <div className="club-awards">
        <div className="fanvote">
          <div className="muted small">Spieler der Saison – Fanwahl</div>
          <ul>
            {nominees.map((n, i) => (
              <li key={n.playerId} className={voted === n.playerId ? 'win' : ''}>
                <PlayerNameId id={n.playerId} />
                {voted ? <span className="vote-bar"><span style={{ width: `${n.share}%` }} /><b>{n.share} %</b></span> : <span className="muted small">Nominiert #{i + 1}</span>}
              </li>
            ))}
          </ul>
          {!voted && <button className="btn primary small" onClick={countFanVote}>Stimmen auszählen</button>}
          {voted && <p className="small">Die Fans haben entschieden – Moral +5 für den Sieger.</p>}
        </div>
        <div>
          <div className="muted small">Entdeckung der Saison</div>
          {h.discovery ? <p><b><PlayerNameId id={h.discovery.playerId} /></b> <span className="tag up">+{(h.discovery.gain / 10).toFixed(1).replace('.', ',')} Stärke</span></p> : <p className="muted small">–</p>}
          <div className="muted small">Spiel der Saison</div>
          <p>{h.gameOfSeason ? h.gameOfSeason.text : '–'}</p>
          <div className="muted small">Three Stars der Saison</div>
          {h.stars ? <p><b><PlayerNameId id={h.stars.playerId} /></b> <span className="small muted">{h.stars.s1}× 1. Stern · {h.stars.s2}× 2. · {h.stars.s3}× 3.</span></p> : <p className="muted small">–</p>}
        </div>
      </div>
    </section>
  );
}

export function Yearbook() {
  const { world, club } = useStore();
  if (!club) return null;
  const yb = yearbook(world, club.id);
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length;
  const W = 600, H = 150, pad = 18;
  const x = (i: number) => pad + (i / Math.max(1, yb.places.length - 1)) * (W - pad * 2);
  const y = (p: number) => pad + ((p - 1) / Math.max(1, n - 1)) * (H - pad * 2);
  const path = yb.places.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ');
  const last = yb.places.at(-1);
  return (
    <section className="card">
      <Scene img="summer/jahrbuch" className="card-scene" />
      <h3>Jahrbuch {club.name}</h3>
      {yb.places.length > 1 && (
        <svg className="yb-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tabellenplatz im Saisonverlauf, am Ende Platz ${last}`}>
          {[1, 6, 10, n].filter((v, i, a) => a.indexOf(v) === i).map((p) => (
            <g key={p}><line x1={pad} x2={W - pad} y1={y(p)} y2={y(p)} className="yb-grid" /><text x={2} y={y(p) + 4} className="yb-label">{p}</text></g>
          ))}
          <path d={path} className="yb-line" />
          {last && <circle cx={x(yb.places.length - 1)} cy={y(last)} r={4} className="yb-dot" />}
        </svg>
      )}
      <div className="muted small">Tabellenplatz nach jedem Spieltag der Hauptrunde (Linien: Platz 1, 6, 10)</div>
      <dl className="yb-facts">
        {yb.facts.map((f) => <div key={f.label}><dt className="muted small">{f.label}</dt><dd>{f.value}</dd></div>)}
      </dl>
    </section>
  );
}

export function Farewells() {
  const { world, club, clubById, honorFarewell } = useStore();
  if (!club) return null;
  const list = departures(world, club.id);
  if (!list.length) return null;
  const done = summerOf(world, club?.id).show.farewells ?? [];
  return (
    <section className="card">
      <Scene img="summer/abschied" className="card-scene" />
      <h3>Abschiede</h3>
      <p className="muted small">Diese Spieler verlassen den Verein. Eine Ehrenrunde vor dem letzten Heimspiel freut Fans und Kabine – bei Vereinslegenden besonders (höchstens drei).</p>
      <ul className="farewells">
        {list.map((d) => (
          <li key={d.p.id}>
            <span><PlayerNameId id={d.p.id} /> <span className="muted small">{d.seasons} {d.seasons === 1 ? 'Saison' : 'Saisons'} im Verein · {toDisplay1(overall(d.p)).toFixed(1).replace('.', ',')}{d.to ? ` · wechselt zu ${clubById.get(d.to)?.name ?? 'neuem Verein'}` : ' · Vertrag läuft aus'}</span></span>
            {d.legend && <span className="tag">Vereinslegende</span>}
            {done.includes(d.p.id) ? <span className="tag up">verabschiedet</span> : <button className="btn ghost small" disabled={done.length >= 3} onClick={() => honorFarewell(d.p.id)}>Ehrenrunde</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Auction() {
  const { world, club, runAuction } = useStore();
  const cand = club ? auctionCandidates(world, club.id) : [];
  const [sel, setSel] = useState<string[]>(() => cand.slice(0, 3).map((p) => p.id));
  const [purpose, setPurpose] = useState<'club' | 'charity'>('club');
  if (!club) return null;
  const res = summerOf(world, club?.id).show.auction;
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < 5 ? [...sel, id] : sel);
  return (
    <section className="card">
      <Scene img="summer/trikot-versteigerung" className="card-scene" />
      <h3>Trikotversteigerung</h3>
      {res ? (
        <>
          <ul className="auction-res">
            {res.results.map((r) => <li key={r.playerId}><PlayerNameId id={r.playerId} /><b>{euro(r.amount)}</b></li>)}
          </ul>
          <p className="small">{res.purpose === 'club' ? `Erlös ${euro(res.results.reduce((t, r) => t + r.amount, 0))} für die Vereinskasse.` : `${euro(res.results.reduce((t, r) => t + r.amount, 0))} für den guten Zweck – Fans, Sponsoren und Vorstand sind begeistert.`}</p>
        </>
      ) : (
        <>
          <p className="muted small">Die getragenen Trikots der Saison kommen unter den Hammer. Wähle bis zu fünf Spieler – beliebte Spieler bringen mehr.</p>
          <div className="auction-pick">
            {cand.map((p) => (
              <label key={p.id} className="check small"><input type="checkbox" checked={sel.includes(p.id)} onChange={() => toggle(p.id)} /> {p.firstName} {p.lastName}</label>
            ))}
          </div>
          <div className="st-row small">
            <div className="segmented small-seg">
              <button className={purpose === 'club' ? 'on' : ''} onClick={() => setPurpose('club')}>Vereinskasse</button>
              <button className={purpose === 'charity' ? 'on' : ''} onClick={() => setPurpose('charity')} data-tip="Fans +3, Sponsoren +4, Vorstand +2, etwas Fanbasis">Guter Zweck</button>
            </div>
            <button className="btn primary small" disabled={!sel.length} onClick={() => runAuction(sel, purpose)}>Versteigerung starten</button>
          </div>
        </>
      )}
    </section>
  );
}
