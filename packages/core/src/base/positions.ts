import type { Player, Position } from '@ehm/schema';

/** Positionsgruppen: Sturm, Verteidigung, Tor */
export type PosGroup = 'F' | 'D' | 'G';

export const isDefensePos = (pos: Position) => pos === 'LD' || pos === 'RD';
export const isForwardPos = (pos: Position) => pos === 'C' || pos === 'LW' || pos === 'RW';
export const posGroup = (pos: Position): PosGroup => (pos === 'G' ? 'G' : isDefensePos(pos) ? 'D' : 'F');

/** Gruppe eines Spielers */
export const groupOf = (p: Player): PosGroup => posGroup(p.position);
export const isDefenseman = (p: Player) => isDefensePos(p.position);

/** Rollen-Versprechen passend zur Position (Exit-Gespräche, Eiszeit-Wunsch): Top-6-Sturm, Top-4-Abwehr, Nummer 1 im Tor */
export const rolePromiseFor = (p: Player): 'top6F' | 'top4D' | 'starter' => (p.position === 'G' ? 'starter' : isDefenseman(p) ? 'top4D' : 'top6F');

/** Positionen einer Gruppe */
export const GROUP_POSITIONS: Record<PosGroup, readonly Position[]> = { F: ['C', 'LW', 'RW'], D: ['LD', 'RD'], G: ['G'] };

/** Am dünnsten besetzte Positionen einer Gruppe (mehrere bei Gleichstand) */
export function thinnest(g: PosGroup, players: readonly Player[]): Position[] {
  const n = GROUP_POSITIONS[g].map((pos) => players.filter((p) => p.position === pos).length), least = Math.min(...n);
  return GROUP_POSITIONS[g].filter((_, i) => n[i] === least);
}
