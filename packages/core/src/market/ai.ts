/** Markt: Zeitablauf – Entscheidungen, KI-Markt, Versprechen */
import { clubOf } from '../update.ts';
import { compOf, rulesOf, payFactorOf, levelOfClub } from '../leagues.ts';
import { placeOf } from '../stadium/demand.ts';
import { addDays, daysBetween, hash01, monthKey, formatDate } from '../calendar.ts';
import { isHuman, humanClubIds } from '../managers.ts';
import { ageOn, overall, toDisplay } from '../ratings.ts';
import { NO_PERKS } from '@ehm/schema';
import type { Club, News, Offer, Player, Terms, World } from '@ehm/schema';
import { PROMISE_LABEL, contractCost, group, isImportDE } from './labels.ts';
import { availability, checkLimits, decisionDateFor, marketPlayers, marketNews, playerIndex, sign, submitOffer, tendency } from './offers.ts';
import { credibilityOf, expectedRole, expectedSalary, marketSalary, offerUtility, homegrownDiscount, reservation, strengthPayFactor } from './valuation.ts';
import { aiPerceived } from '../scouting.ts';
import { TARGET, SALARY, SALARY_MARKET } from '../config/market.ts';
import { AI_MONEY } from '../config/economy.ts';
import { seasonOutlook } from '../budget.ts';
import { expectedFrameNext } from '../economy.ts';
import { salaryMarketMonth } from './pricing.ts';
import { aiRescueMonth, reserveOf } from '../rescue.ts';
import { payrollFor } from '../restructuring.ts';
import { AGENTS } from '../config/agents.ts';
import { aiCostCuts, aiRosterTrim } from './release.ts';
import { aiSurplusSpend } from '../business/surplus.ts';
import { mondayOf } from '../week.ts';
import { leadMonth } from '../lead/escalation.ts';

/** Spieler mit offenen Angeboten entscheiden sich (bei Frist oder klar bestem Angebot). */
function decide(world: World): World {
  let w = world;
  const byPlayer = new Map<string, Offer[]>();
  for (const o of w.market.offers) if (o.status === 'open') { const l = byPlayer.get(o.playerId); if (l) l.push(o); else byPlayer.set(o.playerId, [o]); }
  for (const [pid, offers] of byPlayer) {
    const p = playerIndex(w).get(pid);
    if (!p || p.nextContract) continue;
    const valid = offers.filter((o) => !checkLimits(w, p, o.clubId, o.forSeason) && availability(w, p, o.clubId).ok);
    if (!valid.length) continue;
    const scored = valid.map((o) => ({ o, u: offerUtility(w, p, o.clubId, o.terms, o.forSeason) })).sort((a, b) => b.u - a.u);
    const best = scored[0], second = scored[1]?.u ?? -Infinity;
    const by = w.market.decideBy[pid] ?? decisionDateFor(w, p);
    const due = w.date >= by;
    const clear = best.u >= 0.2 && best.u >= second + 0.3;
    if (!(due || clear)) continue;
    if (best.u >= reservation(w, p)) {
      w = sign(w, best.o);
    } else if (due) {
      const by2 = addDays(w.date, 21);
      w = { ...w, market: { ...w.market, decideBy: { ...w.market.decideBy, [pid]: by2 } } };
      // Manager mit offenem Angebot: Bescheid geben, dass sich der Spieler noch Zeit lässt (S-14)
      const human = humanClubIds(w);
      if (offers.some((o) => human.has(o.clubId))) w = { ...w, market: marketNews(w.market, { date: w.date, kind: 'decision', mine: true, topic: 'market.pending', text: `${p.firstName} ${p.lastName} hat sich noch nicht entschieden – kein Angebot überzeugt ihn bisher. Neue Frist: ${formatDate(by2)}.` }) };
    }
  }
  return w;
}

export { TARGET };

/** Abstiegsgefahr: ab Februar auf einem der letzten Plätze einer Liga mit Abstieg */
export function relegationDanger(world: World, clubId: string): boolean {
  const comp = compOf(world, clubId);
  if (!comp || !world.leagues.some((l) => l.level > levelOfClub(world, clubId))) return false;
  if (world.date < `${world.season + 1}-${String(SALARY.DANGER_FROM_MONTH).padStart(2, '0')}-01`) return false;
  const place = placeOf(world, clubId);
  const n = world.clubs.filter((c) => c.leagueId === clubOf(world, clubId)!.leagueId).length;
  return place !== null && place > n - SALARY.DANGER_PLACES;
}

/** Braucht ein neuer Vertrag einen Ligavertrag? Liga 1: Spieler über Zweitliga-Niveau; in Abstiegsgefahr: alle */
export function needsLeagueClause(world: World, p: Player, clubId: string): boolean {
  if (relegationDanger(world, clubId)) return true;
  if (levelOfClub(world, clubId) !== 1) return false;
  return strengthPayFactor(world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1), p) >= SALARY.LEAGUE_CLAUSE_FROM;
}

export function standardTerms(world: World, p: Player, club: Club, factor: number): Terms {
  const age = ageOn(p.birthDate, world.date);
  const imp = isImportDE(p);
  return {
    // Angebot nach Marktpreis (Stärke × Preis-Index), nicht nach Liga (Entscheidung Matthias 30.11.2026)
    // Eigengewächse bleiben beim Ausbildungsverein günstiger (HOMEGROWN_DISCOUNT)
    salary: Math.round((marketSalary(world, p) * factor * (1 - homegrownDiscount(world, p, club.id))) / 500) * 500,
    // P-08: Vereine ohne Polster (Kontostand unter der Reserve) schließen nur Einjahresverträge – so passt sich das Personal schneller an
    years: age >= 31 || club.finances.balance < reserveOf(club) ? 1 : age <= 23 ? 2 : hash01(`jahre:${p.id}:${club.id}`) < 0.5 ? 1 : 2,
    role: expectedRole(world, p),
    perks: imp ? { housing: 1, car: 1, flights: 1, family: 0, extras: 0 } : { ...NO_PERKS, car: hash01(`auto:${p.id}`) < 0.4 ? 1 : 0 },
    bonus: { perPoint: 0, playoffs: 0 },
    // Üblich in Ligen mit Abstieg: Gehalt sinkt bei Abstieg, steigt bei Aufstieg (Gehaltsniveau der Ligen ist sehr verschieden)
    // Ligavertrag (Entscheidung Matthias 30.11.2026): in Liga 1 für Spieler über Zweitliga-Niveau, in Abstiegsgefahr für alle neuen Verträge
    clauses: { exit: imp && toDisplay(overall(p)) >= 13, relegation: club.profile === 'promoted', league: needsLeagueClause(world, p, club.id) ? levelOfClub(world, club.id) : null, promotionRaise: 0, relegationCut: 0 },
    promises: [],
  };
}

/** Wöchentliche KI-Marktrunde: eigene Spieler verlängern, Lücken für die nächste Saison füllen, nachbessern. */
function aiRound(world: World): World {
  let w = world;
  const season = w.season;
  const nextSeasonPhase = w.date >= `${season}-11-01`;
  // Position/Herkunft ändern sich in der Runde nicht – einmal nachschlagen statt je Angebot suchen
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const club of w.clubs.filter((c) => c.controller.type === 'ai' && compOf(w, c.id))) {
    const rules = rulesOf(w, club.id);
    const forSeason = nextSeasonPhase ? season + 1 : season;
    const roster = w.players.filter((p) =>
      forSeason === season ? p.contract?.clubId === club.id : (p.contract?.clubId === club.id && p.contract.untilSeason >= forSeason) || p.nextContract?.clubId === club.id);
    const myOpen = w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open');
    const count = (g: 'F' | 'D' | 'G') => roster.filter((p) => group(p.position) === g).length + myOpen.filter((o) => group(byId.get(o.playerId)!.position) === g).length;
    const committed = roster.reduce((s, p) => s + contractCost((forSeason === season ? p.contract : p.nextContract?.clubId === club.id ? p.nextContract : p.contract)!), 0)
      + myOpen.reduce((s, o) => s + contractCost(o.terms), 0);
    // Vorsicht bei knapper Kasse: Hochrechnung unter 0 kürzt den Spielraum (Lücken lassen sich weiter mit günstigen Spielern füllen)
    const outlook = seasonOutlook(w, club);
    // K-13 1f (O-26): Wer zum Saisonende unter seiner Reserve landet, bindet für die nächste Saison nur den erwarteten Rahmen der nächsten
    // Saison (mit Tilgung) – gesunde Vereine planen wie bisher mit dem laufenden Rahmen
    const reserve = reserveOf(club);
    const frame = forSeason > season && outlook < reserve ? Math.min(club.finances.salaryBudget, expectedFrameNext(w, club, outlook)) : club.finances.salaryBudget;
    let budget = frame - committed - w.staff.filter((s) => s.contract?.clubId === club.id).reduce((s, x) => s + x.contract!.salary, 0);
    if (outlook < 0) budget = Math.max(Math.min(budget, 60_000), budget + outlook * AI_MONEY.SHORTFALL_FACTOR);
    // P-08 Reserve: Aufschläge und Aufrüsten nur aus Geld über dem Polster (Hochrechnung des Kontostands zum Saisonende)
    const cautious = outlook < reserve || club.finances.frozen;
    const maxContract = frame * AI_MONEY.MAX_CONTRACT_SHARE;
    const overbid = levelOfClub(w, club.id) > 1 ? AI_MONEY.OVERBID_PROMOTION : AI_MONEY.OVERBID;
    // Sanierungsfall: für die neue Saison nur bis zum Sanierungsziel verpflichten
    const rs = club.finances.restructuring;
    if (rs && rs.season === forSeason) budget = Math.min(budget, rs.target - payrollFor(w, club.id, forSeason));
    const frameRoom = frame > 0 ? Math.min(0.5, Math.max(0, budget / frame)) : 0;
    // Spielraum: freier Rahmen, höchstens so viel, wie über der Reserve tatsächlich da ist
    const room = Math.min(frameRoom, frame > 0 ? Math.max(0, (outlook - reserve) / frame) : 0);
    // P-08 Hebel 1: Zahlungsbereitschaft nach freiem Geld (reale Daten) – mit Spielraum bis BID_MAX über Marktpreis, sonst Marktpreis;
    // dazu Wettbewerb über das Nachbessern, wenn ein anderer Verein vorne liegt
    const factor = 1 + (cautious ? 0 : SALARY_MARKET.BID_MAX * Math.min(1, room / Math.max(0.01, SALARY_MARKET.BID_ROOM_FULL)));

    // Nachbessern, wenn ein anderer Verein vorne liegt
    for (const o of myOpen) {
      const p = playerIndex(w).get(o.playerId)!;
      if (o.raises >= 2 || tendency(w, p, club.id).code !== 'behind') continue;
      const raise = Math.round((o.terms.salary * 0.07) / 500) * 500;
      if (raise > budget) continue;
      budget -= raise;
      const terms = { ...o.terms, salary: o.terms.salary + raise };
      const market = { ...w.market, offers: w.market.offers.map((x) => (x.id === o.id ? { ...x, terms, raises: x.raises + 1, date: w.date } : x)) };
      w = { ...w, market };
      const humanOffer = w.market.offers.find((x) => x.playerId === p.id && x.status === 'open' && isHuman(clubOf(w, x.clubId)));
      if (humanOffer) {
        // Fenster nur, wenn das Angebot des Managers danach nicht mehr klar vorne liegt (Matthias 01.12.2026)
        const code = tendency(w, p, humanOffer.clubId).code;
        const threat = code === 'behind' || code === 'close';
        const text = `${club.name} bessert das Angebot für ${p.firstName} ${p.lastName} nach.${code === 'behind' ? ' Euer Angebot liegt nicht mehr vorne.' : code === 'close' ? ' Es wird eng.' : ''}`;
        w = { ...w, market: marketNews(w.market, { date: w.date, text, kind: 'offer', mine: true, topic: threat ? 'market.raise.threat' : 'market.raise' }) };
      }
    }

    // Lücken füllen (Marktliste einmal je Verein; submitOffer prüft Verfügbarkeit ohnehin erneut)
    let pool: Player[] | null = null;
    let added = 0;
    for (const g of ['G', 'D', 'F'] as const) {
      // P-08: ohne freien Rahmen nur bis zur Mindestbesetzung auffüllen
      let missing = (budget <= 0 ? AI_MONEY.CUT_KEEP[g] : TARGET[g]) - count(g);
      // Vereine mit freiem Gehaltsrahmen rüsten in der Kaderplanung auf: ein deutlich besserer Spieler als ihr schwächster
      const weakest = Math.min(...roster.filter((p) => group(p.position) === g).map(overall), 999);
      // auch während der Saison (dann nur Vereinslose, siehe Filter unten) – sonst bleibt freies Geld bis zum Sommer liegen
      // voller Kader mit viel freiem Rahmen: einer mehr, danach löst aiRosterTrim den Schwächsten auf (W-13)
      const swap = room >= AI_MONEY.SWAP_FROM_ROOM && !cautious ? AI_MONEY.SWAP_EXTRA : 0;
      const space = Math.min(AI_MONEY.ROSTER_CAP + swap, rules.maxRoster) - roster.length - myOpen.length - added;
      let upgrades = missing <= 0 && space > 0 && room >= AI_MONEY.UPGRADE_FROM_ROOM && !cautious ? Math.min(space, AI_MONEY.UPGRADES_MAX, 1 + Math.floor((room - AI_MONEY.UPGRADE_FROM_ROOM) / AI_MONEY.UPGRADE_STEP)) : 0;
      if (missing <= 0 && !upgrades) continue;
      pool ??= marketPlayers(w, club.id);
      // eigene offene Angebote und Gehaltsfaktor einmal je Gruppe statt je Kandidat nachschlagen
      const mine = new Set(w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open').map((o) => o.playerId));
      const pay = payFactorOf(w, club.id);
      const imports = roster.filter(isImportDE).length + myOpen.filter((o) => isImportDE(byId.get(o.playerId)!)).length;
      const candidates = pool
        .filter((p) => group(p.position) === g && !mine.has(p.id))
        .filter((p) => (forSeason === season ? !p.contract : true))
        // Z-5: Spieler im Tryout bei einem Manager-Verein fallen der Liga nur gelegentlich auf (je Woche)
        .filter((p) => !p.tryout || hash01(`tryout-ki:${p.id}:${mondayOf(w.date)}`) < AGENTS.TRYOUT_AI_NOTICE)
        .filter((p) => !isImportDE(p) || imports < rules.importSlotsRoster)
        // Z-4: fremde Spieler sieht die KI unscharf (Sportdirektor verkleinert den Fehler) – Fehlkäufe sind möglich
        .map((p) => ({ p, seen: aiPerceived(w, club.id, p) }))
        .filter(({ p, seen }) => missing > 0 || seen >= weakest + AI_MONEY.UPGRADE_MARGIN)
        .map(({ p, seen }) => ({ p, own: p.contract?.clubId === club.id, value: seen - marketSalary(w, p) / (4000 * pay * (1 + AI_MONEY.ROOM_VALUE * room)) + (p.contract?.clubId === club.id ? 6 : 0) + (hash01(`ki:${club.id}:${p.id}`) - 0.5) * 6 }))
        .sort((a, b) => b.value - a.value);
      // Begrenzte Zahl Versuche je Lücke (sonst prüft jeder Verein den ganzen Markt)
      let tries = Math.max(missing, upgrades) * 3 + 3;
      for (const { p } of candidates) {
        if ((missing <= 0 && upgrades <= 0) || tries-- <= 0) break;
        const terms = standardTerms(w, p, club, factor * (0.97 + hash01(`bieten:${club.id}:${p.id}`) * 0.06));
        const cost = contractCost(terms);
        if (cost > budget && budget < 40_000) continue;
        if (cost > budget * (1 + overbid)) continue;
        if (cost > maxContract) continue; // kein Einzelvertrag, der den Gehaltsrahmen sprengt
        const res = submitOffer(w, p.id, club.id, terms);
        if (res.response.kind === 'interested' || res.response.kind === 'accepted') {
          w = res.world;
          budget -= cost;
          added++;
          if (missing > 0) missing--; else upgrades--;
          const humanOwns = p.contract && isHuman(clubOf(w, p.contract!.clubId));
          if (humanOwns && res.response.kind === 'interested') {
            w = { ...w, market: marketNews(w.market, { date: w.date, text: `${club.name} bietet für euren Spieler ${p.firstName} ${p.lastName}.`, kind: 'offer', mine: true, topic: 'market.bid' }) };
          }
        } else {
          w = { ...w, market: res.world.market };
        }
      }
    }
  }
  return { ...w, market: { ...w.market, lastAiRun: w.date } };
}

/** Versprechen des menschlichen Vereins monatlich prüfen. */
function checkPromises(world: World): World {
  let w = world;
  for (const club of w.clubs.filter(isHuman)) {
    const plan = club.matchplan;
    if (!plan) continue;
    const top6 = new Set(plan.forwardLines.slice(0, 2).flat());
    const top4 = new Set(plan.defensePairs.slice(0, 2).flat());
    const pp1 = new Set([...plan.powerPlay[0].forwards, ...plan.powerPlay[0].defense]);
    let cred = credibilityOf(w, club.id);
    const newsItems: News[] = [];
    const players = w.players.map((p) => {
      if (p.contract?.clubId !== club.id || !p.contract.promises.length) return p;
      const promises = p.contract.promises.map((pr) => {
        if (pr.type === 'playoffs' || pr.status === 'broken') return pr;
        const kept = pr.type === 'top6F' ? top6.has(p.id) : pr.type === 'top4D' ? top4.has(p.id) : pr.type === 'pp1' ? pp1.has(p.id) : plan.goalies[0] === p.id;
        const strikes = kept ? 0 : pr.strikes + 1;
        const status = strikes === 0 ? 'ok' : strikes === 1 ? 'risk' : 'broken';
        if (status === 'risk' && pr.status === 'ok') newsItems.push({ date: w.date, text: `${p.firstName} ${p.lastName} ist unzufrieden: Versprechen „${PROMISE_LABEL[pr.type]}“ wird nicht eingehalten.`, kind: 'promise', mine: true, topic: 'market.promise' });
        if (status === 'broken') {
          cred = Math.max(0.3, cred - 0.06);
          newsItems.push({ date: w.date, text: `Versprechen gebrochen: ${p.firstName} ${p.lastName} („${PROMISE_LABEL[pr.type]}“). Seine Moral sinkt, eure Glaubwürdigkeit leidet.`, kind: 'promise', mine: true, topic: 'market.promise' });
        }
        return { ...pr, strikes, status: status as 'ok' | 'risk' | 'broken' };
      });
      const brokenNow = promises.filter((x) => x.status === 'broken').length - p.contract.promises.filter((x) => x.status === 'broken').length;
      const morale = Math.max(5, p.condition.morale - brokenNow * 15 - promises.filter((x) => x.status === 'risk').length * 2);
      return { ...p, condition: { ...p.condition, morale }, contract: { ...p.contract, promises } };
    });
    let market = { ...w.market, credibility: { ...w.market.credibility, [club.id]: cred } };
    for (const n of newsItems) market = marketNews(market, n);
    w = { ...w, players, market };
  }
  return w;
}

/** Markt-Fortschritt bis zum neuen Datum (aufgerufen nach jedem Spieltag). */
export function marketTick(world: World, prevDate: string): World {
  let w = world;
  // P-08: Gehaltsmarkt monatlich (Preise, Forderungen, Abgang ins Ausland) statt Knappheitsfenster und wöchentlichem Zufallsabgang
  if (monthKey(prevDate) !== monthKey(w.date)) w = aiSurplusSpend(aiCostCuts(aiRescueMonth(leadMonth(checkPromises(salaryMarketMonth(w))))));
  if (daysBetween(w.market.lastAiRun, w.date) >= 7) w = aiRound(w);
  w = aiRosterTrim(decide(w));
  return w;
}

/**
 * Markt-Tag (Z-1, Tagesschritt): Entscheidungen der Spieler täglich, KI-Runde und Abgänge ins Ausland montags,
 * Versprechen, Sparrunden und Überschuss beim Monatswechsel. Hängt nur am Datum – die Sprunglänge ändert nichts.
 */
export function marketDay(world: World, prevDate: string): World {
  let w = world;
  if (monthKey(prevDate) !== monthKey(w.date)) w = aiSurplusSpend(aiCostCuts(aiRescueMonth(leadMonth(checkPromises(salaryMarketMonth(w))))));
  if (mondayOf(w.date) === w.date && w.market.lastAiRun !== w.date) w = aiRound(w);
  return aiRosterTrim(decide(w));
}

/** Vereinslose mit offenem Angebot: sofort entscheiden lassen (z. B. im Sommer ohne Spieltage). */
export function marketAdvance(world: World, days: number): World {
  let w = world;
  for (let i = 0; i < days; i += 7) {
    const prev = w.date;
    w = { ...w, date: addDays(w.date, Math.min(7, days - i)) };
    w = marketTick(w, prev);
  }
  return w;
}
