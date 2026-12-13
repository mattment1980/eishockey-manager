/**
 * P-12 b4 Playoff-Prämie des Mannschaftsrats (R14): Höhe der Forderung. Stellschrauben `EVT.PLAYOFF_BONUS` (config/events.ts).
 */
import type { Club, Player } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { clamp, revenueOf } from '../base/index.ts';

/** Faktor der Forderung: Erwartung nach Saisonziel × Wortführer (Ego, Ehrgeiz) */
export function bonusFactor(club: Club, leader?: Player): number {
  const B = EVT.PLAYOFF_BONUS;
  const g = club.seasonGoal;
  const expect = g === 'title' || g === 'semifinal' ? B.FAVORITE : g === 'quarterfinal' ? 1 : B.UNDERDOG;
  const pushy = leader ? clamp((leader.psyche.ego + leader.psyche.ambition - 200) / 200, -1, 1) : 0;
  return expect * (1 + B.LEADER * pushy);
}

/** Forderung bis zum Titel (€): Umsatz der Vorsaison × Summe der Anteile × Faktor */
export function bonusMax(club: Club, leader?: Player): number {
  const total = Object.values(EVT.PLAYOFF_BONUS.SHARE).reduce((a, b) => a + b, 0);
  return Math.round((revenueOf(club) * total * bonusFactor(club, leader)) / 10_000) * 10_000;
}

/** Auszahlung am Saisonende: Anteile der erreichten Runden (Titel extra) × Umsatz × vereinbarter Faktor */
export function bonusPayout(club: Club, season: number, rounds: string[], champion: boolean): number {
  const pb = club.events.playoffBonus;
  if (!pb || pb.season !== season) return 0;
  const S = EVT.PLAYOFF_BONUS.SHARE;
  const share = rounds.reduce((s, r) => s + (S[r] ?? 0), 0) + (champion ? S.title : 0);
  return Math.round((revenueOf(club) * share * pb.factor) / 1000) * 1000;
}
