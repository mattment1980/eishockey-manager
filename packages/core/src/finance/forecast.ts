import { EVT } from '../config/events.ts';
import { bookRevenue, loanSalaryShare } from '../base/index.ts';
import { policyOf } from '../base/index.ts';
import { fixturesOfClub, leagueOfClub, levelOfClub } from '../base/index.ts';
import { logeIncome } from '../arena/index.ts';
import { pressMedia } from '../base/index.ts';
import type { World, Club, News } from '@ehm/schema';
import { type RoundChance, teamBonusCost } from '../effects/index.ts';
import { assumedPostRounds, expectedPostRounds, goalChance, postPlan, roundChance } from './postseason.ts';
import { monthKey, monthsBetween, nextMonth } from '../base/index.ts';
import { perkCost } from '../base/index.ts';
import { sponsorAnnual } from '../marketing/index.ts';
import { withStartPrices, expectedHomeGame, expectedShopSeason } from '../arena/index.ts';
import { FINE, LEAD, SQUAD } from '../config/lead.ts';
import { holderShare } from '../lead/index.ts';
import { E, DEBT, BUDGET_PLAN, CALC, PLAN } from '../config/economy.ts';
import { YOUTH_FUND } from '../config/youthFund.ts';
import { expectedYouthFund } from '../academy/index.ts';
import { marketValue } from '../marketing/index.ts';
import { EXPENSE, INCOME, revenueOf, type LedgerCategory } from '../base/index.ts';
import { phasedByLevel } from '../competition/index.ts';
import { SLOT } from '../marketing/index.ts';
import { dealPerSlot } from '../marketing/index.ts';
import { isHuman } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { fmtK } from '../base/index.ts';
import { backerSeason, patronRelief, patronRoom } from '../lead/index.ts';
import { hasPatron } from '../base/index.ts';
import { venueRental } from '../arena/index.ts';
import { derbyExtra, derbyHomes, expectedMedical, fixedMonth, fixedMonthTotal, homeGameCosts, refereePerGame, socialOf, travelPerGame } from './costs.ts';
import { expectedTravel, mediaOwnIncome, salesPerExtraGame } from '../business/index.ts';
import { COSTS } from '../config/economy.ts';
import { clubOf, contractedTo, k22Income } from '../base/index.ts';

/**
 * Finanzprognose (Planrechnung): erwartete Einnahmen und Kosten einer Saison, Gehaltsrahmen der nächsten Saison, Ausblick und
 * Sanierungsziel, Liquiditätsvorschau, Fehlbetrag zum Saisonwechsel; dazu Kreditlinie, Personalkosten und Grundbedarf.
 * Liest Halle, Sponsoren, Geldgeber, Nachwuchs und Vermarktung; gebucht wird im Ablauf (`economy.ts`). (P-10 C)
 */

/** Kreditlinie eines Vereins in Euro (positiv); darunter gilt eine Transfersperre */
export const creditLine = (club: Club): number => Math.round(revenueOf(club) * DEBT.CREDIT_LINE[club.profile]);

export function payrollOf(world: World, clubId: string): { players: number; perks: number; staff: number } {
  let players = 0, staff = 0, perks = 0;
  for (const p of world.players) {
    // K-18 Stufe 2: Förderspieler – der Partner trägt die Hälfte des Gehalts, Nebenleistungen bleiben beim Stammverein
    if (p.loan && p.contract) { players += Math.round(p.contract.salary * loanSalaryShare(p, clubId)); if (contractedTo(p, clubId)) perks += perkCost(p.contract.perks); continue; }
    if (!contractedTo(p, clubId)) continue;
    players += p.contract.salary;
    perks += perkCost(p.contract.perks);
  }
  for (const s of world.staff) if (contractedTo(s, clubId)) staff += s.contract.salary;
  return { players, perks, staff };
}

/** Auslastung des Gehaltsrahmens aus Sicht des Vorstands: Gehälter, Nebenleistungen und Staff ÷ Rahmen; bewilligte Anträge zählen nicht als Überziehung (E3.45 C) */
export function frameUse(world: World, club: Club): number {
  const pay = payrollOf(world, club.id), frame = Math.max(1, club.finances.salaryBudget);
  const sum = pay.players + pay.perks + pay.staff;
  const free = PLAN.APPROVED_FREE ? Math.min(club.lead?.approved ?? 0, Math.max(0, sum - club.finances.salaryBudget)) : 0;
  return (sum - free) / frame;
}

export function baseFill(club: Club): number {
  return 0.5 + 0.4 * (club.fanBase / 100);
}

/** Spiele der Hauptrunde eines Vereins, wahlweise nur die Heimspiele */
export function regularGames(world: World, clubId: string, homeOnly = false): number {
  const count = (id: string) => fixturesOfClub(world, id).filter((f) => f.stage === 'regular' && (!homeOnly || f.home === id)).length;
  const own = count(clubId);
  if (own || !SQUAD.FRAME_FOR_MIN) return own;
  // E3.50: Auf- und Absteiger haben im Saisonwechsel noch keine Spiele in der neuen Liga – so viele wie ein Verein, der dort schon spielt
  const league = clubOf(world, clubId)?.leagueId;
  for (const c of world.clubs) {
    if (c.leagueId !== league || c.id === clubId) continue;
    const n = count(c.id);
    if (n) return n;
  }
  return 0;
}
const homeGames = (world: World, clubId: string): number => regularGames(world, clubId, true);

/** Ticketerlös, der je Heimspiel noch kommt: `tickets` zählt alle Plätze, verkaufte Dauerkarten der Saison sind aber schon bezahlt (B-62) */
export function gateToCome(world: World, club: Club, tickets: number): number {
  const st = club.stadium.seasonTickets, homes = homeGames(world, club.id);
  return st.holders && st.season === world.season && homes ? Math.max(0, tickets - st.revenue / homes) : tickets;
}

/**
 * Anteil der Sponsorentermine und -aktionen am Grundbetrag (K-22 L66): aus den eigenen Büchern der letzten Saisons, wie bei Zuschauern und Catering.
 * Ohne abgeschlossene Saison der Startwert.
 */
export function actionShare(club: Club): number {
  let actions = 0, base = 0;
  for (const h of (club.finances.history ?? []).slice(-CALC.SPONSOR_ACTIONS_SEASONS)) {
    const d = h.details?.sponsors;
    if (!d) continue;
    const event = d.event ?? 0;
    actions += event; base += (h.items.sponsors ?? 0) - event - (d.bonus ?? 0);
  }
  return base > 0 ? Math.max(0, actions / base) : CALC.SPONSOR_ACTIONS;
}

/**
 * Rücklage für die Saison (K-22 L68): was Anträge und Kurz-Trainingslager in den letzten Saisons im Verhältnis zum Umsatz gekostet haben. Ohne
 * abgeschlossene Saison 0; in einer Sparstufe ebenfalls, dort gibt es beides nicht (wie beim Sommerlager, L60)
 */
export function inSeasonCost(club: Club): number {
  if (club.lead?.stage) return 0;
  let paid = 0, revenue = 0;
  for (const h of (club.finances.history ?? []).slice(-CALC.IN_SEASON_SEASONS)) if (h.inSeason !== undefined) { paid += h.inSeason; revenue += bookRevenue(h.items); }
  return revenue > 0 ? (paid / revenue) * revenueOf(club) : 0;
}

/**
 * Sponsoreneinnahmen über die Grundbeträge hinaus: `extra` gesamt, `upside` = davon vom sportlichen Ergebnis abhängig.
 * K-22 L23: jeder Bonus der laufenden Verträge mal seiner Chance beim Saisonziel, dazu Termine und Aktionen (`actionShare`); vorher ein fester Aufschlag je Ziel.
 */
export function sponsorExtras(world: World, club: Club, base: number, goal: Club['seasonGoal']): { extra: number; upside: number } {
  if (!k22Income() || !goal) {
    // P-09 F3 (O-29): Sponsorenboni nach Saisonziel; der Anteil über „Pre-Playoffs“ hängt am Playoff-Erfolg
    const share = goal ? CALC.SPONSOR_EXTRA_BY_GOAL[goal] ?? CALC.SPONSOR_EXTRA : CALC.SPONSOR_EXTRA;
    return { extra: base * share, upside: base * Math.max(0, share - (CALC.SPONSOR_EXTRA_BY_GOAL.prePlayoffs ?? CALC.SPONSOR_EXTRA)) };
  }
  // Der Playoff-Bonus der Sponsoren zahlt ab dem Viertelfinale
  const rc = roundChance(world, club, goal), chance = { playoffs: rc.quarterfinal, semifinal: rc.semifinal, title: rc.title, top6: goalChance(FINE.TOP6_CHANCE, goal) };
  const bonuses = dealPerSlot(club, world.season).flatMap((d) => d.bonuses);
  let fill = -1;
  const upside = bonuses.reduce((t, b) => {
    if (b.kind !== 'attendance') return t + b.amount * chance[b.kind];
    if (fill < 0) fill = expectedHomeGame(world, club).fans / Math.max(1, club.arena.capacity);
    return t + (fill >= (b.threshold ?? 1) ? b.amount : 0);
  }, 0);
  return { extra: base * actionShare(club) + upside, upside };
}

/**
 * Erwartete Einnahmen einer Saison (Grundlage des Etats): Sponsoren aus laufenden Verträgen plus erwarteter Anteil freier Flächen
 * (Marktwert) und Boni, Medien, Heimspiele (Tickets, Catering netto), Fanshop netto, Playoff-Heimspiele nach Saisonziel.
 */
export function expectedIncome(world: World, club: Club, goal: Club['seasonGoal'] = club.seasonGoal): { sponsors: number; media: number; matchday: number; playoffs: number; backer: number; rental: number; mediaOwn: number; youthFund: number; total: number; freeSlots: number; playoffHomes: number; playoffCosts: number; sponsorUpside: number } {
  const lf = phasedByLevel(world, club.id, (lv) => world.leagues.find((l) => l.level === lv)?.budgetFactor ?? leagueOfClub(world, club.id).budgetFactor);
  const mv = marketValue(world, club).total;
  const deals = dealPerSlot(club, world.season);
  const taken = new Set(deals.map((d) => d.slot));
  const free = Object.entries(SLOT).filter(([slot]) => !taken.has(slot as never)).reduce((t, [, x]) => t + x.share, 0);
  // neue Welt ohne Verträge: Flächen werden gleich zu Saisonbeginn vergeben (ensureSponsors) – voller Marktwert
  const base = deals.length ? sponsorAnnual(club, world.season) : 0;
  // Erfolgsboni hängen am Ergebnis und zählen nicht zum sicheren Rahmen (E25, L13)
  const { extra, upside } = sponsorExtras(world, club, base, goal);
  const sponsorUpside = upside;
  const sponsors = base + extra + mv * free * (deals.length ? BUDGET_PLAN.FREE_SLOT_EXPECT : 1);
  // Presseraum (S-02a): eigener Anteil zum festen Ligavertrag
  // O-36: ein Teil des Ligageldes geht in die Nachwuchsförderung der Liga (zurück über `youthFund`)
  const media = Math.round(E.MEDIA_PER_CLUB * lf * pressMedia(club) * (1 - YOUTH_FUND.MEDIA_SHARE));
  // O-36: Saldo der Nachwuchsförderung (Auszahlung minus Abgabe je Ausländer) – zur Saisonplanung die gerade abgerechnete Vorsaison, sonst als Schätzung
  const youthFund = expectedYouthFund(club);
  const games = homeGames(world, club.id);
  const exp = expectedHomeGame(world, club);
  // Planung näher an die Wirklichkeit (S-02b): Ticket-/Catering-Erwartung je Liga angehoben
  const pt = CALC.PLAN_TICKETS[levelOfClub(world, club.id)] ?? 1;
  const matchday = games * (exp.tickets + exp.catering) * pt + expectedShopSeason(world, club);
  // Spiele nach der Hauptrunde: K-22 L65 nach Ligaformat, Chance je Runde und Tageskarten; `playoffCosts` steckt schon im Nettobetrag
  let playoffs: number, poGames: number, playoffCosts = 0;
  if (k22Income() && goal) {
    const post = postPlan(world, club, expectedPostRounds(world, club, goal));
    playoffs = Math.max(0, post.net); poGames = post.homes; playoffCosts = post.costs;
  } else {
    const po = goal ? CALC.PLAYOFFS_BY_GOAL[goal] : 'none';
    poGames = CALC.PLAYOFFS[po] * (goal ? CALC.PLAYOFF_REACH[goal] ?? 1 : 1) + (po === 'none' && leagueOfClub(world, club.id).format.playdowns ? CALC.PLAYDOWNS : 0);
    const poTickets = exp.rawTickets * CALC.PLAYOFF_GAME;
    playoffs = BUDGET_PLAN.PLAYOFF_CAUTION * poGames * Math.max(0, poTickets + exp.catering * CALC.PLAYOFF_GAME - homeGameCosts(world, club, exp.fans, poTickets, true) + refereePerGame(world, club.id) - salesPerExtraGame(club));
  }
  // Mäzen-Verein: fester Zuschuss aus dem Vermögen des Mäzens (P-06)
  // K-22 L21: nur, was laut Finanzplan bis zum Wunschziel fehlt, auch bei einem Konto im Minus (B-51); den Ausgleich des Minus rechnet `patronRelief`
  const planned = k22Income() && club.plan ? club.plan.money.backer : Infinity;
  const backer = Math.min(patronRoom(world, club, club.plan?.season ?? world.season), planned);
  // eigene Halle (S-02a): Fremdveranstaltungen
  const rental = venueRental(club) + logeIncome(world, club).total;
  // Medienteam (S-02b): eigene Kanäle
  const mediaOwn = mediaOwnIncome(world, club);
  // P-09: Anteil freier Flächen (schlechter Fall im Stresstest) und Zahl der eingeplanten Playoff-Heimspiele
  const freeSlots = mv * free * (deals.length ? BUDGET_PLAN.FREE_SLOT_EXPECT : 1);
  return { sponsors, media, matchday, playoffs, backer, rental, mediaOwn, youthFund, total: sponsors + media + matchday + playoffs + backer + rental + mediaOwn + youthFund, freeSlots, playoffHomes: poGames, playoffCosts, sponsorUpside };
}

/**
 * Playoff-Einnahmen, mit denen der Verein fest plant (E25): ab Ziel Viertelfinale zwei Heimspiele. Die Einnahmen enthalten nur Tageskarten; im alten
 * Weg (ohne `k22Income`) steckten die Dauerkarten noch darin und gehen hier ab (E48)
 */
export function securePlayoffs(club: Club, inc: { playoffs: number; playoffHomes: number }, goal: Club['seasonGoal']): number {
  if (!goal || goal === 'survival' || goal === 'prePlayoffs' || inc.playoffHomes <= 0) return 0;
  return inc.playoffs * Math.min(1, LEAD.SAFE_PLAYOFF_HOMES / inc.playoffHomes) * (k22Income() ? 1 : 1 - holderShare(club));
}

/**
 * Was Finale und Titel über den Finanzplan hinaus einbringen (L62): weitere Playoff-Heimspiele und Sponsorenboni, abzüglich der Prämie für die ganze
 * Mannschaft. So viel kann ein Verein seinen Stars für den Erfolg versprechen, ohne dass ihn der Erfolg Geld kostet.
 */
export function successRoom(world: World, club0: Club, goal: NonNullable<Club['seasonGoal']>): { final: number; title: number } {
  const club = withStartPrices(world, club0), inc = expectedIncome(world, club, goal), ch = roundChance(world, club, goal);
  const homes = Math.max(0, postPlan(world, club, assumedPostRounds(world, club, 'final')).net - inc.playoffs);
  const bonuses = dealPerSlot(club, world.season).flatMap((d) => d.bonuses), planned = teamBonusCost(club, goal, ch);
  const room = (won: RoundChance) => Math.max(0, homes - (teamBonusCost(club, goal, won) - planned)
    + bonuses.reduce((t, b) => t + (b.kind === 'playoffs' ? b.amount * (won.quarterfinal - ch.quarterfinal) : b.kind === 'semifinal' || b.kind === 'title' ? b.amount * (won[b.kind] - ch[b.kind]) : 0), 0));
  return { final: room({ quarterfinal: 1, semifinal: 1, final: 1, title: 0 }), title: room({ quarterfinal: 1, semifinal: 1, final: 1, title: 1 }) };
}

/**
 * Tilgungsrate: Anteil eines Minus, um den der Etat der neuen Saison sinkt. `balance` = Kontostand, bevor der Mäzen ausgleicht – sein Geld nimmt dem
 * Verein das Minus ab, nicht das Sparen (A-124)
 */
export const debtRate = (club: Club, balance: number): number => (balance < 0 ? Math.min(-balance * DEBT.CARRY_SHARE, revenueOf(club) * DEBT.CARRY_MAX) : 0);

/**
 * Sanierungsziel aus der Planung der neuen Saison (P-08, Matthias 07.12.2026 – wie eine Lizenzprüfung): Die Gehälter der neuen Saison
 * müssen so weit sinken, dass die erwarteten Einnahmen alle übrigen Kosten und die Tilgungsrate der Schulden (DEBT.CARRY_SHARE) decken.
 * Ziel = (erwartete Einnahmen − übrige Kosten − Rate) ÷ (1 + Sozialabgaben). Liegt das unter den Kosten eines Kaders, ist der Verein
 * tatsächlich nicht tragfähig. Schulden sind hier nur, was der Mäzen nicht ausgleicht, wie bei der Prüfung auf den Sanierungsfall (A-124, E2).
 */
export function restructureTargetPlanned(world: World, club0: Club): number {
  const club = withStartPrices(world, club0);
  const inc = expectedIncome(world, club), bal = club.finances.balance;
  const rate = debtRate(club, bal + patronRelief(world, club, bal, world.season + 1, inc.backer));
  return (inc.total - expectedOtherCosts(world, club) - rate) / (1 + COSTS.SOCIAL);
}

/**
 * K-13 1f (O-26): Erwarteter Gehaltsrahmen der nächsten Saison für Vorverträge und Verlängerungen ab November – gleiche Rechnung wie
 * beginSeasonFinances (erwartete Einnahmen, Zielergebnis nach Polster, übrige Kosten), dazu die Tilgungsrate aus dem hochgerechneten
 * Kontostand am Saisonende. Vorher galt der Rahmen der laufenden Saison; Vereine auf dem Weg ins Minus banden so Gehälter, die der
 * nächste Etat nicht trägt (schwächstes Drittel Liga 3: Personal 1,14 × Rahmen). `season` = Saison, für die gerechnet wird
 */
export function expectedFrameNext(world: World, club0: Club, end: number, season = world.season + 1): number {
  const club = withStartPrices(world, club0);
  const inc = expectedIncome(world, club);
  // Ein Minus gleicht der Mäzen zu Saisonbeginn aus (L82), die Tilgungsrate bleibt (A-124)
  const balanceEnd = end + patronRelief(world, club, end, season, inc.backer);
  const carry = debtRate(club, end);
  const target = balanceEnd < inc.total * BUDGET_PLAN.RESERVE_FROM ? BUDGET_PLAN.RESERVE_TARGET : BUDGET_PLAN.TARGET;
  let budget = inc.total * (1 - target) - carry;
  // P-09: Vorplanung nach derselben Regel wie die Sommerplanung (planLead) – sichere Playoff-Heimspiele statt aller, Aufbau unter der
  // Untergrenze, Einmalgeld über der Obergrenze (Korridor der laufenden Saison als Schätzung für den nächsten)
  if (club.lead) {
    budget = inc.total - inc.playoffs + securePlayoffs(club, inc, club.seasonGoal) - inc.sponsorUpside - carry;
    if (balanceEnd >= 0 && balanceEnd < club.lead.lower) budget -= (club.lead.lower - balanceEnd) * LEAD.BUILD_RATE;
    if (balanceEnd > club.lead.upper) budget += (balanceEnd - club.lead.upper) / LEAD.ONE_OFF_YEARS;
  }
  return Math.max(0, (budget - expectedOtherCosts(world, club)) / (1 + COSTS.SOCIAL)) * (policyOf(club).salary ?? 1);
}

/** Kontostand zu Beginn der neuen Saison: Ein Minus gleicht der Mäzen aus, soweit sein Höchstbetrag neben dem Zuschuss `grant` reicht (L82) */
export const startBalance = (world: World, club: Club, grant: number, season = world.season + 1): number =>
  club.finances.balance + patronRelief(world, club, club.finances.balance, season, grant);

/**
 * Ausblick auf die neue Saison mit realen Gehältern (Sanierungsfall, P-06): Kontostand + erwartete Einnahmen − Gehälter der
 * bestehenden Verträge (Spieler, Nebenleistungen, Staff; `payroll` aus restructuring.payrollFor) samt Sozialabgaben − übrige erwartete Kosten.
 * Unter null = auch mit der neuen Saison keine Erholung. `season` = Saison, für die gerechnet wird.
 */
export function nextSeasonOutlook(world: World, club0: Club, payroll: number, season = world.season + 1): number {
  const club = withStartPrices(world, club0), inc = expectedIncome(world, club);
  return startBalance(world, club, inc.backer, season) + inc.total - payroll * (1 + COSTS.SOCIAL) - expectedOtherCosts(world, club);
}

/**
 * Erwartete Kosten einer Saison ohne Gehälter und Sozialabgaben (Grundlage des Gehaltsrahmens):
 * Halle, Spieltagsbetrieb, Ticketing, Schiedsrichter je Heimspiel, Zuschlag der Derbys (K-22 L67), Reisen je Auswärtsspiel, Nachwuchs, Ausrüstung, Lizenz,
 * Geschäftsstelle, Marketing, Medizin (Erwartung). Catering- und Fanshopkosten stecken netto in den erwarteten Einnahmen.
 */
export function expectedOtherCosts(world: World, club: Club): number {
  const homes = homeGames(world, club.id);
  const aways = fixturesOfClub(world, club.id).filter((f) => f.stage === 'regular' && f.away === club.id).length;
  const g = expectedHomeGame(world, club);
  void aways;
  // Reisen (S-02b): echte Entfernungen der Auswärtsspiele im Spielplan
  return homes * homeGameCosts(world, club, g.fans, g.tickets) + derbyHomes(world, club, homes) * derbyExtra(club, g.fans) + expectedTravel(world, club) + 12 * fixedMonthTotal(fixedMonth(world, club)) + expectedMedical(world, club) + revenueOf(club) * EVT.PLAN_SHARE;
}

export interface ForecastMonth { month: string; income: number; expense: number; balance: number; actual: boolean }

/** Liquiditätsprognose bis Juli des Folgejahres (Ist-Werte + Plan). */
export function liquidityForecast(world: World, clubId: string): ForecastMonth[] {
  const club = clubOf(world, clubId)!;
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
  const gate = gateToCome(world, club, game.tickets);
  const shopM = expectedShopSeason(world, club) / 12;
  const fm = fixedMonth(world, club);
  const monthly = {
    inc: (sponsorAnnual(club, world.season) + club.finances.mediaIncome + (hasPatron(club) ? club.backer.grant : 0) + venueRental(club) + logeIncome(world, club).total + mediaOwnIncome(world, club)) / 12 + shopM,
    exp: (pay.players + pay.perks + pay.staff + socialOf(pay.players + pay.staff) + expectedMedical(world, club)) / 12 + fixedMonthTotal(fm),
  };
  const startMonth = out.length && out[out.length - 1].month >= current ? nextMonth(out[out.length - 1].month) : current;
  balance = running;
  for (const m of monthsBetween(startMonth, end)) {
    const homes = fx.filter((f) => !f.result && f.home === clubId && monthKey(f.date) === m).length;
    const aways = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).length;
    const inc = monthly.inc + homes * (gate + game.catering);
    const awayCost = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).reduce((t, f) => t + travelPerGame(world, clubId, f.home), 0);
    const exp = -monthly.exp - homes * homeGameCosts(world, club, game.fans, gate) - derbyHomes(world, club, homes) * derbyExtra(club, game.fans) - (aways ? awayCost : 0);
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
export function seasonEndDebt(world0: World, season: number): World {
  // Zuerst die Stimmung des Mäzens (Ausstieg möglich): Nur wer noch da ist, gleicht das Minus aus
  const world = backerSeason(world0);
  const news: News[] = [];
  let fired: World['fired'] = world.fired;
  const clubs = world.clubs.map((c) => {
    if (!c.matchplan) return c;
    const relief = patronRelief(world, c, c.finances.balance, season), bal = c.finances.balance + relief;
    const human = isHuman(c);
    if (human && relief > 0) news.push(myNews(world.date, `Der Mäzen gleicht das Minus auf dem Konto ${bal < 0 ? 'zum Teil ' : ''}aus: ${fmtK(relief)}. Das kostet ihn Geduld – er erwartet, dass ihr künftig ohne Schulden auskommt.`, 'backer.relief'));
    const f = { ...c.finances, carry: 0, restructuring: null, plan: null };
    if (c.finances.balance < 0) {
      f.carry = Math.round(debtRate(c, c.finances.balance) / 10_000) * 10_000;
      if (human) news.push({ date: world.date, kind: 'info', mine: true, topic: relief > 0 ? 'backer.relief' : 'summer', text: relief > 0
        ? `Der Vorstand kürzt den Etat der neuen Saison trotzdem um ${fmtK(f.carry)}: Ein Drittel des Minus von ${fmtK(-c.finances.balance)} spart der Verein selbst.`
        : `Saisonabschluss im Minus (${fmtK(bal, true)}): Der Vorstand kürzt den Etat der neuen Saison um ${fmtK(f.carry)} (Tilgungsrate der Schulden).` });
    }
    return { ...c, finances: f };
  });
  return addNews({ ...world, clubs, fired }, news);
}
