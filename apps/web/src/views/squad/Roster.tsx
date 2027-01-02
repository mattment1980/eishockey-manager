import { useMemo, useState } from 'react';
import { useSubPage } from '../../guide.tsx';
import { TraitTile } from '../../components/CharacterProfile.tsx';
import type { Player } from '@ehm/schema';
import { CONFIG, endsWithSeason, leavesAfter, conditioningView, overall, toDisplay, ageOn, offenseRating, defenseRating, perkCost, estimatedRating, coachGrid, talentStars, ovrChange, devFactors, ROLE_LABEL, compOf, rulesOf, firstTalkUntil, formatDate, optionOpen, p12On } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, useUi } from '../../ui.tsx';
import { RatingBadge, EffectiveBadge, YoungTag, ConditionIcons } from '../../components/Badges.tsx';
import { LoadCells } from '../../components/Load.tsx';
import { Talent } from '../../components/Talent.tsx';
import { Scouting } from './Scouting.tsx';
import { Market } from './Market.tsx';
import { Planner } from './Planner.tsx';
import { Locker } from './Locker.tsx';
import { DevArrow } from '../../components/DevArrow.tsx';
import { DevTempo } from '../../components/DevTempo.tsx';
import { Avatar } from '../../components/Avatar.tsx';
import { TRAIT_LABEL, SKATER_LABEL, GOALIE_LABEL, euro, mmss } from '../../labels.ts';
import { PageBanner } from '../../components/Scene.tsx';
import { AvgGrade, avgOf } from '../../components/Grade.tsx';

const ROSTER_BANNER = {
  roster: ['ui/tab-kader', 'Kader'], locker: ['ui/tab-kader', 'Kabine'], planner: ['summer/kaderplanung', 'Kaderplaner'],
  market: ['ui/tab-markt', 'Transfermarkt'], scouting: ['ui/tab-scouting', 'Scouting'],
} as const;

const GROUPS: { title: string; pos: Player['position'][] }[] = [
  { title: 'Sturm', pos: ['C', 'LW', 'RW'] },
  { title: 'Verteidigung', pos: ['LD', 'RD'] },
  { title: 'Tor', pos: ['G'] },
];

type Sort = 'overall' | 'current' | 'age' | 'salary' | 'off' | 'def' | 'points' | 'dev' | 'grade';

export function Roster() {
  const [mode, setMode] = useSubPage<'roster' | 'locker' | 'planner' | 'market' | 'scouting'>('roster', 'roster');
  const { club } = useStore();
  const [img, title] = ROSTER_BANNER[mode];
  return (
    <div className="stack">
      <PageBanner img={img} title={title} sub={club?.name} help={`roster.${mode}`} />
      <div className="tabs">
        <button className={mode === 'roster' ? 'on' : ''} onClick={() => setMode('roster')}>Kader</button>
        <button className={mode === 'locker' ? 'on' : ''} onClick={() => setMode('locker')}>Kabine</button>
        <button className={mode === 'planner' ? 'on' : ''} onClick={() => setMode('planner')}>Planer</button>
        <button className={mode === 'market' ? 'on' : ''} onClick={() => setMode('market')}>Markt</button>
        <button className={mode === 'scouting' ? 'on' : ''} onClick={() => setMode('scouting')}>Scouting</button>
      </div>
      {mode === 'roster' && <RosterList />}
      {mode === 'locker' && <Locker />}
      {mode === 'planner' && <Planner />}
      {mode === 'market' && <Market />}
      {mode === 'scouting' && <Scouting />}
    </div>
  );
}

type View = 'overview' | 'stats' | 'skills' | 'dev' | 'contract';

function skillList(p: Player): { label: string; value: number }[] {
  if (p.position === 'G' && p.goalie) {
    return (Object.keys(GOALIE_LABEL) as (keyof typeof GOALIE_LABEL)[]).map((k) => ({ label: GOALIE_LABEL[k], value: toDisplay(p.goalie![k]) }));
  }
  const skip = new Set(['discipline', 'leadership', ...(p.position === 'C' ? [] : ['faceoffs'])]);
  return (Object.keys(SKATER_LABEL) as (keyof typeof SKATER_LABEL)[]).filter((k) => !skip.has(k)).map((k) => ({ label: SKATER_LABEL[k], value: toDisplay(p.skater[k]) }));
}

function RosterList() {
  const { players, roster, world, club, clubById } = useStore();
  const grid = club ? coachGrid(world, club.id) : undefined;
  const away = roster.filter((p) => p.loan);
  const { openPlayer } = useUi();
  const setSel = (p: Player) => openPlayer(p.id);
  const [sort, setSort] = useState<Sort>('overall');
  const [view, setView] = useState<View>('overview');
  // P-25: nur Spieler zeigen, die müde, nicht austrainiert oder verletzt sind
  const [tiredOnly, setTiredOnly] = useState(false);
  const atRisk = (p: Player) => !!p.injury || p.condition.freshness < CONFIG.STATE.FLAG_FRESH_LOW || conditioningView(club ?? undefined, p, world.date).untrained;
  const inLineup = useMemo(() => {
    const plan = club?.matchplan;
    return new Set(plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies] : []);
  }, [club]);
  const comp = club ? compOf(world, club.id) : null;
  const line = (id: string) => {
    const r = comp?.stats.regular[id], q = comp?.stats.post[id];
    const z = { gp: 0, g: 0, a: 0, pim: 0, pm: 0, sog: 0, toi: 0, gs: 0, sa: 0, ga: 0, w: 0, so: 0, gr: 0, gn: 0 };
    const add = (x: typeof z, y?: Partial<typeof z>) => (y ? Object.fromEntries(Object.keys(x).map((k) => [k, (x as Record<string, number>)[k] + ((y as Record<string, number>)[k] ?? 0)])) as typeof z : x);
    return add(add(z, r), q);
  };
  const key = (p: Player) => {
    if (sort === 'current') return estimatedRating(p, grid);
    if (sort === 'dev') return ovrChange(p) ?? 0;
    if (sort === 'age') return -ageOn(p.birthDate, world.date);
    if (sort === 'salary') return p.contract?.salary ?? 0;
    if (sort === 'off') return offenseRating(p);
    if (sort === 'def') return defenseRating(p);
    if (sort === 'grade') { const a = avgOf([line(p.id) as never]); return a == null ? -99 : -a; }
    if (sort === 'points') { const l = line(p.id); return p.position === 'G' ? (l.sa ? (l.sa - l.ga) / l.sa : 0) : l.g + l.a; }
    return overall(p);
  };
  const statusTag = (p: Player) => (
    <>
      {leavesAfter(world, p) && <span className="tag neg" data-tip={p.leaving?.why === 'abroad' ? 'Geht im Sommer über die Ausstiegsklausel in eine stärkere Liga' : 'Beendet nach dieser Saison seine Karriere'}>{p.leaving?.why === 'abroad' ? 'geht' : 'hört auf'}</span>}
      {p.contract && endsWithSeason(world, p) && !p.nextContract && !leavesAfter(world, p) && <span className="tag mix" data-tip="Vertrag endet nach dieser Saison">läuft aus</span>}
      {p.nextContract && p.nextContract.clubId === club?.id && <span className="tag pos" data-tip={optionOpen(world, p) ? 'Verlängert mit Aufstiegsoption: Im Sommer darf er noch in eine höhere Liga wechseln' : 'Vertrag für die nächste Saison verlängert'}>{optionOpen(world, p) ? 'verlängert (Option)' : 'verlängert'}</span>}
      {p.nextContract && p.nextContract.clubId !== club?.id && <span className="tag neg" data-tip="Hat bei einem anderen Verein unterschrieben">geht</span>}
    </>
  );
  const name = (p: Player) => <span className="cell-name"><PlayerName p={p} pos /></span>;

  return (
    <div className="stack">
      <div className="row-between">
        <h2>Kader <span className="muted small" data-tip="Spieler unter Vertrag (ohne abgegebene Förderspieler) / Kadergrenze">{roster.length - away.length}/{rulesOf(world, club?.id ?? '').maxRoster}</span></h2>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sortierung" data-tour="roster-sort">
          <option value="overall">nach Stärke</option>
          <option value="current">nach aktueller Stärke</option>
          <option value="points">nach Punkten</option>
          <option value="grade">nach Note</option>
          <option value="off">nach Offensive</option>
          <option value="def">nach Defensive</option>
          <option value="dev">nach Entwicklung</option>
          <option value="age">nach Alter</option>
          <option value="salary">nach Gehalt</option>
        </select>
      </div>
      <div className="segmented small-seg" data-tour="roster-views">
        {([['overview', 'Übersicht'], ['stats', 'Leistung'], ['skills', 'Stärken'], ['dev', 'Entwicklung'], ['contract', 'Vertrag']] as [View, string][]).map(([id, l]) => (
          <button key={id} className={view === id ? 'on' : ''} onClick={() => setView(id)}>{l}</button>
        ))}
      </div>
      <label className="check small" data-tour="roster-tired" data-tip="Zeigt nur Spieler, die müde sind, nicht austrainiert oder verletzt – die Kandidaten für Pause, dosierten Einsatz oder Aufbau">
        <input type="checkbox" checked={tiredOnly} onChange={(e) => setTiredOnly(e.target.checked)} /> nur müde und gefährdete Spieler{tiredOnly ? ` (${players.filter(atRisk).length})` : ''}
      </label>
      {away.length > 0 && (
        <section className="card" data-tour="roster-loans">
          <h3 className="card-title">Beim Kooperationspartner</h3>
          <p className="muted small">Förderspieler spielen und trainieren beim Partner, bleiben aber bei euch unter Vertrag. Abgeben und zurückrufen unter Nachwuchs › Kooperation.</p>
          <ul className="plain">{away.map((p) => <li key={p.id}><PlayerName p={p} pos /> <span className="muted small">bei {clubById.get(p.loan!.clubId)?.name ?? '–'}{p.loan!.recallOn ? ` · kommt zurück am ${formatDate(p.loan!.recallOn)}` : ''}</span></li>)}</ul>
        </section>
      )}
      {GROUPS.map((g, gi) => {
        const list = players.filter((p) => g.pos.includes(p.position) && (!tiredOnly || atRisk(p))).sort((a, b) => key(b) - key(a));
        if (tiredOnly && !list.length) return null;
        const goalies = g.title === 'Tor';
        return (
          <section key={g.title} className="card flush" data-tour={gi === 0 ? 'roster-list' : undefined}>
            <h3 className="card-title">{g.title}</h3>

            {view === 'overview' && (
              <ul className="roster">
                {list.map((p) => (
                  <li key={p.id} onClick={() => setSel(p)}>
                    <Avatar p={p} />
                    <span className={`pos pos-${p.position}`}>{p.position}</span>
                    <div className="roster-main">
                      <strong>{p.number !== undefined && <span className="jersey" data-tip="Rückennummer">{p.number}</span>}<PlayerName p={p} /> <Talent view={{ stars: talentStars(p.hidden.potential) }} compact />{club && <YoungTag p={p} world={world} clubId={club.id} />}{firstTalkUntil(world, p) && <span className="tag dim" data-tip={`Erstverhandlungsrecht: Bis ${formatDate(firstTalkUntil(world, p)!)} darfst nur du mit deinem Eigengewächs über einen neuen Vertrag sprechen – danach auch andere Vereine.`}>Erstverhandlung</span>}</strong>
                      <small className="muted">
                        {ageOn(p.birthDate, world.date)} J · {p.nationalities.join('/')}
                        {!p.nationalities.includes('DE') && <span className="tag" data-tip="Importspieler: belegt eine Ausländerlizenz">Import</span>}
                        {!inLineup.has(p.id) && <span className="tag dim" data-tip="Nicht im Spieltagskader">Tribüne</span>}
                        {p.loan && <span className="tag" data-tip={`Förderlizenz: unter Vertrag bei ${clubById.get(p.contract?.clubId ?? '')?.name ?? '–'}, spielt bei euch`}>Förderspieler</span>}
                        {statusTag(p)}
                        {p.contract?.promises.some((x) => x.status !== 'ok') && <span className="tag neg" data-tip="Ein Versprechen ist gefährdet oder gebrochen">Versprechen</span>}
                        {p12On() ? <span className="trait-mini">{p.traits.filter((t) => t.strength >= 50).slice(0, 3).map((t) => <TraitTile key={t.id} id={t.id} small />)}</span>
                          : p.traits.slice(0, 1).map((t) => <span key={t.id} className={`tag ${TRAIT_LABEL[t.id].tone}`} data-tip={TRAIT_LABEL[t.id].text}>{TRAIT_LABEL[t.id].name}</span>)}
                      </small>
                    </div>
                    <small className="muted salary">{euro(p.contract?.salary ?? 0)}</small>
                    <ConditionIcons p={p} />
                    <LoadCells p={p} />
                    <EffectiveBadge p={p} />
                    <RatingBadge p={p} />
                  </li>
                ))}
              </ul>
            )}

            {view === 'stats' && (
              <table className="stats roster-table">
                <thead>
                  {goalies
                    ? <tr><th>Spieler</th><th>Sp</th><th>S</th><th>Fq</th><th>GAA</th><th>SO</th><th data-tip="Notenschnitt der Saison (Schulnoten 1–6)">Ø Note</th></tr>
                    : <tr><th>Spieler</th><th>Sp</th><th>T</th><th>A</th><th>P</th><th>+/-</th><th>S</th><th>SM</th><th>Eis/Sp</th><th data-tip="Notenschnitt der Saison (Schulnoten 1–6)">Ø Note</th></tr>}
                </thead>
                <tbody>
                  {list.map((p) => {
                    const l = line(p.id);
                    return goalies ? (
                      <tr key={p.id}>
                        <td>{name(p)}</td><td>{l.gs}</td><td>{l.w}</td>
                        <td>{l.sa ? (((l.sa - l.ga) / l.sa) * 100).toFixed(1).replace('.', ',') : '–'}</td>
                        <td>{l.toi ? ((l.ga * 3600) / l.toi).toFixed(2).replace('.', ',') : '–'}</td><td>{l.so}</td>
                        <td><AvgGrade lines={[l as never]} chip /></td>
                      </tr>
                    ) : (
                      <tr key={p.id}>
                        <td>{name(p)}</td><td>{l.gp}</td><td>{l.g}</td><td>{l.a}</td><td><b>{l.g + l.a}</b></td>
                        <td>{l.pm > 0 ? '+' : ''}{l.pm}</td><td>{l.sog}</td><td>{l.pim}</td>
                        <td>{l.gp ? mmss(l.toi / l.gp) : '–'}</td>
                        <td><AvgGrade lines={[l as never]} chip /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {view === 'skills' && (
              <ul className="roster">
                {list.map((p) => {
                  const skills = skillList(p).sort((a, b) => b.value - a.value);
                  return (
                    <li key={p.id} onClick={() => setSel(p)}>
                      <Avatar p={p} />
                      <span className={`pos pos-${p.position}`}>{p.position}</span>
                      <div className="roster-main">
                        <strong><PlayerName p={p} /></strong>
                        <div className="skill-chips">{skills.slice(0, 4).map((s) => <span key={s.label} className="chip top">{s.label} {s.value}</span>)}</div>
                        <div className="skill-chips">{skills.slice(-4).reverse().map((s) => <span key={s.label} className="chip low">{s.label} {s.value}</span>)}</div>
                      </div>
                      <RatingBadge p={p} />
                    </li>
                  );
                })}
              </ul>
            )}

            {view === 'dev' && (
              <table className="stats roster-table">
                <thead><tr><th>Spieler</th><th data-tip="Alter">Alter</th><th data-tip="Talent: Obergrenze und Tempo der Entwicklung">Talent</th><th data-tip="Entwicklungstempo – Aufschlüsselung beim Überfahren">Tempo</th><th data-tip="Veränderung der Gesamtstärke seit Saisonbeginn">± Saison</th><th>Stärke</th></tr></thead>
                <tbody>
                  {list.map((p) => {
                    const f = devFactors(world, p, world.date);
                    return (
                      <tr key={p.id} onClick={() => setSel(p)} className="clickable">
                        <td>{name(p)}</td>
                        <td>{f.age}</td>
                        <td><Talent view={{ stars: talentStars(p.hidden.potential) }} compact /></td>
                        <td><DevTempo f={f} /></td>
                        <td><DevArrow delta={ovrChange(p)} always /></td>
                        <td><RatingBadge p={p} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {view === 'contract' && (
              <table className="stats roster-table">
                <thead><tr><th>Spieler</th><th>Gehalt / Extras</th><th>bis</th></tr></thead>
                <tbody>
                  {list.map((p) => {
                    const c = p.contract!;
                    const extras = perkCost(c.perks);
                    return (
                      <tr key={p.id}>
                        <td>
                          {name(p)}
                          <div className="muted small">{ROLE_LABEL[c.role]}{c.promises.length ? ` · ${c.promises.length} Verspr.` : ''}{c.clauses.exit ? ' · Ausstieg' : ''}</div>
                          <div>{statusTag(p)}{p.nextContract && p.nextContract.clubId !== club?.id && <span className="muted small"> → {clubById.get(p.nextContract.clubId)?.shortName}</span>}</div>
                        </td>
                        <td>{euro(c.salary)}<div className="muted small">{extras ? `+ ${euro(extras)}` : ''}</div></td>
                        <td>{c.untilSeason + 1}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        );
      })}
    </div>
  );
}
