import { openTerminDeals, SLOT } from '@ehm/core';
import { useStore } from '../store.tsx';

/**
 * Für welchen Sponsor zählt ein Pflichttermin (Werbedreh, Business-Spieltag)?
 * Vorausgewählt ist der Partner mit den meisten offenen Terminen (bei Gleichstand der höchste Vertrag).
 */
export function SponsorPick({ value, onChange, className }: { value?: string; onChange: (dealId: string) => void; className?: string }) {
  const { world, club } = useStore();
  if (!club) return null;
  const deals = openTerminDeals(club, world.season);
  if (!deals.length) return <span className="muted small">Alle Pflichttermine erfüllt</span>;
  const current = deals.find((d) => d.id === value)?.id ?? deals[0].id;
  return (
    <select className={className ?? 'select'} value={current} onChange={(e) => onChange(e.target.value)} aria-label="Sponsor für den Pflichttermin"
      data-tip="Für diesen Partner zählt der Pflichttermin">
      {deals.map((d) => <option key={d.id} value={d.id}>für {d.name} ({SLOT[d.slot].label}, noch {d.termine - d.termineDone})</option>)}
    </select>
  );
}
