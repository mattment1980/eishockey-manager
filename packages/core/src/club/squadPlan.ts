/**
 * Kaderplanung (K-14 E1, K-22 L40): Die Vereinsführung (`clubPlan.ts`) nennt die nötige Stärke und den Höchstbetrag für Abfindungen. Die Kaderplanung
 * macht daraus den Platzplan, wählt die Spieler, die ersetzt werden sollen, und meldet zurück, ob die Stärke erreichbar ist und was das kostet.
 * Sie sieht kein Konto und entscheidet nicht über die Höhe des Geldes. Reine Rechnung; ausgeführt wird der Plan in `planMarket.ts`.
 */
import type { Club, PlanSlot, Player, Terms, World } from '@ehm/schema';
import { AI_MONEY, COSTS } from '../config/economy.ts';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { clubOf, contractedTo, homeNation, loanSalaryShare, nextSeasonContract, playerIndex, positionsOn, rulesOfFor } from '../base/index.ts';
import { assignSlots, balanceSlots, emptySlots, leagueBest, marketSupply, markSwaps, seatStrength, seatSupply, slotCost } from '../lead/index.ts';
import { successBonusValue, youngNeed } from '../market/index.ts';
import { endContractFee } from './endContract.ts';
import { fillers } from './replaceYouth.ts';

/** Erwartete Kosten der Final- und Meisterprämie als Gehalt gerechnet (auf Prämien fallen keine Sozialabgaben an), mit der Chance, sie zu zahlen (L62) */
export const bonusCost = (world: World, clubId: string, bonus: Terms['bonus']): number =>
  Math.round(successBonusValue(world, clubId, { final: bonus.final, title: bonus.title }, 1) / (1 + COSTS.SOCIAL));

/**
 * Verträge, die in der geplanten Saison laufen, mit Gehalt und erwarteter Final- und Meisterprämie – nach feststehendem Auf- oder Abstieg nur, wer laut Klausel bleibt, mit dem dann gültigen Gehalt.
 * Jugendspieler, die nur eine Lücke füllen, zählen nicht: Ihr Platz ist offen (A-100)
 */
export function signedFor(world: World, clubId: string, season: number): { p: Player; salary: number }[] {
  const out: { p: Player; salary: number }[] = [];
  const club = season === world.season ? clubOf(world, clubId) : undefined, open = new Set(club ? fillers(world, club).map((p) => p.id) : []);
  for (const p of world.players) {
    if (p.youth || open.has(p.id)) continue;
    const c = season === world.season ? p.contract : nextSeasonContract(world, p);
    // Förderlizenz in der laufenden Saison (O-111): Der Platz gehört dem Verein, für den er spielt, das Gehalt teilen sich beide
    if (season === world.season && p.loan && p.contract) { if (p.loan.clubId === clubId) out.push({ p, salary: Math.round(p.contract.salary * loanSalaryShare(p, clubId)) }); continue; }
    if (c?.clubId === clubId && c.untilSeason >= season) out.push({ p, salary: c.salary + bonusCost(world, clubId, c.bonus) });
  }
  return out;
}

/** Gehaltsanteile für abgegebene Förderspieler: kosten Geld, belegen aber keinen Platz (O-111) */
export const loanedPay = (world: World, clubId: string, season: number): number =>
  season !== world.season ? 0 : world.players.reduce((t, p) => t + (p.loan && contractedTo(p, clubId) ? Math.round(p.contract.salary * loanSalaryShare(p, clubId)) : 0), 0);

/** Vorgabe der Vereinsführung: nötige Stärke, sparsam planen (offene Plätze nicht stärker als nötig), Höchstbetrag für Abfindungen */
export interface SquadOrder { strength: number; save: boolean; severance: number }
/** Antwort: Platzplan, Gehälter über den Plan hinaus, Stärke erreichbar?, muss ein offener Platz weit über seine Reihe hinaus?, Spieler zum Ersetzen */
export interface SquadReport { slots: PlanSlot[]; extra: number; reach: boolean; strained: boolean; out: Player[] }

/**
 * Platzplaner eines Vereins für eine Saison; `world0` = heutige Welt (Verträge), `world` = Welt mit den Ligen der geplanten Saison. `real`: Offene Plätze
 * nur mit Spielern, die wirklich zu haben sind (ab der Saisonbilanz, L52); sonst begrenzt sie der stärkste Spieler der Liga
 */
export function squadPlanner(world0: World, world: World, club: Club, season: number, leagueIds: string[], real: boolean): (o: SquadOrder) => SquadReport {
  const best = real ? (positionsOn() ? seatSupply : marketSupply)(world0, season) : leagueBest(world, leagueIds);
  // mit `world0`: Dort steht noch die alte Liga, sonst griffe keine Klausel
  const signed = signedFor(world0, club.id, season), away = loanedPay(world0, club.id, season);
  const mine = new Map(signed.map((x) => [x.p.id, x.p])), rating = (id: string, pos: string) => { const p = mine.get(id); return p ? seatStrength(p, pos) : 0; };
  const seats = club.plan?.season === season ? club.plan.seats : undefined;
  // Austausch (L30, L36): nur zum Saisonende; ein Tausch lohnt sich, wenn der stärkste Spieler, der noch zum Platz passt (Soll + RANGE), klar besser ist
  const maySwap = season > world0.season, byId = playerIndex(world0), rules = rulesOfFor(world0, club.id, season), gain = AI_MONEY.UPGRADE_MARGIN / 10 - SP.RANGE;
  const level = world.leagues.find((l) => l.id === club.leagueId)?.level ?? 9, nation = homeNation(world0, club.id);
  const youngOpen = (ps: Player[]) => youngNeed(ps, rules.young, level, season, nation).open;
  return ({ strength, save, severance }) => {
    const empty = emptySlots(world, club, strength), out: Player[] = [];
    let squad = signed, left = severance;
    const run = () => {
      const a = assignSlots(empty, squad, seats);
      return { extra: a.extra + away, base: a.slots, ...balanceSlots(world, a.slots, strength, rating, best, save) };
    };
    let r = run();
    // Austauschen, bis die Stärke erreichbar ist und kein offener Platz weit über seine Reihe hinaus muss
    const strained = () => !r.reach || r.slots.some((s, i) => !s.playerId && s.q > r.base[i].q + SP.RANGE);
    while (maySwap && left > 0 && strained()) {
      const ps = squad.map((x) => x.p);
      const pick = r.base.flatMap((s) => {
        const p = s.playerId ? byId.get(s.playerId) : undefined;
        if (!p || !contractedTo(p, club.id) || p.nextContract || s.q - rating(p.id, s.pos) < gain) return [];
        const fee = endContractFee(world0, p);
        if (fee > left || youngOpen(ps.filter((x) => x.id !== p.id)) > youngOpen(ps)) return [];
        return [{ p, fee, gap: s.q - rating(p.id, s.pos) }];
      }).sort((a, b) => b.gap - a.gap)[0];
      if (!pick) break;
      left -= pick.fee; out.push(pick.p); squad = squad.filter((x) => x.p.id !== pick.p.id);
      r = run();
    }
    return { extra: r.extra, reach: r.reach, strained: strained(), slots: markSwaps(r.slots, out), out };
  };
}

/**
 * Maximum aus dem Geld (K-22 L45): die höchste Stärke ab `from`, die mit `players` (Gehälter, Mitte der Spannen) bezahlbar und am Markt zu haben ist.
 * Ein voller Kader begrenzt nur, wenn kein Austausch bezahlbar ist. null = schon `from` passt nicht.
 */
export function maxSquad(plan: (o: SquadOrder) => SquadReport, from: number, players: number, severance: number): { strength: number; report: SquadReport } | null {
  const at = (strength: number) => {
    const report = plan({ strength, save: true, severance });
    return report.reach && !report.strained && slotCost(report.slots, 'mid') + report.extra <= players ? { strength, report } : null;
  };
  let best = at(from);
  if (!best) return null;
  for (let lo = from, hi = from + SP.LIFT_MAX; hi - lo > SP.LIFT_STEP;) {
    const mid = (lo + hi) / 2, x = at(mid);
    if (x) { best = x; lo = mid; } else hi = mid;
  }
  return best;
}
