/**
 * Vertragsauflösung gegen Abfindung und Notbremse der KI (W-10, 01.12.2026, Idee Matthias):
 * Zeigt die Hochrechnung deutlich ins Minus, löst ein KI-Verein während der Saison Verträge auf.
 * Abfindung = AI_MONEY.RELEASE_FEE × Restkosten des Vertrags; der Spieler ist danach vereinslos.
 */
import { contractedTo, leavesAfter } from '../base/index.ts';
import type { Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';

import { bookExpense } from '../base/index.ts';
import { contractCost, waiverEnded } from '../base/index.ts';
import { refreshLineup } from '../market/index.ts';
import { noteLeaver } from '../lead/index.ts';

/** Restliche Monate des laufenden Vertrags (Gehalt wird monatlich gezahlt, Vertragsjahr August–Juli) */
export function monthsLeft(world: World, p: Player): number {
  if (!p.contract) return 0;
  const [y, m] = world.date.split('-').map(Number);
  const end = ((leavesAfter(world, p) ? world.season : p.contract.untilSeason) + 1) * 12 + 7; // Juli nach der letzten Saison, die er spielt
  return Math.max(0, end - (y * 12 + m) + 1);
}

/** Restkosten eines Vertrags (Gehalt und Nebenleistungen): diese Saison zum heutigen Gehalt, danach ohne Gehaltsverzicht, denn der endet mit der Saison (B-49) */
export function restCost(world: World, p: Player): number {
  if (!p.contract) return 0;
  const months = monthsLeft(world, p), later = leavesAfter(world, p) ? 0 : Math.min(months, 12 * Math.max(0, p.contract.untilSeason - world.season));
  return (contractCost(p.contract) * (months - later) + contractCost(waiverEnded(p.contract)) * later) / 12;
}

/** Abfindung bei Auflösung: Anteil der Restkosten */
export function releaseFee(world: World, p: Player): number {
  if (!p.contract) return 0;
  return Math.round(restCost(world, p) * AI_MONEY.RELEASE_FEE / 1000) * 1000;
}

/**
 * Vertrag auflösen: Abfindung buchen, Spieler wird vereinslos, Aufstellung nachziehen. Hat er beim selben Verein schon für die nächste Saison verlängert,
 * endet auch dieser Vertrag, sonst wäre er im August zurück (B-70). `share` = Anteil der Abfindung (P-12: Wechselwunsch – er verzichtet auf einen Teil)
 */
export function releasePlayer(world: World, clubId: string, playerId: string, share = 1): World {
  const p = world.players.find((x) => x.id === playerId);
  if (!p || !contractedTo(p, clubId)) return world;
  const fee = Math.round(releaseFee(world, p) * share);
  let w = bookExpense(noteLeaver(world, clubId, p), clubId, 'salaries', fee, 'release');
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null, nextContract: x.nextContract?.clubId === clubId ? null : x.nextContract } : x)) };
  return refreshLineup(w, clubId);
}

