import { useState } from 'react';
import type { BasisTeam, LeagueTeam, Player, YouthBreadth, YouthFocus, YouthTeam } from '@ehm/schema';
import {
  academyIndices, indexLabel, academyCost, youthPlayers, youthLeagueOf, sortRows, youthStars, nextYouthTeam, youthCoaches, youthScouts,
  helpersNeeded, nextBuild, buildReady, academyDormant, academyReopenFee, CONFIG, loanPerYear, overall, ageOn, ovrChange, upCount, ACADEMY, HOUSING_LABEL, EQUIPMENT_LABEL, CENTER_LABEL,
  RINK_LABEL, TEAM_LABEL, poolPerYear, boardingPlaces, basisStrength, youthLeagueName, BASIS, FOCUS_LABEL, BREADTH_LABEL, focusShare, toDisplay, toDisplay1, formatDate, talentReport, type BuildKind,
  standardLevelOf, standardItems, standardGraceRunning, leagueOfClub, rulesOf, fillStrength, seasonLabel, youthWorkStars, academyDegree, compOf, orderBuild as checkBuild,
} from '@ehm/core';
import type { Tab } from '../../App.tsx';
import { useStore } from '../../store.tsx';
import { useSubPage } from '../../guide.tsx';
import { PlayerName, ClubName } from '../../ui.tsx';
import { PageBanner, Scene } from '../../components/Scene.tsx';
import { academyImage } from '../../images.ts';
import { Stars } from '../../components/Talent.tsx';
import { RatingBadge } from '../../components/Badges.tsx';
import { DevArrow } from '../../components/DevArrow.tsx';
import { Avatar } from '../../components/Avatar.tsx';
import { euro } from '../../labels.ts';
import { ApproachCard, TopTalents } from './Poach.tsx';
import { CoopPage } from './Coop.tsx';

type Sub = 'overview' | 'teams' | 'roster' | 'academy' | 'talents' | 'coop';
const BANNER: Record<Sub, [string, string]> = {
  overview: ['youth/tab-uebersicht', 'Nachwuchs'], teams: ['youth/tab-teams', 'Tabellen'], roster: ['youth/tab-kader', 'Kader U17 / U20'],
  academy: ['youth/tab-akademie', 'Akademie'], talents: ['youth/tab-talente', 'Talente'], coop: ['youth/tab-akademie', 'Kooperation'],
};
const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
const k = (v: number) => euro(Math.round(v / 1000) * 1000);

/** Reiter „Nachwuchs“ (S-01): Übersicht, Tabellen (T-22), Kader U17/U20, Akademie, Kaderplanung */
export function YouthView({ go }: { go: (t: Tab) => void }) {
  const [sub, setSub] = useSubPage<Sub>('youth', 'overview');
  const { world, club } = useStore();
  if (!club) return null;
  const planning = youthPlayers(world, club.id, 'cand').length > 0;
  const [img, title] = BANNER[sub];
  return (
    <div className="stack">
      <PageBanner img={img} title={title} sub={club.name} help={`youth.${sub}`} />
      <div className="tabs">
        {([['overview', 'Übersicht'], ['teams', 'Tabellen'], ['roster', 'Kader'], ['academy', 'Akademie'], ['talents', 'Talente'], ['coop', 'Kooperation']] as [Sub, string][]).map(([id, l]) => (
          <button key={id} className={sub === id ? 'on' : ''} onClick={() => setSub(id)}>{l}{id === 'talents' && planning ? <span className="badge-dot" data-tip="Kaderplanung im Sommer offen">!</span> : null}{id === 'coop' && club.coopOffers?.length ? <span className="badge-dot" data-tip="Kooperationsangebot offen">!</span> : null}</button>
        ))}
      </div>
      {sub === 'overview' && <Overview go={go} setSub={setSub} />}
      {sub === 'teams' && <Teams />}
      {sub === 'roster' && <YouthRoster />}
      {sub === 'academy' && <Academy go={go} />}
      {sub === 'talents' && <><Planning /><TopTalents /></>}
      {sub === 'coop' && <CoopPage />}
    </div>
  );
}

function Meter({ label, value, tip }: { label: string; value: number; tip: string }) {
  return (
    <div className="kpi" data-tip={tip}>
      <span>{label}</span>
      <strong>{indexLabel(value)}</strong>
      <div className="meter"><div style={{ width: `${(value / 20) * 100}%` }} /></div>
    </div>
  );
}

function Overview({ go, setSub }: { go: (t: Tab) => void; setSub: (s: Sub) => void }) {
  const { world, club } = useStore();
  if (!club) return null;
  const i = academyIndices(world, club);
  const coaches = youthCoaches(world, club.id);
  const need = helpersNeeded(club);
  const warn: string[] = [];
  if (!coaches[0]) warn.push('Kein Nachwuchstrainer für die U20 – die Entwicklung leidet deutlich.');
  if (!coaches[1]) warn.push('Kein Nachwuchstrainer für die U17.');
  if (!coaches[2]) warn.push('Kein Nachwuchstrainer für die Basis (U9–U15).');
  if (club.academy.helpers < need) warn.push(`Zu wenige Übungsleiter: ${club.academy.helpers} für ${need} Teams.`);
  if (!youthScouts(world, club.id).length) warn.push('Kein Jugendscout – Talente werden schlechter erkannt und seltener entdeckt.');
  const news = world.market.news.filter((n) => n.mine && (n.topic === 'youth' || n.topic === 'youth.big')).slice(0, 6);
  return (
    <>
      <ApproachCard />
      <section className="kpis" data-tour="yo-kpis">
        <Meter label="Zulauf" value={i.inflow} tip="Wie viele Jugendliche kommen: Eisflächen (Anzahl Teams), Stadtgröße, Wohnraum, Ruf" />
        <Meter label="Talent" value={i.talent} tip="Wie viel Potenzial sie mitbringen: Jugendscouts, Ruf, Internat" />
        <Meter label="Entwicklung" value={i.dev} tip="Wie gut sie wachsen: Nachwuchstrainer, Übungsleiter, Leistungszentrum, Ausrüstung, Nachwuchsliga, Eiszeit" />
        <Meter label="Ruf der Akademie" value={i.reputation} tip="Wächst langsam mit den drei Größen – zieht Talente an" />
      </section>
      {warn.length > 0 && (
        <section className="card" data-tour="yo-warn">
          <h3>Baustellen</h3>
          <ul className="plain small">{warn.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="st-row"><button className="btn small" onClick={() => go('staff')}>Zum Staff</button><button className="btn small ghost" onClick={() => setSub('academy')}>Zur Akademie</button></div>
        </section>
      )}
      <section className="card" data-tour="yo-teams">
        <h3>Teams</h3>
        {(['u20', 'u17'] as YouthTeam[]).map((t) => {
          const lg = youthLeagueOf(world, club.id, t);
          const rows = lg ? sortRows(lg.rows) : [];
          const place = rows.findIndex((r) => r.clubId === club.id) + 1;
          return (
            <div key={t} className="row-between small">
              <b>{TEAM_LABEL[t]}</b>
              <span>{youthPlayers(world, club.id, t).length} Spieler · {lg ? `${youthLeagueName(lg)} · Platz ${place}/${rows.length}` : 'keine Liga'}</span>
            </div>
          );
        })}
        {(['u15', 'u13', 'u11', 'u9'] as BasisTeam[]).map((t) => {
          const lg = youthLeagueOf(world, club.id, t);
          const rows = lg ? sortRows(lg.rows) : [];
          return <div key={t} className="row-between small"><b>{TEAM_LABEL[t]}</b><span>{lg ? `${youthLeagueName(lg)} · Platz ${rows.findIndex((r) => r.clubId === club.id) + 1}/${rows.length}` : 'keine Liga'}</span></div>;
        })}
        <div className="row-between small muted"><span>Basis gesamt</span><span>{club.academy.rinks * ACADEMY.BASIS_AGE_GROUPS} Teams · ≈ {Math.round(poolPerYear(club))} Kinder je Jahrgang</span></div>
      </section>
      <section className="card">
        <h3>Meldungen</h3>
        {news.length ? <ul className="plain small">{news.map((n) => <li key={n.date + n.text}><span className="muted">{formatDate(n.date)}</span> {n.text}</li>)}</ul> : <p className="muted small">Noch keine Meldungen aus dem Nachwuchs.</p>}
      </section>
    </>
  );
}

function Teams() {
  const { world, club, clubById } = useStore();
  const [team, setTeam] = useState<LeagueTeam>('u20');
  if (!club) return null;
  const cn = (id: string) => { const c = clubById.get(id); return c ? <ClubName c={c} /> : id; };
  const lg = youthLeagueOf(world, club.id, team);
  const basis = team !== 'u17' && team !== 'u20';
  const titles = (world.youth?.champions ?? []).filter((c) => c.clubId === club.id && c.team === team).length;
  const rule = team === 'u15' ? 'Jedes Jahr werden alle U15-Teams nach Stärke neu auf die vier Deutschen Nachwuchsligen verteilt.'
    : basis ? 'Regionale Liga ohne Auf- und Abstieg. Gezeigt wird nur das erste Team; weitere Teams laufen intern mit.'
    : 'Stufe 1 und 2: die letzten zwei steigen ab, aus Stufe 2 steigen zwei auf; Stufe 3 (Nord/Süd): der Erste steigt auf. Die Liga zählt für die Entwicklung.';
  return (
    <>
      <div className="segmented small-seg">{(['u20', 'u17', 'u15', 'u13', 'u11', 'u9'] as LeagueTeam[]).map((t) => <button key={t} className={team === t ? 'on' : ''} onClick={() => setTeam(t)}>{TEAM_LABEL[t]}</button>)}</div>
      <Scene img={`youth/team-${team}`} className="yo-team-img" color={club.colors.primary} />
      {basis && <BasisCard team={team} titles={titles} />}
      {!lg ? <p className="muted">Keine Nachwuchsliga in dieser Saison.</p> : (
        <>
          <section className="card flush" data-tour="yo-table">
            <h3 className="card-title">{youthLeagueName(lg)} <span className="muted small">Spieltag {lg.played}/{lg.rounds}</span></h3>
            <table className="stats yo-table-stats">
              <thead><tr><th>#</th><th>Team</th><th>Sp</th><th>S</th><th>N</th><th>Tore</th><th>Pkt</th></tr></thead>
              <tbody>
                {sortRows(lg.rows).map((r, i) => (
                  <tr key={r.clubId} className={r.clubId === club.id ? 'me' : ''}>
                    <td>{i + 1}</td><td>{cn(r.clubId)}</td><td>{r.gp}</td><td>{r.w}</td><td>{r.l}</td><td>{r.gf}:{r.ga}</td><td><b>{r.pts}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted small pad">{rule}{!basis && titles ? ` · ${titles}× Meister` : ''}</p>
          </section>
          {lg.recent.length > 0 && (
            <section className="card">
              <h3>Letzte Spiele</h3>
              <ul className="plain small">{[...lg.recent].reverse().slice(0, 6).map((g) => <li key={g.date + g.opp}><span className="muted">{formatDate(g.date)}</span> {g.home ? 'gegen' : 'bei'} {cn(g.opp)} <b className={g.gf > g.ga ? 'win' : 'loss'}>{g.gf}:{g.ga}</b></li>)}</ul>
            </section>
          )}
        </>
      )}
    </>
  );
}

/** Basis-Team (S-01b): Stärkebalken des ersten Teams, Anzahl Teams, Titel */
function BasisCard({ team, titles }: { team: BasisTeam; titles: number }) {
  const { club } = useStore();
  if (!club) return null;
  const s = basisStrength(club, team);
  const bar = (label: string, v: number) => (
    <div className="row-between small"><span>{label}</span><div className="meter" style={{ width: '60%' }}><div style={{ width: `${Math.max(5, Math.min(100, ((v - BASIS.START[team] + 12) / 24) * 100))}%` }} /></div></div>
  );
  return (
    <section className="card" data-tour="yo-basis">
      <h3>{TEAM_LABEL[team]} <span className="muted small">{club.academy.rinks} {club.academy.rinks === 1 ? 'Team' : 'Teams'}{titles ? ` · ${titles}× Meister` : ''}</span></h3>
      {bar('Offensive', s.off)}{bar('Defensive', s.def)}{bar('Torhüter', s.g)}
      <p className="muted small">{team === 'u15' ? 'Die U15 entscheidet, wie stark der nächste Jahrgang für die U17 wird.' : 'Die Balken zeigen die Stärke im Vergleich zum Durchschnitt aller Vereine.'}</p>
    </section>
  );
}

function YouthRoster() {
  const { world, club, tempUp, sendDown, extendUp } = useStore();
  const [team, setTeam] = useState<YouthTeam>('u20');
  if (!club) return null;
  const list = youthPlayers(world, club.id, team).sort((a, b) => overall(b) - overall(a));
  const ups = upCount(world, club.id);
  return (
    <>
      <div className="row-between">
        <div className="segmented small-seg">{(['u20', 'u17'] as YouthTeam[]).map((t) => <button key={t} className={team === t ? 'on' : ''} onClick={() => setTeam(t)}>{TEAM_LABEL[t]} ({youthPlayers(world, club.id, t).length})</button>)}</div>
        <span className="tag" data-tip={`Temporär hochgezogen (ab 17, höchstens ${ACADEMY.UP_MAX}, je ${ACADEMY.UP_DAYS} Tage, zählen nicht für Kader- und Ausländerregeln)`}>bei den Profis {ups}/{ACADEMY.UP_MAX}</span>
      </div>
      <section className="card flush" data-tour="yo-roster">
        <ul className="roster">
          {list.map((p) => {
            const age = ageOn(p.birthDate, world.date);
            return (
              <li key={p.id} className="static">
                <Avatar p={p} clubId={club.id} />
                <span className={`pos pos-${p.position}`}>{p.position}</span>
                <div className="roster-main">
                  <strong><PlayerName p={p} /> <span className="talent" data-tip="Einschätzung des Nachwuchsleiters (je besser die Jugendscouts, desto genauer)"><Stars value={youthStars(world, club, p)} /></span></strong>
                  <small className="muted">{age} J · {p.youth!.gp} Sp, {p.youth!.g} T, {p.youth!.a} V{p.youth!.upUntil ? ` · bei den Profis bis ${formatDate(p.youth!.upUntil)}` : ''}{p.youth!.promise ? ` · Perspektive versprochen bis ${formatDate(p.youth!.promise.until)}` : ''}{p.youth!.boundUntil && p.youth!.boundUntil > world.date ? ' · gebunden' : ''}{p.youth!.boarding ? ' · Internat' : ''}</small>
                </div>
                <DevArrow delta={ovrChange(p)} />
                <RatingBadge p={p} />
                <span className="row-gap">
                  {p.youth!.upUntil ? (
                    <>
                      <button className="btn small" onClick={() => extendUp(p.id)} data-tip={`Weitere ${ACADEMY.UP_DAYS} Tage bei den Profis`}>verlängern</button>
                      <button className="btn small ghost" onClick={() => sendDown(p.id)}>zurück</button>
                    </>
                  ) : age >= 17 ? (
                    <button className="btn small" disabled={ups >= ACADEMY.UP_MAX} onClick={() => tempUp(p.id)} data-tip="Für einen Monat zu den Profis (Training und Spiele)">hochziehen</button>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
        {!list.length && <p className="muted pad">Keine Spieler in diesem Team.</p>}
      </section>
      <p className="muted small">Einen Fördervertrag bei den Profis gibt es in der Kaderplanung im Sommer (Reiter Talente) für alle, die aus der U20 herauswachsen.</p>
    </>
  );
}

/** O-36: Nachwuchsförderung der Liga – Sterne der Jugendarbeit, Eiszeit junger Deutscher, letzte Abrechnung */
function FundCard() {
  const { world, club } = useStore();
  if (!club) return null;
  const stars = youthWorkStars(world, club);
  const degree = Math.round(academyDegree(world, club) * 100);
  const comp = compOf(world, club.id);
  const toi = comp?.youngToi ?? {};
  const sum = Object.values(toi).reduce((t, x) => t + x, 0);
  const share = sum > 0 ? Math.round(((toi[club.id] ?? 0) / sum) * 100) : null;
  const f = club.youthFund;
  return (
    <section className="card" data-tour="yo-fund">
      <h3 className="row-between">Nachwuchsförderung der Liga <span data-tip="Sterne der Jugendarbeit: Ausbaugrad deiner Akademie nach dem Maßstab deiner Liga – 1 Stern beim Mindeststandard, 5 Sterne nahe am Maßstab"><Stars value={stars} /></span></h3>
      <div className="row-between small"><span>Ausbaugrad der Akademie (Maßstab der Liga)</span><b>{degree} %</b></div>
      <div className="row-between small"><span>Eiszeit junger Deutscher (U23) in dieser Hauptrunde</span><b>{share === null ? '–' : `${share} % der Liga`}</b></div>
      {f && (
        <div className="row-between small"><span>Abrechnung {seasonLabel(f.season)}</span><b>{f.stars} {f.stars === 1 ? 'Stern' : 'Sterne'} · Auszahlung {euro(f.payout)}{f.levy ? ` · Abgabe ${euro(f.levy)} (${f.imports} Ausländer)` : ''}</b></div>
      )}
      <p className="muted small">
        Ein Teil des Ligageldes und eine Abgabe je Ausländer im Kader bilden einen Topf, den die Liga zum Saisonstart für die Vorsaison verteilt –
        der größte Teil nach den Sternen der Jugendarbeit, der Rest nach der Eiszeit junger Deutscher. Wer ausbildet und junge Deutsche spielen lässt, bekommt mehr.
      </p>
    </section>
  );
}

function Academy({ go }: { go: (t: Tab) => void }) {
  const { world, club, orderBuild, setHousing, setEquipment, setHelpers, setFocus, setBreadth, mothballAcademy, reopenAcademy } = useStore();
  if (!club) return null;
  const ac = club.academy;
  const cost = academyCost(club, world.season);
  const need = helpersNeeded(club);
  const coaches = youthCoaches(world, club.id);
  const scouts = youthScouts(world, club.id);
  const boarding = boardingPlaces(world, club);
  const BUILD: { kind: BuildKind; title: string; now: string; effect: string }[] = [
    { kind: 'rink', title: 'Eisflächen', now: RINK_LABEL[ac.rinks], effect: 'Je Fläche ein weiteres Basis-Team pro Altersklasse (größerer Pool), mehr Eiszeit für alle' },
    { kind: 'housing', title: 'Internat', now: HOUSING_LABEL[ac.housing], effect: 'Spieler und Talente von außerhalb, weniger Abbrecher' },
    { kind: 'center', title: 'Leistungszentrum', now: CENTER_LABEL[ac.center], effect: 'Bessere Entwicklung (Kraftraum, Videoanalyse, Medizin), Ruf' },
  ];
  // K-18 1k: Mindeststandard der Liga (Lizenzauflage) – Auflagen mit Erfüllt/Fehlt, Frist, Wirkung, Qualität der Platzhalter
  const stdLevel = standardLevelOf(world, club);
  const leagueLevel = leagueOfClub(world, club.id).level;
  const stdItems = stdLevel !== null ? standardItems(world, club, stdLevel) : [];
  const stdOk = stdItems.every((x) => x.ok);
  const nextItems = standardGraceRunning(club, world.season) && CONFIG.YOUNG.STANDARD_TABLE[leagueLevel] ? standardItems(world, club, leagueLevel) : [];
  const young = rulesOf(world, club.id).young;
  const fill = toDisplay1(fillStrength(world, club).skater);
  return (
    <>
      {(stdItems.length > 0 || nextItems.length > 0) && (
        <section className="card" data-tour="yo-standard">
          <h3 className="row-between">Mindeststandard der Liga <span className={`tag ${stdOk ? 'pos' : 'neg'}`}>{stdOk ? 'erfüllt' : 'nicht erfüllt'}</span></h3>
          {stdItems.map((x) => (
            <div key={x.key} className="row-between small"><span>{x.label}</span><b className={x.ok ? '' : 'loss'}>{x.ok ? 'erfüllt' : `fehlt (jetzt ${x.have})`}</b></div>
          ))}
          {nextItems.length > 0 && (
            <p className="small">Frist für Aufsteiger bis Saisonende {seasonLabel(club.academy.standardGrace!.until)}: Danach gilt der Standard der neuen Liga – {nextItems.filter((x) => !x.ok).length ? `es fehlt noch: ${nextItems.filter((x) => !x.ok).map((x) => x.label).join(', ')}.` : 'du erfüllst ihn schon.'}</p>
          )}
          <p className="muted small">
            Die Liga verlangt eine feste Ausstattung der Akademie. {stdOk ? 'Solange du sie erfüllst' : 'Erst wenn du sie erfüllst'}, kommt jeden Sommer ein neuer Jahrgang
            {young ? ', und offene Pflichtplätze für junge Deutsche füllt der Co-Trainer am Spieltag mit Nachwuchsspielern aus der Akademie auf' : ''}.
            {!stdOk && young ? ' Ohne den Standard bleiben offene Pflichtplätze leer (3 Reihen), und Hochgezogene zählen nicht für die Pflicht.' : ''}
          </p>
          {young && stdOk && <p className="small" data-tip="Die Nachwuchsspieler, die am Spieltag auffüllen, sind etwas schwächer als deine U20. Je besser die Akademie, desto besser sind sie.">Stärke der Nachwuchsspieler, die auffüllen: etwa <b>{fmt1(fill)}</b> – sie folgt deiner U20.</p>}
        </section>
      )}
      <FundCard />
      <section className="card" data-tour="yo-build">
        <h3>Bauten</h3>
        {BUILD.map((b) => {
          const next = nextBuild(club, b.kind);
          const running = ac.builds.find((x) => x.kind === b.kind);
          const refused = next && !running ? checkBuild(world, club.id, b.kind).error : undefined;
          return (
            <div key={b.kind} className="inv-row with-img">
              <Scene img={running && b.kind === 'rink' ? 'youth/baustelle-trainingshalle' : academyImage(b.kind, b.kind === 'rink' ? ac.rinks : b.kind === 'housing' ? ac.housing : ac.center)} className="thumb row-img" color={club.colors.primary} />
          <div className="row-between"><span className="yo-thumb-title"><b>{b.title}</b></span><span className="small">{b.now}</span></div>
              <p className="muted small">{b.effect}</p>
              {running ? <p className="small">Im Bau – fertig am {formatDate(running.ready)}.</p>
                : next ? (
                  <div className="row-between small">
                    <span>{next.label}: {k(next.cost)} · Rate {k(loanPerYear(next.cost))}/Jahr über {ACADEMY.LOAN_YEARS} Jahre · fertig {formatDate(buildReady(world.date))}</span>
                    <button className="btn small" disabled={!!refused} onClick={() => orderBuild(b.kind)}>Bauen</button>
                  </div>
                ) : !academyDormant(ac, b.kind) ? <p className="muted small">Voll ausgebaut.</p> : null}
              {refused && <p className="muted small">{refused}.</p>}
              {!running && (
                <div className="sp-actions small">
                  {academyDormant(ac, b.kind) > 0 && <span className="muted">Stillgelegt: {academyDormant(ac, b.kind)} {academyDormant(ac, b.kind) === 1 ? 'Stufe' : 'Stufen'} (wirkt nicht, kleiner Erhalt).</span>}
                  {academyDormant(ac, b.kind) > 0 && <button className="btn small" data-tip={`Fertig nach ${CONFIG.VENUE.MOTHBALL.MONTHS} Monaten`} onClick={() => reopenAcademy(b.kind)}>Wieder öffnen ({k(academyReopenFee(club, b.kind))})</button>}
                  {b.kind !== 'housing' && (b.kind === 'rink' ? ac.rinks > 1 : ac.center > 0) && <button className="btn small" data-tip={`Spart den Großteil der laufenden Kosten. Wieder öffnen kostet eine Gebühr und dauert ${CONFIG.VENUE.MOTHBALL.MONTHS} Monate.`} onClick={() => mothballAcademy(b.kind as 'rink' | 'center')}>Eine Stufe stilllegen</button>}
                </div>
              )}
            </div>
          );
        })}
      </section>
      <section className="card" data-tour="yo-ops">
        <h3>Betrieb</h3>
        <div className="inv-row with-img">
          <Scene img={academyImage('housing', ac.housing)} className="thumb row-img" color={club.colors.primary} />
          <div className="row-between"><span className="yo-thumb-title"><b>Wohnraum</b></span><span className="small">{k(ACADEMY.HOUSING_COST[ac.housing])} / Saison</span></div>
          <div className="tabs">
            {(['none', 'families'] as const).map((h) => <button key={h} className={ac.housing === h ? 'on' : ''} onClick={() => setHousing(h)}>{HOUSING_LABEL[h]}</button>)}
            {(ac.housing === 'smallBoarding' || ac.housing === 'largeBoarding') && <button className="on">{HOUSING_LABEL[ac.housing]}</button>}
          </div>
          {boarding.total > 0 && <p className="small" data-tour="yo-boarding">Internatsplätze für abgeworbene Talente: <b>{boarding.used} von {boarding.total}</b> belegt <span className="muted">– ein Platz wird frei, sobald der Spieler den Nachwuchs verlässt.</span></p>}
        </div>
        <div className="inv-row with-img">
          <Scene img={academyImage('equipment', ac.equipment)} className="thumb row-img" color={club.colors.primary} />
          <div className="row-between"><span className="yo-thumb-title"><b>Ausrüstung</b></span><span className="small">{k(ACADEMY.EQUIPMENT_COST[ac.equipment])} / Saison</span></div>
          <div className="tabs">{(['basic', 'good', 'top'] as const).map((e) => <button key={e} className={ac.equipment === e ? 'on' : ''} onClick={() => setEquipment(e)}>{EQUIPMENT_LABEL[e]}</button>)}</div>
        </div>
        <div className="inv-row with-img">
          <Scene img={academyImage('helpers', 0)} className="thumb row-img" color={club.colors.primary} />
          <div className="row-between"><span className="yo-thumb-title"><b>Übungsleiter</b></span><span className="small">{ac.helpers} von {need} benötigt · {k(ac.helpers * ACADEMY.HELPER_COST)} / Saison</span></div>
          <input type="range" min={0} max={Math.max(20, need + 4)} value={ac.helpers} onChange={(e) => setHelpers(Number(e.target.value))} aria-label="Übungsleiter" />
          <p className="muted small">{ac.helpers < need ? 'Unterbesetzt: Entwicklung schwächer, mehr Abbrecher.' : ac.helpers > need ? 'Mehr als nötig: kleiner Bonus für die Entwicklung.' : 'Jedes Team hat seinen Übungsleiter.'}</p>
        </div>
      </section>
      <section className="card" data-tour="yo-focus">
        <h3>Ausbildungsphilosophie</h3>
        <div className="inv-row">
          <div className="row-between"><b>Schwerpunkt</b>{ac.focus !== ac.focusPrev && focusShare(club, world.season + 1) < 1 ? <span className="small muted">Umstellung von {FOCUS_LABEL[ac.focusPrev]} läuft</span> : null}</div>
          <div className="tabs">{(['balanced', 'offense', 'defense', 'goalies', 'athletics'] as YouthFocus[]).map((f) => <button key={f} className={ac.focus === f ? 'on' : ''} onClick={() => setFocus(f)}>{FOCUS_LABEL[f]}</button>)}</div>
          <p className="muted small">Verschiebt, welche Stärken neue Spieler mitbringen (Torhüter-Schmiede: mehr und bessere Torhüter). Ein Wechsel wirkt erst über zwei Jahrgänge.</p>
        </div>
        <div className="inv-row">
          <div className="row-between"><b>Breite oder Spitze</b></div>
          <div className="tabs">{(['wide', 'mixed', 'top'] as YouthBreadth[]).map((b) => <button key={b} className={ac.breadth === b ? 'on' : ''} onClick={() => setBreadth(b)}>{BREADTH_LABEL[b]}</button>)}</div>
          <p className="muted small">{ac.breadth === 'wide' ? 'Mehr Kandidaten je Jahrgang, Ausnahmetalente seltener.' : ac.breadth === 'top' ? 'Weniger Kandidaten, dafür häufiger ein Ausnahmetalent.' : 'Ausgewogen zwischen Menge und Spitze.'}</p>
        </div>
      </section>
      <section className="card" data-tour="yo-staff">
        <h3>Trainer und Scouts</h3>
        {(['U20', 'U17', 'Basis'] as const).map((t, i) => (
          <div key={t} className="row-between small"><span>Nachwuchstrainer {t}</span><b>{coaches[i] ? `${coaches[i]!.firstName} ${coaches[i]!.lastName} · Entwicklung ${toDisplay(coaches[i]!.ratings.development)}` : <span className="loss">fehlt</span>}</b></div>
        ))}
        <div className="row-between small"><span>Jugendscouts</span><b>{scouts.length ? scouts.map((s) => `${s.lastName} (${toDisplay(s.ratings.scouting)})`).join(', ') : <span className="loss">keiner</span>}</b></div>
        <p className="muted small">Eingestellt wird im Staff-Reiter: Nachwuchstrainer (bis zu {ACADEMY.COACHES}, der beste übernimmt die U20) und Scouts mit Einsatzgebiet „Jugend“.</p>
        <button className="btn small" onClick={() => go('staff')}>Zum Staff</button>
      </section>
      <section className="card" data-tour="yo-cost">
        <h3>Kosten je Saison <span className="muted small">{k(cost.total)}</span></h3>
        {([['Basis-Teams', cost.basis], ['U17 und U20 (Spielbetrieb)', cost.teams], ['Übungsleiter', cost.helpers], ['Weitere Eisflächen (Unterhalt)', cost.rinks], ['Wohnraum', cost.housing], ['Leistungszentrum', cost.center], ['Ausrüstung', cost.equipment], ['Raten für Bauten', cost.loans], ['Stillgelegtes (Erhalt)', cost.dormant]] as [string, number][]).filter(([, v]) => v > 0).map(([l, v]) => (
          <div key={l} className="row-between small"><span>{l}</span><b>{k(v)}</b></div>
        ))}
        <p className="muted small">Gehälter der Nachwuchstrainer und Jugendscouts laufen über den Staff. Alle Kosten stehen in Finanzen unter „Nachwuchs“.</p>
      </section>
    </>
  );
}

/** Kaderplanung im Sommer: alle Spieler je Team der kommenden Saison mit Schalter „übernehmen“ (vorbelegt) */
export function Planning({ compact }: { compact?: boolean }) {
  const { world, club, setYouthKeep, youthRecommend } = useStore();
  if (!club) return null;
  const season = world.season + 1;
  const all = youthPlayers(world, club.id).filter((p) => !p.youth!.upUntil);
  const open = all.some((p) => p.youth!.team === 'cand');
  if (!open) {
    return compact ? null : <p className="muted" data-tour="yo-plan">Die Kaderplanung für den Nachwuchs findet im Sommer statt (Sommerpause, Phase „Sommertraining“): Dann stellt der Nachwuchsleiter den neuen Jahrgang vor und schlägt die Kader für die kommende Saison vor.</p>;
  }
  const groups: { id: YouthTeam | 'pro'; title: string; hint: string }[] = [
    { id: 'u17', title: `U17 ${season}/${String(season + 1).slice(2)}`, hint: `Neue aus dem Jahrgang ${season - 15} und wer in der U17 bleibt` },
    { id: 'u20', title: `U20 ${season}/${String(season + 1).slice(2)}`, hint: 'Aufrücker aus der U17 und wer in der U20 bleibt' },
    { id: 'pro', title: 'Aus der U20 heraus', hint: 'Fördervertrag bei den Profis oder Abschied (vereinslos)' },
  ];
  return (
    <div className="stack" data-tour="yo-plan">
      {!compact && <Scene img="youth/kaderplanung" className="yo-team-img" />}
      {!compact && <p className="muted small">Der Nachwuchsleiter hat seine Empfehlung vorbelegt – ändere nur, wo du anders entscheiden willst. Umgesetzt wird beim Saisonwechsel. Wer nicht übernommen wird, verlässt den Verein (ab 17 vereinslos).</p>}
      <div className="row-between"><span /><button className="btn small ghost" onClick={youthRecommend}>Empfehlung wiederherstellen</button></div>
      {groups.map((g) => {
        const list = all.filter((p) => nextYouthTeam(p, season) === g.id).sort((a, b) => youthStars(world, club, b) - youthStars(world, club, a) || overall(b) - overall(a));
        if (!list.length) return null;
        const kept = list.filter((p) => p.youth!.keep !== false);
        const pos = (pred: (p: Player) => boolean) => kept.filter(pred).length;
        const over = g.id !== 'pro' && kept.length > ACADEMY.ROSTER;
        return (
          <section key={g.id} className="card flush">
            <h3 className="card-title">{g.title} <span className={`small ${over ? 'loss' : 'muted'}`}>{kept.length}{g.id !== 'pro' ? `/${ACADEMY.ROSTER}` : ''} · T {pos((p) => p.position === 'G')} · V {pos((p) => p.position === 'LD' || p.position === 'RD')} · S {pos((p) => p.position !== 'G' && p.position !== 'LD' && p.position !== 'RD')}</span></h3>
            <p className="muted small pad">{g.hint}{over ? ' – zu viele: die schwächsten gehen beim Saisonwechsel.' : ''}</p>
            <table className="stats youth-plan">
              <thead><tr><th>Pos</th><th>Spieler</th><th>Alter</th><th>Stärke</th><th>Talent</th><th>Saison</th><th>{g.id === 'pro' ? 'Fördervertrag' : 'übernehmen'}</th></tr></thead>
              <tbody>
                {list.map((p) => {
                  const keep = p.youth!.keep !== false;
                  const rep = p.youth!.team === 'cand' ? talentReport(world, club.id, p) : null;
                  return (
                    <tr key={p.id} className={keep ? '' : 'muted'}>
                      <td><span className={`pos pos-${p.position}`}>{p.position}</span></td>
                      <td data-tip={rep?.quote}><PlayerName p={p} />{p.youth!.team === 'cand' ? <span className="tag small">neu</span> : null}</td>
                      <td>{season - Number(p.birthDate.slice(0, 4))}</td>
                      <td>{fmt1(toDisplay1(overall(p)))}</td>
                      <td><Stars value={youthStars(world, club, p)} /></td>
                      <td className="muted small">{p.youth!.team === 'cand' ? 'U15' : `${p.youth!.gp} Sp · ${p.youth!.g + p.youth!.a} Pkt`}</td>
                      <td><label className="switch"><input type="checkbox" checked={keep} onChange={(e) => setYouthKeep(p.id, e.target.checked)} /> {keep ? 'ja' : 'nein'}</label></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}
    </div>
  );
}
