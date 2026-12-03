/**
 * Saisonkalkulation (Wunsch Matthias 30.11.2026): Planwerte je Kategorie aus Annahmen, Ist aus dem Monatsbuch,
 * Hochrechnung = Ist + Rest der Saison nach denselben Annahmen. Formeln wie in economy.ts / stadium (gleiche Grundlagen).
 */
import { logeIncome } from './venue/loges.ts';
import type { Club, SeasonPlan, World } from '@ehm/schema';
import { fixturesOfClub, leagueOfClub, levelOfClub } from './leagues.ts';
import { monthKey, monthsBetween } from './calendar.ts';
import { payrollOf, creditLine, E, INCOME, EXPENSE, type LedgerCategory } from './economy.ts';
import { venueRental } from './venue/money.ts';
import { arenaPerGame, expectedMedical, fixedMonth, gamedayCost, refereePerGame, securityCost, socialOf, ticketFee, travelPerGame } from './costs.ts';
import { mediaOwnIncome, outletsMonth, salesPerExtraGame } from './business/costs.ts';
import { marketingShop } from './business/effects.ts';
import { sponsorAnnual } from './sponsors/index.ts';
import { hasPatron } from './backers.ts';
import { expectedHomeGame } from './stadium/index.ts';
import { ST } from './stadium/constants.ts';
import { posGroup } from './positions.ts';
import { CALC, COSTS } from './config/economy.ts';
import { updateClub } from './update.ts';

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
}

/**
 * Kalkulation für die ganze Saison (`mode = 'season'`) oder nur den Rest ab heute (`'rest'`, für die Hochrechnung).
 * Heimspiele aus dem Spielplan, Playoff-Heimspiele aus der Annahme, Monatswerte anteilig.
 */
export function seasonCalc(world: World, clubId: string, a: PlanAssumptions, mode: 'season' | 'rest' = 'season'): CalcResult {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const fx = fixturesOfClub(world, clubId).filter((f) => f.stage === 'regular' && (mode === 'season' || !f.result));
  const homes = fx.filter((f) => f.home === clubId).length;
  const aways = fx.filter((f) => f.away === clubId).length;
  const playedPostHome = fixturesOfClub(world, clubId).filter((f) => f.stage !== 'regular' && f.result && f.home === clubId).length;
  const playdowns = a.playoffs === 'none' && leagueOfClub(world, clubId).format.playdowns ? CALC.PLAYDOWNS : 0;
  const poHome = Math.max(0, CALC.PLAYOFFS[a.playoffs] + playdowns - (mode === 'rest' ? playedPostHome : 0));
  const months = monthsBetween(mode === 'season' ? `${world.season}-08` : monthKey(world.date), seasonEnd(world));
  const share = months.length / 12;
  const att = CALC.ATTENDANCE[a.attendance];
  const g = expectedHomeGame(world, club);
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
  // Prämien: erwartete Scorerpunkte der restlichen Spiele, Playoff-Prämie ab Viertelfinale
  const games = homes + aways;
  const quarter = a.playoffs === 'quarterfinal' || a.playoffs === 'semifinal' || a.playoffs === 'final';
  let bonus = 0;
  for (const p of world.players) {
    if (p.contract?.clubId !== clubId) continue;
    bonus += p.contract.bonus.perPoint * CALC.PPG[posGroup(p.position)] * games + (quarter ? p.contract.bonus.playoffs : 0);
  }
  bonus *= CALC.BONUS[a.bonus];
  const fm = fixedMonth(world, club);
  const lines: CalcResult['lines'] = {
    tickets: homes * g.tickets * att,
    // Playoff-Heimspiele: Umsatz × Playoff-Faktor (W-07)
    playoffs: poHome * g.tickets * att * CALC.PLAYOFF_GAME,
    catering: (homes + poHome * CALC.PLAYOFF_GAME) * g.cateringIncome * att,
    merch: shopRev,
    sponsors: sponsorAnnual(club, world.season) * share * (1 + CALC.SPONSOR_EXTRA),
    media: club.finances.mediaIncome * share,
    subsidy: (hasPatron(club) ? club.backer.grant : 0) * share,
    salaries: -pay.players * share,
    perks: -pay.perks * share,
    staff: -pay.staff * share,
    bonus: -bonus,
    social: -socialOf(pay.players + pay.staff) * share,
    youth: -fm.youth * months.length,
    arena: -((homes + poHome) * arenaPerGame(world, club) + fm.rent * months.length),
    gameday: -(homes * gamedayCost(g.fans * att, false, club) + poHome * gamedayCost(g.fans * att, true, club)),
    security: -(homes * securityCost(club, g.fans * att, false) + poHome * securityCost(club, g.fans * att, true)),
    matchday: -((homes + poHome * CALC.PLAYOFF_GAME) * g.cateringCosts * att + shopCost),
    fees: -ticketFee((homes + poHome * CALC.PLAYOFF_GAME) * g.tickets * att),
    // Reisen (S-02b): echte Entfernung je Auswärtsspiel im Spielplan, Playoffs mit dem Mittel der Liga
    travel: -(fx.filter((f) => f.away === clubId).reduce((t, f) => t + travelPerGame(world, clubId, f.home), 0) + poHome * travelPerGame(world, clubId)),
    equipment: -fm.equipment * months.length,
    medical: -expectedMedical() * share,
    license: -(fm.license * months.length + (homes + poHome) * refereePerGame(world, clubId)),
    office: -fm.office * months.length,
    marketing: -fm.marketing * months.length,
    sales: -(fm.sales * months.length + poHome * salesPerExtraGame(club)),
    fancare: -fm.fancare * months.length,
    mediaTeam: -fm.mediaTeam * months.length,
    mediaOwn: mediaOwnIncome(world, club) * share,
    venue: -fm.venue * months.length,
    build: -fm.build * months.length,
    rental: venueRental(club) * share,
    loges: logeIncome(world, club).total * share,
  };
  // Ligaumlage (S-02b): Anteil an den geplanten Einnahmen (ohne Zuschüsse)
  lines.levy = -INCOME.filter((k) => k !== 'subsidy').reduce((t, k) => t + Math.max(0, lines[k] ?? 0), 0) * (COSTS.LEAGUE_LEVY[levelOfClub(world, clubId)] ?? 0);
  for (const k of Object.keys(lines) as LedgerCategory[]) lines[k] = Math.round(lines[k]! / 1000) * 1000;
  const reserve = mode === 'season' ? -Math.round((club.finances.budget * CALC.RESERVE[a.reserve]) / 10_000) * 10_000 : 0;
  const income = INCOME.reduce((t, k) => t + (lines[k] ?? 0), 0);
  const expense = EXPENSE.reduce((t, k) => t + (lines[k] ?? 0), 0) + reserve;
  return { lines, reserve, income, expense, result: income + expense };
}

/** Annahmen ändern oder festschreiben (Eingabe des Managers, `fix` speichert die Planwerte) */
export function setSeasonPlan(world: World, clubId: string, a: PlanAssumptions, fix: boolean): World {
  const club = world.clubs.find((c) => c.id === clubId);
  if (!club || club.finances.plan?.fixedOn) return world;
  const calc = fix ? seasonCalc(world, clubId, a) : null;
  const plan: SeasonPlan = {
    season: world.season, ...a,
    fixedOn: fix ? world.date : null,
    lines: calc ? { ...calc.lines, reserve: calc.reserve } as Record<string, number> : {},
  };
  return updateClub(world, clubId, (c) => ({ ...c, finances: { ...c.finances, plan } }));
}

export interface BudgetRow { cat: LedgerCategory | 'reserve'; plan: number; actual: number; projection: number }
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
}

/** Plan, Ist und Hochrechnung je Kategorie (Anzeige Finanzen › Kalkulation, KI-Vorsicht) */
export function budgetOverview(world: World, clubId: string): BudgetOverview {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const p = club.finances.plan?.season === world.season ? club.finances.plan : null;
  const a: PlanAssumptions = p ? { attendance: p.attendance, playoffs: p.playoffs, bonus: p.bonus, reserve: p.reserve } : defaultAssumptions(club);
  const fixed = !!p?.fixedOn;
  const planCalc = fixed ? null : seasonCalc(world, clubId, a);
  const rest = seasonCalc(world, clubId, a, 'rest');
  const actualOf = new Map<string, number>();
  for (const m of club.finances.ledger) for (const [k, v] of Object.entries(m.items)) actualOf.set(k, (actualOf.get(k) ?? 0) + v);
  const cats: (LedgerCategory | 'reserve')[] = [...INCOME, ...EXPENSE, 'reserve'];
  const rows = cats.map((cat) => {
    const plan = fixed ? (p!.lines[cat] ?? 0) : cat === 'reserve' ? planCalc!.reserve : (planCalc!.lines[cat as LedgerCategory] ?? 0);
    const actual = cat === 'reserve' ? 0 : actualOf.get(cat) ?? 0;
    const projection = cat === 'reserve' ? 0 : actual + (rest.lines[cat as LedgerCategory] ?? 0);
    return { cat, plan, actual, projection };
  }).filter((r) => r.plan || r.actual || r.projection);
  const sum = (k: 'plan' | 'actual' | 'projection') => rows.reduce((t, r) => t + r[k], 0);
  const actual = sum('actual');
  const projection = sum('projection');
  return {
    assumptions: a, fixed, rows, plan: sum('plan'), actual, projection,
    balance: club.finances.balance,
    endBalance: club.finances.balance - actual + projection,
    creditLine: creditLine(club),
    frozen: club.finances.frozen,
    carry: club.finances.carry,
  };
}

/** Hochgerechneter Kontostand am Saisonende (realistische Annahmen; KI-Vorsicht) */
export function seasonOutlook(world: World, club: Club): number {
  const rest = seasonCalc(world, club.id, defaultAssumptions(club), 'rest');
  return club.finances.balance + rest.result;
}
