import { useMemo } from 'react';
import { BOARD, CALM_LABEL, cabinMood, calmOf, calmTrend, leadershipMood, p12On, p23On, teamStrength, overall, ageOn, regularTable, nextFixtureOf, goalName, formatDate, injuryStatus, MOOD_LABEL, SPONSOR_LABEL, compOf, rulesOf, cityClassOf, CITY_CLASS_TEXT, leagueOfClub, fanGoal, goalMid,
} from '@ehm/core';
import { useStore } from '../../store.tsx';
import { EventLogCard } from './Events.tsx';
import { SponsorsView } from './Sponsors.tsx';
import { PlayerName, ClubName } from '../../ui.tsx';
import { RatingBadge } from '../../components/Badges.tsx';
import { Crest } from '../../components/Crest.tsx';
import { PROFILE_LABEL, euro } from '../../labels.ts';
import type { Tab } from '../../App.tsx';
import { Finances } from './Finances.tsx';
import { StadiumView } from './Stadium.tsx';
import { VenueView } from './Venue.tsx';
import { GroundsView } from './Grounds.tsx';
import { HallOfFameView } from './HallOfFame.tsx';
import { LocationView } from './Location.tsx';
import type { CSSProperties } from 'react';
import { FormStrip } from '../../components/FormStrip.tsx';
import { portraitUrl } from '../../portraits.ts';
import { PageBanner } from '../../components/Scene.tsx';
import { useSubPage } from '../../guide.tsx';
import { arenaPhoto, cityImage, venueBanner } from '../../images.ts';

/** ab so viel Verschiebung durch das Saisonziel (E3.54) erscheint der Hinweis unter der Fanstimmung */
const GOAL_PULL_SHOWN = 8;

export function Overview({ go }: { go: (t: Tab) => void }) {
  const [mode, setMode] = useSubPage<'club' | 'finances' | 'stadium' | 'venue' | 'grounds' | 'fame' | 'sponsors' | 'location'>('overview', 'club');
  // P-23: Stadion & Gelände = Halle (bisher „Ausbau“), Vereinsgelände, Ruhmeshalle als Unterreiter
  const area = mode === 'venue' || mode === 'grounds' || mode === 'fame';
  const help = `overview.${mode}`;
  const { world, club } = useStore();
  // Jeder Reiter hat ein Banner über den Reitern – sonst springt die Seite beim Durchklicken (G-08)
  const cls = club ? cityClassOf(club) : 'C';
  const banner = !club ? null
    : mode === 'club' ? <PageBanner img="ui/tab-verein" title={club.name} sub="Übersicht" help={help} />
    : mode === 'location' ? <PageBanner img={cityImage(club.city, cls)} title={club.city} sub={`Geschäftsstelle · ${CITY_CLASS_TEXT[cls]}${leagueOfClub(world, club.id).region ? ` · ${club.region === 'north' ? 'Norden' : 'Süden'}` : ''}`} help={help} />
    : mode === 'finances' ? <PageBanner img="ui/tab-verein" title="Finanzen" sub={club.name} help={help} />
    : mode === 'stadium' ? <PageBanner img={arenaPhoto(club.arena.capacity, club.venue.comfort, club.venue.facilities.vip)} title={club.arena.name} sub={`Zuschauer · ${club.arena.capacity.toLocaleString('de-DE')} Plätze`} help={help} />
    : area ? <PageBanner img={venueBanner(club.arena.capacity, club.venue.comfort, club.venue.facilities.vip, club.venue.builds.map((b) => b.key))} title={club.arena.name} sub={p23On() ? 'Stadion & Gelände' : 'Ausbau'} help={help} />
    : <PageBanner img="ui/tab-sponsoren" title="Sponsoren" sub={club.name} help={help} />;
  return (
    <div className="stack">
      {banner}
      <div className="tabs">
        <button className={mode === 'club' ? 'on' : ''} onClick={() => setMode('club')}>Übersicht</button>
        <button className={mode === 'finances' ? 'on' : ''} onClick={() => setMode('finances')}>Finanzen</button>
        <button className={mode === 'stadium' ? 'on' : ''} onClick={() => setMode('stadium')}>Zuschauer</button>
        <button className={area ? 'on' : ''} onClick={() => setMode(p23On() ? 'grounds' : 'venue')} data-tour="tab-venue">{p23On() ? 'Stadion & Gelände' : 'Ausbau'}{club && club.venue.builds.length ? ` (${club.venue.builds.length})` : ''}</button>
        <button className={mode === 'sponsors' ? 'on' : ''} onClick={() => setMode('sponsors')}>Sponsoren{club && club.sponsors.offers.length ? ` (${club.sponsors.offers.length})` : ''}</button>
        <button className={mode === 'location' ? 'on' : ''} onClick={() => setMode('location')} data-tour="tab-location">Geschäftsstelle</button>
      </div>
      {area && p23On() && (
        <div className="tabs gr-sub" data-tour="gr-sub">
          <button className={mode === 'venue' ? 'on' : ''} onClick={() => setMode('venue')}>Halle</button>
          <button className={mode === 'grounds' ? 'on' : ''} onClick={() => setMode('grounds')}>Vereinsgelände</button>
          <button className={mode === 'fame' ? 'on' : ''} onClick={() => setMode('fame')}>Ruhmeshalle</button>
        </div>
      )}
      {mode === 'club' ? <ClubOverview go={go} /> : mode === 'finances' ? <Finances /> : mode === 'stadium' ? <StadiumView /> : mode === 'venue' ? <VenueView /> : mode === 'grounds' && p23On() ? <GroundsView onHall={() => setMode('fame')} /> : mode === 'fame' && p23On() ? <HallOfFameView /> : mode === 'location' ? <LocationView /> : <SponsorsView />}
    </div>
  );
}

function ClubOverview({ go }: { go: (t: Tab) => void }) {
  const { world, club, roster: players, byId, clubById } = useStore();
  const ranking = useMemo(
    // Rang der Kaderstärke innerhalb der eigenen Liga (Vereine ohne Spielbetrieb zählen nicht)
    () => world.clubs.filter((c) => c.matchplan && c.leagueId === club?.leagueId).map((c) => ({ c, s: teamStrength(c.matchplan!, byId) })).sort((a, b) => b.s - a.s),
    [world, byId, club?.leagueId],
  );
  if (!club) return null;
  const rank = ranking.findIndex((r) => r.c.id === club.id) + 1;
  const payroll = players.reduce((s, p) => s + (p.contract?.salary ?? 0), 0);
  const imports = players.filter((p) => !p.nationalities.includes('DE')).length;
  const slots = rulesOf(world, club.id).importSlotsRoster;
  const avgAge = players.reduce((s, p) => s + ageOn(p.birthDate, world.date), 0) / players.length;
  const injured = players.filter((p) => injuryStatus(p, world.date) === 'injured').length;
  const stars = [...players].sort((a, b) => overall(b) - overall(a)).slice(0, 3);
  const comp = compOf(world, club.id)!;
  const table = regularTable(world);
  const place = table.findIndex((r) => r.clubId === club.id) + 1;
  const row = table[place - 1];
  const next = nextFixtureOf(comp, club.id);
  const played = comp.fixtures.filter((f) => f.result && (f.home === club.id || f.away === club.id)).slice(-4).reverse();
  const { fans, sponsors } = club.mood;
  const goalPull = goalMid(world, club.id), ownGoal = fanGoal(club);
  const measure = ownGoal && ownGoal !== club.seasonGoal ? `der Erwartung der Fans (${goalName(world, club.id, ownGoal)}, ohne dein Paket)` : 'dem Saisonziel';
  const trust = club.boardConfidence;
  // P-12: Ruhe im Verein (nur mit P-12)
  const calmNow = p12On() ? calmOf(world, club.id) : 0;
  const calm = p12On() ? { all: calmNow, cabin: cabinMood(world, club.id), lead: leadershipMood(club), trend: calmTrend(club, calmNow), log: [...club.events.calmLog, Math.round(calmNow)] } : null;
  const share = club.finances.budget ? Math.round((payroll / club.finances.budget) * 100) : 0;
  const style = { '--club': club.colors.primary } as CSSProperties;

  return (
    <div className="stack">
      <section data-tour="ov-hero" className="ov-hero" style={style}>
        <div className="ov-hero-club arena">
          <span className="ov-crest"><Crest club={club} size={92} /></span>
          <div className="ov-hero-text">
            <span>{PROFILE_LABEL[club.profile]}</span>
            <h2>{club.name}</h2>
            <span>{club.arena.name} · {club.arena.capacity.toLocaleString('de-DE')} Plätze</span>
          </div>
        </div>
        <div data-tour="ov-mood" className="ov-mood">
          <h3>Stimmungsbarometer</h3>
          <Meter label="Vorstand" value={`${trust} %`} pct={trust} tone={trust < BOARD.ULTIMATUM_BELOW ? 'alarm' : 'ice'} tip="Vertrauen des Vorstands in dich als Manager" />
          {/* Alarmstufe (UI-024): unter der Ultimatumsgrenze sagt die Übersicht, was droht und was hilft */}
          {club.ultimatum ? (
            <p className="ov-alarm small"><b>Ultimatum:</b> Der Vorstand erwartet das Saisonziel „{goalName(world, club.id, club.seasonGoal ?? 'survival')}“ – sonst trennt er sich zur Saisonbilanz von dir.</p>
          ) : trust < BOARD.ULTIMATUM_BELOW ? (
            <p className="ov-alarm small"><b>Der Vorstand verliert die Geduld.</b> Bleibt das Vertrauen so niedrig, stellt er dir zur Saisonbilanz ein Ultimatum. Am meisten zählen sportliche Ergebnisse gegen das Saisonziel, danach die Finanzen.</p>
          ) : null}
          <Meter label="Fans" value={`${MOOD_LABEL(fans)} · ${Math.round(fans)}`} pct={fans} tip="Fanstimmung (0–100): wirkt spürbar auf die Zuschauerzahl. Fans urteilen gegen die Erwartung: Ein Sieg als Außenseiter zählt viel, eine Pleite als Favorit auch. Später in der Saison messen sie dich am Saisonziel, das zur Kaderstärke passt." />
          {Math.abs(goalPull) >= GOAL_PULL_SHOWN && <p className="muted small">{goalPull > 0 ? `Der Tabellenplatz liegt über ${measure} – das trägt die Stimmung.` : `Der Tabellenplatz liegt hinter ${measure} – das drückt die Stimmung.`}</p>}
          <Meter label="Sponsoren" value={`${SPONSOR_LABEL(sponsors)} · ${Math.round(sponsors)}`} pct={sponsors} tip="Sponsorenzufriedenheit (0–100): wirkt auf die Sponsoreneinnahmen. Folgt der Fanstimmung, steigt mit Sponsorenterminen." />
          {calm && (
            <div data-tour="ov-calm" className="ov-calm">
              <Meter label="Ruhe im Verein" value={`${CALM_LABEL(calm.all)} ${calm.trend > 0 ? '↗' : calm.trend < 0 ? '↘' : '→'}`} pct={(calm.all + 100) / 2} tone={calm.all < -15 ? 'warn' : 'ice'} tip="Wie ruhig es im Verein ist: Stimmung in der Kabine und Lage der Führung (Vorstand, Fans, Finanzen, Mäzen), verstärkt durch das Umfeld des Vereins. Unruhe drückt die Moral und schreckt Spieler bei Verhandlungen ab." />
              <div className="ov-calm-parts">
                <span data-tip="Beziehungen der Spieler untereinander – so, wie sie sich auswirken">Kabine <b>{CALM_LABEL(calm.cabin)}</b></span>
                <span data-tip="Vorstandsvertrauen, Fanstimmung, Finanzlage und Mäzen zusammen">Führung <b>{CALM_LABEL(calm.lead)}</b></span>
                {calm.log.length > 1 && <CalmLine log={calm.log} />}
              </div>
            </div>
          )}
        </div>
      </section>

      <section data-tour="ov-groups" className="ov-groups">
        <div className="ov-group">
          <h3>Sportlich</h3>
          <dl>
            <div><dt>Tabelle</dt><dd>{row && row.gp ? `${place}. · ${row.pts} Pkt.` : '–'}</dd></div>
            <div data-tip="Rang nach Stärke der Aufstellung"><dt>Kaderstärke</dt><dd>{rank}. von {ranking.length}</dd></div>
            <div><dt>Saisonziel</dt><dd>{goalName(world, club.id)}{club.dynasty ? ' (Dynastie)' : ''}</dd></div>
          </dl>
          <div className="ov-foot"><span>Form</span><FormStrip comp={comp} clubId={club.id} /></div>
        </div>
        <div className="ov-group gold">
          <h3>Wirtschaft</h3>
          <dl>
            <div><dt>Etat</dt><dd>{euro(club.finances.budget)}</dd></div>
            <div><dt>Gehälter Spieler</dt><dd>{euro(payroll)}</dd></div>
            <div><dt>Kontostand</dt><dd className={club.finances.balance < 0 ? 'loss' : 'win'}>{euro(club.finances.balance)}</dd></div>
          </dl>
          <div className="ov-foot"><span>Gehälter vom Etat</span><b className="ov-chip">{share} %</b></div>
        </div>
        <div className="ov-group violet">
          <h3>Kader</h3>
          <dl>
            <div><dt>Spieler</dt><dd>{players.length}</dd></div>
            <div><dt>Ø Alter</dt><dd>{avgAge.toFixed(1).replace('.', ',')} Jahre</dd></div>
            <div><dt>Verletzt</dt><dd>{injured}</dd></div>
          </dl>
          <div className="ov-foot" data-tip="Ausländerlizenzen im Kader">
            <span>Ausländer {imports} / {slots}</span>
            <span className="ov-pips">{Array.from({ length: slots }, (_, i) => <i key={i} className={i < imports ? 'on' : ''} />)}</span>
          </div>
        </div>
      </section>

      <section data-tour="ov-row" className="ov-row">
        <div className="card ov-stars">
          <h3>Schlüsselspieler</h3>
          <div className="ov-star-grid">
            {stars.map((p) => (
              <div key={p.id} className="ov-star" style={style}>
                <div className="ov-star-photo arena">
                  <img src={portraitUrl(p, world.date)} alt="" loading="lazy" />
                  <span className="ov-star-pos">{p.position}</span>
                  <RatingBadge p={p} />
                </div>
                <div className="ov-star-name">
                  <PlayerName p={p} />
                  <small>{ageOn(p.birthDate, world.date)} Jahre · {p.nationalities[0]}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ov-side">
          {next ? (
            <div className="card ov-next">
              <div className="ov-next-head">Nächstes Spiel · {formatDate(next.date, true)} · {next.home === club.id ? 'Heim' : 'Auswärts'}</div>
              <div className="ov-next-teams">
                {[next.home, next.away].map((id, i) => {
                  const c = clubById.get(id)!;
                  return (
                    <div key={id} className={i === 0 ? '' : 'away'}>
                      <Crest club={c} size={52} />
                      <ClubName c={c} />
                    </div>
                  );
                })}
                <b>VS</b>
              </div>
              <button className="ov-next-go" onClick={() => go('match')}>Zur Woche ▸</button>
            </div>
          ) : (
            <div className="card"><p className="muted">Kein Spiel angesetzt.</p></div>
          )}
          <div className="card">
            <h3>Letzte Spiele</h3>
            {played.length === 0 && <p className="muted small">Noch keine Spiele. Stelle deine Reihen auf und starte den ersten Spieltag.</p>}
            <ul className="plain ov-results">
              {played.map((f) => {
                const h = clubById.get(f.home)!, a = clubById.get(f.away)!;
                const mine = f.home === club.id ? 0 : 1;
                const r = f.result!;
                const won = r.score[mine] > r.score[1 - mine];
                return (
                  <li key={f.id}>
                    <i className={`fp fp-${won ? 'S' : 'N'}`}>{won ? 'S' : 'N'}</i>
                    <span><ClubName c={h} /> – <ClubName c={a} /></span>
                    <b>{r.score[0]}:{r.score[1]}{r.decidedIn === 'OT' ? ' n.V.' : r.decidedIn === 'SO' ? ' n.P.' : ''}</b>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <EventLogCard />
    </div>
  );
}

/** Verlauf der Ruhe der letzten Wochen als kleine Linie (Mitte = ausgeglichen) */
function CalmLine({ log }: { log: number[] }) {
  const w = 84, h = 18, step = w / Math.max(1, log.length - 1);
  const y = (v: number) => h / 2 - (Math.max(-100, Math.min(100, v)) / 100) * (h / 2 - 1);
  return (
    <svg className="ov-calm-line" width={w} height={h} viewBox={`0 0 ${w} ${h}`} data-tip="Verlauf der letzten Wochen">
      <line x1={0} x2={w} y1={h / 2} y2={h / 2} />
      <polyline points={log.map((v, i) => `${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
    </svg>
  );
}

function Meter({ label, value, pct, tone, tip }: { label: string; value: string; pct: number; tone?: 'ice' | 'warn' | 'alarm'; tip: string }) {
  return (
    <div className={`ov-meter ${tone ?? ''}`} data-tip={tip}>
      <div><span>{label}</span><b>{value}</b></div>
      <i><em style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} /></i>
    </div>
  );
}
