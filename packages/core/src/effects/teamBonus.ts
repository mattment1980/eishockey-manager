/**
 * P-12 b4 Playoff-Prämie des Mannschaftsrats (R14): Höhe der Forderung, Zusage des Vereins, erwartete Kosten für den Finanzplan (K-22 L60).
 * Stellschrauben `EVT.PLAYOFF_BONUS` (config/events.ts).
 */
import type { Club, Player } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { boardCharacter, clamp, plannedEnd, revenueOf } from '../base/index.ts';

/** Faktor der Forderung: Erwartung nach Saisonziel × Wortführer (Ego, Ehrgeiz) */
export function bonusFactor(club: Club, leader?: Player, g: Club['seasonGoal'] = club.seasonGoal): number {
  const B = EVT.PLAYOFF_BONUS;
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

/**
 * Zusage der Vereinsführung (Matthias 13.12.2026): Die Finanzlage gibt den Rahmen (Sparstufe ab 2: ablehnen; Stufe 1 oder Hochrechnung unter der
 * Untergrenze: Gegenangebot; sonst zahlen), der Charakter des Vorstands verschiebt um eine Stufe. 0 = ablehnen, 1 = Gegenangebot, 2 = voll.
 */
export function bonusStance(club: Club): 0 | 1 | 2 {
  const L = club.lead;
  const i = !L ? 2 : L.stage >= 2 ? 0 : L.stage === 1 || plannedEnd(club) < L.lower ? 1 : 2;
  const risk = boardCharacter(club).risk;
  return clamp(i + (risk === 'bold' ? 1 : risk === 'careful' ? -1 : 0), 0, 2) as 0 | 1 | 2;
}

/** Chance je Runde: im Viertelfinale, Halbfinale, Finale zu stehen und den Titel zu holen */
export interface RoundChance { quarterfinal: number; semifinal: number; final: number; title: number }

/**
 * Kosten der Mannschaftsprämie bei Ziel `goal`, jede Runde mit ihrer Chance; Chance 1 = Kosten im Erfolgsfall (L60). Der Anteil folgt der Haltung des
 * Vereins; ist die Prämie der Saison `season` schon ausgehandelt, gilt sie.
 */
export function teamBonusCost(club: Club, goal: Club['seasonGoal'], ch: RoundChance, season?: number): number {
  const S = EVT.PLAYOFF_BONUS.SHARE;
  const share = S.Viertelfinale * ch.quarterfinal + S.Halbfinale * ch.semifinal + S.Finale * ch.final + S.title * ch.title;
  const deal = club.events.playoffBonus;
  const factor = deal && deal.season === season ? deal.factor : bonusFactor(club, undefined, goal) * [0, EVT.PLAYOFF_BONUS.COUNTER, 1][bonusStance(club)];
  return revenueOf(club) * share * factor;
}
