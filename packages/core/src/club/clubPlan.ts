/**
 * Finanz- und Kaderplan eines Vereins (K-22 Schritt 2): stimmt Geldplan und Platzplan ab.
 *  1. Wunschziel aus Anspruch und letzter Platzierung (L10)
 *  2. Geldplan zum Ziel, Platzplan zur nötigen Stärke, laufende Verträge anrechnen
 *  3. Können die offenen Plätze die nötige Stärke nicht mehr herstellen oder reicht das Geld nicht für alle „von“-Werte: erst offene Plätze schwächer planen, soweit der Bestand das trägt, dann zusätzliches Personal streichen, dann das Ziel um eine Stufe senken
 *  4. Trägt das Geld auch die Mitte der Spannen des nächsthöheren Ziels: eine Stufe mehr (L16)
 * Reine Rechnung; ausgeführt wird der Plan am Markt und bei den Investitionen.
 */
import type { Club, ClubPlan, PlanSlot, Player, World } from '@ehm/schema';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { clubOf, contractedTo, nextLeagueOf, overall } from '../base/index.ts';
import { moneyPlan, type MoneyPlan } from '../finance/index.ts';
import { type Goal, assignSlots, balanceSlots, bestRanks, emptySlots, initialClaims, leagueBest, leagueStrengths, shiftGoal, slotCost, strengthForGoal, wishGoal } from '../lead/index.ts';

/** Welt mit den Ligen der kommenden Saison (nach Saisonende bekannt); sonst unverändert */
export function nextLeagueWorld(world: World): World {
  return { ...world, clubs: world.clubs.map((c) => { const id = c.matchplan ? nextLeagueOf(world, c.id).id : c.leagueId; return id === c.leagueId ? c : { ...c, leagueId: id }; }) };
}

/** Verträge, die in der geplanten Saison laufen */
export function signedFor(world: World, clubId: string, season: number): { p: Player; salary: number }[] {
  const out: { p: Player; salary: number }[] = [];
  for (const p of world.players) {
    if (p.youth) continue;
    const stays = contractedTo(p, clubId) && p.contract.untilSeason >= season;
    if (season === world.season || !p.nextContract) { if (stays) out.push({ p, salary: p.contract!.salary }); continue; }
    const { clubId: to, salary } = p.nextContract;
    if (to === clubId) out.push({ p, salary });
  }
  return out;
}

/** Platz in der eigenen Liga nach Anspruch: Rang in der Pyramide minus Vereine höherer Ligen, bei mehreren Staffeln geteilt */
function claimPlace(world: World, club: Club): number | null {
  const claim = club.lead?.claim ?? initialClaims(world).get(club.id);
  if (claim == null) return null;
  const lv = (id: string) => world.leagues.find((l) => l.id === id)?.level ?? 9;
  const own = lv(club.leagueId);
  const higher = world.clubs.filter((c) => c.matchplan && lv(c.leagueId) < own).length;
  const groups = world.leagues.filter((l) => l.playable && l.level === own).length;
  return Math.ceil((claim - higher) / Math.max(1, groups));
}

/** Letzte Platzierung: Vorsaison der eigenen Liga aus dem Archiv, sonst Stärkerang (neue Welt, Liga gewechselt) */
function lastPlace(world: World, club: Club, ended: boolean): number {
  const season = ended ? world.season : world.season - 1;
  const a = [...world.archive].reverse().find((x) => x.season === season && x.leagueId === club.leagueId);
  const i = a ? (a.finalStandings ?? a.table.map((r) => r.clubId)).indexOf(club.id) : -1;
  return i >= 0 ? i + 1 : bestRanks(world, world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId)).get(club.id) ?? 99;
}

type Draft = { goal: Goal; strength: number; m: MoneyPlan; slots: PlanSlot[]; extra: number; reach: boolean; dropStaff: boolean };

/**
 * Plan für `season` rechnen. `phase` 1 = laufende Saison noch offen, 2 und 3 = Ergebnis bekannt. `strengths` = Stärken der Liga (für mehrere
 * Vereine einmal rechnen).
 */
export function planClub(world0: World, clubId: string, phase: 1 | 2 | 3, season: number, strengths?: number[]): ClubPlan {
  const next = season > world0.season;
  const world = next && phase > 1 ? nextLeagueWorld(world0) : world0;
  const club = clubOf(world, clubId)!;
  const mates = world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId).map((c) => c.id);
  const S = strengths ?? leagueStrengths(world, mates);
  const best = leagueBest(world, mates);
  const signed = signedFor(world, clubId, season);
  const rating = new Map(signed.map((x) => [x.p.id, overall(x.p) / 10]));
  const balance = phase === 1 ? club.lead?.planEnd ?? club.finances.balance : club.finances.balance;
  const open = phase === 1 ? club.lead?.seasonRisk ?? 0 : 0;
  const draft = (goal: Goal, strength: number, save = false, dropStaff = false): Draft => {
    const m0 = moneyPlan(world, club, goal, { balance, open, next });
    const m = dropStaff ? { ...m0, players: m0.players + m0.money.staffExtra, money: { ...m0.money, staffExtra: 0 } } : m0;
    const a = assignSlots(emptySlots(world, club, strength), signed);
    return { goal, strength, m, dropStaff, extra: a.extra, ...balanceSlots(world, a.slots, strength, (id) => rating.get(id) ?? 0, best, save) };
  };
  const at = (g: Goal, save = false, drop = false) => draft(g, strengthForGoal(S, g), save, drop);
  const fits = (d: Draft, w: 'from' | 'mid') => slotCost(d.slots, w) + d.extra <= d.m.players;
  const wish = wishGoal(claimPlace(world, club), lastPlace(world, club, next && phase > 1), mates.length);
  let d = at(wish);
  while (!d.reach || !fits(d, 'from')) {
    const thrifty = at(d.goal, true);
    if (d.reach && fits(thrifty, 'from')) { d = thrifty; break; }
    const lean = at(d.goal, true, true);
    if (d.reach && fits(lean, 'from')) { d = lean; break; }
    if (d.goal === 'survival') {
      // unter dem Klassenerhalt gibt es kein Ziel mehr: Reicht nur die Stärke nicht, bleibt der bezahlbare Plan
      if (fits(d, 'from')) break;
      if (fits(lean, 'from')) { d = lean; break; }
      let weaker = lean;
      for (let k = SP.WEAKER_STEP; k <= SP.WEAKER_MAX && !fits(weaker, 'from'); k += SP.WEAKER_STEP) weaker = draft('survival', lean.strength - k, true, true);
      d = weaker;
      break;
    }
    d = at(shiftGoal(d.goal, -1));
  }
  if (d.goal === wish && !d.dropStaff && wish !== 'title') {
    const up = at(shiftGoal(wish, 1));
    if (up.reach && fits(up, 'mid')) d = up;
  }
  return {
    season, phase, date: world.date, wish, goal: d.goal, strength: Math.round(d.strength * 10) / 10, money: d.m.money, players: d.m.players, oneYear: d.m.oneYear,
    slots: d.slots, spare: Math.round(d.m.players - d.extra - slotCost(d.slots, 'mid')),
  };
}
