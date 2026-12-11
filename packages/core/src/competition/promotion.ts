/**
 * M-06: Aufsteiger wachsen stufenweise in die Einnahmen der neuen Liga hinein (Sponsoren-Ligabasis, Medien).
 * Erkennung über das Saisonarchiv: die letzten Saisons des Vereins in einer tieferen Liga. Stellschraube: config/economy.ts PROMOTION.
 */
import type { World } from '@ehm/schema';
import { PROMOTION } from '../config/economy.ts';
import { leagueOfClub } from '../base/leagues.ts';

/** Stufe nach einem Aufstieg: Ebene der Herkunftsliga und Anteil des Sprungs (1 = voll in der neuen Liga) */
export function promotionPhase(world: World, clubId: string): { fromLevel: number; share: number } | null {
  const cur = leagueOfClub(world, clubId);
  const levelOf = (id: string) => world.leagues.find((l) => l.id === id)?.level ?? cur.level;
  const seasons = world.archive.filter((a) => a.table.some((r) => r.clubId === clubId)).sort((a, b) => b.season - a.season);
  const k = seasons.findIndex((a) => a.leagueId !== cur.id);
  if (k < 0 || k >= PROMOTION.PHASE.length) return null;
  // nur zusammenhängende Saisons in der aktuellen Liga zählen (kein Loch im Archiv)
  if (k > 0 && seasons[0].season - seasons[k].season !== k) return null;
  const fromLevel = levelOf(seasons[k].leagueId);
  if (fromLevel <= cur.level) return null;
  return { fromLevel, share: PROMOTION.PHASE[k] };
}

/** Wert einer Liga-Größe für den Verein, stufenweise nach einem Aufstieg */
export function phasedByLevel(world: World, clubId: string, byLevel: (level: number) => number): number {
  const now = byLevel(leagueOfClub(world, clubId).level);
  const ph = promotionPhase(world, clubId);
  if (!ph) return now;
  const from = byLevel(ph.fromLevel);
  return from + (now - from) * ph.share;
}
