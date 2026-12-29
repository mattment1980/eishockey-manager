/**
 * Finanz- und Kaderplan eines Vereins (K-22 Schritt 2): stimmt Geldplan und Platzplan ab.
 *  1. Wunschziel aus Anspruch, Geld und Kader (L34)
 *  2. Geldplan zum Ziel, Platzplan zur nötigen Stärke, laufende Verträge anrechnen
 *  3. Trägt das Geld kein Ziel: Lücke vom Konto decken, soweit es über der Untergrenze liegt; Ziel nach der wirklichen Stärke (L59)
 *     Können die offenen Plätze die nötige Stärke nicht mehr herstellen oder reicht das Geld nicht für alle „von“-Werte: erst offene Plätze schwächer planen, soweit der Bestand das trägt, dann zusätzliches Personal streichen und Staff zum Budget passend besetzen (L81), dann das Ziel um eine Stufe senken
 *     Mit Schulden geht dabei ein Teil des Geldes über dem Schutzkader zusätzlich in die Tilgung (A-149)
 *  4. Übriges Geld nach Lage aufteilen (`surplus.ts`, L44) und aus dem Kaderanteil das Maximum an Stärke holen (L45); das Ziel steigt dadurch nicht
 * Reine Rechnung; ausgeführt wird der Plan am Markt und bei den Investitionen.
 */
import type { Club, ClubPlan, PlanSlot, Player, World } from '@ehm/schema';
import { BACKER, COSTS, DEBT } from '../config/economy.ts';
import { GOAL_WEIGHTS, SLOT_PLAN as SP, SURPLUS_SHARE } from '../config/k22.ts';
import { clubOf, k22Income, k22Market, k22Plan, hasPatron, levelOfClub, nextLeagueOf, overall, playerIndex, relegatedClubs, round10k, staffOfClub, updateClub } from '../base/index.ts';
import { dealsAfterMove, sponsorRelegation } from '../marketing/index.ts';
import { feesOf } from './endContract.ts';
import { loanedPay, maxSquad, signedFor, squadPlanner } from './squadPlan.ts';
import { newStadiumSeason } from './stadiumPricing.ts';
import { coverGap, moneyPlan, payDebt, paydownOf, seasonOutlook, type MoneyPlan } from '../finance/index.ts';
import { FIT_ROLES, droppableStaff, wantedStaff } from '../people/index.ts';
import { type Goal, bidderOf, boardGoal, creditLineOf, goalRanks, leagueStrengths, patronRelief, patronRoom, planStrength, prePlanning, slotCost, strengthForGoal } from '../lead/index.ts';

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
type Draft = { goal: Goal; strength: number; m: MoneyPlan; slots: PlanSlot[]; extra: number; reach: boolean; out: Player[]; dropStaff: boolean; fitStaff: boolean };

/** Welt, Verein und Liga der geplanten Saison */
function planView(world0: World, clubId: string, phase: number, season: number, ranks?: Map<string, number>) {
  const next = season > world0.season;
  let world = next && phase > 1 ? nextLeagueWorld(world0) : world0;
  // Phase II kennt die gespielte Saison: Zuschauerprognose und Ticketpreise der neuen Saison stehen damit schon fest (gleiche Rechnung wie am 1. August)
  if (next && phase > 1) {
    const view = world, lid = clubOf(view, clubId)!.leagueId;
    const place = (ranks ?? goalRanks(view, view.clubs.filter((c) => c.matchplan && c.leagueId === lid), GOAL_WEIGHTS.PLAN)).get(clubId) ?? 99;
    world = updateClub(view, clubId, (c) => newStadiumSeason(view, c, place, levelOfClub(view, clubId) !== levelOfClub(world0, clubId)));
  }
  const club = clubOf(world, clubId)!;
  const league = world.clubs.filter((c) => c.matchplan && c.leagueId === club.leagueId);
  return { next, world, club, league, mates: league.map((c) => c.id) };
}

/**
 * Kontostand zu Beginn der geplanten Saison: Was die laufende Saison schon gebucht hat (z. B. Dauerkarten), steckt in den erwarteten Einnahmen. Ein Minus
 * gleicht der Mäzen aus (`relief`, L82): für die kommende Saison erwartet, in der laufenden schon gezahlt. `before` = Stand vor dem Ausgleich, davon
 * tilgt der Verein weiter (A-124).
 */
function startCash(world: World, club: Club, phase: number, next: boolean): { balance: number; open: number; relief: number; before: number } {
  const { balance, open } = accountAt(world, club, phase, next), season = world.season + (next ? 1 : 0), paid = club.backer.relief;
  const relief = !next && paid?.season === season ? paid.amount : patronRelief(world, club, balance, season);
  return { balance: balance + relief, open, relief, before: balance };
}
function accountAt(world: World, club: Club, phase: number, next: boolean): { balance: number; open: number } {
  if (phase === 1) return { balance: seasonOutlook(world, club), open: club.lead?.seasonRisk ?? 0 };
  const booked = next ? 0 : club.finances.ledger.reduce((t, l) => t + Object.values(l.items).reduce((a, b) => a + b, 0), 0);
  return { balance: club.finances.balance - booked, open: 0 };
}

/**
 * Das übrige Geld in Stärke umsetzen (K-22 L45): Die Vereinsführung nennt das Kadergeld `players` (Gehälter), die Kaderplanung holt daraus das Maximum.
 * Das Planziel bleibt; Mehrjahresverträge trägt weiter nur dauerhaftes Geld (`oneYear`, L13).
 */
export function liftPlan(world0: World, clubId: string, plan: ClubPlan, players: number): ClubPlan {
  const phase = plan.phase, { next, world, club, mates } = planView(world0, clubId, phase, plan.season);
  const { balance, open } = startCash(world, club, phase, next);
  const top = maxSquad(squadPlanner(world0, world, club, plan.season, mates, realMarket(phase)), plan.strength, players, Math.max(0, balance - open - plan.money.reserve));
  if (!top) return plan;
  const { slots, extra, out } = top.report;
  const running = plan.swaps.filter((s) => s.in), swaps = phase === 2 && next ? [...running, ...out.filter((p) => !running.some((r) => r.out === p.id)).map((p) => ({ out: p.id, in: null }))] : [];
  return { ...plan, strength: Math.round(top.strength * 10) / 10, need: plan.need ?? plan.strength, slots, swaps, severance: feesOf(world0, swaps), spare: Math.round(plan.players - extra - slotCost(slots, 'mid')) };
}

/** Ab der Saisonbilanz plant der Verein nur noch mit Spielern, die zu haben sind (L52) */
const realMarket = (phase: number): boolean => phase > 1 && k22Market();

/** Gehalt → Kosten des Vereins (Nebenleistungen, Sozialabgaben), aus dem Verhältnis im Plan */
export const planGross = (plan: ClubPlan): number => ((plan.frame - plan.money.staffCore - plan.money.staffExtra) / Math.max(1, plan.players)) * (1 + COSTS.SOCIAL);

/** Lücke im Plan (Gehälter, > 0 = Geld fehlt): was selbst bei den „von“-Werten der offenen Plätze fehlt. `spare` misst dagegen bis zur Mitte, ein Minus dort ist normal (L54) */
export const planGap = (plan: ClubPlan): number => slotCost(plan.slots, 'from') - slotCost(plan.slots, 'mid') - plan.spare;

/** Kaderanteil, solange die Lage noch nicht bestimmt ist (Oktober): Lage des letzten Sommers, sonst nach dem Planziel */
const squadShare = (c: Club, plan: ClubPlan): number => SURPLUS_SHARE[c.dynasty ? 'dynasty' : c.plan?.invest?.situation
  ?? (plan.goal === 'survival' ? 'survive' : plan.goal === 'title' || plan.goal === 'semifinal' ? 'winNow' : 'build')].SQUAD;

/**
 * Plan für `season` rechnen. `phase` 1 = laufende Saison noch offen, 2 und 3 = Ergebnis bekannt. `strengths` und `ranks` = Stärken
 * und Zielränge der Liga (für mehrere Vereine einmal rechnen).
 */
export function planClub(world0: World, clubId: string, phase: 1 | 2 | 3, season: number, strengths?: number[], ranks?: Map<string, number>): ClubPlan {
  const { next, world, club, league, mates } = planView(world0, clubId, phase, season, ranks);
  const S = strengths ?? leagueStrengths(world, mates);
  // Kaderplanung (L40): bekommt nur Stärke und Höchstbetrag für Abfindungen, meldet Platzplan und Erreichbarkeit
  // Die Zielsuche misst am stärksten Spieler der Liga: Ob ein Ziel zum Verein passt, hängt nicht daran, wer gerade frei ist
  const squad = squadPlanner(world0, world, club, season, mates, false);
  const { balance, open, relief, before } = startCash(world, club, phase, next);
  const built = next || club.plan?.season !== season ? 0 : (club.plan.invest?.items ?? []).reduce((t, x) => t + (x.cash ? x.cost : 0), 0);
  // Wunschziel aus Anspruch, Geld und Kader (L34), in einer Dynastie der Titel (L46)
  const wish = boardGoal(club, (ranks ?? goalRanks(world, league, GOAL_WEIGHTS.PLAN)).get(clubId) ?? 99);
  // Höchstbetrag des Mäzens für das Ziel: was der Ausgleich des Kontos übrig lässt (L82)
  const max = !k22Income() ? 0 : Math.max(0, patronRoom(world, club, season) - (club.backer.relief?.season === season ? 0 : relief));
  let backer = 0;
  // Zusatztilgung (A-149): erst wenn feststeht, dass der Mäzen nichts zuschießt – er soll keine Lücke füllen, die der Verein durch Tilgen selbst schafft.
  // Der Schutzkader enthält die laufenden Verträge (`squadPlanner`): Getilgt wird nur aus Geld, das noch niemandem versprochen ist
  const debt = Math.max(0, open - balance);
  let keep: number | null = null;
  const paydown = (m: MoneyPlan) => (keep === null ? 0 : paydownOf(m, { debt, line: creditLineOf(club), keep }));
  const draft = (goal: Goal, strength: number, save = false, drop = false, fitStaff = false): Draft => {
    const dropStaff = drop || broke;
    const all = moneyPlan(world, club, goal, { balance, open, before, built, next, dropStaff, fitStaff, ...(k22Income() ? { backer } : {}) });
    const m = club.controller.type === 'ai' ? payDebt(all, paydown(all)) : all;
    return { goal, strength, m, dropStaff, fitStaff, ...squad({ strength, save, severance: Math.max(0, balance - open - m.money.reserve) }) };
  };
  const at = (g: Goal, save = false, drop = false, buffer = 0) => draft(g, strengthForGoal(S, g) + buffer, save, drop, drop);
  const fits = (d: Draft, w: 'from' | 'mid') => slotCost(d.slots, w) + d.extra <= d.m.players;
  // Personal streichen geht nur für die kommende Saison und nur, wen der Saisonwechsel dann auch gehen lässt (L69)
  const mayDrop = next && (droppableStaff(world, clubId, season).length > 0 || wantedStaff(world, clubId).length > 0);
  // Mit Konto im Minus hält der Saisonwechsel nur das Nötigste (`aiMoneyTight`): Dann plant der Verein von vornherein so
  const broke = mayDrop && balance - relief < 0;
  // Zu teure Kernrollen ersetzt er passend zum Budget, wenn deren Vertrag endet (L81)
  const mayFit = next && club.controller.type === 'ai' && staffOfClub(world, clubId).some((s) => FIT_ROLES.includes(s.role) && s.contract!.untilSeason < season);
  const gap = (x: Draft) => slotCost(x.slots, 'from') + x.extra - x.m.players;
  /** Entwürfe für ein Ziel: ohne Abstriche, sparsam, dazu ohne streichbares Zusatzpersonal und mit Staff, der zum Budget passt */
  const drafts = (g: Goal) => [() => at(g), () => at(g, true), ...(mayDrop || mayFit ? [() => at(g, true, true)] : [])];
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
  if (debt > 0 && !backer) {
    const guard = squad({ strength: strengthForGoal(S, DEBT.GUARD_GOAL), save: false, severance: 0 });
    keep = slotCost(guard.slots, 'mid') + guard.extra;
  }
  // Ziel suchen (L10): vom Wunschziel abwärts bis zum ersten, das Markt und Geld hergeben. Passt keins, gilt das mit der kleinsten Lücke: Laufende
  // Verträge werden durch ein niedrigeres Ziel nicht billiger, nur die erwarteten Einnahmen sinken – die Lücke bleibt dann offen im Plan stehen (L32)
  let d: Draft | null = null, short: Draft | null = null;
  for (let k = ORDER.indexOf(wish); k >= 0 && !d; k--) {
    const plain = at(ORDER[k]);
    if (!plain.reach && k > 0) continue; // so stark ist am Markt niemand zu haben
    // Zuerst mit kleinem Puffer, weil im Sommer alle aufrüsten (L43); er sichert das Ziel ab, kostet es aber nicht
    const safe = [() => at(ORDER[k], false, false, SP.GOAL_BUFFER), () => at(ORDER[k], true, false, SP.GOAL_BUFFER)].map((x) => () => { const y = x(); return y.reach ? y : null; });
    for (const x of [...safe, () => plain, ...drafts(ORDER[k]).slice(1)]) {
      const y = x();
      if (!y) continue;
      if (fits(y, 'from')) { d = y; break; }
      if (!short || gap(y) < gap(short)) short = y;
    }
  }
  // Trägt das Geld kein Ziel: vom Wunschziel abwärts prüfen, ob das Konto die Lücke deckt – weniger zurücklegen, dann Geld über der Untergrenze (L59)
  const tight = !d;
  for (let k = ORDER.indexOf(wish); k >= 0 && !d; k--) for (const x of drafts(ORDER[k])) {
    const y = x(), m = coverGap(y.m, gap(y));
    if ((y.reach || k === 0) && fits({ ...y, m }, 'from')) { d = { ...y, m }; break; }
  }
  const covered = d?.goal;
  if (!d) {
    // Auch das reicht nicht: die kleinste Lücke so weit decken, wie es geht, und offene Plätze schwächer planen – aber nur, solange das Geld spart.
    // Stehen sie schon auf dem Mindestpreis, bliebe die Lücke gleich und nur der Plan würde schlechter (L59)
    const { goal, strength, dropStaff, fitStaff } = short!, tried = (y: Draft): Draft => ({ ...y, m: coverGap(y.m, gap(y)) });
    d = tried(short!);
    if (d.slots.some((s) => !s.playerId)) for (let k = SP.WEAKER_STEP; k <= SP.WEAKER_MAX && !fits(d, 'from'); k += SP.WEAKER_STEP) {
      const y = tried(draft(goal, strength - k, true, dropStaff, fitStaff));
      if (gap(y) < gap(d) - 1) d = y;
    }
  }
  // Ab der Saisonbilanz (L52): Das Ziel steht, die Plätze richten sich danach, wer zu haben ist. Gibt der Markt die nötige Stärke nicht her, plant der
  // Verein die höchste, die geht – das Geld ist dann frei für Halle und Nachwuchs, statt auf Spieler zu warten, die es nicht gibt
  if (realMarket(phase)) {
    const real = squadPlanner(world0, world, club, season, mates, true), severance = Math.max(0, balance - open - d.m.money.reserve), top = d;
    search: for (let k = 0; k <= SP.WEAKER_MAX; k += SP.WEAKER_STEP) for (const save of [false, true]) {
      const y: Draft = { ...top, strength: top.strength - k, ...real({ strength: top.strength - k, save, severance }) };
      if (y.reach && (fits(y, 'from') || gap(y) <= gap(top))) { d = y; break search; }
    }
  }
  // Trägt das laufende Geld kein Ziel, gilt das höchste bis zum Wunschziel, das zur wirklichen Stärke passt, mindestens Klassenerhalt (L55, L59); die Geldrechnung bleibt.
  // Deckt das Konto die Lücke, gilt mindestens das so bezahlte Ziel: Fehlt dann ein Spieler am Markt, bleibt es (L52)
  const byId = playerIndex(world0), real = tight ? planStrength(d.slots, (id) => overall(byId.get(id)!) / 10) + SP.REACH_TOLERANCE : 0;
  const goal = tight ? ORDER.slice(0, ORDER.indexOf(wish) + 1).reverse().find((g) => g === covered || strengthForGoal(S, g) <= real) ?? 'survival' : d.goal;
  // Dem Manager empfiehlt der Vorstand die Zusatztilgung nur
  const money = club.controller.type === 'ai' ? d.m.money : { ...d.m.money, ...(paydown(d.m) > 0 ? { paydown: paydown(d.m) } : {}) };
  return {
    season, phase, date: world.date, wish, goal, strength: Math.round(d.strength * 10) / 10, money, players: d.m.players, oneYear: d.m.oneYear,
    frame: Math.round(d.m.players * (1 + d.m.perks) + d.m.money.staffCore + d.m.money.staffExtra),
    slots: d.slots, swaps: phase === 2 ? d.out.map((p) => ({ out: p.id, in: null })) : [], severance: 0, spare: Math.round(d.m.players - d.extra - slotCost(d.slots, 'mid')),
    ...(d.m.staffCut ? { staffCut: d.m.staffCut } : {}), ...(d.m.staffFit ? { staffFit: d.m.staffFit } : {}),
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
    const invest = old?.invest;
    let full: ClubPlan = { ...plan, swaps, severance: feesOf(world, swaps), ...(invest ? { invest } : {}), ...(old?.youthCut ? { youthCut: old.youthCut } : {}),
      // Beim Saisonwechsel gestrichene Stellen bleiben die ganze Saison unbesetzt
      ...(old?.staffCut && season === world.season ? { staffCut: old.staffCut } : {}), ...(announced ? { announced } : {}) };
    // Maximum aus dem Geld (L45): im Oktober mit dem Kaderanteil, ab August mit allem, was da ist; nach der Saison teilt erst `spendSurplus` auf
    if (c.controller.type === 'ai' && !(c.lead?.stage ?? 0) && full.spare > 0 && (phase !== 2 || invest)) {
      full = liftPlan(world, c.id, full, full.players - full.spare * (1 - (phase === 1 ? squadShare(c, full) : 1)));
    }
    return { ...c,
      // Bietertyp nach Charakter und Lage (L41): die Leitlinie für den Markt bis zum nächsten Plan
      ...(c.lead && k22Market() ? { lead: { ...c.lead, guide: { ...c.lead.guide, pay: bidderOf(c) } } } : {}),
      plan: full };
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
    ...(c.lead ? { lead: { ...c.lead, planEnd: c.lead.planEnd - more - less, paydown: c.controller.type === 'ai' ? money.paydown ?? 0 : 0 } } : {}),
  };
}

/** Plan und Gehaltsrahmen der laufenden Saison neu rechnen (Labor: Strategie eines Vereins gesetzt) */
export function replanSeason(world: World, ids: Set<string>): World {
  if (!k22Plan()) return world;
  const w = planClubs(world, 2, world.season, ids);
  return { ...w, clubs: w.clubs.map((c) => (ids.has(c.id) ? applyFrame(c) : c)) };
}

/**
 * Ändert der Vorstand mit dem endgültigen Saisonziel (`finalGoals`) das Ziel, rechnet die KI ihren Geldplan mit dem neuen Ziel (L75). Sinkt es, gibt sie
 * Playoff-Geld und Boni, die sie nicht mehr erwartet, nicht aus; was schon vertraglich gebunden ist, bleibt. Steigt es, kommt das zusätzlich erwartete
 * Geld ins Spielerbudget, nur für Einjahresverträge (L13). Beim Manager entscheidet er selbst.
 * Einnahmeplan und erwarteter Kontostand stehen mit dem vorläufigen Ziel vom 1. August (`before`) in den Büchern – dort zieht nur der Unterschied dazu mit.
 */
export function plansToGoal(world: World, before: World): World {
  if (!k22Plan()) return world;
  const earlier = new Map(before.clubs.map((c) => [c.id, c.seasonGoal]));
  return { ...world, clubs: world.clubs.map((c) => {
    const p = c.plan;
    if (c.controller.type !== 'ai' || !p || p.season !== world.season || !c.seasonGoal || c.seasonGoal === p.goal) return c;
    const up = ORDER.indexOf(c.seasonGoal) > ORDER.indexOf(p.goal);
    const cash = startCash(world, c, 3, false), at = (goal: Goal) => moneyPlan(world, c, goal, { ...cash, next: false, backer: p.money.backer });
    const now = at(c.seasonGoal), signed = signedFor(world, c.id, p.season).reduce((t, x) => t + x.salary, loanedPay(world, c.id, p.season));
    const diff = at(p.goal).players - now.players, gross = planGross(p);
    // Sinken die Einnahmen, schrumpft zuerst die Zusatztilgung (A-149), dann das Spielerbudget
    const extra = p.money.paydown ?? 0, spared = up ? 0 : Math.min(extra, Math.max(0, diff) * gross), less = up ? Math.min(0, diff) : Math.max(0, Math.min(diff - spared / gross, p.players - signed));
    const { safe, expected, risky, bonuses } = now.money;
    const was = at(earlier.get(c.id) ?? c.seasonGoal).money, sum = (m: typeof was) => m.safe + m.expected + m.risky;
    const lost = sum(was) - sum(now.money), income = up ? Math.min(0, lost) : Math.max(0, lost), net = income - (was.bonuses - bonuses), end = up ? Math.min(0, net) : Math.max(0, net);
    const booked = { ...c, finances: { ...c.finances, incomePlan: c.finances.incomePlan - round10k(income) }, ...(c.lead ? { lead: { ...c.lead, planEnd: Math.round(c.lead.planEnd - end) } } : {}) };
    return applyFrame({ ...booked, plan: {
      ...p, goal: c.seasonGoal, players: p.players - less, oneYear: Math.max(0, p.oneYear - less), spare: p.spare - less, frame: Math.max(0, Math.round(p.frame - less * (1 + now.perks))),
      money: { ...p.money, safe, expected, risky, bonuses, ...(extra ? { paydown: Math.round(extra - spared) } : {}) },
    } });
  }) };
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
