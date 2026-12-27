/**
 * Vertragsauflösung gegen Abfindung und Notbremse der KI (W-10, 01.12.2026, Idee Matthias):
 * Zeigt die Hochrechnung deutlich ins Minus, löst ein KI-Verein während der Saison Verträge auf.
 * Abfindung = AI_MONEY.RELEASE_FEE × Restkosten des Vertrags; der Spieler ist danach vereinslos.
 */
import { revenueOf } from '../base/index.ts';
import { clubOf, contractedTo, contractSquadOf } from '../base/index.ts';
import type { Club, Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';

import { bookExpense } from '../base/index.ts';
import { seasonOutlook } from '../finance/index.ts';
import { payFactorOf } from '../base/index.ts';
import { overall } from '../base/index.ts';
import { fmtK } from '../base/index.ts';
import { contractCost, group, waiverEnded } from '../base/index.ts';
import { marketNews, refreshLineup } from '../market/index.ts';
import { probe } from '../base/index.ts';
import { payrollOf } from '../finance/index.ts';
import { noteLeaver } from '../lead/index.ts';

/** Restliche Monate des laufenden Vertrags (Gehalt wird monatlich gezahlt, Vertragsjahr August–Juli) */
export function monthsLeft(world: World, p: Player): number {
  if (!p.contract) return 0;
  const [y, m] = world.date.split('-').map(Number);
  const end = (p.contract.untilSeason + 1) * 12 + 7; // Juli nach der letzten Vertragssaison
  return Math.max(0, end - (y * 12 + m) + 1);
}

/** Restkosten eines Vertrags (Gehalt und Nebenleistungen): diese Saison zum heutigen Gehalt, danach ohne Gehaltsverzicht, denn der endet mit der Saison (B-49) */
export function restCost(world: World, p: Player): number {
  if (!p.contract) return 0;
  const months = monthsLeft(world, p), later = Math.min(months, 12 * Math.max(0, p.contract.untilSeason - world.season));
  return (contractCost(p.contract) * (months - later) + contractCost(waiverEnded(p.contract)) * later) / 12;
}

/** Abfindung bei Auflösung: Anteil der Restkosten */
export function releaseFee(world: World, p: Player): number {
  if (!p.contract) return 0;
  return Math.round(restCost(world, p) * AI_MONEY.RELEASE_FEE / 1000) * 1000;
}

/** Vertrag auflösen: Abfindung buchen, Spieler wird vereinslos, Aufstellung nachziehen */
/** Vertrag auflösen; `share` = Anteil der Abfindung (P-12: Wechselwunsch – er verzichtet auf einen Teil) */
export function releasePlayer(world: World, clubId: string, playerId: string, share = 1): World {
  const p = world.players.find((x) => x.id === playerId);
  if (!p || !contractedTo(p, clubId)) return world;
  const fee = Math.round(releaseFee(world, p) * share);
  let w = bookExpense(noteLeaver(world, clubId, p), clubId, 'salaries', fee, 'release');
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null } : x)) };
  return refreshLineup(w, clubId);
}

/** Monatlich während der Saison: KI-Vereine mit Hochrechnung unter −CUT_FROM × Umsatz (P-06) lösen Verträge auf. */
export function aiCostCuts(world: World): World {
  // P-09 E10: Routine-Auflösungen entfallen; in der Notlage (Stufe 3) gilt der Notausgang (club/leadEscalation.ts)
  return world;
  const [, m] = world.date.split('-').map(Number);
  // September bis Februar; P-08: ganzjährig, wenn die Gehälter über dem Gehaltsrahmen liegen (sonst lässt sich das Personal nicht anpassen)
  const season = m >= 9 || m <= 2;
  let w = world;
  for (const club0 of world.clubs) {
    if (club0.controller.type !== 'ai' || !club0.matchplan) continue;
    const over = (x: World) => { const pr = payrollOf(x, club0.id); return pr.players + pr.perks + pr.staff > club0.finances.salaryBudget; };
    if (!season && !over(w)) continue;
    let club: Club = clubOf(w, club0.id)!;
    // P-08 (Matthias 07.12.2026, Ausgabenmanagement): Gehälter über dem Rahmen → abgeben, bis der Rahmen wieder passt (auch ohne Schieflage)
    for (let k = 0; k < AI_MONEY.CUT_MAX; k++) {
      const outlook = seasonOutlook(w, club);
      if (outlook >= -revenueOf(club) * AI_MONEY.CUT_FROM && !over(w)) break;
      const roster = contractSquadOf(w, club.id);
      // Mindestbesetzung zählt nur, wer verfügbar ist – abgegebene Förderspieler nicht (K-18 2g)
      const count = (g: 'F' | 'D' | 'G') => roster.filter((p) => group(p.position) === g && !p.loan).length;
      const pf = payFactorOf(w, club.id);
      // schlechtestes Preis-Leistungs-Verhältnis zuerst; nur wer über der Mindestbesetzung liegt und Ersparnis bringt
      const pick = roster
        .filter((p) => count(group(p.position)) > AI_MONEY.CUT_KEEP[group(p.position)] && !p.nextContract)
        .map((p) => ({ p, saving: restCost(w, p) - releaseFee(w, p), value: overall(p) - p.contract!.salary / (AI_MONEY.VALUE_EURO * pf) }))
        .filter((x) => x.saving > 0)
        .sort((a, b) => a.value - b.value)[0];
      if (!pick) break;
      const fee = releaseFee(w, pick.p);
      probe({ kind: 'release', club: club.id, option: 'Kostengründe', chosen: true, value: pick.saving, cost: fee, ref: pick.p.id });
      w = releasePlayer(w, club.id, pick.p.id);
      w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'info', mine: false, topic: 'market.league', text: `${club.name} löst aus Kostengründen den Vertrag mit ${pick.p.firstName} ${pick.p.lastName} auf (Abfindung ${fmtK(fee)}).` }) };
      club = clubOf(w, club.id)!;
    }
  }
  return w;
}

