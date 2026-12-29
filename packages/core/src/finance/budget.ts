/**
 * Saisonkalkulation (Wunsch Matthias 30.11.2026): Planwerte je Kategorie aus Annahmen, Ist aus dem Monatsbuch,
 * Hochrechnung = Ist + Rest der Saison nach denselben Annahmen. Formeln wie in economy.ts / stadium (gleiche Grundlagen).
 */
import { type Refused, isOneOf, isRecord, refuseInput } from '../base/index.ts';
import { SeasonPlanSchema } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { logeIncome } from '../arena/index.ts';
import type { Club, SeasonPlan, World } from '@ehm/schema';
import { fixturesOfClub } from '../base/index.ts';
import { postseasonOver, postseasonReached } from '../competition/index.ts';
import { monthKey, monthsBetween, seasonClosed } from '../base/index.ts';
import { venueRental } from '../arena/index.ts';
import { arenaPerGame, costSplits, derbyHomes, expectedMedical, fixedMonth, gamedayCost, refereePerGame, securityCost, socialOf, ticketFee, travelPerGame } from './costs.ts';
import { mediaOwnIncome, outletsMonth, salesPerExtraGame } from '../business/index.ts';
import { marketingShop } from '../business/index.ts';
import { sponsorAnnual } from '../marketing/index.ts';
import { hasPatron } from '../base/index.ts';
import { expectedHomeGame } from '../arena/index.ts';
import { ST } from '../arena/index.ts';
import { posGroup } from '../base/index.ts';
import { CALC } from '../config/economy.ts';
import { updateClub, clubOf, compOf, contractedTo } from '../base/index.ts';
import { revenueOf, splitAmount, sumDetails, INCOME, EXPENSE, type LedgerCategory } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { successBonusValue } from '../market/index.ts';
import { bonusPayout, teamBonusCost } from '../effects/index.ts';
import { campWindow, plannedCampCost } from '../training/index.ts';
import { payrollOf, creditLine, gateToCome, sponsorExtras } from './forecast.ts';
import { assumedPostRounds, expectedPostRounds, postPlan, roundChance } from './postseason.ts';

export type PlanAssumptions = Pick<SeasonPlan, 'attendance' | 'playoffs' | 'bonus' | 'reserve'>;
export const DEFAULT_ASSUMPTIONS: PlanAssumptions = { attendance: 'realistic', playoffs: 'none', bonus: 'normal', reserve: 'none' };
/** Vorschlag für einen Verein: Playoffs nach dem Saisonziel des Vorstands */
export const defaultAssumptions = (club: Club): PlanAssumptions => ({ ...DEFAULT_ASSUMPTIONS, playoffs: club.seasonGoal ? CALC.PLAYOFFS_BY_GOAL[club.seasonGoal] : 'none' });

export const ASSUMPTION_LABEL = {
  attendance: { veryCautious: 'sehr vorsichtig (−15 %)', cautious: 'vorsichtig (−7 %)', realistic: 'realistisch', optimistic: 'optimistisch (+6 %)', veryOptimistic: 'sehr optimistisch (+12 %)' },
  playoffs: { none: 'keine Playoffs', prePlayoffs: 'Pre-Playoffs', quarterfinal: 'Viertelfinale', semifinal: 'Halbfinale', final: 'Finale' },
  bonus: { veryLow: 'sehr niedrig', low: 'niedrig', normal: 'normal', high: 'hoch', veryHigh: 'sehr hoch' },
  reserve: { none: 'keine', small: '2,5 % des Etats', medium: '5 % des Etats', large: '10 % des Etats', veryLarge: '15 % des Etats' },
} as const;

/** Monate der laufenden Saison (August bis Juli) ab `from` */
const seasonEnd = (world: World) => `${world.season + 1}-08`;

export interface CalcResult {
  /** Planwerte je Kategorie (Einnahmen positiv, Ausgaben negativ) */
  lines: Partial<Record<LedgerCategory, number>>;
  /** Transferreserve (nur Plan, negativ) */
  reserve: number;
  income: number;
  expense: number;
  result: number;
  /** Erwartete Erfolgsboni der Sponsoren minus Erfolgsprämien der Spieler, solange der Erfolg noch offen ist: hängt wie die Playoffs am Abschneiden (B-65) */
  swing: number;
  /** A-25: Planwerte je Kostenart (nur wo sich der Plan aufteilen lässt) */
  details: Partial<Record<LedgerCategory, Record<string, number>>>;
}

/**
 * Kalkulation für die ganze Saison (`mode = 'season'`) oder nur den Rest ab heute (`'rest'`, für die Hochrechnung).
 * Heimspiele aus dem Spielplan, Playoff-Heimspiele aus der Annahme, Monatswerte anteilig.
 */
export function seasonCalc(world: World, clubId: string, a: PlanAssumptions, mode: 'season' | 'rest' = 'season'): CalcResult {
  const club = clubOf(world, clubId)!;
  const fx = fixturesOfClub(world, clubId).filter((f) => f.stage === 'regular' && (mode === 'season' || !f.result));
  const homes = fx.filter((f) => f.home === clubId).length;
  const aways = fx.filter((f) => f.away === clubId).length;
  const playedPostHome = fixturesOfClub(world, clubId).filter((f) => f.stage !== 'regular' && f.result && f.home === clubId).length;
  // K-22 L65: KI-Vereine rechnen mit der Chance je Runde bei ihrem Saisonziel; der Manager wählt seine Annahme selbst
  const post = postPlan(world, club, club.controller.type === 'ai' && club.seasonGoal ? expectedPostRounds(world, club, club.seasonGoal) : assumedPostRounds(world, club, a.playoffs));
  // B-13 (B1): Hochrechnung ohne weitere Heimspiele nach der Hauptrunde, sobald für den Verein dort nichts mehr kommt (verpasst, ausgeschieden)
  const over = mode === 'rest' && postseasonOver(world, clubId);
  const poHome = over ? 0 : Math.max(0, post.homes - (mode === 'rest' ? playedPostHome : 0));
  /** Anteil der geplanten Spiele nach der Hauptrunde, der noch aussteht */
  const po = post.homes > 0 ? poHome / post.homes : 0;
  const closed = mode === 'rest' && seasonClosed(world);
  const months = closed ? [] : monthsBetween(mode === 'season' ? `${world.season}-08` : monthKey(world.date), seasonEnd(world));
  const fundDue = !!club.youthFund && club.youthFund.season === world.season - 1 && (mode === 'season' || !club.youthFund.booked);
  const share = months.length / 12;
  const att = CALC.ATTENDANCE[a.attendance];
  const g = expectedHomeGame(world, club), derbies = derbyHomes(world, club, homes);
  // Hochrechnung: nur was am Spieltag noch bezahlt wird; der Plan der Saison zählt Dauerkarten mit
  const gate = mode === 'rest' ? gateToCome(world, club, g.tickets * att) : g.tickets * att;
  const pay = payrollOf(world, clubId);
  // Fanshop nach Saisonverlauf der Monate (wie shopMonth, ohne Tabellen- und Stimmungseinfluss)
  const sh = ST.SHOP[club.stadium.shop];
  // S-02b: Marketing wirkt auf den Umsatz; Läden in der Stadt und online
  const mk = marketingShop(world, club);
  const shopBase = months.reduce((t, m) => t + club.fanBase * ST.SHOP_PER_POINT * (1 + mk) * (ST.SHOP_MONTH[m.slice(5)] ?? 1), 0);
  const outlets = outletsMonth(club, shopBase, mk);
  const outletFixed = outletsMonth(club, 0, mk).costs;
  const shopRev = shopBase * sh.rev + outlets.revenue;
  const shopCost = shopBase * sh.rev * ST.SHOP_COST + sh.fixed * months.length + (outlets.costs - outletFixed) + outletFixed * months.length;
  // Prämien: erwartete Scorerpunkte der restlichen Spiele, Playoff-Prämie ab der ersten Playoff-Runde (Plan: ab Viertelfinale)
  const games = homes + aways;
  // B-13 (B1): Ist für den Verein nach der Hauptrunde nichts mehr offen, gelten die tatsächlich erreichten Runden (wie bei der Auszahlung)
  const done = over ? postseasonReached(world, clubId) : null;
  const inPlayoffs = done ? done.playoffs : a.playoffs === 'quarterfinal' || a.playoffs === 'semifinal' || a.playoffs === 'final';
  let bonus = 0, prizes = 0;
  if (!closed) for (const p of world.players) {
    if (!contractedTo(p, clubId)) continue;
    const b = p.contract.bonus;
    // Playoff-Prämie folgt hier dem Plan (Annahme `playoffs`), Final- und Meisterprämie der erwarteten Chance
    const success = done ? (done.final ? b.final ?? 0 : 0) + (done.champion ? b.title ?? 0 : 0) : successBonusValue(world, clubId, { final: b.final, title: b.title }, 1);
    bonus += b.perPoint * CALC.PPG[posGroup(p.position)] * games + (inPlayoffs ? b.playoffs : 0) + success;
    prizes += (inPlayoffs ? b.playoffs : 0) + success;
  }
  // K-22 L60: Prämie der Mannschaft – erreichte Runden, sonst mit der Chance je Runde
  if (!closed && club.seasonGoal) {
    const rounds = compOf(world, clubId)?.series.filter((s) => s.high === clubId || s.low === clubId).map((s) => s.roundName) ?? [];
    const team = done ? bonusPayout(club, world.season, ['Viertelfinale', 'Halbfinale', 'Finale'].filter((r) => rounds.includes(r)), done.champion)
      : teamBonusCost(club, club.seasonGoal, roundChance(world, club, club.seasonGoal), world.season);
    bonus += team; prizes += team;
  }
  bonus *= CALC.BONUS[a.bonus];
  // K-22 L60: Sommerlager nach dem Saisonziel, solange es noch bevorsteht
  const camp = mode === 'season' || (!closed && world.date < campWindow(world.season).to && !club.finances.ledger.some((m) => m.details?.travel?.camp)) ? plannedCampCost(club, club.seasonGoal) : 0;
  const fm = fixedMonth(world, club);
  const sponsorBase = sponsorAnnual(club, world.season), extras = sponsorExtras(world, club, sponsorBase, club.seasonGoal);
  const lines: CalcResult['lines'] = {
    tickets: homes * gate,
    // Heimspiele nach der Hauptrunde: Tageskarten, Dauerkarten gelten weiter (K-22 L65)
    playoffs: po * post.tickets * att,
    catering: (homes * g.cateringIncome + po * post.cateringIncome) * att,
    merch: shopRev,
    sponsors: (sponsorBase + extras.extra) * share,
    media: club.finances.mediaIncome * share,
    // O-36: Nachwuchsförderung der Liga – einmal zum Saisonstart gebucht (Restsaison nur, solange noch nicht gebucht)
    youthFund: fundDue ? club.youthFund!.payout : 0,
    subsidy: (hasPatron(club) ? club.backer.grant : 0) * share,
    salaries: -pay.players * share,
    perks: -pay.perks * share,
    staff: -pay.staff * share,
    bonus: -bonus,
    social: -socialOf(pay.players + pay.staff) * share,
    youth: -fm.youth * months.length,
    arena: -((homes + poHome) * arenaPerGame(world, club) + fm.rent * months.length),
    gameday: -((homes - derbies) * gamedayCost(g.fans * att, false, club) + derbies * gamedayCost(g.fans * att, true, club) + po * post.gameday),
    security: -((homes - derbies) * securityCost(club, g.fans * att, false) + derbies * securityCost(club, g.fans * att, true) + po * post.security),
    matchday: -((homes * g.cateringCosts + po * post.cateringCosts) * att + shopCost),
    fees: -(ticketFee(homes * gate) + po * post.fees * att),
    // Reisen (S-02b): echte Entfernung je Auswärtsspiel im Spielplan, Playoffs mit dem Mittel der Liga
    travel: -(fx.filter((f) => f.away === clubId).reduce((t, f) => t + travelPerGame(world, clubId, f.home), 0) + poHome * travelPerGame(world, clubId) + camp),
    equipment: -fm.equipment * months.length,
    medical: -expectedMedical(world, club) * share,
    // P-08: erwartete Kosten der Ereignisse (Reparaturen, Strafen …) nach Größe des Vereins
    admin: -revenueOf(club) * EVT.PLAN_SHARE * share,
    license: -(fm.license * months.length + (homes + poHome) * refereePerGame(world, clubId) + (fundDue ? club.youthFund!.levy : 0)),
    office: -fm.office * months.length,
    marketing: -fm.marketing * months.length,
    sales: -(fm.sales * months.length + poHome * salesPerExtraGame(club)),
    fancare: -fm.fancare * months.length,
    mediaTeam: -fm.mediaTeam * months.length,
    mediaOwn: mediaOwnIncome(world, club) * share,
    venue: -fm.venue * months.length,
    build: -fm.build * months.length,
    // P-23: Unterhalt des Vereinsgeländes (Zeile nur, wenn es etwas zu zahlen gibt)
    ...(fm.grounds ? { grounds: -fm.grounds * months.length } : {}),
    rental: venueRental(club) * share,
    loges: logeIncome(world, club).total * share,
  };
  for (const k of Object.keys(lines) as LedgerCategory[]) lines[k] = Math.round(lines[k]! / 1000) * 1000;
  // Kostenarten (A-25): Monatsposten nach denselben Gewichten wie die Buchung, Spiel- und Einzelposten nach ihrem Treiber
  const sp = isHuman(club) ? costSplits(world, club) : {};
  const human = isHuman(club);
  const spon = sponsorAnnual(club, world.season) * share;
  const details: CalcResult['details'] = {
    salaries: sp.salaries, perks: sp.perks, staff: sp.staff, social: sp.social, youth: sp.youth,
  };
  const out: CalcResult['details'] = {};
  for (const [cat, w] of Object.entries(details) as [LedgerCategory, Record<string, number>][]) {
    if (!w || !lines[cat]) continue;
    out[cat] = splitAmount(lines[cat]!, w);
  }
  // Sponsoren: Verträge anteilig, Boni als eigene Kostenart
  if (sp.sponsors && Object.keys(sp.sponsors).length && lines.sponsors) {
    const tot = Object.values(sp.sponsors).reduce((t, v) => t + v, 0);
    out.sponsors = Object.fromEntries(Object.entries(sp.sponsors).map(([k, v]) => [k, Math.round((v / tot) * spon / 1000) * 1000]));
    out.sponsors.bonus = lines.sponsors - Object.values(out.sponsors).reduce((t, v) => t + v, 0);
  }
  // Lizenz: feste Beträge anteilig, Schiedsrichter je Heimspiel
  const referee = -Math.round(((homes + poHome) * refereePerGame(world, clubId)) / 1000) * 1000;
  if (human && lines.license) out.license = { ...splitAmount(lines.license - referee, sp.license ?? {}), ...(referee ? { referee } : {}) };
  const one = (cat: LedgerCategory, k: string) => { if (human && lines[cat]) out[cat] = { [k]: lines[cat]! }; };
  // Tickets und Catering nach Platzkategorie wie die Buchung; Dauerkarten stehen im Plan bei ihrer Kategorie
  const by = (cat: LedgerCategory, w: Record<string, number>) => { if (human && lines[cat]) out[cat] = splitAmount(lines[cat]!, w); };
  by('tickets', g.ticketsBy); by('playoffs', g.ticketsBy); by('catering', g.cateringBy);
  if (human && lines.travel) out.travel = camp ? { away: lines.travel + Math.round(camp / 1000) * 1000, camp: -Math.round(camp / 1000) * 1000 } : { away: lines.travel };
  one('subsidy', 'grant'); one('build', 'loans'); one('bonus', 'players');
  const rent = -Math.round((fm.rent * months.length) / 1000) * 1000;
  if (human && lines.arena) out.arena = { games: lines.arena - rent, ...(rent ? { rent } : {}) };
  const shopPlan = -Math.round(shopCost / 1000) * 1000;
  if (human && lines.matchday) out.matchday = { catering: lines.matchday - shopPlan, ...(shopPlan ? { shop: shopPlan } : {}) };
  for (const parts of Object.values(out)) for (const k of Object.keys(parts!)) if (!parts![k]) delete parts![k];
  const reserve = mode === 'season' ? -Math.round((club.finances.budget * CALC.RESERVE[a.reserve]) / 10_000) * 10_000 : 0;
  const income = INCOME.reduce((t, k) => t + (lines[k] ?? 0), 0);
  const expense = EXPENSE.reduce((t, k) => t + (lines[k] ?? 0), 0) + reserve;
  const swing = closed || done ? 0 : extras.upside - prizes * CALC.BONUS[a.bonus];
  return { lines, reserve, income, expense, result: income + expense, swing, details: out };
}

/** Annahmen ändern oder festschreiben (Eingabe des Managers, `fix` speichert die Planwerte) */
export function setSeasonPlan(world: World, clubId: string, a: PlanAssumptions, fix: boolean): World;
export function setSeasonPlan(world: World, clubId: string, a: PlanAssumptions, fix: boolean): World | Refused {
  if (typeof fix !== 'boolean' || !isRecord(a) || !(['attendance', 'playoffs', 'bonus', 'reserve'] as const).every((k) => isOneOf(a[k], SeasonPlanSchema.shape[k].removeDefault().options))) return refuseInput(world);
  const club = clubOf(world, clubId);
  if (!club || club.finances.plan?.fixedOn) return world;
  const calc = fix ? seasonCalc(world, clubId, a) : null;
  const plan: SeasonPlan = {
    season: world.season, ...a,
    fixedOn: fix ? world.date : null,
    lines: calc ? { ...calc.lines, reserve: calc.reserve } as Record<string, number> : {},
    ...(calc ? { details: calc.details as Record<string, Record<string, number>> } : {}),
  };
  return updateClub(world, clubId, (c) => ({ ...c, finances: { ...c.finances, plan } }));
}

/** Kostenart innerhalb eines Postens (A-25): Ist bisher, Hochrechnung, Plan, Vorjahr (null = nicht aufteilbar) */
export interface BudgetPart { key: string; actual: number; projection: number | null; plan: number | null; prev: number | null }
export interface BudgetRow { cat: LedgerCategory | 'reserve'; plan: number; actual: number; projection: number; prev: number | null; parts: BudgetPart[] }
export interface BudgetOverview {
  assumptions: PlanAssumptions;
  fixed: boolean;
  rows: BudgetRow[];
  plan: number;
  actual: number;
  projection: number;
  balance: number;
  /** Kontostand am Saisonende laut Hochrechnung */
  endBalance: number;
  creditLine: number;
  frozen: boolean;
  /** Etatkürzung (positiv) bzw. Reinvestition (negativ) aus der Vorsaison */
  carry: number;
  /** Zusatztilgung, die der Vorstand dem Manager empfiehlt (A-149) */
  paydown: number;
}

/** Plan, Ist und Hochrechnung je Kategorie (Anzeige Finanzen › Kalkulation, KI-Vorsicht) */
export function budgetOverview(world: World, clubId: string): BudgetOverview {
  const club = clubOf(world, clubId)!;
  const p = club.finances.plan?.season === world.season ? club.finances.plan : null;
  const a: PlanAssumptions = p ? { attendance: p.attendance, playoffs: p.playoffs, bonus: p.bonus, reserve: p.reserve } : defaultAssumptions(club);
  const fixed = !!p?.fixedOn;
  const planCalc = fixed ? null : seasonCalc(world, clubId, a);
  const rest = seasonCalc(world, clubId, a, 'rest');
  const actualOf = new Map<string, number>();
  for (const m of club.finances.ledger) for (const [k, v] of Object.entries(m.items)) actualOf.set(k, (actualOf.get(k) ?? 0) + v);
  const cats: (LedgerCategory | 'reserve')[] = [...INCOME, ...EXPENSE, 'reserve'];
  const actualParts = sumDetails(club.finances.ledger);
  const prevSeason = club.finances.history?.find((h) => h.season === world.season - 1);
  const planParts = (fixed ? p!.details : planCalc!.details) as Record<string, Record<string, number>> | undefined;
  const restParts = rest.details as Record<string, Record<string, number>>;
  const rows: BudgetRow[] = cats.map((cat) => {
    const plan = fixed ? (p!.lines[cat] ?? 0) : cat === 'reserve' ? planCalc!.reserve : (planCalc!.lines[cat as LedgerCategory] ?? 0);
    const actual = cat === 'reserve' ? 0 : actualOf.get(cat) ?? 0;
    const projection = cat === 'reserve' ? 0 : actual + (rest.lines[cat as LedgerCategory] ?? 0);
    const prev = prevSeason ? prevSeason.items[cat] ?? 0 : null;
    return { cat, plan, actual, projection, prev, parts: cat === 'reserve' ? [] : partsOf(actual, actualParts[cat], planParts?.[cat], restParts[cat], prevSeason ? prevSeason.items[cat] ?? 0 : null, prevSeason?.details?.[cat]) };
  }).filter((r) => r.plan || r.actual || r.projection || r.prev);
  const sum = (k: 'plan' | 'actual' | 'projection') => rows.reduce((t, r) => t + r[k], 0);
  const actual = sum('actual');
  const projection = sum('projection');
  return {
    assumptions: a, fixed, rows, plan: sum('plan'), actual, projection,
    balance: club.finances.balance,
    endBalance: club.finances.balance - actual + projection,
    creditLine: creditLine(club),
    frozen: club.finances.frozen,
    carry: club.finances.carry, paydown: club.plan?.season === world.season ? club.plan.money.paydown ?? 0 : 0,
  };
}

/**
 * Kostenarten eines Postens (A-25): Vereinigung aus Ist, Plan und Vorjahr. Nicht zugeordnete Beträge (alte Buchungen, Ereignisse)
 * erscheinen als „übrige“. Ohne jede Aufteilung: leere Liste.
 */
function partsOf(actual: number, act?: Record<string, number>, plan?: Record<string, number>, rest?: Record<string, number>, prevTotal?: number | null, prev?: Record<string, number>): BudgetPart[] {
  if (!act && !plan && !prev) return [];
  const keys = [...new Set([...Object.keys(plan ?? {}), ...Object.keys(act ?? {}), ...Object.keys(prev ?? {})])];
  const sum = (r?: Record<string, number>) => Object.values(r ?? {}).reduce((t, v) => t + v, 0);
  const parts: BudgetPart[] = keys.map((key) => ({
    key,
    actual: act?.[key] ?? 0,
    projection: plan ? (act?.[key] ?? 0) + (rest?.[key] ?? 0) : null,
    plan: plan ? plan[key] ?? 0 : null,
    prev: prev ? prev[key] ?? 0 : null,
  }));
  const restActual = actual - sum(act);
  const restPrev = prev && prevTotal != null ? prevTotal - sum(prev) : 0;
  if (Math.abs(restActual) >= 2500 || Math.abs(restPrev) >= 2500) {
    const o = parts.find((x) => x.key === 'other');
    if (o) { o.actual += restActual; if (o.prev != null) o.prev += restPrev; }
    else parts.push({ key: 'other', actual: restActual, projection: null, plan: null, prev: prev ? restPrev : null });
  }
  return parts.filter((x) => x.actual || x.plan || x.prev).sort((a, b) => Math.abs(b.plan ?? b.actual) - Math.abs(a.plan ?? a.actual));
}

/** Hochgerechneter Kontostand am Saisonende (realistische Annahmen; KI-Vorsicht) */
export function seasonOutlook(world: World, club: Club): number {
  const rest = seasonCalc(world, club.id, defaultAssumptions(club), 'rest');
  return club.finances.balance + rest.result;
}
