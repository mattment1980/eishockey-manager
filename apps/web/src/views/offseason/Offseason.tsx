import { isRelegated, relegatedClubs, regularTable, formatDate, compOf } from '@ehm/core';
import { useStore } from '../../store.tsx';
import { Crest } from '../../components/Crest.tsx';
import { PageBanner, Scene } from '../../components/Scene.tsx';
import { Planning as YouthPlanning } from '../youth/YouthView.tsx';

/**
 * Bausteine der früheren Sommerpause-Seite (seit Z-6 entfallen: der Sommer läuft in der Wochenansicht `SummerWeek`,
 * jeder Termin öffnet ein Fenster `TerminHost`).
 */

/** Saisonwechsel: Kaderplanung Nachwuchs (S-01, Z-3: Jahrgang am 01.08., Frist 10.08.) – kompakt, Details im Reiter Nachwuchs › Talente */
export function YouthPlanningCard({ deadline }: { deadline: string }) {
  return (
    <section data-tour="so-talent" className="card talent-evening">
      <Scene img="summer/talenteabend" className="card-scene" />
      <h3>Kaderplanung Nachwuchs</h3>
      <p className="muted small">Im Vereinsheim stellt der Nachwuchsleiter den neuen Jahrgang vor und schlägt die Kader von U17 und U20 für die neue Saison vor. Umgesetzt wird am {formatDate(deadline)}.</p>
      <YouthPlanning compact />
    </section>
  );
}
/** Saisonende: Meister, eigener Platz, Absteiger, Vertrauen des Vorstands */
export function SeasonSummary() {
  const { world, club, clubById } = useStore();
  if (!club) return null;
  const comp = compOf(world, club.id)!;
  const table = regularTable(world);
  const place = table.findIndex((r) => r.clubId === club.id) + 1;
  const champ = clubById.get(comp.champion!)!;
  // alle Absteiger des Wettbewerbs (Liga 3: je Staffel einer), ohne Vereine, die mangels Aufsteiger drinbleiben
  const releg = relegatedClubs(world).map((id) => clubById.get(id)).filter((c) => c && (comp.groups.length ? comp.groups : [comp.leagueId]).includes(c.leagueId));
  const mySeries = comp.series.filter((s) => s.high === club.id || s.low === club.id);
  const lastSeries = mySeries[mySeries.length - 1];
  const outcome = comp.champion === club.id ? 'Meister! 🏆'
    : isRelegated(world, club.id) ? 'Abgestiegen'
    : lastSeries ? `${lastSeries.winner === club.id ? 'Gewonnen' : 'Aus'} in: ${lastSeries.roundName}` : '–';
  return (
    <>
      {comp.champion === club.id && <PageBanner img="match/meister" title="Meister!" sub={`Saison ${comp.year}/${String(comp.year + 1).slice(2)}`} />}
      {isRelegated(world, club.id) && <PageBanner img="match/abstieg" title="Abgestiegen" sub={`Saison ${comp.year}/${String(comp.year + 1).slice(2)}`} />}
      <section className="card champion">
        <Crest club={champ} size={84} />
        <div><div className="muted small">Meister {comp.year}/{String(comp.year + 1).slice(2)}</div><h2>{champ.name}</h2></div>
      </section>
      <section className="kpis">
        <div className="kpi"><span>Hauptrunde</span><strong>Platz {place}</strong></div>
        <div className="kpi"><span>Playoffs</span><strong>{outcome}</strong></div>
        {releg.length > 0 && <div className="kpi"><span>Absteiger</span><strong>{releg.map((c) => c!.name).join(', ')}</strong></div>}
        <div className="kpi"><span>Vorstand</span><strong>{club.boardConfidence} % Vertrauen</strong></div>
      </section>
    </>
  );
}
