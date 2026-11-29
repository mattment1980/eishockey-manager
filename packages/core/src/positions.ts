import type { Player, Position } from '@ehm/schema';

/** Positionsgruppen: Sturm, Verteidigung, Tor */
export type PosGroup = 'F' | 'D' | 'G';

export const isDefensePos = (pos: Position) => pos === 'LD' || pos === 'RD';
export const isForwardPos = (pos: Position) => pos === 'C' || pos === 'LW' || pos === 'RW';
export const posGroup = (pos: Position): PosGroup => (pos === 'G' ? 'G' : isDefensePos(pos) ? 'D' : 'F');

/** Gruppe eines Spielers */
export const groupOf = (p: Player): PosGroup => posGroup(p.position);
export const isDefenseman = (p: Player) => isDefensePos(p.position);
