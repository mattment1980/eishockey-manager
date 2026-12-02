import { compOf, fixturesOfClub, leagueOfClub } from './leagues.ts';
import type { World, Club, Fixture, News } from '@ehm/schema';
import { monthKey, monthsBetween, nextMonth } from './calendar.ts';
import { teamStrength } from './lineup.ts';
import { perkCost } from './market/index.ts';
import { sponsorAnnual, sponsorMonth, sponsorSeasonEnd } from './sponsors/index.ts';
import { beginSeasonStadium, expectedHomeGame, expectedShopSeason, settleHomeGame, shopMonth, stadiumMonth, type GameForecast } from './stadium/index.ts';
import { E, PLAN, DEBT, BUDGET_PLAN, CALC, MARKET_VALUE, BACKER, INVEST, AI_MONEY } from './config/economy.ts';
import { marketValue } from './marketValue.ts';
import { phasedByLevel } from './promotion.ts';
import { SLOT } from './sponsors/catalog.ts';
import { activeDeals } from './sponsors/offers.ts';
import { isHuman } from './managers.ts';
import { addNews } from './news.ts';
import { fmtK } from './format.ts';
import { aiBackerMonth, backerSeason, hasPatron, patronGrant } from './backers.ts';
import { arenaPerGame, expectedMedical, fixedMonth, gamedayCost, medicalMonth, refereePerGame, socialOf, ticketFee, travelPerGame } from './costs.ts';
import { COSTS } from './config/economy.ts';

/**
 * Wirtschaft (Basis): Ticketing, Catering, Fanshop, Sponsoren, Medien, Gehälter, Halle, Reisen, Verwaltung.
 * Zuschauer, Preise und Catering rechnet `stadium.ts`; hier wird gebucht und geplant.
 * Die Saison wird so geplant, dass ein Verein bei erwartetem Verlauf ungefähr bei null landet;
 * sportlicher Erfolg (Zuschauer, Playoff-Heimspiele) entscheidet über Gewinn oder Verlust.
 */

export type LedgerCategory =
  | 'tickets' | 'catering' | 'merch' | 'sponsors' | 'media' | 'playoffs' | 'subsidy'
  | 'salaries' | 'perks' | 'bonus' | 'staff' | 'social' | 'youth' | 'arena' | 'gameday' | 'matchday' | 'fees' | 'travel' | 'equipment' | 'medical'
  | 'license' | 'office' | 'marketing' | 'admin' | 'interest';

export const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  tickets: 'Ticketing', catering: 'Catering', merch: 'Fanshop & Merchandising', subsidy: 'Zuschüsse der Gesellschafter', sponsors: 'Sponsoring', media: 'Medien', playoffs: 'Playoff-Ticketing',
  salaries: 'Gehälter Spieler', perks: 'Nebenleistungen (Wohnung, Auto, …)', bonus: 'Prämien', staff: 'Gehälter Staff', social: 'Sozialabgaben & Versicherung', youth: 'Nachwuchs', arena: 'Hallenmiete', gameday: 'Spieltagsbetrieb (Ordner, Security, Energie)',
  matchday: 'Catering, Fanshop, Aktionen', fees: 'Ticketing-Gebühren', travel: 'Reisen', equipment: 'Ausrüstung', medical: 'Medizin & Reha', license: 'Lizenz, Verband, Schiedsrichter',
  office: 'Geschäftsstelle', marketing: 'Marketing & Werbung', admin: 'Sonstiges (Ereignisse)', interest: 'Zinsen (Konto im Minus)',
};
export const INCOME: LedgerCategory[] = ['tickets', 'playoffs', 'catering', 'merch', 'sponsors', 'media', 'subsidy'];
export const EXPENSE: LedgerCategory[] = ['salaries', 'perks', 'bonus', 'staff', 'social', 'youth', 'arena', 'gameday', 'matchday', 'fees', 'travel', 'equipment', 'medical', 'license', 'office', 'marketing', 'admin', 'interest'];

/** Erklärung je Kostenposten (Anzeige: wovon er abhängt) */
export const CATEGORY_HINT: Partial<Record<LedgerCategory, string>> = {
  social: 'Anteil auf alle Gehälter von Spielern und Staff – teure Kader kosten mehr als ihr Gehalt',
  youth: 'Größe des Nachwuchsbereichs: Fanbasis und Vereinstyp',
  arena: 'Plätze der Halle je Heimspiel',
  gameday: 'je Heimspiel und Zuschauer; Derbys und Playoffs brauchen mehr Security',
  fees: 'Anteil an den Ticketeinnahmen',
  travel: 'je Auswärtsspiel, nach Entfernung der Liga',
  equipment: 'je Kaderspieler; ein Ausrüster-Sponsor übernimmt einen Teil',
  medical: 'je verletztem Spieler und Monat; ein guter Physio spart',
  license: 'Liga-Lizenz und Schiedsrichter je Heimspiel – nach Liga',
  office: 'Grundbetrag und Anteil am Etat',
  marketing: 'Anteil am Etat',
};

/** Kreditlinie eines Vereins in Euro (positiv); darunter gilt eine Transfersperre */
export const creditLine = (club: Club): number => Math.round(club.finances.budget * DEBT.CREDIT_LINE[club.profile]);

export { E, DEBT, MARKET_VALUE, BACKER, INVEST, AI_MONEY };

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

/**
 * Erwartete Einnahmen einer Saison (Grundlage des Etats): Sponsoren aus laufenden Verträgen plus erwarteter Anteil freier Flächen
 * (Marktwert) und Boni, Medien, Heimspiele (Tickets, Catering netto), Fanshop netto, Playoff-Heimspiele nach Saisonziel.
 */
export function expectedIncome(world: World, club: Club, goal: Club['seasonGoal'] = club.seasonGoal): { sponsors: number; media: number; matchday: number; playoffs: number; backer: number; total: number } {
  const lf = phasedByLevel(world, club.id, (lv) => world.leagues.find((l) => l.level === lv)?.budgetFactor ?? leagueOfClub(world, club.id).budgetFactor);
  const mv = marketValue(world, club).total;
  const deals = activeDeals(club, world.season);
  const taken = new Set(deals.map((d) => d.slot));
  const free = Object.entries(SLOT).filter(([slot]) => !taken.has(slot as never)).reduce((t, [, x]) => t + x.share, 0);
  // neue Welt ohne Verträge: Flächen werden gleich zu Saisonbeginn vergeben (ensureSponsors) – voller Marktwert
  const sponsors = (deals.length ? sponsorAnnual(club, world.season) : 0) * (1 + CALC.SPONSOR_EXTRA) + mv * free * (deals.length ? BUDGET_PLAN.FREE_SLOT_EXPECT : 1);
  const media = Math.round(E.MEDIA_PER_CLUB * lf);
  const games = homeGames(world, club.id);
  const exp = expectedHomeGame(world, club);
  const matchday = games * (exp.tickets + exp.catering) + expectedShopSeason(club);
  const po = goal ? CALC.PLAYOFFS_BY_GOAL[goal] : 'none';
  // Playoff-Heimspiele netto (W-07): Tickets und Catering × Playoff-Faktor, abzüglich Halle, Spieltag (Hochrisiko) und Gebühren
  const poGames = CALC.PLAYOFFS[po] + (po === 'none' && leagueOfClub(world, club.id).format.playdowns ? CALC.PLAYDOWNS : 0);
  const poTickets = exp.tickets * CALC.PLAYOFF_GAME;
  const playoffs = BUDGET_PLAN.PLAYOFF_CAUTION * poGames * Math.max(0, poTickets + exp.catering * CALC.PLAYOFF_GAME - arenaPerGame(world, club) - gamedayCost(exp.fans, true) - ticketFee(poTickets));
  // Mäzen-Verein: fester Zuschuss (Teil des Etats; gleicht einen kleinen Standort aus)
  const backer = patronGrant(world, club);
  return { sponsors, media, matchday, playoffs, backer, total: sponsors + media + matchday + playoffs + backer };
}

/**
 * Saisonplanung (Deployment 2 Wirtschaft): Saisonziel; **Etat aus den erwarteten Einnahmen** (Ziel ≈ +1 %, Sanierung kürzt);
 * Verwaltung als fester Anteil, Gehaltsrahmen = Etat − Verwaltung − Halle − Reisen. Sponsoren hängen am Marktwert, nicht am Etat.
 */
export function beginSeasonFinances(world: World): World {
  const news: News[] = [];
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
    const rank = ranked.get(c.leagueId)!.indexOf(c.id) + 1;
    const goal = (rank <= 2 ? 'title' : rank <= 4 ? 'semifinal' : rank <= 6 ? 'quarterfinal' : rank <= 10 ? 'prePlayoffs' : 'survival') as Club['seasonGoal'];
    const inc = expectedIncome(world, c, goal);
    // Überschuss der Vorjahre (W-07): Teil des Kontostands über der Reserve fließt in den Etat (nicht beim Weltaufbau – dann ist das Buch noch leer)
    const surplus = c.finances.ledger.length && c.finances.carry <= 0
      ? Math.round((Math.max(0, c.finances.balance - inc.total * BUDGET_PLAN.SURPLUS_RESERVE) * BUDGET_PLAN.SURPLUS_SHARE) / 10_000) * 10_000 : 0;
    if (surplus > 0 && isHuman(c)) news.push({ date: world.date, kind: 'info', mine: true, topic: 'summer', text: `Etat der neuen Saison: Der Vorstand gibt ${fmtK(surplus)} aus dem Überschuss der Vorjahre frei (${Math.round(BUDGET_PLAN.SURPLUS_SHARE * 100)} % des Kontostands über der Reserve).` });
    // Sanierung: Fehlbetrag der Vorsaison (carry > 0) wird vom Etat abgezogen
    // Dünnes Polster (W-10): vorsichtiger planen
    const target = c.finances.balance < inc.total * BUDGET_PLAN.RESERVE_FROM ? BUDGET_PLAN.RESERVE_TARGET : BUDGET_PLAN.TARGET;
    const budget = Math.round((inc.total * (1 - target) + surplus - Math.max(0, c.finances.carry)) / 10_000) * 10_000;
    // Gehaltsrahmen (Spieler und Staff, brutto) = Etat − alle übrigen erwarteten Kosten, geteilt durch 1 + Sozialabgaben
    const frameFor = (x: Club) => Math.max(0, (budget - expectedOtherCosts(world, { ...x, finances: { ...x.finances, budget } })) / (1 + COSTS.SOCIAL));
    // KI investiert: Überschuss (Gehälter nutzen den Rahmen nicht) → Nachwuchs und Marketing kräftig; Konto im Minus → sparsam
    let inv = c.investments ?? { youth: 'normal', marketing: 'normal' };
    if (c.controller.type === 'ai') {
      const p = payrollOf(world, c.id);
      const use = (p.players + p.staff) / Math.max(1, frameFor({ ...c, investments: { youth: 'normal', marketing: 'normal' } }));
      const lvl = c.finances.balance < 0 || c.finances.carry > 0 ? 'low' : use < INVEST.AI_HIGH_BELOW ? 'high' : 'normal';
      inv = { youth: lvl, marketing: lvl };
    }
    const salaryBudget = frameFor({ ...c, investments: inv });
    // Abschlussbilanz der abgelaufenen Saison sichern, bevor das Monatsbuch geleert wird (W-09)
    const history = closingBalance(c, isHuman(c));
    return {
      ...c,
      seasonGoal: goal,
      investments: inv,
      backer: { ...c.backer, grant: inc.backer },
      finances: {
        ...c.finances,
        budget,
        sponsorIncome: Math.round(inc.sponsors / 1000) * 1000,
        mediaIncome: inc.media,
        salaryBudget: Math.round(salaryBudget / 10_000) * 10_000,
        ledger: [],
        attendance: [],
        history,
      },
    };
  });
  return addNews({ ...world, clubs }, news);
}

/** Saison (Startjahr) eines Monatsbuchs: August bis Juli */
function seasonOfLedger(month: string): number {
  const y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
  return m >= 8 ? y : y - 1;
}

/** Abschlussbilanzen inkl. der gerade abgelaufenen Saison (Summen je Posten; Monate nur auf Wunsch) */
function closingBalance(c: Club, withMonths: boolean): Club['finances']['history'] {
  const f = c.finances;
  const old = f.history ?? [];
  if (!f.ledger.length) return old;
  const season = seasonOfLedger(f.ledger[0].month);
  const items: Record<string, number> = {};
  for (const m of f.ledger) for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
  const entry = { season, budget: f.budget, salaryBudget: f.salaryBudget, balance: f.balance, items, ...(withMonths ? { months: f.ledger } : {}) };
  return [...old.filter((h) => h.season !== season), entry].sort((a, b) => a.season - b.season);
}

/**
 * Erwartete Kosten einer Saison ohne Gehälter und Sozialabgaben (Grundlage des Gehaltsrahmens):
 * Halle, Spieltagsbetrieb, Ticketing, Schiedsrichter je Heimspiel, Reisen je Auswärtsspiel, Nachwuchs, Ausrüstung, Lizenz,
 * Geschäftsstelle, Marketing, Medizin (Erwartung). Catering- und Fanshopkosten stecken netto in den erwarteten Einnahmen.
 */
export function expectedOtherCosts(world: World, club: Club): number {
  const homes = homeGames(world, club.id);
  const aways = fixturesOfClub(world, club.id).filter((f) => f.stage === 'regular' && f.away === club.id).length;
  const g = expectedHomeGame(world, club);
  const perHome = arenaPerGame(world, club) + gamedayCost(g.fans, false) + ticketFee(g.tickets) + refereePerGame(world, club.id);
  const f = fixedMonth(world, club);
  return homes * perHome + aways * travelPerGame(world, club.id) + 12 * (f.youth + f.equipment + f.license + f.office + f.marketing) + expectedMedical();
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
        x = book(x, month, 'arena', -arenaPerGame(w, c));
        x = book(x, month, 'gameday', -gamedayCost(fc.total, fc.derby || fc.playoffs));
        x = book(x, month, 'fees', -ticketFee(s.report.tickets));
        x = book(x, month, 'license', -refereePerGame(w, c.id));
        return { ...x, finances: { ...x.finances, attendance: [...x.finances.attendance, fc.total] } };
      }),
    };
  }
  return { ...w, clubs: w.clubs.map((c) => (c.id === fixture.away ? book(c, month, 'travel', -travelPerGame(w, c.id)) : c)) };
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
    if (hasPatron(c) && c.backer.grant) x = book(x, month, 'subsidy', c.backer.grant / 12);
    const shop = shopMonth(world, c, month);
    x = book(x, month, 'merch', shop.revenue);
    x = book(x, month, 'matchday', -shop.costs);
    // Kostenposten mit echten Treibern (costs.ts) statt Restposten
    x = book(x, month, 'social', -socialOf(pay.players + pay.staff) / 12);
    const fm = fixedMonth(world, c);
    x = book(x, month, 'youth', -fm.youth);
    x = book(x, month, 'equipment', -fm.equipment);
    x = book(x, month, 'license', -fm.license);
    x = book(x, month, 'office', -fm.office);
    x = book(x, month, 'marketing', -fm.marketing);
    const med = medicalMonth(world, c);
    if (med) x = book(x, month, 'medical', -med);
    // Vorstand
    let conf = x.boardConfidence;
    const p = place(c.id);
    if (p && c.seasonGoal) conf += Math.max(-PLAN.TRUST_PLACE_MAX, Math.min(PLAN.TRUST_PLACE_MAX, (GOAL_PLACE[c.seasonGoal] - p) * PLAN.TRUST_PER_PLACE));
    const ratio = (pay.players + pay.perks + pay.staff) / Math.max(1, c.finances.salaryBudget);
    if (ratio > 1.0) conf -= Math.min(PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * PLAN.TRUST_OVERSPEND);
    // Schulden: Zinsen, Vertrauen, Transfersperre unter der Kreditlinie (DEBT)
    // Ausbildungsverein und Aufsteiger: toleranter Vorstand
    const tol = c.profile === 'development' || c.profile === 'promoted' ? BACKER.TOLERANT : 1;
    if (x.finances.balance < 0) {
      x = book(x, month, 'interest', Math.round((x.finances.balance * DEBT.INTEREST_YEAR) / 12));
      conf -= DEBT.TRUST_NEGATIVE * tol;
    }
    const below = x.finances.balance < -creditLine(x);
    if (below) conf -= (DEBT.TRUST_BELOW_LINE - DEBT.TRUST_NEGATIVE) * tol;
    if (below !== x.finances.frozen) {
      x = { ...x, finances: { ...x.finances, frozen: below } };
      if (isHuman(x)) news.push({ date: world.date, kind: 'info', mine: true, topic: 'finance.crisis', text: below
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
    // KI: in der Not Mäzen, Konzern oder Fans um Geld bitten
    w = aiBackerMonth(w);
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
  const fm = fixedMonth(world, club);
  const monthly = {
    inc: (sponsorAnnual(club, world.season) + club.finances.mediaIncome + (hasPatron(club) ? club.backer.grant : 0)) / 12 + shopM,
    exp: (pay.players + pay.perks + pay.staff + socialOf(pay.players + pay.staff) + expectedMedical()) / 12 + fm.youth + fm.equipment + fm.license + fm.office + fm.marketing,
  };
  const startMonth = out.length && out[out.length - 1].month >= current ? nextMonth(out[out.length - 1].month) : current;
  balance = running;
  for (const m of monthsBetween(startMonth, end)) {
    const homes = fx.filter((f) => !f.result && f.home === clubId && monthKey(f.date) === m).length;
    const aways = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).length;
    const inc = monthly.inc + homes * (game.tickets + game.catering);
    const exp = -monthly.exp - homes * (arenaPerGame(world, club) + gamedayCost(game.fans, false) + ticketFee(game.tickets) + refereePerGame(world, clubId)) - aways * travelPerGame(world, clubId);
    balance += inc + exp;
    out.push({ month: m, income: inc, expense: exp, balance, actual: false });
  }
  return out;
}

/**
 * Saisonwechsel der Finanzen (vor der neuen Saisonplanung): Fehlbetrag mindert den Etat (Stufe 3).
 * Stufe 4 (Sanierungsfall, Zwangsabstieg/Insolvenz) läuft in der Sommerpause: restructuring.ts.
 * `season` = neue Saison. Gilt für alle Vereine; Nachrichten nur für den Manager-Verein.
 */
export function seasonEndDebt(world: World, season: number): World {
  const news: News[] = [];
  let fired: World['fired'] = world.fired;
  const clubs = world.clubs.map((c) => {
    if (!c.matchplan) return c;
    const bal = c.finances.balance;
    const human = isHuman(c);
    const f = { ...c.finances, carry: 0, restructuring: null, plan: null };
    if (bal < 0) {
      f.carry = Math.round(Math.min(-bal * DEBT.CARRY_SHARE, c.finances.budget * DEBT.CARRY_MAX) / 10_000) * 10_000;
      if (human) news.push({ date: world.date, kind: 'info', mine: true, topic: 'summer', text: `Saisonabschluss im Minus (${fmtK(bal, true)}): Der Vorstand kürzt den Etat der neuen Saison um ${fmtK(f.carry)}.` });
    }
    return { ...c, finances: f };
  });
  // Mäzen-Stimmung nach der Saison (Ausstieg möglich)
  return backerSeason(addNews({ ...world, clubs, fired }, news));
}

