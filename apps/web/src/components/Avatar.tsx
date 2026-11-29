import type { CSSProperties } from 'react';
import type { Player } from '@ehm/schema';
import { useStore } from '../store.tsx';
import { portraitUrl } from '../portraits.ts';

/** Kleines Porträt für Listen (Kader, Reihen, Staff) – Hintergrund in der Vereinsfarbe */
export function Avatar({ p, size = 36, clubId }: { p: Pick<Player, 'id' | 'nationalities' | 'birthDate'> & { contract?: Player['contract'] }; size?: number; clubId?: string }) {
  const { world, clubById } = useStore();
  const club = clubById.get(clubId ?? p.contract?.clubId ?? '');
  return (
    <span className="avatar" style={{ '--club': club?.colors.primary ?? '#4b5563', width: size, height: size } as CSSProperties} aria-hidden="true">
      <img src={portraitUrl(p, world.date)} alt="" loading="lazy" />
    </span>
  );
}
