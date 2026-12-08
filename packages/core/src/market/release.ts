/**
 * Vertragsauflösung gegen Abfindung und Notbremse der KI (W-10, 01.12.2026, Idee Matthias):
 * Zeigt die Hochrechnung deutlich ins Minus, löst ein KI-Verein während der Saison Verträge auf.
 * Abfindung = AI_MONEY.RELEASE_FEE × Restkosten des Vertrags; der Spieler ist danach vereinslos.
 */
import { revenueOf } from '../ledger.ts';
import { clubOf, rosterOf } from '../update.ts';
import type { Club, Player, World } from '@ehm/schema';
import { P09 } from '../config/p09.ts';
import { AI_MONEY } from '../config/economy.ts';
import { TARGET } from '../config/market.ts';
import { bookExpense } from '../ledger.ts';
import { seasonOutlook } from '../budget.ts';
import { payrollOf } from '../economy.ts';
import { payFactorOf } from '../leagues.ts';
import { overall } from '../ratings.ts';
import { fmtK } from '../format.ts';
import { contractCost, group } from './labels.ts';
import { marketNews, refreshLineup } from './offers.ts';

/** Restliche Monate des laufenden Vertrags (Gehalt wird monatlich gezahlt, Vertragsjahr August–Juli) */
export function monthsLeft(world: World, p: Player): number {
  if (!p.contract) return 0;
  const [y, m] = world.date.split('-').map(Number);
  const end = (p.contract.untilSeason + 1) * 12 + 7; // Juli nach der letzten Vertragssaison
  return Math.max(0, end - (y * 12 + m) + 1);
}

/** Abfindung bei Auflösung: Anteil der Restkosten (Gehalt + Nebenleistungen) */
export function releaseFee(world: World, p: Player): number {
  if (!p.contract) return 0;
  return Math.round((contractCost(p.contract) / 12) * monthsLeft(world, p) * AI_MONEY.RELEASE_FEE / 1000) * 1000;
}

/** Vertrag auflösen: Abfindung buchen, Spieler wird vereinslos, Aufstellung nachziehen */
export function releasePlayer(world: World, clubId: string, playerId: string): World {
  const p = world.players.find((x) => x.id === playerId);
  if (!p || p.contract?.clubId !== clubId) return world;
  const fee = releaseFee(world, p);
  let w = bookExpense(world, clubId, 'salaries', fee, 'release');
  w = { ...w, players: w.players.map((x) => (x.id === playerId ? { ...x, contract: null } : x)) };
  return refreshLineup(w, clubId);
}

/** Monatlich während der Saison: KI-Vereine mit Hochrechnung unter −CUT_FROM × Umsatz (P-06) lösen Verträge auf. */
export function aiCostCuts(world: World): World {
  // P-09 E10: Routine-Auflösungen entfallen; in der Notlage (Stufe 3) gilt der Notausgang (lead/escalation.ts)
  if (P09.B2) return world;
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
      const roster = rosterOf(w, club.id);
      const count = (g: 'F' | 'D' | 'G') => roster.filter((p) => group(p.position) === g).length;
      const pf = payFactorOf(w, club.id);
      // schlechtestes Preis-Leistungs-Verhältnis zuerst; nur wer über der Mindestbesetzung liegt und Ersparnis bringt
      const pick = roster
        .filter((p) => count(group(p.position)) > AI_MONEY.CUT_KEEP[group(p.position)] && !p.nextContract)
        .map((p) => ({ p, saving: (contractCost(p.contract!) / 12) * monthsLeft(w, p) - releaseFee(w, p), value: overall(p) - p.contract!.salary / (4000 * pf) }))
        .filter((x) => x.saving > 0)
        .sort((a, b) => a.value - b.value)[0];
      if (!pick) break;
      const fee = releaseFee(w, pick.p);
      w = releasePlayer(w, club.id, pick.p.id);
      w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'info', mine: false, topic: 'market.league', text: `${club.name} löst aus Kostengründen den Vertrag mit ${pick.p.firstName} ${pick.p.lastName} auf (Abfindung ${fmtK(fee)}).` }) };
      club = clubOf(w, club.id)!;
    }
  }
  return w;
}

/**
 * Kader über ROSTER_CAP (nach einem Tausch, W-13): KI löst den Schwächsten einer Positionsgruppe über ihrem Ziel auf,
 * gegen Abfindung. Spieler mit neuem Vertrag woanders zählen nicht (gehen ohnehin).
 */
export function aiRosterTrim(world: World): World {
  let w = world;
  for (const club of world.clubs) {
    if (club.controller.type !== 'ai' || !club.matchplan) continue;
    for (let k = 0; k < 3; k++) {
      const roster = w.players.filter((p) => p.contract?.clubId === club.id && !(p.nextContract && p.nextContract.clubId !== club.id));
      if (roster.length <= AI_MONEY.ROSTER_CAP) break;
      const count = (g: 'F' | 'D' | 'G') => roster.filter((p) => group(p.position) === g).length;
      const pick = roster.filter((p) => count(group(p.position)) > TARGET[group(p.position)]).sort((a, b) => overall(a) - overall(b))[0];
      if (!pick) break;
      const fee = releaseFee(w, pick);
      w = releasePlayer(w, club.id, pick.id);
      w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'info', mine: false, topic: 'market.league', text: `${club.name} trennt sich nach einer Verpflichtung von ${pick.firstName} ${pick.lastName} (Abfindung ${fmtK(fee)}).` }) };
    }
  }
  return w;
}
