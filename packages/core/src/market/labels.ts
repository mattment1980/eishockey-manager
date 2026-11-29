/** Markt: Kosten und Bezeichnungen (Perks, Rollen, Versprechen) */
import { posGroup } from '../positions.ts';
import type { Contract, Perks, Player, PromiseType } from '@ehm/schema';

export const PERK_COST: Record<keyof Perks, number[]> = {
  housing: [0, 9_000, 15_000, 24_000],
  car: [0, 4_000, 7_000, 12_000],
  flights: [0, 2_500, 5_000, 7_500],
  family: [0, 5_000, 10_000],
  extras: [0, 3_000, 6_000],
};
export const PERK_LABEL: Record<keyof Perks, { title: string; levels: string[] }> = {
  housing: { title: 'Wohnen', levels: ['keine', 'Wohnung', 'große Wohnung', 'Haus'] },
  car: { title: 'Auto', levels: ['keins', 'Kleinwagen', 'Mittelklasse', 'Oberklasse'] },
  flights: { title: 'Heimflüge', levels: ['keine', '1 pro Jahr', '2 pro Jahr', '3 pro Jahr'] },
  family: { title: 'Familie', levels: ['nichts', 'Schule/Kita', '+ Job Partner'] },
  extras: { title: 'Sonstiges', levels: ['nichts', 'Ausbildung', '+ Personal Trainer'] },
};
export const ROLE_LABEL = { star: 'Star', top: 'Topspieler', regular: 'Stammspieler', depth: 'Ergänzung', prospect: 'Perspektive' } as const;
const ROLE_ORDER = ['prospect', 'depth', 'regular', 'top', 'star'] as const;
export const roleIdx = (r: Contract['role']) => ROLE_ORDER.indexOf(r);

export const PROMISE_LABEL: Record<PromiseType, string> = {
  top6F: 'Platz in den ersten beiden Sturmreihen',
  top4D: 'Platz in den ersten beiden Verteidigerpaaren',
  pp1: 'Platz in der ersten Überzahl',
  starter: 'Stammtorhüter',
  playoffs: 'Wir erreichen die Playoffs',
};

export function perkCost(perks: Perks): number {
  return (Object.keys(PERK_COST) as (keyof Perks)[]).reduce((s, k) => s + PERK_COST[k][perks[k]], 0);
}

/** Jährliche Kosten eines Vertrags ohne Prämien */
export function contractCost(c: Pick<Contract, 'salary' | 'perks'>): number {
  return c.salary + perkCost(c.perks);
}

export const isImportDE = (p: Player) => !p.nationalities.includes('DE');
export const group = posGroup;
