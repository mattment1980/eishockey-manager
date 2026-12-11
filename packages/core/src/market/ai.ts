/** Markt: Zeitablauf – Entscheidungen, KI-Markt, Versprechen */
import { marketAge } from '../u23.ts';
import { clubOf, contractedTo } from '../update.ts';
import { compOf, rulesOf, rulesOfFor, nextLeagueOf, homeNation, payFactorOf, levelOfClub } from '../leagues.ts';
import { K18, k18 } from '../config/k18.ts';
import { feeFor } from './trainingFee.ts';
import { youngNeed, fillsNeed, afterSigning, countingShare, slotValue, slotAlternative, fourthLineLevel } from './youngPlan.ts';
import { placeOf } from '../stadium/demand.ts';
import { leadPoints } from '../lead/points.ts';
import { addDays, daysBetween, hash01, monthKey, formatDate } from '../calendar.ts';
import { isHuman, humanClubIds } from '../managers.ts';
import { ageOn, overall, toDisplay } from '../ratings.ts';
import { NO_PERKS } from '@ehm/schema';
import type { Club, News, Offer, Player, Terms, World } from '@ehm/schema';
import { PROMISE_LABEL, contractCost, group, isImportDE } from './labels.ts';
import { availability, checkLimits, decisionDateFor, marketPlayers, marketNews, playerIndex, sign, submitOffer, tendency } from './offers.ts';
import { credibilityOf, expectedRole, marketSalary, offerUtility, homegrownDiscount, reservation, strengthPayFactor, successChance } from './valuation.ts';
import { aiPerceived } from '../scouting.ts';
import { TARGET, SALARY } from '../config/market.ts';
import { AI_MONEY } from '../config/economy.ts';
import { seasonOutlook } from '../budget.ts';
import { expectedFrameNext, payrollOf } from '../economy.ts';
import { salaryMarketMonth } from './pricing.ts';
import { aiRescueMonth, reserveOf } from '../rescue.ts';
import { payrollFor } from '../restructuring.ts';
import { AGENTS } from '../config/agents.ts';
import { aiCostCuts } from './release.ts';
import { aiSurplusSpend } from '../business/surplus.ts';
import { mondayOf } from '../week.ts';
import { leadMonth } from '../lead/escalation.ts';
import { horizonValue } from '../lead/value.ts';
import { contractYears, groupRoom, inReach, longOut, payFactor, prePlanning, requestRoom, SQUAD, squadTarget, wantsRelegationClause, type Guide } from '../lead/squad.ts';
import { FINE } from '../config/lead.ts';
import { loanSalaryShare } from '../loanStats.ts';
import { probe } from '../labProbe.ts';

/** Spieler mit offenen Angeboten entscheiden sich (bei Frist oder klar bestem Angebot). */
function decide(world: World): World {
  let w = world;
  const byPlayer = new Map<string, Offer[]>();
  for (const o of w.market.offers) if (o.status === 'open') { const l = byPlayer.get(o.playerId); if (l) l.push(o); else byPlayer.set(o.playerId, [o]); }
  for (const [pid, offers] of byPlayer) {
    const p = playerIndex(w).get(pid);
    if (!p || p.nextContract) continue;
    const valid = offers.filter((o) => !checkLimits(w, p, o.clubId, o.forSeason, o.terms) && availability(w, p, o.clubId, !!o.terms.fromNext).ok);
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
/** T-10 Mess-Code: Grund einer Antwort für das Entscheidungsprotokoll – bei „invalid“/„blocked“ mit Ursache (ohne Spielername) und Zeitpunkt */
const offerReason = (r: { kind: string; text?: string }, p: Player, inSeason: boolean): string =>
  r.kind === 'invalid' || r.kind === 'blocked' ? `${r.kind}: ${(r.text ?? '').replace(`${p.lastName} `, '').replace(/^Nicht möglich: /, '').replace(/\.$/, '')} (${inSeason ? 'Saison' : 'Planung'})` : r.kind;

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

export function standardTerms(world: World, p: Player, club: Club, factor: number, g?: Guide): Terms {
  const age = marketAge(p.birthDate, world.date);
  const imp = isImportDE(p);
  // P-09 E12/E13: Laufzeit und Klauseln nach den Leitlinien Zeithorizont und Absicherung (statt Altersregel und Reserve)
  const survival = club.seasonGoal === 'survival' || relegationDanger(world, club.id);
  return {
    // Angebot nach Marktpreis (Stärke × Preis-Index), nicht nach Liga (Entscheidung Matthias 30.11.2026)
    // Eigengewächse bleiben beim Ausbildungsverein günstiger (HOMEGROWN_DISCOUNT)
    salary: Math.round((marketSalary(world, p) * factor * (1 - homegrownDiscount(world, p, club.id))) / 500) * 500,
    // P-08: Vereine ohne Polster (Kontostand unter der Reserve) schließen nur Einjahresverträge – so passt sich das Personal schneller an
    years: g ? contractYears(world, p, club.id, g) : age >= 31 || club.finances.balance < reserveOf(club) ? 1 : age <= 23 ? 2 : hash01(`jahre:${p.id}:${club.id}`) < 0.5 ? 1 : 2,
    role: expectedRole(world, p),
    perks: imp ? { housing: 1, car: 1, flights: 1, family: 0, extras: 0 } : { ...NO_PERKS, car: hash01(`auto:${p.id}`) < 0.4 ? 1 : 0 },
    bonus: { perPoint: 0, playoffs: 0 },
    // Üblich in Ligen mit Abstieg: Gehalt sinkt bei Abstieg, steigt bei Aufstieg (Gehaltsniveau der Ligen ist sehr verschieden)
    // Ligavertrag (Entscheidung Matthias 30.11.2026): in Liga 1 für Spieler über Zweitliga-Niveau, in Abstiegsgefahr für alle neuen Verträge
    clauses: { exit: imp && toDisplay(overall(p)) >= 13, relegation: g ? wantsRelegationClause(club, g, survival) : club.profile === 'promoted', league: needsLeagueClause(world, p, club.id) ? levelOfClub(world, club.id) : null, promotionRaise: 0, relegationCut: 0 },
    promises: [],
  };
}

/** Wöchentliche KI-Marktrunde: eigene Spieler verlängern, Lücken für die nächste Saison füllen, nachbessern. */
function aiRound(world: World): World {
  let w = world;
  const season = w.season;
  const nextSeasonPhaseFixed = w.date >= `${season}-11-01`;
  // Position/Herkunft ändern sich in der Runde nicht – einmal nachschlagen statt je Angebot suchen
  const byId = new Map(w.players.map((p) => [p.id, p]));
  for (const club of w.clubs.filter((c) => c.controller.type === 'ai' && compOf(w, c.id))) {
    const rules = rulesOf(w, club.id);
    // P-09 E14: Vorplanung der nächsten Saison ab dem gezogenen Planungspunkt des Vereins (alt: fest ab 1. November)
    const nextSeasonPhase = prePlanning(w, club);
    const forSeason = nextSeasonPhase ? season + 1 : season;
    const roster = w.players.filter((p) =>
      forSeason === season ? contractedTo(p, club.id) && !p.loan : (contractedTo(p, club.id) && p.contract.untilSeason >= forSeason) || p.nextContract?.clubId === club.id);
    const myOpen = w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open');
    // B-12 Vorvertrag: in der Vorplanung bietet die KI Vereinslosen „ab nächster Saison“ – sofort nur bei einer Lücke unter der
    // Mindestbesetzung der laufenden Saison (Entscheidung des Vereins, Matthias 11.12.2026)
    const nowCount = (g: 'F' | 'D' | 'G') => w.players.filter((x) => contractedTo(x, club.id) && !x.loan && group(x.position) === g).length;
    const startOf = (p: Player, t: Terms): Terms => (forSeason > season && !p.contract ? { ...t, fromNext: nowCount(group(p.position) as 'F' | 'D' | 'G') >= AI_MONEY.CUT_KEEP[group(p.position) as 'F' | 'D' | 'G'] } : t);
    const count = (g: 'F' | 'D' | 'G') => roster.filter((p) => group(p.position) === g).length + myOpen.filter((o) => group(byId.get(o.playerId)!.position) === g).length;
    const committed = roster.reduce((s, p) => s + contractCost((forSeason === season ? p.contract : p.nextContract?.clubId === club.id ? p.nextContract : p.contract)!), 0)
      + myOpen.reduce((s, o) => s + contractCost(o.terms), 0)
      // K-18 Stufe 2: Förderlizenzen der laufenden Saison – halbes Gehalt der abgegebenen bleibt, aufgenommene kosten ihren Anteil
      + (forSeason === season ? w.players.reduce((t, p) => t + (p.loan && p.contract ? Math.round(p.contract.salary * loanSalaryShare(p, club.id)) : 0), 0) : 0);
    // Vorsicht bei knapper Kasse: Hochrechnung unter 0 kürzt den Spielraum (Lücken lassen sich weiter mit günstigen Spielern füllen)
    const outlook = seasonOutlook(w, club);
    // K-13 1f (O-26): Wer zum Saisonende unter seiner Reserve landet, bindet für die nächste Saison nur den erwarteten Rahmen der nächsten
    // Saison (mit Tilgung) – gesunde Vereine planen wie bisher mit dem laufenden Rahmen
    const reserve = reserveOf(club);
    const gd = club.lead!.guide;
    // P-09 E8/E13: harter Rahmen der Vereinsführung. Vorplanung: die Führung bindet für die nächste Saison höchstens den erwarteten Rahmen der
    // nächsten Saison (treffgenaue Planung, mit Tilgung, E7/E24). O-30 (B, Matthias 11.12.2026): Einmalgeld ist ein Drittel des Geldes über der
    // Obergrenze (`LEAD.ONE_OFF_YEARS`) und damit drei Saisons tragfähig (E8) – es darf auch Mehrjahresverträge der nächsten Saison tragen;
    // der erwartete Rahmen der nächsten Saison rechnet das Einmalgeld aus dem dann erwarteten Kontostand neu (sinkt, wenn das Polster abschmilzt)
    const nextCap = forSeason > season ? expectedFrameNext(w, club, outlook) : Infinity;
    const frame = forSeason > season ? Math.max(0, Math.min(club.finances.salaryBudget, nextCap)) : club.finances.salaryBudget;
    let budget = frame - committed - w.staff.filter((s) => contractedTo(s, club.id)).reduce((s, x) => s + x.contract!.salary, 0);
    // P-08 Reserve: Aufschläge und Aufrüsten nur aus Geld über dem Polster (Hochrechnung des Kontostands zum Saisonende)
    // P-09: Vorsicht nur über die Eskalationsstufe der Vereinsführung (Stufe ab 1: keine Aufschläge, kein Aufrüsten, keine Anträge)
    const cautious = club.lead!.stage >= 1 || club.finances.frozen;
    const maxContract = frame * SQUAD.MAX_CONTRACT[gd.hedge];
    // P-09 E1/E29a: Antrag in der Saison – sportliche Chance oder Ersatz bei langem Ausfall; Spielraum bis zur Untergrenze, nur Verträge bis Saisonende
    const inSeason = forSeason === season;
    const outGroups = inSeason && !cautious ? longOut(w, roster, (p) => group(p.position)) : [];
    const chance = inSeason && !cautious && inReach(club, placeOf(w, club.id));
    let request = inSeason && (outGroups.length > 0 || chance) ? requestRoom(club, outlook) : 0;
    // Sanierungsfall: für die neue Saison nur bis zum Sanierungsziel verpflichten
    const rs = club.finances.restructuring;
    if (rs && rs.season === forSeason) budget = Math.min(budget, rs.target - payrollFor(w, club.id, forSeason));
    const frameRoom = frame > 0 ? Math.min(0.5, Math.max(0, budget / frame)) : 0;
    // Spielraum: freier Rahmen, höchstens so viel, wie über der Reserve tatsächlich da ist
    const room = Math.min(frameRoom, frame > 0 ? Math.max(0, (outlook - reserve) / frame) : 0);
    // P-08 Hebel 1: Zahlungsbereitschaft nach freiem Geld (reale Daten) – mit Spielraum bis BID_MAX über Marktpreis, sonst Marktpreis;
    // dazu Wettbewerb über das Nachbessern, wenn ein anderer Verein vorne liegt
    const factor = cautious ? 1 : payFactor(gd);
    const maxRaises = SQUAD.RAISES[gd.pay];

    // Nachbessern, wenn ein anderer Verein vorne liegt
    for (const o of myOpen) {
      const p = playerIndex(w).get(o.playerId)!;
      if (o.raises >= maxRaises || tendency(w, p, club.id).code !== 'behind') continue;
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

    // K-18 4a/4h: Zielbestand junger Deutscher für die geplante Saison (Aufsteiger nach den Regeln der neuen Liga) und Pflichtwert
    const yRule = k18('AI_PLAN') ? rulesOfFor(w, club.id, forSeason).young : undefined;
    const yLevel = forSeason > season ? nextLeagueOf(w, club.id).level : levelOfClub(w, club.id);
    const nation = homeNation(w, club.id);
    let yNeed = youngNeed([...roster, ...myOpen.map((o) => byId.get(o.playerId)!)], yRule, yLevel, forSeason, nation);
    const yValue = yRule && yNeed.open > 0 ? slotValue(w, club, yLevel, byId) : 0;
    const yAlt = yRule && yNeed.open > 0 ? slotAlternative(w, club, yLevel, fourthLineLevel(club, byId), byId) : 0;
    // 4e: der Pflichtwert zählt nur für die Vertragsjahre, in denen der Spieler für die Pflicht zählt
    const yBonus = (p: Player) => (yRule && yValue > 0 && fillsNeed(p, yNeed, forSeason, nation) ? yValue * countingShare(p, inSeason ? 1 : contractYears(w, p, club.id, gd), forSeason, nation, yRule) : 0);

    // Lücken füllen (Marktliste einmal je Verein; submitOffer prüft Verfügbarkeit ohnehin erneut)
    let pool: Player[] | null = null;
    let added = 0;
    for (const g of ['G', 'D', 'F'] as const) {
      // P-08: ohne freien Rahmen nur bis zur Mindestbesetzung auffüllen
      const tgt = squadTarget(gd);
      let missing = (budget <= 0 ? AI_MONEY.CUT_KEEP[g] : tgt[g]) - count(g);
      // P-09 E40h: unter der Mindestbesetzung Ersatz ohne Antrag (Vertrag bis Saisonende); Antrag „Ersatz“ für lange Ausfälle
      const belowMin = AI_MONEY.CUT_KEEP[g] - count(g) > 0;
      const repl = inSeason && outGroups.includes(g) && request > 0;
      if (repl) missing = Math.max(missing, 1);
      // Vereine mit freiem Gehaltsrahmen rüsten in der Kaderplanung auf: ein deutlich besserer Spieler als ihr schwächster
      const weakest = Math.min(...roster.filter((p) => group(p.position) === g).map(overall), 999);
      // auch während der Saison (dann nur Vereinslose, siehe Filter unten) – sonst bleibt freies Geld bis zum Sommer liegen
      // P-09 E10: kein Tausch über den vollen Kader in der Saison (Routine-Auflösung entfällt)
      const space = Math.min(AI_MONEY.ROSTER_CAP, rules.maxRoster) - roster.length - myOpen.length - added;
      // P-09 E1: in der Saison aufrüsten nur über den Antrag „sportliche Chance“ (eine Verpflichtung); außerhalb: Rahmen ausschöpfen (Personenregel)
      let upgrades = !(missing <= 0 && space > 0 && !cautious) ? 0 : inSeason ? (chance && request > 0 ? 1 : 0)
        : room >= AI_MONEY.UPGRADE_FROM_ROOM ? Math.min(space, AI_MONEY.UPGRADES_MAX, 1 + Math.floor((room - AI_MONEY.UPGRADE_FROM_ROOM) / AI_MONEY.UPGRADE_STEP)) : 0;
      // B-12 (Matthias 11.12.2026): nur mit freiem Platz und unter der Obergrenze der Gruppe – Ausnahme Ersatz bei langem Ausfall
      // (Ersatzlizenz: über die Kadergrenze, Vertrag bis Saisonende; checkLimits prüft die Zahl der Ausfälle)
      const fits = Math.max(0, Math.min(space, groupRoom(g, count(g))));
      missing = repl ? Math.max(Math.min(missing, fits), 1) : Math.min(missing, fits);
      upgrades = Math.min(upgrades, fits);
      if (missing <= 0 && !upgrades) continue;
      pool ??= marketPlayers(w, club.id);
      // eigene offene Angebote und Gehaltsfaktor einmal je Gruppe statt je Kandidat nachschlagen
      const mine = new Set(w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open').map((o) => o.playerId));
      const pay = payFactorOf(w, club.id);
      const imports = roster.filter(isImportDE).length + myOpen.filter((o) => isImportDE(byId.get(o.playerId)!)).length;
      const candidates = pool
        .filter((p) => group(p.position) === g && !mine.has(p.id))
        .filter((p) => (forSeason === season ? !p.contract : true))
        // B-12: Transfersperre (Konto unter der Kreditlinie) – nur eigene Spieler verlängern (wie checkLimits), keine Fehlversuche
        .filter((p) => !club.finances.frozen || contractedTo(p, club.id))
        // Z-5: Spieler im Tryout bei einem Manager-Verein fallen der Liga nur gelegentlich auf (je Woche)
        .filter((p) => !p.tryout || hash01(`tryout-ki:${p.id}:${mondayOf(w.date)}`) < AGENTS.TRYOUT_AI_NOTICE)
        .filter((p) => !isImportDE(p) || imports < rules.importSlotsRoster)
        // Z-4: fremde Spieler sieht die KI unscharf (Sportdirektor verkleinert den Fehler) – Fehlkäufe sind möglich
        .map((p) => ({ p, seen: aiPerceived(w, club.id, p) }))
        .filter(({ p, seen }) => missing > 0 || seen >= weakest + (inSeason ? SQUAD.REQUEST_MARGIN : AI_MONEY.UPGRADE_MARGIN))
        // P-09 E13 Lieferung 2 (Baustein 5): sportlicher Wert über den Zeithorizont je Euro, ohne Pauschalbonus für eigene Spieler
        // (ihr Vorteil: exakte Kenntnis und Eigengewächs-Rabatt im Preis)
        .map(({ p, seen }) => ({ p, own: contractedTo(p, club.id), value: horizonValue(w, club.id, p, seen, gd.horizon) + yBonus(p) - (marketSalary(w, p) + feeFor(w, p, club.id, forSeason) / K18.FEE_SPREAD_YEARS) / (4000 * pay * (1 + AI_MONEY.ROOM_VALUE * room)) + (hash01(`ki:${club.id}:${p.id}`) - 0.5) * 6 }))
        .sort((a, b) => b.value - a.value);
      // Begrenzte Zahl Versuche je Lücke (sonst prüft jeder Verein den ganzen Markt)
      let tries = Math.max(missing, upgrades) * 3 + 3;
      for (const { p } of candidates) {
        if ((missing <= 0 && upgrades <= 0) || tries-- <= 0) break;
        // P-09 E40f: eigene Leistungsträger (obere Hälfte der Gruppe) dürfen eine Stufe über Markt verlängert werden, auch in Stufe 1 und 2
        const ownKey = contractedTo(p, club.id) && overall(p) >= weakest + (Math.max(...roster.filter((x) => group(x.position) === g).map(overall), 0) - weakest) / 2;
        // P-09 F4 (O-30): mit Einmalgeld verlängert die KI eigene Spieler zur höchsten Zahlungsbereitschaft
        const oneOffOwn = club.lead!.oneOff > 0 && contractedTo(p, club.id);
        const f0 = oneOffOwn ? payFactor({ ...gd, pay: 2 }) : ownKey ? payFactor(gd, true) : factor;
        let terms = standardTerms(w, p, club, f0 * (0.97 + hash01(`bieten:${club.id}:${p.id}`) * 0.06), gd);
        // P-09 F5 (O-30): mit Einmalgeld und Ziel ab Halbfinale einen Teil des Gehalts gegen eine Erfolgsprämie gleichen Werts für den Spieler
        // tauschen – erwartete Kosten für den Verein sind höher (÷ BONUS_RISK), das nimmt Einmalgeld aus dem Spiel
        if (club.lead!.oneOff > 0 && (club.seasonGoal === 'semifinal' || club.seasonGoal === 'title')) {
          const ch = successChance(w, club.id);
          const x = Math.round((terms.salary * FINE.BONUS_SHARE) / 500) * 500;
          const useTitle = ch.title >= FINE.BONUS_TITLE_FROM;
          const chance = useTitle ? ch.title : ch.final;
          if (x > 0 && chance > 0) {
            const amount = Math.round(x / (chance * FINE.BONUS_RISK) / 1000) * 1000;
            terms = { ...terms, salary: terms.salary - x, bonus: { ...terms.bonus, ...(useTitle ? { title: amount } : { final: amount }) } };
          }
        }
        // Antrag und Ersatz in der Saison: nur Verträge bis Saisonende
        if (inSeason) terms = { ...terms, years: 1 };
        terms = startOf(p, terms);
        // K-18 Stufe 2 (5a): Ausbildungsentschädigung zählt je Vertragsjahr zu den Kosten des Angebots
        const cost = contractCost(terms) + Math.round(feeFor(w, p, club.id, forSeason) / Math.max(1, terms.years));
        const viaRequest = inSeason && request > 0 && cost > budget && cost - Math.max(0, budget) <= request;
        if (!viaRequest && !belowMin) {
          if (cost > budget) { probe({ kind: 'offer', club: club.id, option: offerGroup(w, p, club.id), chosen: false, cost, reason: 'Budget' }); continue; }
        }
        if (cost > maxContract && !belowMin) { probe({ kind: 'offer', club: club.id, option: offerGroup(w, p, club.id), chosen: false, cost, reason: 'über Einzelvertrag' }); continue; } // kein Einzelvertrag, der den Gehaltsrahmen sprengt
        const res = submitOffer(w, p.id, club.id, terms);
        probe({ kind: 'offer', club: club.id, option: offerGroup(w, p, club.id), chosen: res.response.kind === 'interested' || res.response.kind === 'accepted', cost, reason: offerReason(res.response, p, inSeason), ref: p.id });
        if (res.response.kind === 'interested' || res.response.kind === 'accepted') {
          w = res.world;
          // P-09 E1/E37: bewilligter Antrag erhöht den Plan der Saison (Kosten bis Saisonende)
          if (viaRequest) {
            const used = Math.min(request, cost - Math.max(0, budget));
            request -= used;
            w = { ...w, clubs: w.clubs.map((c) => (c.id === club.id && c.lead ? { ...c, lead: { ...c.lead, requests: c.lead.requests + used, planEnd: c.lead.planEnd - used } } : c)) };
          }
          budget -= cost;
          added++;
          yNeed = afterSigning(p, yNeed, forSeason, nation);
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
    // K-18 4a: Zielbestand junger Deutscher – offene Plätze gezielt besetzen, wenn ein echter Spieler mehr wert ist als die Alternative
    // des Pflichtplatzes (Platzhalter der eigenen Akademie bzw. drei Reihen); nur im Rahmen, nie über die Kadergrenze
    if (yRule && yNeed.open > 0 && yValue > 0 && !club.finances.frozen) {
      pool ??= marketPlayers(w, club.id);
      const mine = new Set(w.market.offers.filter((o) => o.clubId === club.id && o.status === 'open').map((o) => o.playerId));
      const pay = payFactorOf(w, club.id);
      let space = Math.min(AI_MONEY.ROSTER_CAP, rules.maxRoster) - roster.length - myOpen.length - added;
      const addedY: Record<string, number> = {};
      const candidates = pool
        .filter((p) => p.position !== 'G' && !mine.has(p.id) && !isImportDE(p) && (inSeason ? !p.contract : true))
        .filter((p) => !p.tryout || hash01(`tryout-ki:${p.id}:${mondayOf(w.date)}`) < AGENTS.TRYOUT_AI_NOTICE)
        .filter((p) => fillsNeed(p, yNeed, forSeason, nation))
        .map((p) => ({ p, seen: aiPerceived(w, club.id, p) }))
        .map(({ p, seen }) => ({ p, hv: horizonValue(w, club.id, p, seen, gd.horizon) }))
        // nur wer (über den Zeithorizont) besser ist als die Alternative des Platzes
        .filter(({ hv }) => hv > yAlt)
        .map(({ p, hv }) => ({ p, value: hv + yBonus(p) - (marketSalary(w, p) + feeFor(w, p, club.id, forSeason) / K18.FEE_SPREAD_YEARS) / (4000 * pay * (1 + AI_MONEY.ROOM_VALUE * room)) + (hash01(`ki:${club.id}:${p.id}`) - 0.5) * 6 }))
        .sort((a, b) => b.value - a.value);
      let tries = yNeed.open * 3 + 3;
      for (const { p } of candidates) {
        if (yNeed.open <= 0 || space <= 0 || tries-- <= 0) break;
        if (!fillsNeed(p, yNeed, forSeason, nation)) continue;
        // B-12: Obergrenze der Positionsgruppe (Zugänge dieser Runde zählen mit)
        if (groupRoom(group(p.position) as 'F' | 'D', count(group(p.position) as 'F' | 'D') + (addedY[group(p.position)] ?? 0)) <= 0) continue;
        let terms = standardTerms(w, p, club, factor * (0.97 + hash01(`bieten:${club.id}:${p.id}`) * 0.06), gd);
        if (inSeason) terms = { ...terms, years: 1 };
        terms = startOf(p, terms);
        const cost = contractCost(terms) + Math.round(feeFor(w, p, club.id, forSeason) / Math.max(1, terms.years));
        if (cost > budget || cost > maxContract) { probe({ kind: 'offer', club: club.id, option: 'Zielbestand jung', chosen: false, cost, reason: cost > budget ? 'Budget' : 'über Einzelvertrag' }); continue; }
        const res = submitOffer(w, p.id, club.id, terms);
        probe({ kind: 'offer', club: club.id, option: 'Zielbestand jung', chosen: res.response.kind === 'interested' || res.response.kind === 'accepted', cost, reason: offerReason(res.response, p, inSeason), ref: p.id });
        if (res.response.kind === 'interested' || res.response.kind === 'accepted') {
          w = res.world;
          budget -= cost; added++; space--; addedY[group(p.position)] = (addedY[group(p.position)] ?? 0) + 1;
          yNeed = afterSigning(p, yNeed, forSeason, nation);
          if (p.contract && isHuman(clubOf(w, p.contract.clubId)) && res.response.kind === 'interested') {
            w = { ...w, market: marketNews(w.market, { date: w.date, text: `${club.name} bietet für euren Spieler ${p.firstName} ${p.lastName}.`, kind: 'offer', mine: true, topic: 'market.bid' }) };
          }
        } else w = { ...w, market: res.world.market };
      }
    }
  }
  return { ...w, market: { ...w.market, lastAiRun: w.date } };
}

/** Versprechen des menschlichen Vereins monatlich prüfen. */
export function checkContractPromises(world: World): World {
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
      if (!contractedTo(p, club.id) || !p.contract.promises.length) return p;
      // K-18 Stufe 2 (E1, Matthias 10.12.): Versprechen ruhen, solange der Spieler per Förderlizenz beim Partner spielt
      if (p.loan) return p;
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
  world = leadPoints(world, (id) => { const p = payrollOf(world, id); return p.players + p.perks + p.staff; });
  let w = world;
  // P-08: Gehaltsmarkt monatlich (Preise, Forderungen, Abgang ins Ausland) statt Knappheitsfenster und wöchentlichem Zufallsabgang
  if (monthKey(prevDate) !== monthKey(w.date)) w = aiSurplusSpend(aiCostCuts(aiRescueMonth(leadMonth(checkContractPromises(salaryMarketMonth(w))))));
  if (daysBetween(w.market.lastAiRun, w.date) >= 7) w = aiRound(w);
  w = decide(w);
  return w;
}

/**
 * Markt-Tag (Z-1, Tagesschritt): Entscheidungen der Spieler täglich, KI-Runde und Abgänge ins Ausland montags,
 * Versprechen, Sparrunden und Überschuss beim Monatswechsel. Hängt nur am Datum – die Sprunglänge ändert nichts.
 */
export function marketDay(world: World, prevDate: string): World {
  world = leadPoints(world, (id) => { const p = payrollOf(world, id); return p.players + p.perks + p.staff; });
  let w = world;
  if (monthKey(prevDate) !== monthKey(w.date)) w = aiSurplusSpend(aiCostCuts(aiRescueMonth(leadMonth(checkContractPromises(salaryMarketMonth(w))))));
  if (mondayOf(w.date) === w.date && w.market.lastAiRun !== w.date) w = aiRound(w);
  return decide(w);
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

/** Gruppe eines Angebots für das Entscheidungsprotokoll: Verlängerung oder Neuzugang, junger Deutscher, Ausländer */
function offerGroup(world: World, p: Player, clubId: string): string {
  const own = contractedTo(p, clubId) ? 'Verlängerung' : 'Neuzugang';
  const kind = isImportDE(p) ? 'Ausländer' : marketAge(p.birthDate, world.date) <= 23 ? 'junger Deutscher' : 'Deutscher';
  return `${own} ${kind}`;
}
