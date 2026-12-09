import { EVT } from './config/events.ts';
import { policyOf } from './policy.ts';
import { compOf, fixturesOfClub, leagueOfClub, levelOfClub } from './leagues.ts';
import { logeIncome } from './venue/loges.ts';
import { pressMedia } from './venue/effects.ts';
import type { World, Club, Fixture, News } from '@ehm/schema';
import { monthKey, monthsBetween, nextMonth } from './calendar.ts';
import { teamStrength } from './lineup.ts';
import { perkCost } from './market/labels.ts';
import { sponsorAnnual, sponsorMonth, sponsorSeasonEnd } from './sponsors/index.ts';
import { beginSeasonStadium, withStartPrices, expectedHomeGame, expectedShopSeason, learnPlanUplift, seasonPriceStep, settleHomeGame, shopMonth, stadiumMonth, type GameForecast } from './stadium/index.ts';
import { P09 } from './config/p09.ts';
import { LEAD } from './config/lead.ts';
import { stressTest } from './lead/stress.ts';
import { bestRanks, finalGoals } from './lead/goal.ts';
import { planDates } from './lead/squad.ts';
import { estimate } from './lead/knowledge.ts';
import { aiInvest, investAdvice, REVENUE_AREAS, type RevenueArea } from './lead/invest.ts';
import { holderShare } from './lead/stress.ts';
import { replanGuide } from './lead/points.ts';
import { successBonusValue } from './market/valuation.ts';
import { leadLog } from './lead/log.ts';
import { E, PLAN, DEBT, BUDGET_PLAN, CALC, MARKET_VALUE, BACKER, INVEST, AI_MONEY } from './config/economy.ts';
import { marketValue } from './marketValue.ts';
import { book, bookExpense, EXPENSE, INCOME, revenueOf, sumDetails, type LedgerCategory } from './ledger.ts';
export { bookExpense };
import { phasedByLevel } from './promotion.ts';
import { SLOT } from './sponsors/catalog.ts';
import { activeDeals } from './sponsors/offers.ts';
import { isHuman } from './managers.ts';
import { addNews } from './news.ts';
import { fmtK } from './format.ts';
import { aiBackerMonth, backerSeason, hasPatron, patronGrant } from './backers.ts';
import { venueRental } from './venue/money.ts';
import { arenaPerGame, costSplits, expectedMedical, fixedMonth, fixedMonthTotal, gamedayCost, homeGameCosts, medicalMonth, refereePerGame, securityCost, socialOf, ticketFee, travelPerGame } from './costs.ts';
import { expectedTravel, mediaOwnIncome, salesPerExtraGame } from './business/costs.ts';
import { aiBusinessChoice } from './business/ai.ts';
import { securityAfterGame, adminMishap } from './business/incidents.ts';
import { COSTS } from './config/economy.ts';
import { venueShortfalls, licenceGrace } from './venue/requirements.ts';
import { FACILITY_LABEL } from './venue/layout.ts';
import { ROOMS } from './config/venue.ts';
import { seasonLabel } from './history.ts';
import { updateClub, clubOf } from './update.ts';

/**
 * Wirtschaft (Basis): Ticketing, Catering, Fanshop, Sponsoren, Medien, Gehälter, Halle, Reisen, Verwaltung.
 * Zuschauer, Preise und Catering rechnet `stadium.ts`; hier wird gebucht und geplant.
 * Die Saison wird so geplant, dass ein Verein bei erwartetem Verlauf ungefähr bei null landet;
 * sportlicher Erfolg (Zuschauer, Playoff-Heimspiele) entscheidet über Gewinn oder Verlust.
 */

export { CATEGORY_HINT, CATEGORY_LABEL, EXPENSE, INCOME, type LedgerCategory } from './ledger.ts';

/** Kreditlinie eines Vereins in Euro (positiv); darunter gilt eine Transfersperre */
export const creditLine = (club: Club): number => Math.round(revenueOf(club) * DEBT.CREDIT_LINE[club.profile]);

export { E, DEBT, MARKET_VALUE, BACKER, INVEST, AI_MONEY };

export const GOAL_LABEL = {
  title: 'Finale erreichen', semifinal: 'Halbfinale erreichen', quarterfinal: 'Direkt ins Viertelfinale',
  prePlayoffs: 'Pre-Playoffs erreichen', survival: 'Klassenerhalt',
} as const;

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
export function expectedIncome(world: World, club: Club, goal: Club['seasonGoal'] = club.seasonGoal): { sponsors: number; media: number; matchday: number; playoffs: number; backer: number; rental: number; mediaOwn: number; total: number; freeSlots: number; playoffHomes: number; sponsorUpside: number } {
  const lf = phasedByLevel(world, club.id, (lv) => world.leagues.find((l) => l.level === lv)?.budgetFactor ?? leagueOfClub(world, club.id).budgetFactor);
  const mv = marketValue(world, club).total;
  const deals = activeDeals(club, world.season);
  const taken = new Set(deals.map((d) => d.slot));
  const free = Object.entries(SLOT).filter(([slot]) => !taken.has(slot as never)).reduce((t, [, x]) => t + x.share, 0);
  // neue Welt ohne Verträge: Flächen werden gleich zu Saisonbeginn vergeben (ensureSponsors) – voller Marktwert
  // P-09 F3 (O-29): Sponsorenboni nach Saisonziel; der Anteil über „Pre-Playoffs“ hängt am Playoff-Erfolg und zählt nicht zum sicheren Rahmen (E25)
  const extra = P09.F3 && goal ? CALC.SPONSOR_EXTRA_BY_GOAL[goal] ?? CALC.SPONSOR_EXTRA : CALC.SPONSOR_EXTRA;
  const base = deals.length ? sponsorAnnual(club, world.season) : 0;
  const sponsorUpside = base * Math.max(0, extra - (CALC.SPONSOR_EXTRA_BY_GOAL.prePlayoffs ?? CALC.SPONSOR_EXTRA)) * (P09.F3 ? 1 : 0);
  const sponsors = base * (1 + extra) + mv * free * (deals.length ? BUDGET_PLAN.FREE_SLOT_EXPECT : 1);
  // Presseraum (S-02a): eigener Anteil zum festen Ligavertrag
  const media = Math.round(E.MEDIA_PER_CLUB * lf * pressMedia(club));
  const games = homeGames(world, club.id);
  const exp = expectedHomeGame(world, club);
  // Planung näher an die Wirklichkeit (S-02b): Ticket-/Catering-Erwartung je Liga angehoben
  const pt = CALC.PLAN_TICKETS[levelOfClub(world, club.id)] ?? 1;
  const matchday = games * (exp.tickets + exp.catering) * pt + expectedShopSeason(world, club);
  const po = goal ? CALC.PLAYOFFS_BY_GOAL[goal] : 'none';
  // Playoff-Heimspiele netto (W-07): Tickets und Catering × Playoff-Faktor, abzüglich Halle, Spieltag (Hochrisiko) und Gebühren
  const poGames = CALC.PLAYOFFS[po] * (goal ? CALC.PLAYOFF_REACH[goal] ?? 1 : 1) + (po === 'none' && leagueOfClub(world, club.id).format.playdowns ? CALC.PLAYDOWNS : 0);
  // K-13 1e: Playoffs ohne den Lernfaktor der Hauptrunde (der enthält Dauerkarten, die in den Playoffs mitgelten); PLAYOFF_REACH ist darauf geeicht
  const poTickets = exp.rawTickets * CALC.PLAYOFF_GAME;
  const playoffs = BUDGET_PLAN.PLAYOFF_CAUTION * poGames * Math.max(0, poTickets + exp.catering * CALC.PLAYOFF_GAME - homeGameCosts(world, club, exp.fans, poTickets, true) + refereePerGame(world, club.id) - salesPerExtraGame(club));
  // Mäzen-Verein: fester Zuschuss aus dem Vermögen des Mäzens (P-06)
  const backer = patronGrant(world, club);
  // eigene Halle (S-02a): Fremdveranstaltungen
  const rental = venueRental(club) + logeIncome(world, club).total;
  // Medienteam (S-02b): eigene Kanäle
  const mediaOwn = mediaOwnIncome(world, club);
  // P-09: Anteil freier Flächen (schlechter Fall im Stresstest) und Zahl der eingeplanten Playoff-Heimspiele
  const freeSlots = mv * free * (deals.length ? BUDGET_PLAN.FREE_SLOT_EXPECT : 1);
  return { sponsors, media, matchday, playoffs, backer, rental, mediaOwn, total: sponsors + media + matchday + playoffs + backer + rental + mediaOwn, freeSlots, playoffHomes: poGames, sponsorUpside };
}

/**
 * Saisonplanung (Deployment 2 Wirtschaft): Saisonziel; **Etat aus den erwarteten Einnahmen** (Ziel ≈ +1 %, Sanierung kürzt);
 * Verwaltung als fester Anteil, Gehaltsrahmen = Etat − Verwaltung − Halle − Reisen. Sponsoren hängen am Marktwert, nicht am Etat.
 */
/**
 * P-09 Baustein 2: Sommerplanung der Vereinsführung (KI und Manager gleich, E36). Stresstest und Korridor (E7, E32), Rahmen aus sicheren
 * Einnahmen – Vertragliches plus Hauptrunde, ab Saisonziel Viertelfinale eine Playoff-Runde mit den Plätzen ohne Dauerkarte (E25, E48);
 * unter der Untergrenze wird das Polster schrittweise aufgebaut, über der Obergrenze wird Einmalgeld über mehrere Saisons verteilt (E8);
 * nach einem Minusjahr gilt der Tilgungspfad (E41, Tilgung wie bisher über `carry`). Kein Zielüberschuss (Vorsicht nur im Stresstest).
 */
function planLead(world: World, c: Club, cp: Club, inc0: ReturnType<typeof expectedIncome>, goal: Club['seasonGoal']): { budget: number; lower: number; newcomer: boolean; state: NonNullable<Club['lead']> } {
  let inc = inc0;
  const players = payrollOf(world, c.id).players;
  // P-09 E16/E17 (Baustein 5): Zuschauer- und Sponsorenerwartung schätzt der Geschäftsführer – unscharf, ohne Schlagseite
  if (P09.B5) {
    const md = estimate(world, c.id, 'income', 'matchday', inc.matchday), fs = estimate(world, c.id, 'income', 'freeSlots', inc.freeSlots);
    inc = { ...inc, matchday: md, freeSlots: fs, sponsors: inc.sponsors - inc.freeSlots + fs, total: inc.total - inc.matchday + md - inc.freeSlots + fs };
  }
  const st = stressTest(world, cp, { inc, freeSlots: inc.freeSlots, players, goal });
  const safeHomes = goal && ['quarterfinal', 'semifinal', 'title'].includes(goal) ? LEAD.SAFE_PLAYOFF_HOMES : 0;
  const safePlayoffs = inc.playoffHomes > 0 ? inc.playoffs * Math.min(1, safeHomes / inc.playoffHomes) * (1 - st.holderShare) : 0;
  const newcomer = !!c.lead?.newcomer;
  const balance = newcomer ? Math.max(c.finances.balance, st.lower) : c.finances.balance;
  let budget = inc.total - inc.playoffs + safePlayoffs - inc.sponsorUpside - Math.max(0, c.finances.carry);
  let oneOff = 0;
  if (balance >= 0 && balance < st.lower) budget -= (st.lower - balance) * LEAD.BUILD_RATE;
  if (balance > st.upper) { oneOff = (balance - st.upper) / LEAD.ONE_OFF_YEARS; budget += oneOff; }
  budget = Math.round(budget / 10_000) * 10_000;
  const path = balance < 0 ? Math.round(balance * (1 - DEBT.CARRY_SHARE)) : null;
  // P-09 F5: erwartete Final- und Meisterprämien gehören in den erwarteten Fall (die Playoff-Erlöse dazu stehen in `inc.total`)
  const successBonus = P09.F5 ? world.players.reduce((t, p) => t + (p.contract?.clubId === c.id ? successBonusValue(world, c.id, p.contract.bonus, 1) : 0), 0) : 0;
  const planEnd = Math.round(balance + inc.total - budget - successBonus);
  const prev = c.lead;
  return {
    budget, lower: st.lower, newcomer,
    state: {
      season: world.season, lower: st.lower, upper: st.upper, floor: st.floor, seasonRisk: st.seasonRisk, structRisk: st.structRisk, path, planEnd,
      oneOff: Math.round(oneOff), stage: prev?.stage ?? 0, stageSince: prev?.stageSince ?? null, goalFinal: false, goalShift: 0,
      guide: prev?.guide ?? { horizon: 1, pay: 0, hedge: 1, depth: 1 }, task: prev?.task ?? null, claim: prev?.claim ?? null, gapYears: prev?.gapYears ?? 0, lowMonths: prev?.lowMonths ?? 0,
      dates: null, requests: 0, newcomer: false,
    },
  };
}

export function beginSeasonFinances(world: World): World {
  const news: News[] = [];
  const byId = new Map(world.players.map((p) => [p.id, p]));
  // Saisonziel nach Kaderstärke innerhalb der eigenen Liga (Staffel)
  const playing = (c: Club) => !!compOf(world, c.id) && !!c.matchplan;
  const ranked = new Map<string, string[]>();
  for (const c of world.clubs.filter(playing)) ranked.set(c.leagueId, [...(ranked.get(c.leagueId) ?? []), c.id]);
  const strength = new Map(world.clubs.filter(playing).map((c) => [c.id, teamStrength(c.matchplan!, byId)]));
  for (const [k, ids] of ranked) ranked.set(k, ids.sort((a, b) => strength.get(b)! - strength.get(a)!));
  // P-09 E35/E42: vorläufiges Saisonziel aus der bestmöglichen Aufstellung (nicht aus der eingestellten)
  const best = P09.B2 ? bestRanks(world, world.clubs.filter(playing)) : null;
  const clubs = world.clubs.map((c0) => {
    if (!playing(c0)) return c0;
    // K-13 1e: aus der Vorsaison lernen, bevor die Spielberichte gelöscht werden
    // P-09 E26: Ticketpreise einmal je Saison anpassen (KI, delegierender Manager), solange die Spielberichte der Vorsaison da sind
    let c = beginSeasonStadium(learnPlanUplift(P09.B1 ? seasonPriceStep(world, c0) : c0));
    // Betrieb (S-02b): KI-Vereine wählen ihre Stufen nach Vereinstyp und Kasse, bevor Einnahmen und Kosten geplant werden
    if (c.controller.type === 'ai' && !(P09.B6 && P09.B2)) {
      c = { ...c, business: aiBusinessChoice(c, c.finances.balance < 0 || c.finances.carry > 0 ? 'minus' : 'normal') };
    }
    const rank = P09.B2 ? best!.get(c.id) ?? 99 : ranked.get(c.leagueId)!.indexOf(c.id) + 1;
    const goal = (rank <= 2 ? 'title' : rank <= 4 ? 'semifinal' : rank <= 6 ? 'quarterfinal' : rank <= 10 ? 'prePlayoffs' : 'survival') as Club['seasonGoal'];
    // K-13 1f: Vergleichswert der neuen Saison sammelt sich je Heimspiel (bookFixture)
    c = { ...c, stadium: { ...c.stadium, planDemand: 0 } };
    // K-13 1f: geplant wird zu den Startpreisen (gleiche Grundlage wie der Lernfaktor)
    const cp = withStartPrices(world, c);
    const inc = expectedIncome(world, cp, goal);
    // Überschuss der Vorjahre (W-07): Teil des Kontostands über der Reserve fließt in den Etat (nicht beim Weltaufbau – dann ist das Buch noch leer)
    const surplus = c.finances.ledger.length && c.finances.carry <= 0
      ? Math.round((Math.max(0, c.finances.balance - inc.total * BUDGET_PLAN.SURPLUS_RESERVE) * BUDGET_PLAN.SURPLUS_SHARE) / 10_000) * 10_000 : 0;
    if (surplus > 0 && isHuman(c)) news.push({ date: world.date, kind: 'info', mine: true, topic: 'summer', text: `Etat der neuen Saison: Der Vorstand gibt ${fmtK(surplus)} aus dem Überschuss der Vorjahre frei (${Math.round(BUDGET_PLAN.SURPLUS_SHARE * 100)} % des Kontostands über der Reserve).` });
    // Sanierung: Fehlbetrag der Vorsaison (carry > 0) wird vom Etat abgezogen
    // Dünnes Polster (W-10): vorsichtiger planen
    const target = c.finances.balance < inc.total * BUDGET_PLAN.RESERVE_FROM ? BUDGET_PLAN.RESERVE_TARGET : BUDGET_PLAN.TARGET;
    // P-09 Baustein 2: Rahmen aus sicheren Einnahmen (E25), Vorsicht nur im Stresstest (E7), Korridor steuert Aufbau und Einmalgeld (E8)
    const lead = P09.B2 ? planLead(world, c, cp, inc, goal) : null;
    if (lead?.newcomer) c = { ...c, finances: { ...c.finances, balance: Math.max(c.finances.balance, lead.lower) } };
    // P-09 Baustein 6: Investitionswahl der Vereinsführung (Betriebsstufen) – Einmalgeld zuerst in Investitionen, der Rest bleibt im Rahmen (E40b)
    if (lead && P09.B6 && c.controller.type === 'ai') {
      const withLead = { ...c, lead: lead.state };
      c = { ...c, business: aiInvest(world, withLead, { tickets: inc.matchday * 0.7, sponsors: inc.sponsors, shop: expectedShopSeason(world, c), fanBase: c.fanBase, holderShare: holderShare(c) }) };
    }
    const budget = lead ? lead.budget : Math.round((inc.total * (1 - target) + surplus - Math.max(0, c.finances.carry)) / 10_000) * 10_000;
    // Gehaltsrahmen (Spieler und Staff, brutto) = Etat − alle übrigen erwarteten Kosten, geteilt durch 1 + Sozialabgaben
    const frameFor = (x: Club) => Math.max(0, (budget - expectedOtherCosts(world, { ...x, stadium: cp.stadium, finances: { ...x.finances, budget } })) / (1 + COSTS.SOCIAL));
    // KI investiert: Überschuss (Gehälter nutzen den Rahmen nicht) → Nachwuchs und Marketing kräftig; Konto im Minus → sparsam
    let inv = c.investments ?? { youth: 'normal', marketing: 'normal' };
    if (c.controller.type === 'ai') {
      const p = payrollOf(world, c.id);
      const use = (p.players + p.staff) / Math.max(1, frameFor({ ...c, investments: { youth: 'normal', marketing: 'normal' } }));
      const lvl = c.finances.balance < 0 || c.finances.carry > 0 ? 'low' : use < INVEST.AI_HIGH_BELOW ? 'high' : 'normal';
      const pol = policyOf(c);
      // Überschuss (wie bisher: Gehälter nutzen den Rahmen nicht) → Vertrieb, Marketing, Fanbetreuung eine Stufe höher (S-02b); P-09 B6: Investitionswahl
      if (lvl === 'high' && !(P09.B6 && lead)) c = { ...c, business: aiBusinessChoice(c, 'surplus') };
      inv = { youth: pol.youth === 'min' ? 'low' : pol.youth === 'high' ? 'high' : lvl, marketing: c.business?.office.marketing ?? lvl };
    }
    // Strategie (Simulationsumgebung): Faktor auf den Gehaltsrahmen
    const salaryBudget = frameFor({ ...c, investments: inv }) * (policyOf(c).salary ?? 1);
    // Lizenzauflagen der Halle (S-02b): Hinweis an den Manager zu Saisonbeginn
    const short = isHuman(c) ? venueShortfalls(c, levelOfClub(world, c.id)) : [];
    if (short.length) {
      const lv = levelOfClub(world, c.id);
      const list = short.map((s) => `${s.key === 'comfort' ? 'Komfort' : FACILITY_LABEL[s.key]} Stufe ${s.need} (jetzt ${s.have})`).join(', ');
      const grace = licenceGrace(c, world.season);
      news.push({ date: world.date, kind: 'info', mine: true, topic: 'finance.licence', text: `Lizenzauflagen der Liga für die Halle: ${list}. ${grace ? `Frist bis Saisonende ${seasonLabel(c.venue.licenceUntil ?? world.season)} – danach ${fmtK(ROOMS.LICENCE_FINE[lv] ?? 0)} Strafe je fehlender Auflage und Saison.` : `Die Frist ist abgelaufen: ${fmtK((ROOMS.LICENCE_FINE[lv] ?? 0) * short.length)} Strafe je Saison, bis alles erfüllt ist.`} Ausbau unter Verein › Ausbau.` });
    }
    // Abschlussbilanz der abgelaufenen Saison sichern, bevor das Monatsbuch geleert wird (W-09)
    const history = closingBalance(c, isHuman(c));
    return {
      ...c,
      seasonGoal: goal,
      ...(lead ? { lead: lead.state } : {}),
      investments: inv,
      backer: { ...c.backer, grant: inc.backer },
      finances: {
        ...c.finances,
        budget,
        incomePlan: Math.round(inc.total / 10_000) * 10_000,
        sponsorIncome: Math.round(inc.sponsors / 1000) * 1000,
        mediaIncome: inc.media,
        salaryBudget: Math.round(salaryBudget / 10_000) * 10_000,
        ledger: [],
        attendance: [],
        history,
      },
    };
  });
  // P-09 E14/E12: Planungstermine der Saison ziehen und Leitlinien zur Sommerplanung setzen (KI)
  const planned = P09.B3 ? clubs.map((c) => (c.lead && c.lead.season === world.season && !c.lead.dates
    ? replanGuideAi(world, { ...c, lead: { ...c.lead, dates: planDates(c, world.season, c.seasonGoal === 'survival') } }) : c)) : clubs;
  return addNews({ ...world, clubs: planned }, news);
}

const replanGuideAi = (world: World, c: Club) => { if (c.controller.type !== 'ai') return c; const p = payrollOf(world, c.id); return replanGuide(c, p.players + p.perks + p.staff); };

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
  const details = sumDetails(f.ledger);
  const entry = { season, budget: f.budget, salaryBudget: f.salaryBudget, balance: f.balance, items, ...(Object.keys(details).length ? { details } : {}), ...(withMonths ? { months: f.ledger } : {}) };
  return [...old.filter((h) => h.season !== season), entry].sort((a, b) => a.season - b.season);
}

/**
 * Erwartete Kosten einer Saison ohne Gehälter und Sozialabgaben (Grundlage des Gehaltsrahmens):
 * Halle, Spieltagsbetrieb, Ticketing, Schiedsrichter je Heimspiel, Reisen je Auswärtsspiel, Nachwuchs, Ausrüstung, Lizenz,
 * Geschäftsstelle, Marketing, Medizin (Erwartung). Catering- und Fanshopkosten stecken netto in den erwarteten Einnahmen.
 */
/**
 * Ausblick auf die neue Saison mit realen Gehältern (Sanierungsfall, P-06): Kontostand + erwartete Einnahmen − Gehälter der
 * bestehenden Verträge (Spieler, Nebenleistungen, Staff; `payroll` aus restructuring.payrollFor) samt Sozialabgaben − übrige erwartete Kosten.
 * Unter null = auch mit der neuen Saison keine Erholung.
 */
/**
 * Sanierungsziel aus der Planung der neuen Saison (P-08, Matthias 07.12.2026 – wie eine Lizenzprüfung): Die Gehälter der neuen Saison
 * müssen so weit sinken, dass die erwarteten Einnahmen alle übrigen Kosten und die Tilgungsrate der Schulden (DEBT.CARRY_SHARE) decken.
 * Ziel = (erwartete Einnahmen − übrige Kosten − Rate) ÷ (1 + Sozialabgaben). Liegt das unter den Kosten eines Kaders, ist der Verein
 * tatsächlich nicht tragfähig.
 */
export function restructureTargetPlanned(world: World, club0: Club): number {
  const club = withStartPrices(world, club0);
  const rate = Math.max(0, -club.finances.balance) * DEBT.CARRY_SHARE;
  return (expectedIncome(world, club).total - expectedOtherCosts(world, club) - rate) / (1 + COSTS.SOCIAL);
}

/**
 * K-13 1f (O-26): Erwarteter Gehaltsrahmen der nächsten Saison für Vorverträge und Verlängerungen ab November – gleiche Rechnung wie
 * beginSeasonFinances (erwartete Einnahmen, Zielergebnis nach Polster, übrige Kosten), dazu die Tilgungsrate aus dem hochgerechneten
 * Kontostand am Saisonende. Vorher galt der Rahmen der laufenden Saison; Vereine auf dem Weg ins Minus banden so Gehälter, die der
 * nächste Etat nicht trägt (schwächstes Drittel Liga 3: Personal 1,14 × Rahmen).
 */
export function expectedFrameNext(world: World, club0: Club, balanceEnd: number): number {
  const club = withStartPrices(world, club0);
  const inc = expectedIncome(world, club);
  const carry = Math.min(Math.max(0, -balanceEnd) * DEBT.CARRY_SHARE, revenueOf(club) * DEBT.CARRY_MAX);
  const target = balanceEnd < inc.total * BUDGET_PLAN.RESERVE_FROM ? BUDGET_PLAN.RESERVE_TARGET : BUDGET_PLAN.TARGET;
  let budget = inc.total * (1 - target) - carry;
  // P-09: Vorplanung nach derselben Regel wie die Sommerplanung (planLead) – sichere Playoff-Heimspiele statt aller, Aufbau unter der
  // Untergrenze, Einmalgeld über der Obergrenze (Korridor der laufenden Saison als Schätzung für den nächsten)
  if (P09.B2 && club.lead) {
    const goal = club.seasonGoal;
    const safeHomes = goal && ['quarterfinal', 'semifinal', 'title'].includes(goal) ? LEAD.SAFE_PLAYOFF_HOMES : 0;
    const safePlayoffs = inc.playoffHomes > 0 ? inc.playoffs * Math.min(1, safeHomes / inc.playoffHomes) * (1 - holderShare(club)) : 0;
    budget = inc.total - inc.playoffs + safePlayoffs - inc.sponsorUpside - carry;
    if (balanceEnd >= 0 && balanceEnd < club.lead.lower) budget -= (club.lead.lower - balanceEnd) * LEAD.BUILD_RATE;
    if (balanceEnd > club.lead.upper) budget += (balanceEnd - club.lead.upper) / LEAD.ONE_OFF_YEARS;
  }
  return Math.max(0, (budget - expectedOtherCosts(world, club)) / (1 + COSTS.SOCIAL)) * (policyOf(club).salary ?? 1);
}

export function nextSeasonOutlook(world: World, club0: Club, payroll: number): number {
  const club = withStartPrices(world, club0);
  return club.finances.balance + expectedIncome(world, club).total - payroll * (1 + COSTS.SOCIAL) - expectedOtherCosts(world, club);
}

export function expectedOtherCosts(world: World, club: Club): number {
  const homes = homeGames(world, club.id);
  const aways = fixturesOfClub(world, club.id).filter((f) => f.stage === 'regular' && f.away === club.id).length;
  const g = expectedHomeGame(world, club);
  void aways;
  // Reisen (S-02b): echte Entfernungen der Auswärtsspiele im Spielplan
  return homes * homeGameCosts(world, club, g.fans, g.tickets) + expectedTravel(world, club) + 12 * fixedMonthTotal(fixedMonth(world, club)) + expectedMedical() + revenueOf(club) * EVT.PLAN_SHARE;
}

/** Ausgabe im laufenden Monat buchen (z. B. Abfindung) */
/** Einnahmen/Ausgaben eines gespielten Spiels buchen (Heimspiel: Zuschauer aus der Prognose vor dem Spiel). */
export function bookFixture(world: World, fixture: Fixture, fc: GameForecast | null): World {
  const month = monthKey(fixture.date);
  let w = world;
  if (fc) {
    const post = fixture.stage !== 'regular';
    // K-13 1f: rechnerischer Ticketerlös dieses Heimspiels zu den Startpreisen der Saison (Fanbasis des Spieltags) – Vergleichswert für den
    // Lernfaktor; Preiserhöhungen während der Saison (volle Halle) stecken so im Faktor, Preise hinter der Schmerzgrenze verzerren ihn nicht
    const home0 = post ? null : clubOf(w, fixture.home);
    const raw = home0 ? expectedHomeGame(w, withStartPrices(w, home0)).rawTickets : 0;
    const s = settleHomeGame(w, fixture, fc);
    w = s.world;
    w = {
      ...w,
      clubs: w.clubs.map((c) => {
        if (c.id !== fixture.home) return c;
        let x = book(c, month, post ? 'playoffs' : 'tickets', s.report.tickets, 'games');
        x = book(x, month, 'catering', s.report.catering);
        if (s.report.costs) x = book(x, month, 'matchday', -s.report.costs, 'catering');
        x = book(x, month, 'arena', -arenaPerGame(w, c), 'games');
        x = book(x, month, 'gameday', -gamedayCost(fc.total, fc.derby || fc.playoffs, c));
        // Sicherheitsdienst (S-02b): Zuschauer × Risiko × Stufe; Vertrieb je Heimspiel nach der Hauptrunde
        x = book(x, month, 'security', -securityCost(c, fc.total, fc.derby || fc.playoffs));
        if (post) x = book(x, month, 'sales', -salesPerExtraGame(c));
        x = book(x, month, 'fees', -ticketFee(s.report.tickets));
        x = book(x, month, 'license', -refereePerGame(w, c.id), 'referee');
        const stadium = post ? x.stadium : { ...x.stadium, planDemand: (x.stadium.planDemand ?? 0) + raw };
        return { ...x, stadium, finances: { ...x.finances, attendance: [...x.finances.attendance, fc.total] } };
      }),
    };
  }
  // Vorfälle und Sanktionen (S-02b)
  if (fc) w = securityAfterGame(w, fixture, fc);
  return updateClub(w, fixture.away, (c) => book(c, month, 'travel', -travelPerGame(w, c.id, fixture.home), 'away'));
}

/** Monatsabschluss: laufende Einnahmen und Ausgaben, Vorstandsvertrauen. */
export function closeMonth(world: World, month: string, place: (clubId: string) => number | null): World {
  const news: News[] = [];
  const clubs = world.clubs.map((c) => {
    // Vereine ohne Spielbetrieb (Regionalliga) führen kein Monatsbuch
    if (!c.matchplan) return c;
    const pay = payrollOf(world, c.id);
    // Kostenarten (A-25) nur beim Manager-Verein
    const sp = isHuman(c) ? costSplits(world, c) : {};
    let x = book(c, month, 'salaries', -pay.players / 12, sp.salaries);
    if (pay.perks) x = book(x, month, 'perks', -pay.perks / 12, sp.perks);
    x = book(x, month, 'staff', -pay.staff / 12, sp.staff);
    x = book(x, month, 'sponsors', sponsorAnnual(c, world.season) / 12, sp.sponsors);
    x = book(x, month, 'media', c.finances.mediaIncome / 12);
    if (hasPatron(c) && c.backer.grant) x = book(x, month, 'subsidy', c.backer.grant / 12, 'grant');
    const shop = shopMonth(world, c, month);
    x = book(x, month, 'merch', shop.revenue);
    x = book(x, month, 'matchday', -shop.costs, 'shop');
    // Kostenposten mit echten Treibern (costs.ts) statt Restposten
    x = book(x, month, 'social', -socialOf(pay.players + pay.staff) / 12, sp.social);
    const fm = fixedMonth(world, c);
    x = book(x, month, 'youth', -fm.youth, sp.youth);
    x = book(x, month, 'equipment', -fm.equipment);
    x = book(x, month, 'license', -fm.license, sp.license);
    x = book(x, month, 'office', -fm.office);
    x = book(x, month, 'marketing', -fm.marketing);
    // Geschäftsstelle (S-02b): Vertrieb, Fanbetreuung, Medienteam; Mietaufschlag des Betreibers; eigene Medien; Pannen der Verwaltung
    x = book(x, month, 'sales', -fm.sales);
    x = book(x, month, 'fancare', -fm.fancare);
    if (fm.mediaTeam) x = book(x, month, 'mediaTeam', -fm.mediaTeam);
    if (fm.rent) x = book(x, month, 'arena', -fm.rent, 'rent');
    const own = mediaOwnIncome(world, c) / 12;
    if (own) x = book(x, month, 'mediaOwn', own);
    const mishap = adminMishap(world, x, month);
    x = mishap.club;
    if (mishap.news) news.push(mishap.news);
    if (fm.venue) x = book(x, month, 'venue', -fm.venue);
    if (fm.build) x = book(x, month, 'build', -fm.build, 'loans');
    const rent = venueRental(c) / 12;
    if (rent) x = book(x, month, 'rental', rent);
    const loge = logeIncome(world, c).total / 12;
    if (loge) x = book(x, month, 'loges', loge);
    const med = medicalMonth(world, c);
    if (med) x = book(x, month, 'medical', -med);
    // Vorstand
    let conf = x.boardConfidence;
    const p = place(c.id);
    if (p && c.seasonGoal) conf += Math.max(-PLAN.TRUST_PLACE_MAX, Math.min(PLAN.TRUST_PLACE_MAX, (PLAN.GOAL_PLACE[c.seasonGoal] - p) * PLAN.TRUST_PER_PLACE));
    const ratio = (pay.players + pay.perks + pay.staff) / Math.max(1, c.finances.salaryBudget);
    if (ratio > 1.0) conf -= Math.min(PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * PLAN.TRUST_OVERSPEND);
    // Schulden: Zinsen, Vertrauen, Transfersperre unter der Kreditlinie (DEBT)
    // Ausbildungsverein und Aufsteiger: toleranter Vorstand
    const tol = c.profile === 'development' || c.profile === 'promoted' ? BACKER.TOLERANT : 1;
    // P-09 E41: Abzug für „Minus“ nur unter dem Tilgungspfad (ab Stufe 1); E40d/E45d (Baustein 4): ab Stufe 2 ersetzt der Eintrittsabzug beide Abzüge
    const st = P09.B2 && x.lead ? x.lead.stage : null;
    const trustMinus = st === null || (st >= 1 && !(P09.B4 && st >= 2));
    if (x.finances.balance < 0) {
      x = book(x, month, 'interest', Math.round((x.finances.balance * DEBT.INTEREST_YEAR) / 12));
      if (trustMinus) conf -= DEBT.TRUST_NEGATIVE * tol;
    }
    const below = x.finances.balance < -creditLine(x);
    if (below && (st === null || !(P09.B4 && st >= 2))) conf -= (DEBT.TRUST_BELOW_LINE - DEBT.TRUST_NEGATIVE) * tol;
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
    // P-09 E35: mit dem Monat des Deadline Day steht das endgültige Saisonziel fest
    if (P09.B2 && m.slice(5, 7) === LEAD.GOAL_MONTH) w = finalGoals(w);
    // KI: in der Not Mäzen, Konzern oder Fans um Geld bitten
    w = aiBackerMonth(w);
    // Stadion: Preise der KI und des Geschäftsführers
    w = stadiumMonth(w);
    // Sponsoren: Zufriedenheit, Ausstiege, Angebote für freie Flächen
    w = sponsorMonth(w, m, place, (c) => (c.seasonGoal ? PLAN.GOAL_PLACE[c.seasonGoal] : null));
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
    const finalist = reached(c.id, 'Finale'), champion = comp.champion === c.id;
    let bonus = 0;
    for (const p of world.players) {
      if (p.contract?.clubId !== c.id) continue;
      const st = [comp.stats.regular[p.id], comp.stats.post[p.id]];
      const points = st.reduce((s, l) => s + (l ? l.g + l.a : 0), 0);
      bonus += p.contract.bonus.perPoint * points + (quarter ? p.contract.bonus.playoffs : 0);
      // P-09 F5: Final- und Meisterprämie
      if (P09.F5) bonus += (finalist ? p.contract.bonus.final ?? 0 : 0) + (champion ? p.contract.bonus.title ?? 0 : 0);
    }
    if (bonus) x = book(x, monthKey(world.date), 'bonus', -bonus, 'players');
    return x;
  });
  // Sponsoren-Boni (Playoffs, Platzierung, Zuschauer) und fehlende Pflichttermine
  const sp = sponsorSeasonEnd({ ...world, clubs }, reached);
  let out: World = { ...sp.world, clubs: sp.world.clubs.map((c) => (sp.bonus.get(c.id) ? book(c, monthKey(world.date), 'sponsors', sp.bonus.get(c.id)!, 'bonus') : c)) };
  // P-09 Baustein 7: Meister- bzw. Finalprämie des Manager-Vereins im Vereinsleben (Feed)
  for (const c of out.clubs.filter(isHuman)) {
    const comp = compOf(world, c.id);
    if (!P09.F5 || !comp) continue;
    const champ = comp.champion === c.id, fin = reached(c.id, 'Finale');
    const paid = world.players.reduce((t, p) => t + (p.contract?.clubId === c.id ? (fin ? p.contract.bonus.final ?? 0 : 0) + (champ ? p.contract.bonus.title ?? 0 : 0) : 0), 0);
    if (paid > 0) out = leadLog(out, c.id, 'meisterpraemie', champ ? 'Meisterprämie ausgezahlt' : 'Finalprämie ausgezahlt', `Die Mannschaft erhält ${fmtK(paid)} an Erfolgsprämien.`);
  }
  return out;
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
  const shopM = expectedShopSeason(world, club) / 12;
  const fm = fixedMonth(world, club);
  const monthly = {
    inc: (sponsorAnnual(club, world.season) + club.finances.mediaIncome + (hasPatron(club) ? club.backer.grant : 0) + venueRental(club) + logeIncome(world, club).total + mediaOwnIncome(world, club)) / 12 + shopM,
    exp: (pay.players + pay.perks + pay.staff + socialOf(pay.players + pay.staff) + expectedMedical()) / 12 + fixedMonthTotal(fm),
  };
  const startMonth = out.length && out[out.length - 1].month >= current ? nextMonth(out[out.length - 1].month) : current;
  balance = running;
  for (const m of monthsBetween(startMonth, end)) {
    const homes = fx.filter((f) => !f.result && f.home === clubId && monthKey(f.date) === m).length;
    const aways = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).length;
    const inc = monthly.inc + homes * (game.tickets + game.catering);
    const awayCost = fx.filter((f) => !f.result && f.away === clubId && monthKey(f.date) === m).reduce((t, f) => t + travelPerGame(world, clubId, f.home), 0);
    const exp = -monthly.exp - homes * homeGameCosts(world, club, game.fans, game.tickets) - (aways ? awayCost : 0);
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
      f.carry = Math.round(Math.min(-bal * DEBT.CARRY_SHARE, revenueOf(c) * DEBT.CARRY_MAX) / 10_000) * 10_000;
      if (human) news.push({ date: world.date, kind: 'info', mine: true, topic: 'summer', text: `Saisonabschluss im Minus (${fmtK(bal, true)}): Der Vorstand kürzt den Etat der neuen Saison um ${fmtK(f.carry)} (Tilgungsrate der Schulden).` });
    }
    return { ...c, finances: f };
  });
  // Mäzen-Stimmung nach der Saison (Ausstieg möglich)
  return backerSeason(addNews({ ...world, clubs, fired }, news));
}


/** K-12 (Baustein 7): Einschätzungen des Geschäftsführers je Ertragsbereich (nächste Stufe), Grundlage wie in der Sommerplanung */
export function investAdviceAll(world: World, clubId: string): { area: RevenueArea; to: string; low: number; high: number }[] {
  const club = clubOf(world, clubId);
  if (!club) return [];
  const inc = expectedIncome(world, withStartPrices(world, club));
  const base = { tickets: inc.matchday * 0.7, sponsors: inc.sponsors, shop: expectedShopSeason(world, club), fanBase: club.fanBase, holderShare: holderShare(club) };
  return REVENUE_AREAS.flatMap((area) => { const a = investAdvice(world, club, base, area); return a ? [{ area, ...a }] : []; });
}
