/**
 * Spiele nach der Hauptrunde im Finanzplan (K-22 L65): wie viele Heimspiele zu erwarten sind und was sie netto bringen.
 *  - Zahl: Chance je Runde beim Saisonziel × Spiele einer Serie nach dem Format der Liga
 *  - Ertrag: Tageskarten (Dauerkarten sind schon bezahlt) und Catering, abzüglich aller Spielkosten und der eigenen Auswärtsfahrten
 */
import type { Club, SeasonPlan, World } from '@ehm/schema';
import { FINE } from '../config/lead.ts';
import { PLAN } from '../config/economy.ts';
import { compOf, groupsOf, leagueOfClub } from '../base/index.ts';
import { seriesGames } from '../competition/index.ts';
import { type RoundChance } from '../effects/index.ts';
import { expectedPostGame } from '../arena/index.ts';
import { salesPerExtraGame } from '../business/index.ts';
import { arenaPerGame, gamedayCost, refereePerGame, securityCost, ticketFee, travelPerGame } from './costs.ts';

type Goal = NonNullable<Club['seasonGoal']>;

/** Chance, einen Rang-Wert aus einer Tabelle zu erreichen, als Mittel über die Ränge des Saisonziels */
export function goalChance(table: number[], goal: Goal): number {
  const R = PLAN.GOAL_RANKS, to = { title: R.title, semifinal: R.semifinal, quarterfinal: R.quarterfinal, prePlayoffs: R.prePlayoffs, survival: table.length }[goal];
  const from = { title: 0, semifinal: R.title, quarterfinal: R.semifinal, prePlayoffs: R.quarterfinal, survival: R.prePlayoffs }[goal];
  const xs = table.slice(from, to);
  return xs.reduce((t, v) => t + v, 0) / Math.max(1, xs.length);
}

const groupCount = (world: World, club: Club): number => { const comp = compOf(world, club.id); return comp ? groupsOf(comp).length : 1; };

/**
 * Chance beim Saisonziel, noch unter den letzten 8, 4 bzw. 2 Vereinen der eigenen Staffel zu sein. Zwischen 8 und 2 liegt eine Runde: gleiche
 * Siegchance je Runde
 */
function lastOf(goal: Goal): { of8: number; of4: number; of2: number } {
  const of8 = goalChance(FINE.PLAYOFF_CHANCE, goal), of2 = goalChance(FINE.FINAL_CHANCE, goal);
  return { of8, of4: Math.sqrt(of8 * of2), of2 };
}

/**
 * Chance je Playoff-Runde beim Saisonziel – eine Quelle für Sponsorenboni, Prämien und Heimspiele (L60, L65). Spielen zwei Staffeln um einen Titel,
 * gibt es ein Achtelfinale mehr: Unter den letzten 4 der Staffel heißt dann Viertelfinale, unter den letzten 2 Halbfinale.
 */
export function roundChance(world: World, club: Club, goal: Goal): RoundChance {
  const groups = groupCount(world, club), l = lastOf(goal), title = goalChance(FINE.TITLE_CHANCE, goal) / groups;
  return groups > 1 ? { quarterfinal: l.of4, semifinal: l.of2, final: l.of2 / groups, title } : { quarterfinal: l.of8, semifinal: l.of4, final: l.of2, title };
}

/** Erwartete Heimspiele einer Runde */
export interface PostRound { stage: 'prePlayoffs' | 'playoffs' | 'playdowns'; round: string; homes: number }

/** Heimspiele je Runde aus der Chance, dabei zu sein (`pre` = Pre-Playoffs, `down` = Playdowns) */
function roundsOf(world: World, club: Club, ch: { of16: number; quarterfinal: number; semifinal: number; final: number; pre: number; down: number }): PostRound[] {
  const f = leagueOfClub(world, club.id).format, half = (bestOf: number) => seriesGames(bestOf) / 2;
  const all: PostRound[] = [
    { stage: 'prePlayoffs', round: 'Pre-Playoffs', homes: f.prePlayoffs ? ch.pre * half(f.prePlayoffBestOf) : 0 },
    { stage: 'playoffs', round: 'Achtelfinale', homes: ch.of16 * half(f.crossFirstBestOf) },
    { stage: 'playoffs', round: 'Viertelfinale', homes: ch.quarterfinal * half(f.playoffBestOf) },
    { stage: 'playoffs', round: 'Halbfinale', homes: ch.semifinal * half(f.playoffBestOf) },
    { stage: 'playoffs', round: 'Finale', homes: ch.final * half(f.playoffBestOf) },
    // Zweite Runde nur für den Verlierer der ersten
    { stage: 'playdowns', round: 'Playdowns', homes: f.playdowns ? ch.down * 1.5 * half(f.playdownBestOf) : 0 },
  ];
  return all.filter((r) => r.homes > 0);
}

/** Erwartete Heimspiele nach der Hauptrunde beim Saisonziel */
export function expectedPostRounds(world: World, club: Club, goal: Goal): PostRound[] {
  const ch = roundChance(world, club, goal), of8 = lastOf(goal).of8, direct = Math.min(of8, goalChance(FINE.TOP6_CHANCE, goal));
  // In die Playoffs kommt, wer direkt qualifiziert ist oder die Pre-Playoffs gewinnt (Siegchance ½); wer beides verpasst, spielt Playdowns
  const pre = Math.min(1 - direct, 2 * (of8 - direct));
  return roundsOf(world, club, { of16: groupCount(world, club) > 1 ? of8 : 0, ...ch, pre, down: 1 - direct - pre });
}

/** Heimspiele nach der Hauptrunde, wenn der Verein die angenommene Runde sicher erreicht (Annahme des Managers) */
export function assumedPostRounds(world: World, club: Club, a: SeasonPlan['playoffs']): PostRound[] {
  const at = ['none', 'prePlayoffs', 'quarterfinal', 'semifinal', 'final'].indexOf(a), from = (i: number) => (at >= i ? 1 : 0);
  return roundsOf(world, club, { of16: groupCount(world, club) > 1 ? from(2) : 0, quarterfinal: from(2), semifinal: from(3), final: from(4), pre: at === 1 ? 1 : 0, down: at === 0 ? 1 : 0 });
}

export interface PostPlan {
  homes: number; tickets: number; cateringIncome: number; cateringCosts: number;
  /** Spielkosten je Posten; `travel` = die eigenen Auswärtsfahrten derselben Serien (ebenso viele wie Heimspiele) */
  arena: number; gameday: number; security: number; fees: number; referee: number; sales: number; travel: number;
  costs: number; net: number;
}

/** Einnahmen und Kosten der Spiele nach der Hauptrunde */
export function postPlan(world: World, club: Club, rounds: PostRound[]): PostPlan {
  const t = { homes: 0, tickets: 0, cateringIncome: 0, cateringCosts: 0, arena: 0, gameday: 0, security: 0, fees: 0, referee: 0, sales: 0, travel: 0 };
  for (const r of rounds) {
    const g = expectedPostGame(world, club, r.stage, r.round), risk = r.stage === 'playoffs', n = r.homes;
    t.homes += n; t.tickets += n * g.tickets; t.cateringIncome += n * g.cateringIncome; t.cateringCosts += n * g.cateringCosts;
    t.arena += n * arenaPerGame(world, club); t.gameday += n * gamedayCost(g.fans, risk, club); t.security += n * securityCost(club, g.fans, risk);
    t.fees += n * ticketFee(g.tickets); t.referee += n * refereePerGame(world, club.id); t.sales += n * salesPerExtraGame(club); t.travel += n * travelPerGame(world, club.id);
  }
  const costs = t.arena + t.gameday + t.security + t.fees + t.referee + t.sales + t.travel;
  return { ...t, costs, net: t.tickets + t.cateringIncome - t.cateringCosts - costs };
}
