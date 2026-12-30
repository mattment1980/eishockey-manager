import { bonusPayout, teamBonusCost } from '../effects/index.ts';
import { policyOf } from '../base/index.ts';
import { diagnosticsCost, diagnosticsLevel, plannedCampCost, shortCampCost } from '../training/index.ts';
import { compOf, levelOfClub, playedLevel } from '../base/index.ts';
import { decayNews, groundsMonth, logeIncome } from '../arena/index.ts';
import { p23On } from '../base/index.ts';
import type { World, Club, Fixture, News, Player } from '@ehm/schema';
import { monthKey, monthsBetween } from '../base/index.ts';
import { teamStrength } from '../lineup/index.ts';
import { sponsorAnnual, sponsorMonth, sponsorSeasonEnd } from '../marketing/index.ts';
import { map, withStartPrices, expectedHomeGame, expectedShopSeason, settleHomeGame, shopMonth, type GameForecast } from '../arena/index.ts';
import { LEAD } from '../config/lead.ts';
import { GOAL_WEIGHTS } from '../config/k22.ts';
import { stressTest } from '../lead/index.ts';
import { boardGoal, finalGoals, goalRanks } from '../lead/index.ts';
import { planDates } from '../lead/index.ts';
import { estimate, k22Plan } from '../base/index.ts';
import { aiInvest, applyFrame, planClubs, plansToGoal } from '../club/index.ts';
import { holderShare } from '../lead/index.ts';
import { replanGuide } from '../club/index.ts';
import { leadLog } from '../lead/index.ts';
import { E, PLAN, DEBT, MARKET_VALUE, BACKER, BOOKS, INVEST, AI_MONEY } from '../config/economy.ts';
import { sampleYouthWork } from '../academy/index.ts';
import { book, sumDetails } from '../base/index.ts';
import { creditLine, seasonOutlook, payrollOf, frameUse, expectedIncome, expectedOtherCosts, roundChance, securePlayoffs } from '../finance/index.ts';
import { isHuman } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { fmtK, seasonLabel } from '../base/index.ts';
import { aiBackerMonth, payRelief } from '../lead/index.ts';
import { hasPatron, revenueOf } from '../base/index.ts';
import { venueRental } from '../arena/index.ts';
import { arenaPerGame, costSplits, fixedMonth, gamedayCost, medicalMonth, refereePerGame, securityCost, socialOf, ticketFee, travelPerGame } from '../finance/index.ts';
import { mediaOwnIncome, salesPerExtraGame } from '../business/index.ts';
import { securityAfterGame, adminMishap } from '../business/index.ts';
import { COSTS } from '../config/economy.ts';
import { venueShortfalls, licenceGrace } from '../arena/index.ts';
import { FACILITY_LABEL } from '../arena/index.ts';
import { ROOMS } from '../config/venue.ts';
import { updateClub, clubOf, contractedTo, playerIndex } from '../base/index.ts';
import { newStadiumSeason } from '../club/index.ts';
import { leaguesOfLevel, levels } from '../base/index.ts';
import { debtRate, playerBonuses, seasonEndDebt } from '../finance/index.ts';
import { createCompetition, postseasonReached, prepareNextDay } from '../competition/index.ts';

export { E, DEBT, MARKET_VALUE, BACKER, INVEST, AI_MONEY };

/**
 * Wirtschaft (Basis): Ticketing, Catering, Fanshop, Sponsoren, Medien, Gehälter, Halle, Reisen, Verwaltung.
 * Zuschauer, Preise und Catering rechnet `stadium.ts`; hier wird gebucht und die Saison geplant; die Prognose rechnet `forecast.ts`.
 * Die Saison wird so geplant, dass ein Verein bei erwartetem Verlauf ungefähr bei null landet;
 * sportlicher Erfolg (Zuschauer, Playoff-Heimspiele) entscheidet über Gewinn oder Verlust.
 */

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
  {
    const md = estimate(world, c.id, 'income', 'matchday', inc.matchday), fs = estimate(world, c.id, 'income', 'freeSlots', inc.freeSlots);
    inc = { ...inc, matchday: md, freeSlots: fs, sponsors: inc.sponsors - inc.freeSlots + fs, total: inc.total - inc.matchday + md - inc.freeSlots + fs };
  }
  const st = stressTest(world, cp, { inc, freeSlots: inc.freeSlots, players, goal });
  const safePlayoffs = securePlayoffs(c, inc, goal);
  const newcomer = !!c.lead?.newcomer;
  const balance = newcomer ? Math.max(c.finances.balance, st.lower) : c.finances.balance;
  let budget = inc.total - inc.playoffs + safePlayoffs - inc.sponsorUpside - Math.max(0, c.finances.carry);
  let oneOff = 0;
  if (balance >= 0 && balance < st.lower) budget -= (st.lower - balance) * LEAD.BUILD_RATE;
  if (balance > st.upper) { oneOff = (balance - st.upper) / LEAD.ONE_OFF_YEARS; budget += oneOff; }
  budget = Math.round(budget / 10_000) * 10_000;
  // Tilgungspfad: Konto nach dem Ausgleich durch den Mäzen plus die Rate vom Minus davor (A-124)
  const relief = c.backer.relief?.season === world.season ? c.backer.relief.amount : 0, before = c.finances.balance - relief;
  const path = !newcomer && before < 0 ? Math.round(balance + debtRate(c, before)) : null;
  // Prämien der Spieler gehören in den erwarteten Fall (P-09 F5, O-139; die Playoff-Erlöse dazu stehen in `inc.total`)
  const bonus = playerBonuses(world, c);
  // K-22 L60: Mannschaftsprämie und Sommerlager wie im Finanzplan
  const extra = goal ? teamBonusCost(c, goal, roundChance(world, c, goal)) + plannedCampCost(c, goal) : 0;
  const planEnd = Math.round(balance + inc.total - budget - bonus.points - bonus.success - extra);
  const prev = c.lead;
  return {
    budget, lower: st.lower, newcomer,
    state: {
      season: world.season, lower: st.lower, upper: st.upper, floor: st.floor, seasonRisk: st.seasonRisk, structRisk: st.structRisk, path, planEnd,
      oneOff: Math.round(oneOff), stage: prev?.stage ?? 0, stageSince: prev?.stageSince ?? null, ...(prev?.crisis ? { crisis: true } : {}), goalFinal: false, goalShift: 0,
      guide: prev?.guide ?? { horizon: 1, pay: 0, hedge: 1 }, task: prev?.task ?? null, claim: prev?.claim ?? null, gapYears: prev?.gapYears ?? 0, lowMonths: prev?.lowMonths ?? 0,
      dates: null, requests: 0, approved: 0, newcomer: false,
      // P-23: Erwartung an das Vereinsgelände bleibt über die Saisonplanung erhalten
      ...(prev?.prestigeClaim !== undefined ? { prestigeClaim: prev.prestigeClaim, prestigeYears: prev.prestigeYears ?? 0, prestigeWarned: prev.prestigeWarned ?? false } : {}),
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
  // Vorläufiges Saisonziel mit derselben Formel wie Ende August (L34)
  const best = goalRanks(world, world.clubs.filter(playing), GOAL_WEIGHTS.FINAL);
  // Erwarteter Rang für die Zuschauerprognose: gleiche Gewichte wie im Plan nach der Saisonbilanz
  const places = goalRanks(world, world.clubs.filter(playing), GOAL_WEIGHTS.PLAN);
  const clubs = world.clubs.map((c0) => {
    if (!playing(c0)) return c0;
    // K-13 1e: aus der Vorsaison lernen, bevor die Spielberichte gelöscht werden
    // P-09 E26: Ticketpreise einmal je Saison nach der Prognose festlegen (KI, delegierender Manager)
    const last = playedLevel(world, c0.id, world.season - 1);
    let c = newStadiumSeason(world, c0, places.get(c0.id) ?? 99, last !== null && last !== levelOfClub(world, c0.id));
    // Abschlussbilanz der abgelaufenen Saison sichern, bevor das Monatsbuch geleert wird (W-09)
    // Neue Vereine werden am 1. August mehrfach geplant: Dann gehört das Monatsbuch (Startkapital) schon zur neuen Saison (B-59)
    const again = c.finances.ledger.length === 1 && c.finances.ledger[0].month === monthKey(world.date) && !!c.finances.ledger[0].items.startCapital, history = again ? c.finances.history : closingBalance(c);
    // K-22 L82: Der Mäzen gleicht ein Minus aus, bevor geplant wird – erste Buchung im Monatsbuch der neuen Saison
    const opened = payRelief(world, { ...c, finances: { ...c.finances, ledger: again ? c.finances.ledger : [] } });
    let ledger = opened.finances.ledger;
    c = { ...c, backer: opened.backer, finances: { ...c.finances, balance: opened.finances.balance } };
    const rank = best!.get(c.id) ?? 99;
    const goal: Club['seasonGoal'] = boardGoal(c0, rank);
    // K-13 1f: Vergleichswert der neuen Saison sammelt sich je Heimspiel (bookFixture)
    c = { ...c, stadium: { ...c.stadium, planDemand: 0, planCateringDemand: 0, planFansDemand: 0, planGames: 0, sportDemand: 0, demandSum: map(() => 0) } };
    // K-13 1f: geplant wird zu den Startpreisen (gleiche Grundlage wie der Lernfaktor)
    const cp = withStartPrices(world, c);
    const inc = expectedIncome(world, cp, goal);
    // P-09 Baustein 2: Rahmen aus sicheren Einnahmen (E25), Vorsicht nur im Stresstest (E7), Korridor steuert Aufbau und Einmalgeld (E8)
    const lead = planLead(world, c, cp, inc, goal);
    // Startkapital eines neuen Vereins: füllt das Konto bis zur Untergrenze (B-59)
    if (lead.newcomer && c.finances.balance < lead.lower) {
      const x = book({ ...c, finances: { ...c.finances, ledger } }, monthKey(world.date), 'startCapital', Math.ceil(lead.lower - c.finances.balance));
      ledger = x.finances.ledger;
      c = { ...c, finances: { ...c.finances, balance: x.finances.balance } };
    }
    // P-09 Baustein 6: Investitionswahl der Vereinsführung (Betriebsstufen) – Einmalgeld zuerst in Investitionen, der Rest bleibt im Rahmen (E40b)
    if (c.controller.type === 'ai') {
      const withLead = { ...c, lead: lead.state };
      c = { ...c, business: aiInvest(world, withLead, { tickets: inc.matchday * 0.7, sponsors: inc.sponsors, shop: expectedShopSeason(world, c), fanBase: c.fanBase, holderShare: holderShare(c) }) };
    }
    const budget = lead.budget;
    // Gehaltsrahmen (Spieler und Staff, brutto) = Etat − alle übrigen erwarteten Kosten, geteilt durch 1 + Sozialabgaben
    const frameFor = (x: Club) => Math.max(0, (budget - expectedOtherCosts(world, { ...x, stadium: cp.stadium, finances: { ...x.finances, budget } })) / (1 + COSTS.SOCIAL));
    // Strategie (Simulationsumgebung): Faktor auf den Gehaltsrahmen
    const salaryBudget = frameFor(c) * (policyOf(c).salary ?? 1);
    // Lizenzauflagen der Halle (S-02b): Hinweis an den Manager zu Saisonbeginn
    const short = isHuman(c) ? venueShortfalls(c, levelOfClub(world, c.id)) : [];
    if (short.length) {
      const lv = levelOfClub(world, c.id);
      const list = short.map((s) => `${s.key === 'comfort' ? 'Komfort' : FACILITY_LABEL[s.key]} Stufe ${s.need} (jetzt ${s.have})`).join(', ');
      const grace = licenceGrace(c, world.season);
      news.push({ date: world.date, kind: 'info', mine: true, topic: 'finance.licence', text: `Lizenzauflagen der Liga für die Halle: ${list}. ${grace ? `Frist bis Saisonende ${seasonLabel(c.venue.licenceUntil ?? world.season)} – danach ${fmtK(ROOMS.LICENCE_FINE[lv] ?? 0)} Strafe je fehlender Auflage und Saison.` : `Die Frist ist abgelaufen: ${fmtK((ROOMS.LICENCE_FINE[lv] ?? 0) * short.length)} Strafe je Saison, bis alles erfüllt ist.`} Ausbau unter Verein › Ausbau.` });
    }
    return {
      ...c,
      seasonGoal: goal,
      lead: lead.state,
      backer: { ...c.backer, grant: inc.backer },
      finances: {
        ...c.finances,
        budget,
        incomePlan: Math.round(inc.total / 10_000) * 10_000,
        sponsorIncome: Math.round(inc.sponsors / 1000) * 1000,
        mediaIncome: inc.media,
        salaryBudget: Math.round(salaryBudget / 10_000) * 10_000,
        ledger,
        attendance: [],
        history,
      },
    };
  });
  // K-22: Finanz- und Kaderplan der neuen Saison; sein Rahmen ersetzt die bisherige Rahmenrechnung
  const withPlan = !k22Plan() ? clubs : planClubs({ ...world, clubs }, 2, world.season).clubs.map((c) => (playing(c) ? applyFrame(c) : c));
  // P-09 E14/E12: Planungstermine der Saison ziehen und Leitlinien zur Sommerplanung setzen (KI)
  const planned0 = withPlan.map((c) => (c.lead && c.lead.season === world.season && !c.lead.dates
    ? replanGuideAi(world, { ...c, lead: { ...c.lead, dates: planDates(c, world.season, c.seasonGoal === 'survival') } }) : c));
  // O-36: Nachwuchsförderung der Liga für die Vorsaison buchen (Auszahlung als Einnahme, Abgabe je Ausländer bei Lizenz/Verband)
  const month = world.date.slice(0, 7);
  const planned = planned0.map((c) => {
    const f = c.youthFund;
    if (!f || f.booked || f.season !== world.season - 1) return c;
    let x = book(c, month, 'youthFund', f.payout);
    if (f.levy) x = book(x, month, 'license', -f.levy, 'importLevy');
    if (isHuman(c)) news.push(myNews(world.date, `Nachwuchsförderung der Liga für die Vorsaison: ${f.stars} ${f.stars === 1 ? 'Stern' : 'Sterne'} für die Jugendarbeit, ${Math.round(f.toiShare * 100)} % der Eiszeit junger Deutscher in der Liga – Auszahlung ${fmtK(f.payout)}${f.levy ? `, Abgabe für ${f.imports} Ausländer ${fmtK(f.levy)}` : ''}.`, 'youth'));
    return { ...x, youthFund: { ...f, booked: true } };
  });
  return addNews({ ...world, clubs: planned }, news);
}

const replanGuideAi = (world: World, c: Club) => { if (c.controller.type !== 'ai') return c; const p = payrollOf(world, c.id); return replanGuide(c, p.players + p.perks + p.staff); };

/** Saison (Startjahr) eines Monatsbuchs: August bis Juli */
function seasonOfLedger(month: string): number {
  const y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
  return m >= 8 ? y : y - 1;
}

/** Abschlussbilanzen inkl. der gerade abgelaufenen Saison (Summen je Posten und das Monatsbuch; Monate der KI nach `BOOKS`) */
function closingBalance(c: Club): Club['finances']['history'] {
  const f = c.finances;
  const old = f.history ?? [];
  if (!f.ledger.length) return old;
  const season = seasonOfLedger(f.ledger[0].month);
  const items: Record<string, number> = {};
  for (const m of f.ledger) for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
  const details = sumDetails(f.ledger);
  // Anträge und Kurz-Trainingslager dieser Saison: Grundlage der Rücklage im nächsten Plan (K-22 L68)
  const camps = (c.shortCamps ?? []).filter((x) => x.season === season && x.done).reduce((t, x) => t + shortCampCost(x.days, c), 0);
  const inSeason = Math.round((c.lead?.season === season ? c.lead.askedPaid ?? 0 : 0) + camps);
  const entry = { season, budget: f.budget, salaryBudget: f.salaryBudget, balance: f.balance, items, inSeason, ...(Object.keys(details).length ? { details } : {}), months: f.ledger };
  const all = [...old.filter((h) => h.season !== season), entry].sort((a, b) => a.season - b.season);
  if (isHuman(c)) return all;
  return all.map((h) => { if (!h.months || h.season > season - BOOKS.AI_MONTHS_SEASONS) return h; const { months: _, ...rest } = h; return rest; });
}

/** Einnahmen/Ausgaben eines gespielten Spiels buchen (Heimspiel: Zuschauer aus der Prognose vor dem Spiel). */
export function bookFixture(world: World, fixture: Fixture, fc: GameForecast | null): World {
  const month = monthKey(fixture.date);
  let w = world;
  if (fc) {
    const post = fixture.stage !== 'regular';
    // K-13 1f: rechnerischer Ticketerlös dieses Heimspiels zu den Startpreisen der Saison (Fanbasis des Spieltags) – Vergleichswert für den
    // Lernfaktor; Preiserhöhungen während der Saison (volle Halle) stecken so im Faktor, Preise hinter der Schmerzgrenze verzerren ihn nicht
    const home0 = post ? null : clubOf(w, fixture.home);
    const plan = home0 ? expectedHomeGame(w, withStartPrices(w, home0)) : null;
    const raw = plan ? plan.rawTickets : 0;
    const rawCat = plan ? plan.rawCatering : 0;
    const s = settleHomeGame(w, fixture, fc);
    w = s.world;
    w = {
      ...w,
      clubs: w.clubs.map((c) => {
        if (c.id !== fixture.home) return c;
        let x = book(c, month, post ? 'playoffs' : 'tickets', s.report.tickets, fc.ticketsBy);
        x = book(x, month, 'catering', s.report.catering, s.catering.by);
        if (s.report.costs) x = book(x, month, 'matchday', -s.report.costs, 'catering');
        x = book(x, month, 'arena', -arenaPerGame(w, c), 'games');
        x = book(x, month, 'gameday', -gamedayCost(fc.total, fc.derby || fc.playoffs, c));
        // Sicherheitsdienst (S-02b): Zuschauer × Risiko × Stufe; Vertrieb je Heimspiel nach der Hauptrunde
        x = book(x, month, 'security', -securityCost(c, fc.total, fc.derby || fc.playoffs));
        if (post) x = book(x, month, 'sales', -salesPerExtraGame(c));
        x = book(x, month, 'fees', -ticketFee(s.report.tickets));
        x = book(x, month, 'license', -refereePerGame(w, c.id), 'referee');
        const stadium = post ? x.stadium : { ...x.stadium, planDemand: (x.stadium.planDemand ?? 0) + raw, planCateringDemand: (x.stadium.planCateringDemand ?? 0) + rawCat, planFansDemand: x.stadium.planFansDemand + plan!.rawFans,
          planGames: x.stadium.planGames + 1, demandSum: map((s) => x.stadium.demandSum[s] + fc.demand[s] / Math.max(1, plan!.rawWant[s])),
          sportDemand: x.stadium.sportDemand + fc.factors.reduce((t, y) => t + (y.key === 'table' || y.key === 'form' ? y.pct : 0), 0) };
        return { ...x, stadium, finances: { ...x.finances, attendance: [...x.finances.attendance, fc.total] } };
      }),
    };
  }
  // Vorfälle und Sanktionen (S-02b)
  if (fc) w = securityAfterGame(w, fixture, fc);
  return updateClub(w, fixture.away, (c) => book(c, month, 'travel', -travelPerGame(w, c.id, fixture.home), 'away'));
}

/** Bezahlte Anträge mitzählen (K-22 L68): nur, wer wirklich unterschrieben hat und noch da ist */
function payAsked(c: Club, byId: ReadonlyMap<string, Player>): Club {
  if (!c.lead?.asked?.length) return c;
  const month = c.lead.asked.reduce((t, x) => { const p = byId.get(x.p); return t + (p && contractedTo(p, c.id) ? x.cost / 12 : 0); }, 0);
  return month ? { ...c, lead: { ...c.lead, askedPaid: (c.lead.askedPaid ?? 0) + month * (1 + COSTS.SOCIAL) } } : c;
}

/** Monatsabschluss: laufende Einnahmen und Ausgaben, Vorstandsvertrauen. */
export function closeMonth(world: World, month: string, place: (clubId: string) => number | null): World {
  const news: News[] = [], byId = playerIndex(world);
  const clubs = world.clubs.map((c0) => {
    let c = c0;
    // Vereine ohne Spielbetrieb (Regionalliga) führen kein Monatsbuch
    if (!c.matchplan) return c;
    // T-11 (O-36): Ausbaugrad und Ausländer für das Saisonmittel der Nachwuchsförderung
    c = sampleYouthWork(world, c);
    const pay = payrollOf(world, c.id);
    c = payAsked(c, byId);
    // Kostenarten (A-25) bei allen Vereinen
    const sp = costSplits(world, c);
    let x = book(c, month, 'salaries', -pay.players / 12, sp.salaries);
    if (pay.perks) x = book(x, month, 'perks', -pay.perks / 12, sp.perks);
    x = book(x, month, 'staff', -pay.staff / 12, sp.staff);
    // Leistungsdiagnostik (P-25): Jahrespreis der Stufe, monatlich anteilig
    if (diagnosticsLevel(c)) x = book(x, month, 'medical', -diagnosticsCost(diagnosticsLevel(c)) / 12, 'diagnostics');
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
    // P-23: Unterhalt des Vereinsgeländes, danach Verfall der Bauwerke ohne Unterhalt (B3)
    if (fm.grounds) x = book(x, month, 'grounds', -fm.grounds, 'upkeep');
    if (p23On()) { const y = groundsMonth(x); news.push(...decayNews(x, y, world.date)); x = y; }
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
    const ratio = frameUse(world, c);
    if (ratio > 1.0) conf -= Math.min(PLAN.TRUST_OVERSPEND_MAX, (ratio - 1) * PLAN.TRUST_OVERSPEND);
    // Schulden: Zinsen, Vertrauen, Transfersperre unter der Kreditlinie (DEBT)
    // Ausbildungsverein und Aufsteiger: toleranter Vorstand
    const tol = c.profile === 'development' || c.profile === 'promoted' ? BACKER.TOLERANT : 1;
    // P-09 E41: Abzug für „Minus“ nur unter dem Tilgungspfad (ab Stufe 1). Eine Krise kostet nur einmal, beim Eintritt: bis zu ihrem Ende entfallen
    // beide Abzüge, auch wenn der Verein auf Stufe 1 zurückkommt (A-152, F6)
    const st = x.lead ? x.lead.stage : null, crisis = !!x.lead?.crisis || (st !== null && st >= 2);
    // E41: Wer seine Schulden nach Plan tilgt, verliert dafür kein Vertrauen (seit B-13 steht er trotzdem in Stufe 1)
    const onPath = x.finances.balance < 0 && c.lead?.path != null && seasonOutlook(world, c) >= c.lead.path - LEAD.HYSTERESIS * revenueOf(c);
    const trustMinus = !crisis && (st === null || (st === 1 && !onPath));
    if (x.finances.balance < 0) {
      x = book(x, month, 'interest', Math.round((x.finances.balance * DEBT.INTEREST_YEAR) / 12));
      if (trustMinus) conf -= DEBT.TRUST_NEGATIVE * tol;
    }
    const below = x.finances.balance < -creditLine(x);
    if (below && !crisis) conf -= (DEBT.TRUST_BELOW_LINE - DEBT.TRUST_NEGATIVE) * tol;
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
    if (m.slice(5, 7) === LEAD.GOAL_MONTH) w = plansToGoal(finalGoals(w), w);
    // KI: in der Not Mäzen, Konzern oder Fans um Geld bitten
    w = aiBackerMonth(w);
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
    const done = postseasonReached(world, c.id);
    const finalist = done.final, champion = done.champion;
    let bonus = 0;
    for (const p of world.players) {
      if (!contractedTo(p, c.id)) continue;
      const st = [comp.stats.regular[p.id], comp.stats.post[p.id]];
      const points = st.reduce((s, l) => s + (l ? l.g + l.a : 0), 0);
      bonus += p.contract.bonus.perPoint * points + (done.playoffs ? p.contract.bonus.playoffs : 0);
      // P-09 F5: Final- und Meisterprämie
      bonus += (finalist ? p.contract.bonus.final ?? 0 : 0) + (champion ? p.contract.bonus.title ?? 0 : 0);
    }
    // P-12 b4: Mannschaftsprämie des Mannschaftsrats je erreichter Runde (R14)
    bonus += bonusPayout(c, world.season, ['Viertelfinale', 'Halbfinale', 'Finale'].filter((r) => reached(c.id, r)), champion);
    if (bonus) x = book(x, monthKey(world.date), 'bonus', -bonus, 'players');
    return x;
  });
  // Sponsoren-Boni (Playoffs, Platzierung, Zuschauer) und fehlende Pflichttermine
  const sp = sponsorSeasonEnd({ ...world, clubs }, reached);
  let out: World = { ...sp.world, clubs: sp.world.clubs.map((c) => (sp.bonus.get(c.id) ? book(c, monthKey(world.date), 'sponsors', sp.bonus.get(c.id)!, 'bonus') : c)) };
  // P-09 Baustein 7: Meister- bzw. Finalprämie des Manager-Vereins im Vereinsleben (Feed)
  for (const c of out.clubs.filter(isHuman)) {
    const comp = compOf(world, c.id);
    if (!comp) continue;
    const champ = comp.champion === c.id, fin = reached(c.id, 'Finale');
    const paid = world.players.reduce((t, p) => t + (contractedTo(p, c.id) ? (fin ? p.contract.bonus.final ?? 0 : 0) + (champ ? p.contract.bonus.title ?? 0 : 0) : 0), 0);
    if (paid > 0) out = leadLog(out, c.id, 'meisterpraemie', champ ? 'Meisterprämie ausgezahlt' : 'Finalprämie ausgezahlt', `Die Mannschaft erhält ${fmtK(paid)} an Erfolgsprämien.`);
  }
  return out;
}

/** Neue Saison anlegen: Spielplan, Finanzplanung, erste Spiele. */
export function beginSeason(world: World, seed: number): World {
  const competitions = levels(world).filter((lv) => leaguesOfLevel(world, lv).some((l) => l.playable) && world.clubs.some((c) => leaguesOfLevel(world, lv).some((l) => l.id === c.leagueId))).map((lv) => createCompetition(world, lv, seed));
  const w = { ...world, date: `${world.season}-08-01`, competitions };
  return prepareNextDay(beginSeasonFinances(seasonEndDebt(w, w.season)));
}
