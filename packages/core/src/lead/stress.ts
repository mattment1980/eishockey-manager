/**
 * P-09 Baustein 2 (E7, E24, E32, E40a/c, E41, E45a/d, E48): Stresstest der Vereinsführung zur Sommerplanung.
 *
 * - Erwarteter Fall: die treffgenaue Planung (K-13), keine eingebaute Vorsicht.
 * - Schlechter Fall der Saison (`seasonRisk`): Zuschauer vorsichtig (nur Plätze ohne Dauerkarte, E48), keine Playoffs, höhere Prämien,
 *   freie Sponsorenflächen schlechter vergeben. Beim Mäzen-Club mindert der erbittbare Betrag bei gesenkter Stimmung den Fall (E3, E40g).
 * - Strukturrisiken der 2–3-Jahres-Planung (`structRisk`): Abstieg (nur bei Saisonziel Klassenerhalt), auslaufende Sponsoren abzüglich
 *   eines vorsichtig angesetzten Ersatzes (E45a), Mäzen-Ausstieg bei schlechter Stimmung.
 * - Korridor: Boden des schlechten Falls `floor` = −Anteil der Kreditlinie nach Risikofreude (vorsichtig 0, E32); Untergrenze
 *   `lower` = max(0, floor + seasonRisk) – der erwartete Fall muss dort enden, damit der schlechte Fall nicht unter den Boden fällt;
 *   Obergrenze `upper` = lower + structRisk (Ziel-Polster, E40a).
 * Reine Rechnung ohne Zustand; die Saisonplanung (`economy.ts beginSeasonFinances`) legt das Ergebnis am Verein ab (`club.lead`).
 */
import type { Club, World } from '@ehm/schema';
import { LEAD } from '../config/lead.ts';
import { DEBT } from '../config/economy.ts';
import { revenueOf } from '../base/index.ts';
import { leagueOfClub } from '../base/index.ts';
import { patronLimits } from './backers.ts';
import { hasPatron } from '../base/index.ts';
import { stance } from '../base/index.ts';

export interface StressInput {
  /** erwartete Einnahmen der Saison nach Art (aus `expectedIncome`) */
  inc: { sponsors: number; matchday: number; playoffs: number; backer: number; total: number };
  /** erwartete Erlöse freier Sponsorenflächen (Teil von `inc.sponsors`) */
  freeSlots: number;
  /** Spielergehälter der Saison (Jahressumme) */
  players: number;
  goal: Club['seasonGoal'];
}

export interface Stress { seasonRisk: number; structRisk: number; floor: number; lower: number; upper: number; holderShare: number; creditLine: number }

export const creditLineOf = (club: Club) => Math.round(revenueOf(club) * DEBT.CREDIT_LINE[club.profile]);

/** Anteil der Ticketerlöse aus Dauerkarten (Vorsaison bzw. bereits verkaufte Karten) – dieses Geld ist im August sicher (E48) */
export function holderShare(club: Club): number {
  const st = club.stadium.seasonTickets;
  const last = club.finances.history?.at(-1)?.items.tickets ?? 0;
  const tickets = Math.max(1, last > 0 ? last : club.finances.ledger.reduce((t, m) => t + Math.max(0, m.items.tickets ?? 0), 0));
  return st.revenue > 0 ? Math.min(0.9, st.revenue / tickets) : 0;
}

/** Strukturrisiken der Mehrjahresplanung (Obergrenze) */
export function structuralRisk(world: World, club: Club, goal: Club['seasonGoal']): number {
  let r = 0;
  const lg = leagueOfClub(world, club.id);
  const lower = world.leagues.filter((l) => l.level > lg.level && l.playable).sort((a, b) => a.level - b.level)[0];
  if (goal === 'survival' && lower) r += revenueOf(club) * Math.max(0, 1 - (lower.budgetFactor ?? 1) / Math.max(0.01, lg.budgetFactor ?? 1)) * LEAD.RELEGATION_SHARE;
  for (const d of club.sponsors.deals) if (d.untilSeason === world.season) r += d.base * (1 - LEAD.SPONSOR_REPLACE_BAD);
  if (hasPatron(club) && club.backer.mood < LEAD.PATRON_RISK_MOOD) r += club.backer.grant;
  return Math.round(r);
}

export function stressTest(world: World, club: Club, x: StressInput): Stress {
  const hs = holderShare(club);
  let season = x.inc.matchday * LEAD.ATT_DOWN * (1 - hs) + x.inc.playoffs * LEAD.PLAYOFFS_LOST + x.players * LEAD.BONUS_EXTRA + x.freeSlots * LEAD.FREE_SLOTS_DOWN;
  // E3/E40g: Vermögen des Mäzens als echtes Geld – im schlechten Fall der erbittbare Betrag bei gesenkter Stimmung (halb)
  if (hasPatron(club)) season = Math.max(0, season - patronLimits(world, club).free * 0.5);
  const cl = creditLineOf(club);
  const floor = -Math.round(cl * stance(club).floorShare);
  const seasonRisk = Math.round(season);
  const structRisk = structuralRisk(world, club, x.goal);
  const lower = Math.max(0, floor + seasonRisk);
  return { seasonRisk, structRisk, floor, lower, upper: lower + structRisk, holderShare: hs, creditLine: cl };
}

/**
 * Konto, das am Saisonende mindestens stehen soll: die Untergrenze, nach einem Minus auch der Tilgungspfad. Frei für Ausgaben in der Saison ist nur, was
 * der Plan darüber erwartet – sonst gäbe ein Verein die gesparte Rate samt Zusatztilgung gleich wieder aus (A-124, A-149)
 */
export const planFloor = (lead: NonNullable<Club['lead']>): number => Math.max(lead.lower, (lead.path ?? 0) + (lead.paydown ?? 0));

/** E30: neu gegründeter Verein – bei der ersten Sommerplanung bekommt er ein Startpolster in Höhe seines Korridors (Untergrenze) */
export const newcomerLead = (season: number): NonNullable<Club['lead']> => ({
  season, lower: 0, upper: 0, floor: 0, seasonRisk: 0, structRisk: 0, path: null, planEnd: 0, oneOff: 0, stage: 0, stageSince: null,
  goalFinal: false, goalShift: 0, guide: { horizon: 1, pay: 0, hedge: 1 }, task: null, claim: null, gapYears: 0, lowMonths: 0, dates: null, requests: 0, approved: 0, newcomer: true,
});
