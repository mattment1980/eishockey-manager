import { activeSearches, directorOf } from '@ehm/core';
import { useStore } from '../store.tsx';
import { navigate } from '../nav.ts';

/** Chip „2 Suchaufträge aktiv“ (Z-4) – Klick führt zu Kader › Planer */
export function SearchChip() {
  const { world, club } = useStore();
  if (!club || !directorOf(world, club.id)) return null;
  const n = activeSearches(world, club.id).length;
  if (!n) return null;
  return (
    <button type="button" className="tag wk-search" onClick={() => navigate('roster', 'planner')} data-tip="Der Sportdirektor sucht nach Spielern – Suchaufträge unter Kader › Planer">
      {n} {n === 1 ? 'Suchauftrag' : 'Suchaufträge'} aktiv
    </button>
  );
}
