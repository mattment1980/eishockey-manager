/**
 * Finanz- und Kaderplan eines Vereins (K-22 Schritt 2): stimmt Geldplan und Platzplan ab.
 *  1. Wunschziel aus Anspruch und letzter Platzierung (L10)
 *  2. Geldplan zum Ziel, Platzplan zur nötigen Stärke, laufende Verträge anrechnen
 *  3. Können die offenen Plätze die nötige Stärke nicht mehr herstellen oder reicht das Geld nicht für alle „von“-Werte: erst offene Plätze schwächer planen, soweit der Bestand das trägt, dann zusätzliches Personal streichen, dann das Ziel um eine Stufe senken
 *  4. Trägt das Geld auch die Mitte der Spannen des nächsthöheren Ziels: eine Stufe mehr, so oft es geht (L16, L19)
 * Reine Rechnung; ausgeführt wird der Plan am Markt und bei den Investitionen.
 */
import type { Club, ClubPlan, PlanSlot, Player, World } from '@ehm/schema';
import { COSTS } from '../config/economy.ts';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { clubOf, hasPatron, k22Income, k22Plan, nextLeagueOf, nextSeasonContract, overall, updateClub } from '../base/index.ts';
import { beginSeasonStadium, learnPlanUplift } from '../arena/index.ts';
import { seasonPriceStep } from './stadiumPricing.ts';
import { moneyPlan, seasonOutlook, type MoneyPlan } from '../finance/index.ts';
import { type Goal, assignSlots, balanceSlots, bestRanks, emptySlots, initialClaims, leagueBest, leagueStrengths, patronGrant, prePlanning, shiftGoal, slotCost, strengthForGoal, wishGoal } from '../lead/index.ts';

/** Welt mit den Ligen der kommenden Saison (nach Saisonende bekannt); sonst unverändert */
export function nextLeagueWorld(world: World): World {
  return { ...world, clubs: world.clubs.map((c) => { const id = c.matchplan ? nextLeagueOf(world, c.id).id : c.leagueId; return id === c.leagueId ? c : { ...c, leagueId: id }; }) };
}

/** Verträge, die in der geplanten Saison laufen – nach feststehendem Auf- oder Abstieg nur, wer laut Klausel bleibt, mit dem dann gültigen Gehalt */
export function signedFor(world: World, clubId: string, season: number): { p: Player; salary: number }[] {
  const out: { p: Player; salary: number }[] = [];
  for (const p of world.players) {
    if (p.youth) continue;
    const c = season === world.season ? p.contract : nextSeasonContract(world, p);
    if (c?.clubId === clubId && c.untilSeason >= season) out.push({ p, salary: c.salary });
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

const ORDER: Goal[] = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
type Draft = { goal: Goal; strength: number; m: MoneyPlan; slots: PlanSlot[]; extra: number; reach: boolean; dropStaff: boolean };

/**
 * Plan für `season` rechnen. `phase` 1 = laufende Saison noch offen, 2 und 3 = Ergebnis bekannt. `strengths` = Stärken der Liga (für mehrere
 * Vereine einmal rechnen).
 */
export function planClub(world0: World, clubId: string, phase: 1 | 2 | 3, season: number, strengths?: number[]): ClubPlan {
  const next = season > world0.season;
  let world = next && phase > 1 ? nextLeagueWorld(world0) : world0;
  // Phase II kennt die gespielte Saison: Ticketpreise und Lernfaktor der neuen Saison stehen damit schon fest (gleiche Rechnung wie am 1. August)
  if (next && phase > 1) world = updateClub(world, clubId, (c) => beginSeasonStadium(learnPlanUplift(seasonPriceStep(world0, c))));
  const club = clubOf(world, clubId)!;
  const mates = world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId).map((c) => c.id);
  const S = strengths ?? leagueStrengths(world, mates);
  const best = leagueBest(world, mates);
  // mit `world0`: Dort steht noch die alte Liga, sonst griffe keine Klausel
  const signed = signedFor(world0, clubId, season);
  const rating = new Map(signed.map((x) => [x.p.id, overall(x.p) / 10]));
  // Kontostand zu Beginn der geplanten Saison: Was die laufende Saison schon gebucht hat (z. B. Dauerkarten), steckt in den erwarteten Einnahmen
  const booked = next ? 0 : club.finances.ledger.reduce((t, l) => t + Object.values(l.items).reduce((a, b) => a + b, 0), 0);
  const balance = phase === 1 ? seasonOutlook(world, club) : club.finances.balance - booked;
  const open = phase === 1 ? club.lead?.seasonRisk ?? 0 : 0;
  const wish = wishGoal(claimPlace(world, club), lastPlace(world, club, next && phase > 1), mates.length);
  // Mäzen (L21): Er zahlt nur, was bis zum Ziel fehlt, höchstens bis zum Wunschziel (Mitte der Spannen, Aufbau der Reserve ist Teil der Rechnung) – höhere
  // Ziele trägt der Verein selbst. Überteuerte Verträge zahlt er nicht mit: Jeder Spieler zählt höchstens mit dem „bis“ seines Platzes, Spieler über den Plan
  // hinaus gar nicht (L24). Maßstab ist die nötige Stärke des Ziels, nicht der Notplan eines Vereins, der schwächer planen muss.
  const max = k22Income() ? patronGrant(world, club) : 0;
  const grants = new Map<Goal, number>();
  const grantFor = (goal: Goal): number => {
    const g = ORDER.indexOf(goal) > ORDER.indexOf(wish) ? wish : goal;
    if (!grants.has(g)) {
      const strength = strengthForGoal(S, g);
      const { slots } = balanceSlots(world, assignSlots(emptySlots(world, club, strength), signed).slots, strength, (id) => rating.get(id) ?? 0, best, false);
      const cost = slotCost(slots.map((s) => (s.playerId ? { ...s, salary: Math.min(s.salary, s.to) } : s)), 'mid');
      const full = moneyPlan(world, club, g, { balance, open, next, backer: max });
      const over = Math.max(0, full.players - cost) * (1 + full.perks) * (1 + COSTS.SOCIAL);
      grants.set(g, Math.max(0, Math.ceil((max - over) / 10_000) * 10_000));
    }
    return grants.get(g)!;
  };
  const draft = (goal: Goal, strength: number, save = false, dropStaff = false): Draft => {
    const m0 = moneyPlan(world, club, goal, { balance, open, next, ...(max > 0 ? { backer: grantFor(goal) } : {}) });
    const m = dropStaff ? { ...m0, players: m0.players + m0.staffOpen, money: { ...m0.money, staffExtra: m0.money.staffExtra - m0.staffOpen } } : m0;
    const a = assignSlots(emptySlots(world, club, strength), signed);
    const b = balanceSlots(world, a.slots, strength, (id) => rating.get(id) ?? 0, best, save);
    return { goal, strength, m, dropStaff, extra: a.extra, ...b };
  };
  const at = (g: Goal, save = false, drop = false) => draft(g, strengthForGoal(S, g), save, drop);
  const fits = (d: Draft, w: 'from' | 'mid') => slotCost(d.slots, w) + d.extra <= d.m.players;
  // Personal streichen geht nur für die kommende Saison, laufende Verträge binden
  const mayDrop = season > world0.season;
  const gap = (x: Draft) => slotCost(x.slots, 'from') + x.extra - x.m.players;
  // Ziel suchen (L10): vom Wunschziel abwärts bis zum ersten, das Markt und Geld hergeben. Passt keins, gilt das mit der kleinsten Lücke: Laufende
  // Verträge werden durch ein niedrigeres Ziel nicht billiger, nur die erwarteten Einnahmen sinken – die Lücke bleibt dann offen im Plan stehen (L32)
  let d: Draft | null = null, short: Draft | null = null;
  for (let k = ORDER.indexOf(wish); k >= 0 && !d; k--) {
    const plain = at(ORDER[k]);
    if (!plain.reach && k > 0) continue; // so stark ist am Markt niemand zu haben
    const tries = [() => plain, () => at(ORDER[k], true), () => at(ORDER[k], true, mayDrop)];
    for (const x of tries) {
      const y = x();
      if (fits(y, 'from')) { d = y; break; }
      if (!short || gap(y) < gap(short)) short = y;
    }
  }
  const fitting = !!d;
  if (!d) {
    d = short!;
    // Offene Plätze so weit schwächer planen, dass sie neben den laufenden Verträgen bezahlbar sind; ein voller Kader ändert sich dadurch nicht
    const { goal, strength, dropStaff } = d;
    if (d.slots.some((s) => !s.playerId)) for (let k = SP.WEAKER_STEP; k <= SP.WEAKER_MAX && !fits(d, 'from'); k += SP.WEAKER_STEP) d = draft(goal, strength - k, true, dropStaff);
  }
  // nach oben nur, wer sein Wunschziel ohne Abstriche trägt
  while (fitting && ORDER.indexOf(d.goal) >= ORDER.indexOf(wish) && !d.dropStaff && d.goal !== 'title') {
    const up = at(shiftGoal(d.goal, 1));
    if (!up.reach || !fits(up, 'mid')) break;
    d = up;
  }
  return {
    season, phase, date: world.date, wish, goal: d.goal, strength: Math.round(d.strength * 10) / 10, money: d.m.money, players: d.m.players, oneYear: d.m.oneYear,
    frame: Math.round(d.m.players * (1 + d.m.perks) + d.m.money.staffCore + d.m.money.staffExtra),
    slots: d.slots, spare: Math.round(d.m.players - d.extra - slotCost(d.slots, 'mid')),
  };
}

/** Plan mehrerer Vereine rechnen und am Verein ablegen (Stärken je Liga nur einmal); ohne `ids` alle Vereine mit Spielbetrieb */
export function planClubs(world: World, phase: 1 | 2 | 3, season: number, ids?: Set<string>): World {
  const view = season > world.season && phase > 1 ? nextLeagueWorld(world) : world;
  const S = new Map<string, number[]>();
  const strengths = (leagueId: string) => {
    if (!S.has(leagueId)) S.set(leagueId, leagueStrengths(view, view.clubs.filter((c) => c.matchplan && c.leagueId === leagueId).map((c) => c.id)));
    return S.get(leagueId)!;
  };
  return { ...world, clubs: world.clubs.map((c, i) => (c.matchplan && (!ids || ids.has(c.id)) ? { ...c, plan: { ...planClub(world, c.id, phase, season, strengths(view.clubs[i].leagueId)), ...(c.plan?.season === season && c.plan.invest ? { invest: c.plan.invest } : {}) } } : c)) };
}

/** Gehaltsrahmen nach dem Plan der laufenden Saison; Etat und erwarteter Kontostand zum Saisonende ziehen mit */
export function applyFrame(c: Club): Club {
  if (!c.plan) return c;
  const { frame: raw, money } = c.plan;
  const frame = Math.round(raw / 10_000) * 10_000, more = Math.round((frame - c.finances.salaryBudget) * (1 + COSTS.SOCIAL));
  // Zuschuss des Mäzens laut Plan statt des vorläufigen Betrags
  const grant = hasPatron(c) && k22Income() ? Math.round(money.backer) : c.backer.grant, less = c.backer.grant - grant;
  return {
    ...c,
    backer: { ...c.backer, grant },
    finances: { ...c.finances, incomePlan: c.finances.incomePlan - less, budget: c.finances.budget + more, salaryBudget: frame, staffBudget: Math.min(frame, Math.round(money.staffCore + money.staffExtra)) },
    ...(c.lead ? { lead: { ...c.lead, planEnd: c.lead.planEnd - more - less } } : {}),
  };
}

/** Plan und Gehaltsrahmen der laufenden Saison neu rechnen (Labor: Strategie eines Vereins gesetzt) */
export function replanSeason(world: World, ids: Set<string>): World {
  if (!k22Plan()) return world;
  const w = planClubs(world, 2, world.season, ids);
  return { ...w, clubs: w.clubs.map((c) => (ids.has(c.id) ? applyFrame(c) : c)) };
}

/**
 * Täglich: fällige Planungen (L7). Phase I am gezogenen Tag im Oktober für die kommende Saison, Phase III ab Mitte August für die laufende;
 * Phase II stößt die Saisonbilanz an. Steigt die Eskalationsstufe, plant der Verein mit den neuen Zahlen neu.
 */
export function planPoints(world: World): World {
  if (!k22Plan()) return world;
  const month = world.date.slice(0, 7);
  const first = new Set<string>(), again1 = new Set<string>(), again2 = new Set<string>(), final = new Set<string>();
  for (const c of world.clubs) {
    const p = c.plan;
    if (!c.matchplan || !p) continue;
    if (p.season === world.season) {
      if (prePlanning(world, c)) first.add(c.id);
      else if (p.phase === 2 && world.date >= `${world.season}-${SP.FINAL_FROM}`) final.add(c.id);
    } else if ((c.lead?.stage ?? 0) >= 1 && (c.lead!.stageSince ?? '') > p.date.slice(0, 7) && month > p.date.slice(0, 7)) (p.phase === 1 ? again1 : again2).add(c.id);
  }
  let w = world;
  const next = world.season + 1;
  if (first.size || again1.size) w = planClubs(w, 1, next, new Set([...first, ...again1]));
  if (again2.size) w = planClubs(w, 2, next, again2);
  if (final.size) {
    w = planClubs(w, 3, world.season, final);
    // KI: Gehaltsrahmen nach dem endgültigen Plan; beim Manager-Verein gilt die Vereinbarung aus der Vorstandssitzung
    w = { ...w, clubs: w.clubs.map((c) => (final.has(c.id) && c.controller.type === 'ai' ? applyFrame(c) : c)) };
  }
  return w;
}
