/**
 * Förderlizenz in der Entwicklung (K-18 Stufe 2, 3a, Befund B11) – Blattdatei (nur Liga-Helfer): Eiszeit zählt über beide Vereine,
 * die Saisonbewertung nimmt Trainer und Stärkegrenze des Vereins, bei dem der Spieler mehr Spiele hatte.
 */
import type { Player, World } from '@ehm/schema';
import { K18, k18 } from './config/k18.ts';
import { compOf } from './leagues.ts';
import { contractedTo } from './update.ts';

/** Partner, bei dem der Spieler in der laufenden Saison per Förderlizenz gespielt hat (sonst null) */
export const loanPartnerThisSeason = (world: World, p: Pick<Player, 'loanedTo'>): string | null =>
  (k18('COOP') && p.loanedTo && p.loanedTo.season === world.season ? p.loanedTo.clubId : null);

/** Spiele (Hauptrunde und Playoffs) eines Spielers im Wettbewerb eines Vereins */
export function gamesAt(world: World, p: Pick<Player, 'id'>, clubId: string): number {
  const c = compOf(world, clubId);
  return (c?.stats.regular[p.id]?.gp ?? 0) + (c?.stats.post[p.id]?.gp ?? 0);
}

/** Verein, bei dem der Spieler in dieser Saison mehr Spiele hatte (ohne Förderlizenz: der Vertragsverein) */
export function seasonClubOf(world: World, p: Pick<Player, 'id' | 'contract' | 'loanedTo'>): string | undefined {
  const home = p.contract?.clubId, part = loanPartnerThisSeason(world, p);
  if (!home || !part) return home;
  return gamesAt(world, p, part) > gamesAt(world, p, home) ? part : home;
}

/** Gehaltsanteil, den `clubId` für einen Spieler mit Förderlizenz trägt: Partner die Hälfte, Stammverein den Rest (Entscheidung 10.12.) */
export function loanSalaryShare(p: Pick<Player, 'contract' | 'loan'>, clubId: string): number {
  if (!p.contract || !p.loan) return 0;
  return p.loan.clubId === clubId ? K18.COOP_SALARY_SHARE : contractedTo(p, clubId) ? 1 - K18.COOP_SALARY_SHARE : 0;
}
