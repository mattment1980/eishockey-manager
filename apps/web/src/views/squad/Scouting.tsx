import { useMemo, useState } from 'react';
import type { Player } from '@ehm/schema';
import { playerView, scoutsOf, regionOf, ageOn, leaguesByLevel, leagueShort, type Region } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { PlayerName, useUi } from '../../ui.tsx';
import { OverallBadge, viewSortValue as sortValue } from '../../components/Badges.tsx';
import { KnowledgeDots } from '../../components/KnowledgeDots.tsx';
import { NATION_LABEL } from '../../labels.ts';
import { useStoredFilter, activeCount, matchesBasic, matchesView, talentEstimate, nationCounts, QuickFilters, FilterPanel, SortSelect } from '../../components/PlayerFilters.tsx';

type StatusFilter = 'free' | 'league' | 'watch';


export function Scouting() {
  const { world, club, clubById, toggleWatch, setScoutRegion, toggleScoutLeague } = useStore();
  const [status, setStatus] = useState<StatusFilter>('free');
  const [f, setF] = useStoredFilter('scouting');
  const [showFilters, setShowFilters] = useState(false);
  const { openPlayer } = useUi();
  const setSel = (p: Player) => openPlayer(p.id);
  const clubId = club?.id ?? '';
  const st = world.scouting[clubId];
  const list = useMemo(() => {
    if (!clubId) return [];
    return world.players
      .filter((p) => p.contract?.clubId !== clubId)
      .filter((p) => (status === 'free' ? !p.contract && !p.youth : status === 'league' ? !!p.contract : st?.watch.includes(p.id)))
      .filter((p) => matchesBasic(world, p, f))
      .map((p) => { const age = ageOn(p.birthDate, world.date); return { p, age, v: playerView(world, clubId, p, age) }; })
      .filter(({ p, v }) => matchesView(p, v, f))
      .sort((a, b) => (
        f.sort === 'age' ? a.age - b.age
        : f.sort === 'knowledge' ? b.v.level - a.v.level || sortValue(b.v) - sortValue(a.v)
        : f.sort === 'talent' ? (talentEstimate(b.v) ?? -1) - (talentEstimate(a.v) ?? -1) || sortValue(b.v) - sortValue(a.v)
        : sortValue(b.v) - sortValue(a.v) || b.v.level - a.v.level));
  }, [world, clubId, status, f, st]);
  const nations = useMemo(() => nationCounts(world.players.filter((p) => p.contract?.clubId !== clubId)), [world, clubId]);
  if (!club) return null;
  const scouts = scoutsOf(world, club.id);

  const regionCount = (r: Region) => world.players.filter((p) => p.contract?.clubId !== club.id && regionOf(p) === r).length;

  return (
    <div className="stack">
      <p className="muted small">Scouts und ihre Einsatzregionen verwaltest du im Reiter <b>Staff</b>. Beobachtete Spieler haben bei den Scouts Vorrang; Spieler der eigenen Liga lernst du auch durch Spiele gegen sie kennen.</p>

      <div className="filter-row">
        <span data-tip="Deine Scouts arbeiten nach der Beobachtungsliste die Spieler der gewählten Ligen ab – unabhängig von ihrer Einsatzregion.">Ligen scouten</span>
        <div className="chip-row" data-tour="sc-leagues">
          {leaguesByLevel(world).filter((l) => l.playable).map((l) => (
            <button key={l.id} className={`fchip ${st?.leagues.includes(l.id) ? 'on' : ''}`} onClick={() => toggleScoutLeague(l.id)} data-tip={l.name}>👁 {leagueShort(l)}</button>
          ))}
        </div>
      </div>

      <div className="segmented small-seg" data-tour="sc-status">
        {([['free', 'Vereinslos'], ['league', 'Unter Vertrag'], ['watch', `Beobachtet (${st?.watch.length ?? 0})`]] as [StatusFilter, string][]).map(([id, l]) => (
          <button key={id} className={status === id ? 'on' : ''} onClick={() => setStatus(id)}>{l}</button>
        ))}
      </div>
      <QuickFilters f={f} setF={setF} />
      <div className="row-between">
        <button className="btn" onClick={() => setShowFilters((x) => !x)}>Filter{activeCount(f) ? ` (${activeCount(f)})` : ''} {showFilters ? '▲' : '▼'}</button>
        <SortSelect f={f} setF={setF} salary={false} />
      </div>
      {showFilters && <FilterPanel f={f} setF={setF} nations={nations} salary={false} contract={status === 'league'} world={world} />}
      <p className="muted small">{list.length} Spieler gefunden</p>
      <section data-tour="sc-list" className="card flush">
        <ul className="roster">
          {list.length === 0 && <li className="muted">Keine Spieler gefunden.</li>}
          {list.slice(0, 80).map(({ p, v }) => (
            <li key={p.id} onClick={() => setSel(p)}>
              <span className={`pos pos-${p.position}`}>{p.position}</span>
              <div className="roster-main">
                <strong><PlayerName p={p} />{st?.watch.includes(p.id) ? <span data-tip="Wird von deinen Scouts beobachtet"> 👁</span> : ''}</strong>
                <small className="muted">
                  {ageOn(p.birthDate, world.date)} J · {NATION_LABEL[p.nationalities[0]] ?? p.nationalities[0]} · {p.contract ? clubById.get(p.contract.clubId)?.shortName : 'vereinslos'}
                </small>
              </div>
              <KnowledgeDots level={v.level} />
              <OverallBadge v={v} />
            </li>
          ))}
        </ul>
        {list.length > 80 && <p className="muted small pad">… und {list.length - 80} weitere. Filter nutzen.</p>}
      </section>

    </div>
  );
}
