import { useMemo, useState } from 'react';
import type { Player } from '@ehm/schema';
import { endsWithSeason, marketPlayers, marketInfo, playerView, ageOn, formatDate, availability, regionOf, perceivedDemand, marketTrendWords, REGIONS, REGION_LABEL, type Region, compOf, leaguesByLevel, leagueShort, psycheView } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { KnowledgeDots } from '../../components/KnowledgeDots.tsx';
import { OverallBadge, viewSortValue as sortValue, YoungTag } from '../../components/Badges.tsx';
import { Crest } from '../../components/Crest.tsx';
import { PlayerName, useUi } from '../../ui.tsx';
import { NATION_LABEL, stageTone } from '../../labels.ts';
import { useStoredFilter, activeCount, matchesBasic, matchesView, talentEstimate, nationCounts, QuickFilters, FilterPanel, SortSelect } from '../../components/PlayerFilters.tsx';
import { Scene } from '../../components/Scene.tsx';
import { directorOf, DIRECTOR, planningStart } from '@ehm/core';
import type { Search } from '@ehm/schema';
import type { PlayerFilter } from '../../components/PlayerFilters.tsx';

/** Aktuelle Filterung als Suchauftrag (Z-4) */
function searchFromFilter(f: PlayerFilter): Partial<Search> {
  return {
    // K-18: „Junge Deutsche“ als Suchauftrag = Inländer bis 22
    positions: f.positions, origin: f.origin === 'young' ? 'domestic' : f.origin, ageMax: f.origin === 'young' ? Math.min(f.ageMax, 22) : f.ageMax, overallMin: f.overallMin,
    attrs: f.attrs.filter((a) => a.min).slice(0, 2).map((a) => ({ key: a.key.startsWith('g.') ? a.key.slice(2) : a.key, min: a.min })),
    maxSalary: f.maxSalary,
  };
}

/** Auswahl im Ligenbaum */
type Node =
  | { k: 'available' } | { k: 'mine' } | { k: 'watch' }
  | { k: 'league'; id: string } | { k: 'club'; id: string }
  | { k: 'freeDE' } | { k: 'abroad'; region: Region | null };
const sameNode = (a: Node, b: Node) => JSON.stringify(a) === JSON.stringify(b);

export function Market() {
  const { world, club, clubById, toggleScoutLeague, addSearch } = useStore();
  const [saved, setSaved] = useState<string | null>(null);
  const [node, setNode] = useState<Node>({ k: 'available' });
  // Ligenbaum: aufgeklappte Ligen (Start: die eigene)
  const [openLeagues, setOpenLeagues] = useState<Set<string>>(() => new Set(club ? [club.leagueId] : []));
  const toggleOpen = (id: string) => setOpenLeagues((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [treeOpen, setTreeOpen] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const { openPlayer } = useUi();
  const [f, setF] = useStoredFilter('market');
  const [showFilters, setShowFilters] = useState(false);
  const activeFilters = activeCount(f);
  const clubId = club?.id ?? '';
  const st = world.scouting[clubId];

  const myOffers = useMemo(() => new Set(world.market.offers.filter((o) => o.clubId === clubId && o.status === 'open').map((o) => o.playerId)), [world, clubId]);
  const leagueOf = useMemo(() => new Map(world.clubs.map((c) => [c.id, c.leagueId])), [world]);
  // K-12: Markttrend in Worten (Sportdirektor), einmal je Monat bzw. Preisstand berechnet
  const trend = useMemo(() => marketTrendWords(world, clubId), [world.market.salaryPrices, world.date.slice(0, 7), clubId]); // eslint-disable-line react-hooks/exhaustive-deps
  const available = useMemo(() => new Set(clubId ? marketPlayers(world, clubId).map((p) => p.id) : []), [world, clubId]);
  /** Spieler eines Baumknotens (ohne eigene Spieler) */
  const inNode = (p: Player, n: Node): boolean => {
    if (p.contract?.clubId === clubId) return false;
    switch (n.k) {
      case 'available': return available.has(p.id);
      case 'mine': return myOffers.has(p.id);
      case 'watch': return !!st?.watch.includes(p.id);
      case 'league': return !!p.contract && leagueOf.get(p.contract.clubId) === n.id;
      case 'club': return p.contract?.clubId === n.id;
      case 'freeDE': return !p.contract && !p.youth && regionOf(p) === 'DE';
      case 'abroad': return !p.contract && !p.youth && regionOf(p) !== 'DE' && (!n.region || regionOf(p) === n.region);
    }
  };
  // Anzahl je Knoten in einem Durchlauf (statt je Knoten alle Spieler zu filtern)
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    const inc = (k: string) => m.set(k, (m.get(k) ?? 0) + 1);
    for (const p of world.players) {
      if (p.contract?.clubId === clubId) continue;
      if (available.has(p.id)) inc('available');
      if (myOffers.has(p.id)) inc('mine');
      if (st?.watch.includes(p.id)) inc('watch');
      if (p.contract) { inc(`club:${p.contract.clubId}`); inc(`league:${leagueOf.get(p.contract.clubId)}`); }
      else if (regionOf(p) === 'DE') inc('freeDE');
      else { inc('abroad:'); inc(`abroad:${regionOf(p)}`); }
    }
    return m;
  }, [world, clubId, available, myOffers, st, leagueOf]);
  const count = (n: Node) => counts.get(n.k === 'league' ? `league:${n.id}` : n.k === 'club' ? `club:${n.id}` : n.k === 'abroad' ? `abroad:${n.region ?? ''}` : n.k) ?? 0;

  const list = useMemo(() => {
    if (!clubId) return [];
    return world.players
      .filter((p) => inNode(p, node))
      .filter((p) => !onlyAvailable || available.has(p.id))
      .filter((p) => matchesBasic(world, p, f))
      .map((p) => {
        const age = ageOn(p.birthDate, world.date);
        return { p, age, v: playerView(world, clubId, p, age), m: marketInfo(world, p, clubId), sal: perceivedDemand(world, clubId, p).mid };
      })
      .filter(({ p, v, sal }) => matchesView(p, v, f, sal, f.psyche?.length ? psycheView(world, p, clubId).seen : undefined))
      .sort((a, b) => Number(!!b.m.myOffer) - Number(!!a.m.myOffer) || (
        f.sort === 'age' ? a.age - b.age
        : f.sort === 'salary' ? a.sal - b.sal
        : f.sort === 'knowledge' ? b.v.level - a.v.level || sortValue(b.v) - sortValue(a.v)
        : f.sort === 'talent' ? (talentEstimate(b.v) ?? -1) - (talentEstimate(a.v) ?? -1) || sortValue(b.v) - sortValue(a.v)
        : sortValue(b.v) - sortValue(a.v)));
  }, [world, clubId, node, onlyAvailable, f, available, myOffers]);
  const nations = useMemo(() => nationCounts(world.players.filter((p) => p.contract?.clubId !== clubId)), [world, clubId]);
  if (!club) return null;

  const comp = compOf(world, club.id)!;
  const phase = world.date >= planningStart(world.season) || comp.finished
    ? 'Verhandlungsphase für die nächste Saison: Spieler mit auslaufendem Vertrag sind verfügbar.'
    : `Bis 1. November nur vereinslose Spieler. Sofortverpflichtungen bis ${formatDate(comp.transferDeadline)}.`;

  const leagues = leaguesByLevel(world).filter((l) => l.playable);
  const clubsOf = (lid: string) => world.clubs.filter((c) => c.leagueId === lid && c.id !== club.id).sort((a, b) => a.name.localeCompare(b.name));
  const nodeLabel = (n: Node): string => {
    switch (n.k) {
      case 'available': return 'Verhandelbar';
      case 'mine': return 'Meine Angebote';
      case 'watch': return 'Beobachtet';
      case 'league': return world.leagues.find((l) => l.id === n.id)?.name ?? '';
      case 'club': return clubById.get(n.id)?.name ?? '';
      case 'freeDE': return 'Vereinslos (Deutschland & Österreich)';
      case 'abroad': return n.region ? `Ausland · ${REGION_LABEL[n.region]}` : 'Ausland (alle Regionen)';
    }
  };
  const item = (n: Node, label: React.ReactNode, depth = 0, tip?: string) => (
    <button key={JSON.stringify(n)} className={`mtree-item d${depth} ${sameNode(n, node) ? 'on' : ''}`} onClick={() => { setNode(n); setTreeOpen(false); }} data-tip={tip}>
      <span>{label}</span><small>{count(n)}</small>
    </button>
  );
  const tree = (
    <nav className="mtree" aria-label="Ligenstruktur">
      <div className="mtree-group">Schnellzugriff</div>
      {item({ k: 'available' }, 'Verhandelbar', 0, 'Alle Spieler, um die du jetzt bieten kannst')}
      {item({ k: 'mine' }, 'Meine Angebote')}
      {item({ k: 'watch' }, 'Beobachtet', 0, 'Spieler, die deine Scouts gerade beobachten')}
      <div className="mtree-group">Deutschland</div>
      {leagues.map((l) => {
        const open = openLeagues.has(l.id);
        const scouted = !!st?.leagues.includes(l.id);
        return (
          <div key={l.id} className="mtree-league">
            <div className="mtree-row">
              <button className="mtree-caret" onClick={() => toggleOpen(l.id)} aria-expanded={open} aria-label={open ? 'Vereine einklappen' : 'Vereine ausklappen'}>{open ? '▾' : '▸'}</button>
              {item({ k: 'league', id: l.id }, <>{l.name}{l.id === club.leagueId ? ' ★' : ''}</>, 0, 'Alle Spieler der Liga (ohne deinen Kader)')}
              <button className={`mtree-scout ${scouted ? 'on' : ''}`} onClick={() => toggleScoutLeague(l.id)} data-tip={scouted ? `${leagueShort(l)} wird gescoutet – klicken zum Beenden` : `${leagueShort(l)} scouten: Deine Scouts arbeiten die Spieler dieser Liga nach der Beobachtungsliste ab`}>👁</button>
            </div>
            {open && clubsOf(l.id).map((c) => item({ k: 'club', id: c.id }, <><Crest club={c} size={16} />{c.name}</>, 1))}
          </div>
        );
      })}
      {item({ k: 'freeDE' }, 'Vereinslos', 0, 'Vereinslose Spieler aus Deutschland und Österreich')}
      <div className="mtree-group">Ausland</div>
      {item({ k: 'abroad', region: null }, 'Alle Regionen', 0, 'Vereinslose Spieler aus dem Ausland. Ausländische Ligen kommen später dazu.')}
      {REGIONS.filter((r) => r !== 'DE').map((r) => item({ k: 'abroad', region: r }, REGION_LABEL[r], 1))}
    </nav>
  );

  return (
    <div className="market-layout">
      <aside className={`mtree-wrap ${treeOpen ? 'open' : ''}`} data-tour="market-tree">
        <button className="btn block mtree-toggle" onClick={() => setTreeOpen((x) => !x)}>{nodeLabel(node)} {treeOpen ? '▲' : '▼'}</button>
        {tree}
      </aside>
    <div className="stack">
      <h3 className="market-title">{nodeLabel(node)}</h3>
      {/* beide Hinweise in einem Absatz, sonst entsteht eine große Lücke (UI-021) */}
      <p className="small muted"><span data-tour="market-trend" data-tip="Einschätzung des Sportdirektors – je besser er ist, desto verlässlicher">{trend}</span> {phase}</p>
      <QuickFilters f={f} setF={setF}>
        {node.k !== 'available' && <button className={onlyAvailable ? 'on' : ''} onClick={() => setOnlyAvailable((x) => !x)} data-tip="Nur Spieler, um die du gerade bieten kannst">Nur verhandelbar</button>}
      </QuickFilters>
      <div className="row-between" data-tour="market-filters">
        <button className="btn" onClick={() => setShowFilters((x) => !x)}>Filter{activeFilters ? ` (${activeFilters})` : ''} {showFilters ? '▲' : '▼'}</button>
        <SortSelect f={f} setF={setF} />
      </div>
      {club && directorOf(world, club.id) && activeFilters > 0 && (
        <div className="row-gap small">
          <button className="btn ghost small" data-tour="market-search"
            disabled={(world.scouting[club.id]?.searches.length ?? 0) >= DIRECTOR.MAX_SEARCHES}
            data-tip="Der Sportdirektor sucht dauerhaft nach Spielern zu diesem Filter (Position, Herkunft, Höchstalter, Mindeststärke, bis zu zwei Mindestwerte, Höchstgehalt) und meldet fertig gescoutete Treffer."
            onClick={() => { addSearch(searchFromFilter(f)); setSaved('Als Suchauftrag gespeichert (Kader › Planer).'); }}>
            Als Suchauftrag speichern
          </button>
          {saved && <span className="muted">{saved}</span>}
        </div>
      )}
      {showFilters && <FilterPanel f={f} setF={setF} nations={nations} world={world} />}
      <p className="muted small">{list.length} Spieler gefunden</p>
      <section className="card flush" data-tour="market-list">
        <ul className="roster">
          {list.length === 0 && <li className="muted empty-state"><Scene img="ui/leer-angebote" /><span>Keine Spieler gefunden – Filter lockern oder in einer anderen Liga suchen.</span></li>}
          {list.slice(0, 120).map(({ p, v, m }) => {
            const ok = available.has(p.id);
            const c = p.contract ? clubById.get(p.contract.clubId) : undefined;
            const status = !p.contract ? (p.tryout ? `vereinslos · Tryout bei ${clubById.get(p.tryout.clubId)?.shortName ?? '?'}` : 'vereinslos') : endsWithSeason(world, p) ? `${c?.shortName} · läuft aus` : `${c?.shortName} · bis ${p.contract.untilSeason + 1}`;
            const why = ok ? '' : availability(world, p, clubId);
            return (
            <li key={p.id} onClick={() => openPlayer(p.id)} className={ok ? '' : 'locked'}>
              <span className={`pos pos-${p.position}`}>{p.position}</span>
              <div className="roster-main">
                <strong><PlayerName p={p} />{st?.watch.includes(p.id) ? <span data-tip="Wird von deinen Scouts beobachtet"> 👁</span> : ''}<YoungTag p={p} world={world} clubId={clubId} /></strong>
                <small className="muted">
                  {ageOn(p.birthDate, world.date)} J · {NATION_LABEL[p.nationalities[0]] ?? p.nationalities[0]} · {status}
                  {ok ? <span className="tag pos" data-tip="Du kannst jetzt ein Angebot machen">verhandelbar</span>
                    : <span className="tag dim" data-tip={why && !why.ok ? `Kein Angebot möglich: ${why.reason}` : ''}>gebunden</span>}
                  {ok && m.interested > 0 && <span className="tag" data-tip="Anzahl offener Angebote anderer Vereine">{m.interested} {m.interested === 1 ? 'Angebot' : 'Angebote'}</span>}
                  {m.myOffer && <span className={`tag ${stageTone(m.tendency.code)}`} data-tip={m.tendency.text || 'Dein Angebot liegt vor'}>dein Angebot</span>}
                  {ok && m.final && <span className="tag mix" data-tip={`Er verhandelt nur noch mit den besten Angeboten. Entscheidung am ${formatDate(m.decideBy!)}.`}>letzte Runde</span>}
                </small>
              </div>
              <KnowledgeDots level={v.level} />
              <OverallBadge v={v} />
            </li>
            );
          })}
        </ul>
        {list.length > 120 && <p className="muted small pad">… und {list.length - 120} weitere. Filter nutzen.</p>}
      </section>
    </div>

    </div>
  );
}
