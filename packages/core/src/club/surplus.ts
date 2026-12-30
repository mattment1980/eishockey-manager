/**
 * Verwendung des Überschusses (K-22 L16, L17, L44): im Sommer nach dem Plan der Phase II, und was danach noch dazukommt Mitte August (L53, `spendLate`). Der Mindestkader für das Planziel ist dann bezahlt; was
 * darüber hinaus da ist, teilt die Vereinsführung nach der Lage in feste Anteile auf (`SURPLUS_SHARE`).
 *  - bei Klassenerhalt und „Win now“ zuerst eine lohnende Tribüne
 *  - Halle und Geschäftsstelle: was sich innerhalb der Geduld zurückzahlt, schnellste Rückzahlung zuerst, danach Sporträume
 *  - Nachwuchs: Ausbauschritte, bis das Niveau zum Verein passt
 *  - Kader: sein Anteil und alles, was die anderen Töpfe nicht lohnend ausgeben – daraus holt die Kaderplanung das Maximum (`liftPlan`, L45)
 * Gibt der Markt nicht mehr her (gezählt wird nur, wer wirklich zu haben ist, L52), geht der Rest noch einmal im Verhältnis der Anteile an Halle und
 * Nachwuchs, dann an Reisen und Ausrüstung, dann an Prestige; was bleibt, bleibt auf dem Konto (dort greift die Obergrenze der Reserve).
 */
import type { Club, PlanInvest, Situation, World } from '@ehm/schema';
import { AI_VENUE } from '../config/venue.ts';
import { COSTS } from '../config/economy.ts';
import { Rng, ageOn, clubOf, contractSquadOf, k22Market, policyOf, probe, round10k, stance, updateClub } from '../base/index.ts';
import { bizOf } from '../business/index.ts';
import { annuity, orderVenueBuild, type Funding, type VenueOption } from '../arena/index.ts';
import { expectedOtherCosts } from '../finance/index.ts';
import { SURPLUS_SHARE } from '../config/k22.ts';
import { liftPlan, planGross } from './clubPlan.ts';
import { academySpend, academySteps, youthCeiling } from './academyAi.ts';
import { aiGroundsClub } from './groundsAi.ts';
import { investBase, officeSteps, raiseOffice } from './leadInvest.ts';
import { aiVenueWishes, fundingFor, isSportRoom, isStand, loanAllowed, standLoanSafe, venuePayback } from './venueAi.ts';

const meanAge = (w: World, clubId: string) => {
  const xs = contractSquadOf(w, clubId).map((p) => ageOn(p.birthDate, w.date));
  return xs.reduce((t, x) => t + x, 0) / Math.max(1, xs.length);
};

/**
 * Lage des Vereins: Dynastie (L46), sonst Planziel Halbfinale oder Titel = Win now, Klassenerhalt oder Eskalation = Survive. Dazwischen Win tomorrow, wenn der Kader
 * jünger als der Ligaschnitt ist und in Halle und Geschäftsstelle nichts Lohnendes offen ist (`needs` = false), sonst Build.
 */
export function situationOf(world: World, club: Club, leagueAge: number, needs: boolean): Situation {
  const goal = club.plan!.goal;
  if (club.dynasty && !(club.lead?.stage ?? 0)) return 'dynasty';
  if (goal === 'survival' || (club.lead?.stage ?? 0) >= 1) return 'survive';
  if (goal === 'title' || goal === 'semifinal') return 'winNow';
  return !needs && meanAge(world, club.id) < leagueAge ? 'winTomorrow' : 'build';
}

type Offer = { key: string; venue?: VenueOption; area?: string; years: number | null; cost: number };

/**
 * Überschuss eines Vereins verteilen. `late` = Mitte August (L53): Offene Plätze sind im endgültigen Plan schon bezahlt, der Rest geht deshalb ganz an
 * Halle und Nachwuchs, dann Reisen und Ausrüstung, dann Prestige. Bezahlte Stufen gelten sofort, weil die Saison schon läuft.
 */
function spendClub(w0: World, clubId: string, leagueAge: number, late = false): World {
  let w = w0;
  const start = clubOf(w, clubId)!, plan = start.plan!, L = start.lead!, patience = stance(start).patience;
  // Gehalt → Kosten des Vereins (Nebenleistungen, Sozialabgaben)
  const gross = planGross(plan);
  const total = L.stage >= 1 ? 0 : Math.max(0, plan.spare) * gross;
  let money = total;
  // Halle und Geschäftsstelle: Angebote mit Rückzahlung, dazu Sporträume für den Kader-Topf
  const wishes = policyOf(start).venue === 'none' || L.stage >= 1 ? [] : aiVenueWishes(w, start, new Rng(`${w.seed}:halle:${w.season}:${clubId}${late ? ':august' : ''}`));
  const paying: Offer[] = [
    ...wishes.filter((o) => !isSportRoom(o)).map((o) => ({ key: o.key, venue: o, years: o.operatorOnly ? 0 : venuePayback(w, start, o), cost: o.cost })),
    ...(L.stage >= 1 ? [] : officeSteps(w, start, investBase(w, start)).map((s) => ({ key: s.area, area: s.area, years: s.years, cost: s.cost }))),
  ].filter((o) => o.years <= patience).sort((a, b) => a.years - b.years);
  const situation = situationOf(w, start, leagueAge, paying.length > 0);
  const inv: PlanInvest = { situation, money: Math.round(total), rest: 0, squad: 0, office: [], sport: false, youth: 0, items: [] };
  // Höchstzahl Bauten je Sommer: die vom Mai zählen mit
  // Zurückgelegt für Abfindungen: vom Mai, nach dem Anheben des Kaderplans die neue Freigabe – Bauten danach dürfen sie nicht aufbrauchen (B-52)
  let fees = plan.severance;
  // Freigegeben wurden sie über der Rücklage des neuen Plans, also bleibt auch die unberührt
  const floor = () => (fees > 0 ? Math.max(L.lower, plan.money.reserve) : L.lower);
  let orders = late ? (plan.invest?.items ?? []).filter((x) => x.venue).length : 0;
  const add = (pot: string, key: string, cost: number, years: number | null, venue = false, cash = false) => {
    const old = inv.items.find((x) => x.pot === pot && x.key === key);
    if (old) old.cost += Math.round(cost); else inv.items.push({ ...(venue ? { venue } : {}), ...(cash ? { cash } : {}), pot, key, cost: Math.round(cost), years: years === null || !Number.isFinite(years) ? null : Math.round(years * 10) / 10 });
  };

  /**
   * Bau bezahlen: bar, wenn Überschuss und Konto reichen, sonst Kredit mit der Rate aus dem Überschuss. Eine Tribüne trägt ihre Rate aus dem, was die
   * neuen Plätze im Jahr einspielen; aus dem Überschuss kommt nur, was daran fehlt (A-150)
   */
  const build = (pot: string, o: VenueOption, years: number | null) => {
    if (orders >= AI_VENUE.MAX_ORDERS) return;
    const club = clubOf(w, clubId)!;
    const byRule = fundingFor(w, club, o);
    const f: Funding | null = o.operatorOnly ? byRule : o.cost <= money && club.finances.balance - fees - o.cost >= floor() ? 'cash' : byRule === null || !loanAllowed(w, club, o) || (situation === 'survive' && isStand(o) && !standLoanSafe(w, club, o)) ? null : 'loan';
    const earns = isStand(o) && years ? o.cost / years : 0;
    const cost = f === 'operator' ? 0 : f === 'cash' ? o.cost : Math.max(0, annuity(o.cost, o.years) - earns);
    if (!f || cost > money) return;
    const r = orderVenueBuild(w, clubId, o.key, f);
    probe({ kind: 'venue', club: clubId, option: o.key, chosen: !r.error, cost: o.cost, reason: r.error ?? `${situation}: ${f}`, ...(years !== null && Number.isFinite(years) ? { data: { years } } : {}) });
    if (r.error) return;
    w = r.world; orders++; money -= cost;
    add(pot, o.key, cost, years, true, f === 'cash');
  };
  // Abstiegskampf: erst die Reserve bis zur Untergrenze
  const reserved = situation === 'survive' ? Math.max(0, total - Math.max(0, L.lower - start.finances.balance)) : total;
  // Strategie (Simulationsumgebung): alles in einen Topf
  const only = policyOf(start).surplus, share = only ? { SQUAD: +(only === 'squad'), INVEST: +(only === 'invest'), YOUTH: +(only === 'youth') } : SURPLUS_SHARE[situation];
  // Eine Tribüne für Fans, die keinen Platz bekommen, kommt in jeder Lage zuerst, auch ohne Überschuss (A-150). Bar bezahlt wird sie im Abstiegskampf
  // und bei hohen Zielen aus allem, was da ist (T-14 E3, S4), sonst aus dem Topf für die Halle
  const pot = !only && (situation === 'survive' || situation === 'winNow') ? reserved : reserved * share.INVEST;
  money = pot;
  for (const o of paying) if (o.venue && isStand(o.venue)) build('invest', o.venue, o.years);
  const free = reserved - (pot - money);
  let kader = late ? free : free * share.SQUAD;
  /** Halle, Geschäftsstelle und Sporträume aus `money`; was schon bestellt ist, kommt nicht noch einmal dran */
  const invest = () => {
    const done = new Set(inv.items.map((x) => x.key));
    for (const o of paying) {
      if (done.has(o.key)) continue;
      if (o.venue) build('invest', o.venue, o.years);
      else if (o.cost <= money) { inv.office.push(o.area!); money -= o.cost; add('invest', o.key, o.cost, o.years); }
    }
    for (const o of wishes.filter(isSportRoom)) if (!done.has(o.key)) build('invest', o, null);
  };
  /** Nachwuchs aus `money`, zusätzlich zu dem, was er schon bekommt */
  const youth = () => {
    // Wer am 1. August im Nachwuchs sparen musste, macht nicht zwei Wochen später wieder auf (L54)
    if (late && plan.youthCut) return;
    const club = clubOf(w, clubId)!, season = plan.season;
    const cost = money > 0 ? academySpend(club, academySteps(w, club, season, inv.youth + money, youthCeiling(club, true)), season) - inv.youth : 0;
    if (cost > 0) { inv.youth += Math.round(cost); money = Math.max(0, money - cost); add('youth', 'academy', cost, null); }
  };
  if (free > 0 && !late) {
    money = free * share.INVEST; invest(); kader += money;
    money = free * share.YOUTH; youth(); kader += money;
  }
  // Was andere Töpfe bekommen, geht aus dem Spielerbudget – zuerst aus dem Geld für ein Jahr
  const takenFor = () => inv.items.filter((x) => x.key !== 'players').reduce((t, x) => t + x.cost, 0);
  const base = plan.players - plan.spare, cut = takenFor() / gross;
  const lifted = kader > 0 && !late ? liftPlan(w, clubId, { ...plan, players: Math.round(plan.players - cut), spare: Math.round(plan.spare - cut) }, base + kader / gross) : plan;
  fees = lifted.severance;
  inv.squad = Math.round(Math.max(0, lifted.players - lifted.spare - base) * gross);
  if (inv.squad > 0) add('squad', 'players', inv.squad, null);
  money = Math.max(0, kader - inv.squad);
  // Was der Kader nicht braucht, bekommen sofort Halle und Nachwuchs (L52); wo die Lage dafür keinen Anteil nennt, im Verhältnis von „Win now“
  if (money > 0 && situation !== 'survive') {
    const r = share.INVEST + share.YOUTH > 0 ? share : SURPLUS_SHARE.winNow, rest = money, part = (rest * r.INVEST) / (r.INVEST + r.YOUTH);
    money = part; invest();
    // Was die Halle nicht ausgibt, geht mit an den Nachwuchs und umgekehrt
    money += rest - part; youth();
    if (money > 0) invest();
  }
  if (money > 0) {
    const club = clubOf(w, clubId)!, biz = bizOf(club);
    const cost = expectedOtherCosts(w, { ...club, business: { ...biz, travel: 'high', equipment: 'top' } }) - expectedOtherCosts(w, club);
    if (cost > 0 && cost <= money) { inv.sport = true; money -= cost; add('squad', 'sport', cost, null); }
  }
  const taken = takenFor(), less = taken / gross;
  // Prestige zuletzt; die Regel des Geländes (Erwartung, Reserve) bleibt
  const before = clubOf(w, clubId)!.finances.balance;
  w = aiGroundsClub(w, clubId, money);
  const prestige = before - clubOf(w, clubId)!.finances.balance;
  if (prestige > 0) add('prestige', 'grounds', prestige, null, false, true);
  inv.rest = Math.round(Math.max(0, money - prestige));
  probe({ kind: 'surplus', club: clubId, option: late ? 'August' : 'Mai', chosen: true, value: inv.squad, cost: Math.round(total), reason: situation, data: { season: plan.season, want: Math.round(free * share.SQUAD), rest: inv.rest, gross } });
  // Mai und August zusammen: Der Plan zeigt, was der Sommer gebracht hat
  const old = late ? plan.invest : undefined;
  const all: PlanInvest = old ? { ...inv, situation: old.situation, money: old.money + inv.money, squad: old.squad + inv.squad, office: [...new Set([...old.office, ...inv.office])], sport: old.sport || inv.sport, youth: old.youth + inv.youth, items: [...old.items, ...inv.items] } : inv;
  if (late) w = updateClub(w, clubId, (c) => academySteps(w, raiseOffice(c, inv.office, inv.sport), plan.season, inv.youth + 1, youthCeiling(c, true)));
  return updateClub(w, clubId, (c) => ({
    ...c, plan: {
      ...plan, strength: lifted.strength, ...(lifted.need !== undefined ? { need: lifted.need } : {}), slots: lifted.slots, swaps: lifted.swaps, severance: lifted.severance, players: Math.round(plan.players - less), oneYear: Math.round(Math.max(0, plan.oneYear - less)), frame: Math.round(plan.frame - taken / (1 + COSTS.SOCIAL)),
      spare: Math.round(plan.spare - less - inv.squad / gross), invest: all,
      // Das Geld wechselt den Topf: weniger Gehälter, mehr übrige Kosten
      money: { ...plan.money, otherCosts: Math.round(plan.money.otherCosts + taken) },
    },
    // In der Saison gilt der kleinere Gehaltsrahmen sofort; Etat und erwarteter Kontostand bleiben, das Geld ist nur anders verplant
    ...(late ? { finances: { ...c.finances, salaryBudget: Math.min(c.finances.salaryBudget, round10k(plan.frame - taken / (1 + COSTS.SOCIAL))) } } : {}),
  }));
}

/** Mitte August (L53): Vereine, deren endgültiger Plan heute entstanden ist, verteilen, was seit Mai dazugekommen ist und kein Platz mehr braucht */
export function spendLate(before: World, world: World): World {
  const fresh = new Set(world.clubs.filter((c) => c.plan?.phase === 3 && c.plan.date === world.date && clubOf(before, c.id)?.plan?.phase === 2).map((c) => c.id));
  return fresh.size && k22Market() ? spendSurplus(world, fresh) : world;
}

/** Sommer, nach dem Plan der Phase II: alle KI-Vereine verwenden ihren Überschuss; mit `late` nur diese Vereine, Mitte August */
export function spendSurplus(world: World, late?: ReadonlySet<string>): World {
  let w = world;
  const ages = new Map<string, number>();
  for (const l of world.leagues) {
    const xs = world.clubs.filter((c) => c.matchplan && c.leagueId === l.id).map((c) => meanAge(world, c.id));
    ages.set(l.id, xs.reduce((t, x) => t + x, 0) / Math.max(1, xs.length));
  }
  for (const c of world.clubs) {
    if ((late && !late.has(c.id)) || c.controller.type !== 'ai' || !c.matchplan || !c.plan || !c.lead || c.finances.frozen || c.finances.restructuring) continue;
    w = spendClub(w, c.id, ages.get(c.leagueId) ?? 0, !!late);
  }
  return w;
}
