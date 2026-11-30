import { compOf, fixturesOfClub, leagueOfClub } from './leagues.ts';
import type { World, Club, Fixture, News } from '@ehm/schema';
import { monthKey, monthsBetween, nextMonth } from './calendar.ts';
import { teamStrength } from './lineup.ts';
import { perkCost } from './market/index.ts';
import { sponsorAnnual, sponsorMonth, sponsorSeasonEnd } from './sponsors/index.ts';
import { beginSeasonStadium, expectedHomeGame, expectedShopSeason, settleHomeGame, shopMonth, stadiumMonth, type GameForecast } from './stadium/index.ts';
import { E, PLAN, DEBT, BUDGET_FOLLOW } from './config/economy.ts';
import { isHuman } from './managers.ts';
import { addNews } from './news.ts';
import { fmtK } from './format.ts';

/**
 * Wirtschaft (Basis): Ticketing, Catering, Fanshop, Sponsoren, Medien, Gehälter, Halle, Reisen, Verwaltung.
 * Zuschauer, Preise und Catering rechnet `stadium.ts`; hier wird gebucht und geplant.
 * Die Saison wird so geplant, dass ein Verein bei erwartetem Verlauf ungefähr bei null landet;
 * sportlicher Erfolg (Zuschauer, Playoff-Heimspiele) entscheidet über Gewinn oder Verlust.
 */

export type LedgerCategory =
  | 'tickets' | 'catering' | 'merch' | 'sponsors' | 'media' | 'playoffs' | 'subsidy'
  | 'salaries' | 'perks' | 'bonus' | 'staff' | 'arena' | 'matchday' | 'travel' | 'admin' | 'interest';

export const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  tickets: 'Ticketing', catering: 'Catering', merch: 'Fanshop & Merchandising', subsidy: 'Zuschüsse der Gesellschafter', sponsors: 'Sponsoring', media: 'Medien', playoffs: 'Playoff-Ticketing',
  salaries: 'Gehälter Spieler', perks: 'Nebenleistungen (Wohnung, Auto, …)', bonus: 'Prämien', staff: 'Gehälter Staff', arena: 'Halle', matchday: 'Stadionbetrieb (Catering, Fanshop, Aktionen)', travel: 'Reisen', admin: 'Verwaltung & Betrieb', interest: 'Zinsen (Konto im Minus)',
};
export const INCOME: LedgerCategory[] = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy'];
export const EXPENSE: LedgerCategory[] = ['salaries', 'perks', 'bonus', 'staff', 'arena', 'matchday', 'travel', 'admin', 'interest'];

/** Kreditlinie eines Vereins in Euro (positiv); darunter gilt eine Transfersperre */
export const creditLine = (club: Club): number => Math.round(club.finances.budget * DEBT.CREDIT_LINE[club.profile]);

export { E, DEBT };

export const GOAL_LABEL = {
  title: 'Finale erreichen', semifinal: 'Halbfinale erreichen', quarterfinal: 'Direkt ins Viertelfinale',
  prePlayoffs: 'Pre-Playoffs erreichen', survival: 'Klassenerhalt',
} as const;
const { GOAL_PLACE } = PLAN;

export function payrollOf(world: World, clubId: string): { players: number; perks: number; staff: number } {
  let players = 0, staff = 0, perks = 0;
  for (const p of world.players) {
    if (p.contract?.clubId !== clubId) continue;
    players += p.contract.salary;
    perks += perkCost(p.contract.perks);
  }
  for (const s of world.staff) if (s.contract?.clubId === clubId) staff += s.contract.salary;
  return { players, perks, staff };
}

export function baseFill(club: Club): number {
  return 0.5 + 0.4 * (club.fanBase / 100);
}
function homeGames(world: World, clubId: string): number {
  return fixturesOfClub(world, clubId).filter((f) => f.stage === 'regular' && f.home === clubId).length;
}

/** Saisonplanung: Ziel, Sponsoren, Medien, Gehaltsetat (Zuschauer und Catering nach den Preisen im Stadion). */
export function beginSeasonFinances(world: World): World {
  const byId = new Map(world.players.map((p) => [p.id, p]));
  // Saisonziel nach Kaderstärke innerhalb der eigenen Liga (Staffel)
  const playing = (c: Club) => !!compOf(world, c.id) && !!c.matchplan;
  const ranked = new Map<string, string[]>();
  for (const c of world.clubs.filter(playing)) ranked.set(c.leagueId, [...(ranked.get(c.leagueId) ?? []), c.id]);
  const strength = new Map(world.clubs.filter(playing).map((c) => [c.id, teamStrength(c.matchplan!, byId)]));
  for (const [k, ids] of ranked) ranked.set(k, ids.sort((a, b) => strength.get(b)! - strength.get(a)!));
  const clubs = world.clubs.map((c0) => {
    if (!playing(c0)) return c0;
    const c = beginSeasonStadium(c0);
    const lf = leagueOfClub(world, c.id).budgetFactor;
    // Grundetat für die Sponsorenplanung; Sanierung (carry > 0) kürzt nur die Ausgaben, Reinvestition (carry < 0) fließt in den Betrieb
    const base = c.finances.budget;
    const budget = base - Math.max(0, c.finances.carry);
    const rank = ranked.get(c.leagueId)!.indexOf(c.id) + 1;
    const goal = rank <= 2 ? 'title' : rank <= 4 ? 'semifinal' : rank <= 6 ? 'quarterfinal' : rank <= 10 ? 'prePlayoffs' : 'survival';
    const pay = payrollOf(world, c.id);
    const games = homeGames(world, c.id);
    const exp = expectedHomeGame(world, c);
    const expMatchday = games * (exp.tickets + exp.catering) + expectedShopSeason(c);
    const fixedCosts = pay.players + pay.perks + pay.staff + games * c.arena.capacity * E.ARENA_PER_SEAT + games * E.TRAVEL_PER_GAME;
    const admin = Math.max(base * PLAN.ADMIN_MIN, base - fixedCosts);
    const media = Math.round(E.MEDIA_PER_CLUB * lf);
    const sponsors = Math.max(base * PLAN.SPONSORS_MIN, (fixedCosts + admin - expMatchday - media - E.EXPECTED_PLAYOFF_SHARE * lf) / (1 + (PLAN.SPONSOR_UPLIFT[leagueOfClub(world, c.id).level] ?? 0.2)));
    return {
      ...c,
      seasonGoal: goal as Club['seasonGoal'],
      finances: {
        ...c.finances,
        sponsorIncome: Math.round(sponsors / 1000) * 1000,
        mediaIncome: media,
        // gekürzter Etat (Sanierung): Gehaltsrahmen ohne Bestandsschutz
        salaryBudget: Math.round((c.finances.carry > 0 ? budget * PLAN.SALARY_BUDGET_MIN : Math.max(budget * PLAN.SALARY_BUDGET_MIN, pay.players + pay.perks + pay.staff)) / 10_000) * 10_000,
        ledger: [],
        attendance: [],
      },
    };
  });
  return { ...world, clubs };
}

/** Monatliche Verwaltungskosten aus dem Etat (gleiche Formel wie in der Saisonplanung). */
export function adminPerMonth(world: World, club: Club): number {
  const pay = payrollOf(world, club.id);
  const games = homeGames(world, club.id);
  const fixed = pay.players + pay.perks + pay.staff + games * club.arena.capacity * E.ARENA_PER_SEAT + games * E.TRAVEL_PER_GAME;
  const budget = club.finances.budget - club.finances.carry;
  const boost = Math.max(0, -club.finances.carry);
  // Verwaltung gibt nicht viel mehr aus, als hereinkommt: höchstens erwartete Einnahmen (echte Sponsorenverträge) minus Fixkosten plus Toleranz
  const exp = expectedHomeGame(world, club);
  const income = sponsorAnnual(club, world.season) + club.finances.mediaIncome + games * (exp.tickets + exp.catering) + expectedShopSeason(club)
    + E.EXPECTED_PLAYOFF_SHARE * leagueOfClub(world, club.id).budgetFactor;
  return Math.max(budget * PLAN.ADMIN_MIN, Math.min(budget - fixed, income - fixed + club.finances.budget * PLAN.ADMIN_GAP_TOLERANCE + boost)) / 12;
}

/** Ausgabe im laufenden Monat buchen (z. B. Abfindung) */
export function bookExpense(world: World, clubId: string, cat: LedgerCategory, amount: number): World {
  return { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? book(c, monthKey(world.date), cat, -amount) : c)) };
}

function book(club: Club, month: string, cat: LedgerCategory, amount: number): Club {
  const ledger = club.finances.ledger.map((m) => ({ month: m.month, items: { ...m.items } }));
  let entry = ledger.find((m) => m.month === month);
  if (!entry) { entry = { month, items: {} }; ledger.push(entry); ledger.sort((a, b) => a.month.localeCompare(b.month)); }
  entry.items[cat] = (entry.items[cat] ?? 0) + amount;
  return { ...club, finances: { ...club.finances, ledger, balance: Math.round(club.finances.balance + amount) } };
}

/** Einnahmen/Ausgaben eines gespielten Spiels buchen (Heimspiel: Zuschauer aus der Prognose vor dem Spiel). */
export function bookFixture(world: World, fixture: Fixture, fc: GameForecast | null): World {
  const month = monthKey(fixture.date);
  let w = world;
  if (fc) {
    const s = settleHomeGame(w, fixture, fc);
    w = s.world;
    const post = fixture.stage !== 'regular';
    w = {
      ...w,
      clubs: w.clubs.map((c) => {
        if (c.id !== fixture.home) return c;
        let x = book(c, month, post ? 'playoffs' : 'tickets', s.report.tickets);
        x = book(x, month, 'catering', s.report.catering);
        if (s.report.costs) x = book(x, month, 'matchday', -s.report.costs);
        x = book(x, month, 'arena', -c.arena.capacity * E.ARENA_PER_SEAT);
        return { ...x, finances: { ...x.finances, attendance: [...x.finances.attendance, fc.total] } };
      }),
    };
  }
  return { ...w, clubs: w.clubs.map((c) => (c.id === fixture.away ? book(c, month, 'travel', -E.TRAVEL_PER_GAME) : c)) };
}

/** Monatsabschluss: laufende Einnahmen und Ausgaben, Vorstandsvertrauen. */
export function closeMonth(world: World, month: string, place: (clubId: string) => number | null): World {
  const news: News[] = [];
  const clubs = world.clubs.map((c) => {
    // Vereine ohne Spielbetrieb (Regionalliga) führen kein Monatsbuch
    if (!c.matchplan) return c;
    const pay = payrollOf(world, c.id);
    let x = book(c, month, 'salaries', -pay.players / 12);
    if (pay.perks) x = book(x, month, 'perks', -pay.perks / 12);
    x = book(x, month, 'staff', -pay.staff / 12);
    x = book(x, month, 'sponsors', sponsorAnnual(c, world.season) / 12);
    x = book(x, month, 'media', c.finances.mediaIncome / 12);
    const shop = shopMonth(world, c, month);
    x = book(x, month, 'merch', shop.revenue);
    x = book(x, month, 'matchday', -shop.costs);
    x = book(x, month, 'admin', -adminPerMonth(world, c));
    // Vorstand
    let conf = x.boardConfidence;
    const p = place(c.id);
    if (p && c.seasonGoal) conf += Math.max(-PLAN.TRUST_PLACE_MAX, Math.min(PLAN.TRUST_PLACE_MAX, (GOAL_PLACE[c.seasonGoal] - p) * PLAN.TRUST_PER_PLACE));
    const ratio = (pay.players + pay.perks + pay.staff) / Math.max(1, c.finances.salaryBudget);
    if (ratio > 1.0) conf -= Math.min(PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * PLAN.TRUST_OVERSPEND);
    // Schulden: Zinsen, Vertrauen, Transfersperre unter der Kreditlinie (DEBT)
    if (x.finances.balance < 0) {
      x = book(x, month, 'interest', Math.round((x.finances.balance * DEBT.INTEREST_YEAR) / 12));
      conf -= DEBT.TRUST_NEGATIVE;
    }
    const below = x.finances.balance < -creditLine(x);
    if (below) conf -= DEBT.TRUST_BELOW_LINE - DEBT.TRUST_NEGATIVE;
    if (below !== x.finances.frozen) {
      x = { ...x, finances: { ...x.finances, frozen: below } };
      if (isHuman(x)) news.push({ date: world.date, kind: 'info', mine: true, text: below
        ? `Krisensitzung bei ${x.name}: Das Konto liegt unter der Kreditlinie (−${fmtK(creditLine(x))}). Bis es wieder darüber liegt, gilt eine Transfersperre für neue Spieler.`
        : `Aufatmen bei ${x.name}: Das Konto liegt wieder über der Kreditlinie – die Transfersperre ist aufgehoben.` });
    }
    return { ...x, boardConfidence: Math.round(Math.max(0, Math.min(100, conf))) };
  });
  return addNews({ ...world, clubs }, news);
}

/** Alle Monatsabschlüsse zwischen zwei Daten. */
export function closeMonthsBetween(world: World, fromIso: string, toIso: string, place: (clubId: string) => number | null): World {
  let w = world;
  for (const m of monthsBetween(monthKey(fromIso), monthKey(toIso))) {
    w = closeMonth(w, m, place);
    // Stadion: Preise der KI und des Geschäftsführers
    w = stadiumMonth(w);
    // Sponsoren: Zufriedenheit, Ausstiege, Angebote für freie Flächen
    w = sponsorMonth(w, m, place, (c) => (c.seasonGoal ? GOAL_PLACE[c.seasonGoal] : null));
  }
  return w;
}

/** Nach dem letzten Spiel: Prämien auszahlen. */
export function evaluateSeason(world: World): World {
  const reached = (clubId: string, round: string) => !!compOf(world, clubId)?.series.some((s) => s.roundName === round && (s.high === clubId || s.low === clubId));
  const clubs = world.clubs.map((c) => {
    const comp = compOf(world, c.id);
    if (!comp) return c;
    // Das Vertrauen bewertet der Vorstand erst in der Saisonbilanz (board.ts)
    let x = c;
    // Prämien auszahlen
    const quarter = reached(c.id, 'Viertelfinale') || reached(c.id, 'Halbfinale') || reached(c.id, 'Finale');
    let bonus = 0;
    for (const p of world.players) {
      if (p.contract?.clubId !== c.id) continue;
      const st = [comp.stats.regular[p.id], comp.stats.post[p.id]];
      const points = st.reduce((s, l) => s + (l ? l.g + l.a : 0), 0);
      bonus += p.contract.bonus.perPoint * points + (quarter ? p.contract.bonus.playoffs : 0);
    }
    if (bonus) x = book(x, monthKey(world.date), 'bonus', -bonus);
    return x;
  });
  // Sponsoren-Boni (Playoffs, Platzierung, Zuschauer) und fehlende Pflichttermine
  const sp = sponsorSeasonEnd({ ...world, clubs }, reached);
  return { ...sp.world, clubs: sp.world.clubs.map((c) => (sp.bonus.get(c.id) ? book(c, monthKey(world.date), 'sponsors', sp.bonus.get(c.id)!) : c)) };
}

export interface ForecastMonth { month: string; income: number; expense: number; balance: number; actual: boolean }

/** Liquiditätsprognose bis Juli des Folgejahres (Ist-Werte + Plan). */
export function liquidityForecast(world: World, clubId: string): ForecastMonth[] {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const end = `${world.season + 1}-08`;
  const fx = fixturesOfClub(world, clubId);
  const current = monthKey(world.date);
  const out: ForecastMonth[] = [];
  // Ist
  let balance = club.finances.balance;
  const ledgerTotal = club.finances.ledger.reduce((s, m) => s + Object.values(m.items).reduce((a, b) => a + b, 0), 0);
  let running = club.finances.balance - ledgerTotal;
  for (const m of club.finances.ledger) {
    const inc = Object.entries(m.items).filter(([k]) => INCOME.includes(k as LedgerCategory)).reduce((s, [, v]) => s + v, 0);
    const exp = Object.entries(m.items).filter(([k]) => EXPENSE.includes(k as LedgerCategory)).reduce((s, [, v]) => s + v, 0);
    running += inc + exp;
    out.push({ month: m.month, income: inc, expense: exp, balance: running, actual: m.month < current });
  }
  // Plan ab aktuellem Monat
  const pay = payrollOf(world, clubId);
  const game = expectedHomeGame(world, club);
  const shopM = expectedShopSeason(club) / 12;
  const monthly = { inc: (sponsorAnnual(club, world.season) + club.finances.mediaIncome) / 12 + shopM, exp: (pay.players + pay.perks + pay.staff) / 12 + adminPerMonth(world, club) };
  const startMonth = out.length && out[out.length - 1].month >= current ? nextMonth(out[out.length - 1].month) : current;
  balance = running;
  for (const m of monthsBetween(startMonth, end)) {
    const homes = fx.filter((f) => !f.result && f.home === clubId && monthKey(f.date) === m).length;
    const aways = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).length;
    const inc = monthly.inc + homes * (game.tickets + game.catering);
    const exp = -monthly.exp - homes * club.arena.capacity * E.ARENA_PER_SEAT - aways * E.TRAVEL_PER_GAME;
    balance += inc + exp;
    out.push({ month: m, income: inc, expense: exp, balance, actual: false });
  }
  return out;
}

/**
 * Saisonwechsel der Finanzen (vor der neuen Saisonplanung): Fehlbetrag mindert den Etat (Stufe 3),
 * tiefes Minus bringt einen Punktabzug (Stufe 4), Wiederholung binnen DEBT.REPEAT_SEASONS kostet den Manager den Job.
 * `season` = neue Saison. Gilt für alle Vereine; Nachrichten nur für den Manager-Verein.
 */
export function seasonEndDebt(world: World, season: number): World {
  const news: News[] = [];
  let fired: World['fired'] = world.fired;
  const clubs = world.clubs.map((c) => {
    if (!c.matchplan) return c;
    const bal = c.finances.balance;
    const human = isHuman(c);
    let f = { ...c.finances, carry: 0, penalty: c.finances.penalty?.season === season ? c.finances.penalty : null, plan: null };
    if (bal < 0) {
      f.carry = Math.round(Math.min(-bal * DEBT.CARRY_SHARE, c.finances.budget * DEBT.CARRY_MAX) / 10_000) * 10_000;
      if (human) news.push({ date: world.date, kind: 'info', mine: true, text: `Saisonabschluss im Minus (${fmtK(bal, true)}): Der Vorstand kürzt den Etat der neuen Saison um ${fmtK(f.carry)}.` });
    } else if (c.finances.ledger.length) {
      // Reinvestition: Überschuss über dem Ziel fließt in der neuen Saison in den Betrieb (Infrastruktur, Nachwuchs, Umfeld)
      const result = c.finances.ledger.reduce((t, m) => t + Object.values(m.items).reduce((a, b) => a + b, 0), 0);
      const boost = Math.min(c.finances.budget * BUDGET_FOLLOW.MAX, (result - c.finances.budget * BUDGET_FOLLOW.TARGET) * BUDGET_FOLLOW.SHARE);
      if (boost >= 10_000) {
        f.carry = -Math.round(boost / 10_000) * 10_000;
        if (human) news.push({ date: world.date, kind: 'info', mine: true, text: `Der Vorstand reinvestiert ${fmtK(-f.carry)} aus dem Überschuss der Vorsaison in Verein und Umfeld.` });
      }
    }
    if (bal < -c.finances.budget * DEBT.PENALTY_FROM) {
      const repeat = c.finances.strikes.some((s) => s >= season - DEBT.REPEAT_SEASONS);
      const points = DEBT.PENALTY_POINTS * (repeat ? 2 : 1);
      f = { ...f, penalty: { season, points }, strikes: [...c.finances.strikes, season] };
      if (human) {
        news.push({ date: world.date, kind: 'info', mine: true, text: `Lizenzauflage wegen Schulden: ${c.name} startet mit ${points} Punkten Abzug in die Saison.` });
        if (repeat && !fired) fired = { clubId: c.id, season, final: false, text: `Zum zweiten Mal in kurzer Zeit tief in den roten Zahlen und mit Punktabzug: Der Vorstand von ${c.name} trennt sich von dir.` };
      }
    }
    return { ...c, finances: f };
  });
  return addNews({ ...world, clubs, fired }, news);
}

/** Punktabzug eines Vereins in einer Saison (Tabelle) */
export const pointPenalty = (club: Club | undefined, season: number): number => (club?.finances.penalty?.season === season ? club.finances.penalty.points : 0);
