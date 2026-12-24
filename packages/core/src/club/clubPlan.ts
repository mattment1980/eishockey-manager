/**
 * Finanz- und Kaderplan eines Vereins (K-22 Schritt 2): stimmt Geldplan und Platzplan ab.
 *  1. Wunschziel aus Anspruch, Geld und Kader (L34)
 *  2. Geldplan zum Ziel, Platzplan zur nötigen Stärke, laufende Verträge anrechnen
 *  3. Können die offenen Plätze die nötige Stärke nicht mehr herstellen oder reicht das Geld nicht für alle „von“-Werte: erst offene Plätze schwächer planen, soweit der Bestand das trägt, dann zusätzliches Personal streichen, dann das Ziel um eine Stufe senken
 *  4. Trägt das Geld auch die Mitte der Spannen des nächsthöheren Ziels: eine Stufe mehr, so oft es geht (L16, L19)
 * Reine Rechnung; ausgeführt wird der Plan am Markt und bei den Investitionen.
 */
import type { Club, ClubPlan, PlanSlot, Player, World } from '@ehm/schema';
import { BACKER, COSTS } from '../config/economy.ts';
import { GOAL_WEIGHTS, SLOT_PLAN as SP } from '../config/k22.ts';
import { clubOf, k22Income, k22Market, k22Plan, hasPatron, nextLeagueOf, relegatedClubs, round10k, updateClub } from '../base/index.ts';
import { beginSeasonStadium, learnPlanUplift } from '../arena/index.ts';
import { dealsAfterMove, sponsorRelegation } from '../marketing/index.ts';
import { feesOf } from './endContract.ts';
import { squadPlanner } from './squadPlan.ts';
import { seasonPriceStep } from './stadiumPricing.ts';
import { moneyPlan, seasonOutlook, type MoneyPlan } from '../finance/index.ts';
import { type Goal, bidderOf, goalOfRank, goalRanks, leagueStrengths, patronGrant, prePlanning, shiftGoal, slotCost, strengthForGoal } from '../lead/index.ts';

/** Welt mit den Ligen der kommenden Saison (nach Saisonende bekannt), samt Folgen für die Sponsorenverträge der Auf- und Absteiger; sonst unverändert */
export function nextLeagueWorld(world: World): World {
  const to = new Map(world.clubs.filter((c) => c.matchplan).map((c) => [c.id, nextLeagueOf(world, c.id).id]));
  if (!world.clubs.some((c) => c.matchplan && to.get(c.id) !== c.leagueId)) return world;
  const w = relegatedClubs(world).reduce(sponsorRelegation, world);
  return { ...w, clubs: w.clubs.map((c) => {
    const id = to.get(c.id) ?? c.leagueId;
    return id === c.leagueId ? c : { ...c, leagueId: id, sponsors: { ...c.sponsors, deals: dealsAfterMove(world, c.sponsors.deals, c.leagueId, id, world.season + 1) } };
  }) };
}

const ORDER: Goal[] = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
type Draft = { goal: Goal; strength: number; m: MoneyPlan; slots: PlanSlot[]; extra: number; reach: boolean; out: Player[]; dropStaff: boolean };

/**
 * Plan für `season` rechnen. `phase` 1 = laufende Saison noch offen, 2 und 3 = Ergebnis bekannt. `strengths` und `ranks` = Stärken
 * und Zielränge der Liga (für mehrere Vereine einmal rechnen).
 */
export function planClub(world0: World, clubId: string, phase: 1 | 2 | 3, season: number, strengths?: number[], ranks?: Map<string, number>): ClubPlan {
  const next = season > world0.season;
  let world = next && phase > 1 ? nextLeagueWorld(world0) : world0;
  // Phase II kennt die gespielte Saison: Ticketpreise und Lernfaktor der neuen Saison stehen damit schon fest (gleiche Rechnung wie am 1. August)
  if (next && phase > 1) world = updateClub(world, clubId, (c) => beginSeasonStadium(learnPlanUplift(seasonPriceStep(world0, c))));
  const club = clubOf(world, clubId)!;
  const league = world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId), mates = league.map((c) => c.id);
  const S = strengths ?? leagueStrengths(world, mates);
  // Kaderplanung (L40): bekommt nur Stärke und Höchstbetrag für Abfindungen, meldet Platzplan und Erreichbarkeit
  const squad = squadPlanner(world0, world, club, season, mates);
  // Kontostand zu Beginn der geplanten Saison: Was die laufende Saison schon gebucht hat (z. B. Dauerkarten), steckt in den erwarteten Einnahmen
  const booked = next ? 0 : club.finances.ledger.reduce((t, l) => t + Object.values(l.items).reduce((a, b) => a + b, 0), 0);
  const balance = phase === 1 ? seasonOutlook(world, club) : club.finances.balance - booked;
  const open = phase === 1 ? club.lead?.seasonRisk ?? 0 : 0;
  // Wunschziel aus Anspruch, Geld und Kader (L34)
  const wish = goalOfRank((ranks ?? goalRanks(world, league, GOAL_WEIGHTS.PLAN)).get(clubId) ?? 99);
  const max = k22Income() ? patronGrant(world, club) : 0;
  let backer = 0;
  const draft = (goal: Goal, strength: number, save = false, dropStaff = false, swap = true): Draft => {
    const m0 = moneyPlan(world, club, goal, { balance, open, next, ...(max > 0 ? { backer } : {}) });
    const m = dropStaff ? { ...m0, players: m0.players + m0.staffOpen, money: { ...m0.money, staffExtra: m0.money.staffExtra - m0.staffOpen } } : m0;
    return { goal, strength, m, dropStaff, ...squad({ strength, save, severance: swap ? Math.max(0, balance - open - m.money.reserve) : 0 }) };
  };
  const at = (g: Goal, save = false, drop = false) => draft(g, strengthForGoal(S, g), save, drop);
  const fits = (d: Draft, w: 'from' | 'mid') => slotCost(d.slots, w) + d.extra <= d.m.players;
  // Personal streichen geht nur für die kommende Saison, laufende Verträge binden
  const mayDrop = season > world0.season;
  const gap = (x: Draft) => slotCost(x.slots, 'from') + x.extra - x.m.players;
  /** Entwürfe für ein Ziel: ohne Abstriche, sparsam, dazu ohne auslaufendes Zusatzpersonal */
  const drafts = (g: Goal) => [() => at(g), () => at(g, true), () => at(g, true, mayDrop)];
  // Mäzen (L31): Er springt ein, wenn das Ziel ohne ihn um zwei oder mehr Stufen oder auf Klassenerhalt fiele, und zahlt bis eine Stufe unter dem Wunschziel –
  // reicht sein Höchstbetrag nicht, für so viele Stufen, wie es geht. Überteuerte Verträge zahlt er nicht mit: Jeder Spieler zählt höchstens mit dem „bis“
  // seines Platzes, Spieler über den Plan hinaus gar nicht (L24).
  if (max > 0 && wish !== 'survival') {
    const missing = (g: Goal) => Math.min(...drafts(g).map((x) => {
      const y = x();
      if (!y.reach) return Infinity;
      const fair = slotCost(y.slots.map((s) => (s.playerId ? { ...s, salary: Math.min(s.salary, s.to) } : s)), 'from');
      return Math.ceil((Math.max(0, fair - y.m.players) * (1 + y.m.perks) * (1 + COSTS.SOCIAL)) / BACKER.STEP) * BACKER.STEP;
    }));
    const target = Math.max(1, ORDER.indexOf(wish) - 1);
    let above = Infinity; // Kostet das Wunschziel selbst nicht mehr als die Stufe darunter (mehr Einnahmen), zahlt er nur das
    for (let k = ORDER.indexOf(wish); k >= 1; k--) {
      const need = missing(ORDER[k]);
      if (need === 0) break; // trägt der Verein selbst
      if (k > target) above = need;
      else if (Math.min(need, above) <= max) { backer = Math.min(need, above); break; }
    }
  }
  // Ziel suchen (L10): vom Wunschziel abwärts bis zum ersten, das Markt und Geld hergeben. Passt keins, gilt das mit der kleinsten Lücke: Laufende
  // Verträge werden durch ein niedrigeres Ziel nicht billiger, nur die erwarteten Einnahmen sinken – die Lücke bleibt dann offen im Plan stehen (L32)
  let d: Draft | null = null, short: Draft | null = null;
  for (let k = ORDER.indexOf(wish); k >= 0 && !d; k--) {
    const plain = at(ORDER[k]);
    if (!plain.reach && k > 0) continue; // so stark ist am Markt niemand zu haben
    for (const x of [() => plain, ...drafts(ORDER[k]).slice(1)]) {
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
  // nach oben nur, wer sein Wunschziel ohne Abstriche trägt – und mit dem Kader, den er hat: Ein Austausch hält das Wunschziel, er begründet kein höheres (L36)
  while (fitting && !d.out.length && ORDER.indexOf(d.goal) >= ORDER.indexOf(wish) && !d.dropStaff && d.goal !== 'title') {
    const g = shiftGoal(d.goal, 1), up = draft(g, strengthForGoal(S, g), false, false, false);
    if (!up.reach || !fits(up, 'mid')) break;
    d = up;
  }
  return {
    season, phase, date: world.date, wish, goal: d.goal, strength: Math.round(d.strength * 10) / 10, money: d.m.money, players: d.m.players, oneYear: d.m.oneYear,
    frame: Math.round(d.m.players * (1 + d.m.perks) + d.m.money.staffCore + d.m.money.staffExtra),
    slots: d.slots, swaps: phase === 2 ? d.out.map((p) => ({ out: p.id, in: null })) : [], severance: 0, over: [], spare: Math.round(d.m.players - d.extra - slotCost(d.slots, 'mid')),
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
  const ranks = goalRanks(view, view.clubs.filter((c) => c.matchplan), GOAL_WEIGHTS.PLAN);
  const announce = phase === 2 && season > world.season;
  return { ...world, clubs: world.clubs.map((c, i) => {
    if (!c.matchplan || (ids && !ids.has(c.id))) return c;
    const plan = planClub(world, c.id, phase, season, strengths(view.clubs[i].leagueId), ranks), old = c.plan?.season === season ? c.plan : undefined;
    // Laufende Gebote für einen Austausch gelten weiter; das Planziel vom Saisonende bleibt der Maßstab (L35)
    const running = announce ? (old?.swaps ?? []).filter((s) => s.in) : [];
    const announced = old?.announced ?? (announce ? plan.goal : undefined);
    const swaps = [...running, ...plan.swaps.filter((s) => !running.some((r) => r.out === s.out))];
    return { ...c,
      // Bietertyp nach Charakter und Lage (L41): die Leitlinie für den Markt bis zum nächsten Plan
      ...(c.lead && k22Market() ? { lead: { ...c.lead, guide: { ...c.lead.guide, pay: bidderOf(c) } } } : {}),
      plan: {
        ...plan, swaps, severance: feesOf(world, swaps), over: old?.over ?? [],
        ...(old?.invest ? { invest: old.invest } : {}), ...(announced ? { announced } : {}),
      } };
  }) };
}

/** Gehaltsrahmen nach dem Plan der laufenden Saison; Etat und erwarteter Kontostand zum Saisonende ziehen mit */
export function applyFrame(c: Club): Club {
  if (!c.plan) return c;
  const { frame: raw, money } = c.plan;
  const frame = round10k(raw), more = Math.round((frame - c.finances.salaryBudget) * (1 + COSTS.SOCIAL));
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
