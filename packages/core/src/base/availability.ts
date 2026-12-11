/** Einsatzfähigkeit eines Spielers an einem Tag (Verletzung, Sperre). Blattdatei: nur Schema. */
import type { Player } from '@ehm/schema';

/** Zustand eines Spielers an einem Tag */
export function injuryStatus(p: Player, date: string): 'fit' | 'injured' | 'knock' {
  const i = p.injury;
  if (!i || date >= i.out) return 'fit';
  return date >= i.knock ? 'knock' : 'injured';
}

/** Kann der Spieler an diesem Tag spielen? (angeschlagen nur, wenn erlaubt; gesperrt nie) */
export function isAvailable(p: Player, date: string): boolean {
  if (p.suspended > 0) return false;
  const st = injuryStatus(p, date);
  return st === 'fit' || (st === 'knock' && !!p.injury?.play);
}
