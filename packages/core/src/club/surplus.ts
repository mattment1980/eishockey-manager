/**
 * Verwendung des Überschusses (K-22 L16, L17, L44): einmal je Sommer nach dem Plan der Phase II. Der Mindestkader für das Planziel ist dann bezahlt; was
 * darüber hinaus da ist, teilt die Vereinsführung nach der Lage in feste Anteile auf (`SURPLUS_SHARE`).
 *  - Halle und Geschäftsstelle: was sich innerhalb der Geduld zurückzahlt, schnellste Rückzahlung zuerst, danach Sporträume
 *  - Nachwuchs: Ausbauschritte, bis das Niveau zum Verein passt
 *  - Kader: sein Anteil und alles, was die anderen Töpfe nicht lohnend ausgeben – daraus holt die Kaderplanung das Maximum (`liftPlan`, L45)
 * Gibt der Markt nicht mehr her (gezählt wird nur, wer wirklich zu haben ist, L52), geht der Rest noch einmal im Verhältnis der Anteile an Halle und
 * Nachwuchs, dann an Reisen und Ausrüstung, dann an Prestige; was bleibt, bleibt auf dem Konto (dort greift die Obergrenze der Reserve).
 */
import type { Club, PlanInvest, Situation, World } from '@ehm/schema';
import { AI_VENUE } from '../config/venue.ts';
import { COSTS } from '../config/economy.ts';
import { Rng, ageOn, clubOf, contractSquadOf, policyOf, probe, stance, updateClub } from '../base/index.ts';
import { academyCost } from '../academy/index.ts';
import { bizOf } from '../business/index.ts';
import { annuity, orderVenueBuild, type Funding, type VenueOption } from '../arena/index.ts';
import { expectedOtherCosts } from '../finance/index.ts';
import { SURPLUS_SHARE } from '../config/k22.ts';
import { liftPlan } from './clubPlan.ts';
import { academySteps, youthCeiling } from './academyAi.ts';
import { aiGroundsClub } from './groundsAi.ts';
import { investBase, officeSteps } from './leadInvest.ts';
import { aiVenueWishes, fundingFor, isSportRoom, venuePayback } from './venueAi.ts';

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

function spendClub(w0: World, clubId: string, leagueAge: number): World {
  let w = w0;
  const start = clubOf(w, clubId)!, plan = start.plan!, L = start.lead!, patience = stance(start).patience;
  // Gehalt → Kosten des Vereins (Nebenleistungen, Sozialabgaben)
  const gross = ((plan.frame - plan.money.staffCore - plan.money.staffExtra) / Math.max(1, plan.players)) * (1 + COSTS.SOCIAL);
  const total = L.stage >= 1 ? 0 : Math.max(0, plan.spare) * gross;
  let money = total;
  // Halle und Geschäftsstelle: Angebote mit Rückzahlung, dazu Sporträume für den Kader-Topf
  const wishes = policyOf(start).venue === 'none' || L.stage >= 1 ? [] : aiVenueWishes(w, start, new Rng(`${w.seed}:halle:${w.season}:${clubId}`));
  const paying: Offer[] = [
    ...wishes.filter((o) => !isSportRoom(o)).map((o) => ({ key: o.key, venue: o, years: o.operatorOnly ? 0 : venuePayback(w, start, o), cost: o.cost })),
    ...(L.stage >= 1 ? [] : officeSteps(w, start, investBase(w, start)).map((s) => ({ key: s.area, area: s.area, years: s.years, cost: s.cost }))),
  ].filter((o) => o.years <= patience).sort((a, b) => a.years - b.years);
  const situation = situationOf(w, start, leagueAge, paying.length > 0);
  const inv: PlanInvest = { situation, money: Math.round(total), rest: 0, squad: 0, office: [], sport: false, youth: 0, items: [] };
  let orders = 0;
  const add = (pot: string, key: string, cost: number, years: number | null) => {
    const old = inv.items.find((x) => x.pot === pot && x.key === key);
    if (old) old.cost += Math.round(cost); else inv.items.push({ pot, key, cost: Math.round(cost), years: years === null || !Number.isFinite(years) ? null : Math.round(years * 10) / 10 });
  };

  /** Bau bezahlen: bar, wenn Überschuss und Konto reichen, sonst Kredit mit der Rate aus dem Überschuss */
  const build = (pot: string, o: VenueOption, years: number | null) => {
    if (orders >= AI_VENUE.MAX_ORDERS) return;
    const club = clubOf(w, clubId)!;
    const byRule = fundingFor(w, club, o);
    const f: Funding | null = o.operatorOnly ? byRule : o.cost <= money && club.finances.balance - plan.severance - o.cost >= L.lower ? 'cash' : byRule === null ? null : 'loan';
    const cost = f === 'operator' ? 0 : f === 'cash' ? o.cost : annuity(o.cost, o.years);
    if (!f || cost > money) return;
    const r = orderVenueBuild(w, clubId, o.key, f);
    probe({ kind: 'venue', club: clubId, option: o.key, chosen: !r.error, cost: o.cost, reason: r.error ?? `${situation}: ${f}` });
    if (r.error) return;
    w = r.world; orders++; money -= cost;
    add(pot, o.key, cost, years);
  };
  // Abstiegskampf: erst die Reserve bis zur Untergrenze
  const free = situation === 'survive' ? Math.max(0, total - Math.max(0, L.lower - start.finances.balance)) : total;
  const share = SURPLUS_SHARE[situation];
  let kader = free * share.SQUAD;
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
    const club = clubOf(w, clubId)!, season = plan.season, now = academyCost(club, season).total;
    const cost = money > 0 ? academyCost(academySteps(w, club, season, Math.min(youthCeiling(club, true), now + inv.youth + money)), season).total - now - inv.youth : 0;
    if (cost > 0) { inv.youth += Math.round(cost); money = Math.max(0, money - cost); add('youth', 'academy', cost, null); }
  };
  if (free > 0) {
    money = free * share.INVEST; invest(); kader += money;
    money = free * share.YOUTH; youth(); kader += money;
  }
  // Was andere Töpfe bekommen, geht aus dem Spielerbudget – zuerst aus dem Geld für ein Jahr
  const takenFor = () => inv.items.filter((x) => x.key !== 'players').reduce((t, x) => t + x.cost, 0);
  const base = plan.players - plan.spare, cut = takenFor() / gross;
  const lifted = kader > 0 ? liftPlan(w, clubId, { ...plan, players: Math.round(plan.players - cut), spare: Math.round(plan.spare - cut) }, base + kader / gross) : plan;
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
  if (prestige > 0) add('prestige', 'grounds', prestige, null);
  inv.rest = Math.round(Math.max(0, money - prestige));
  return updateClub(w, clubId, (c) => ({
    ...c, plan: {
      ...plan, strength: lifted.strength, ...(lifted.need !== undefined ? { need: lifted.need } : {}), slots: lifted.slots, swaps: lifted.swaps, severance: lifted.severance, players: Math.round(plan.players - less), oneYear: Math.round(Math.max(0, plan.oneYear - less)), frame: Math.round(plan.frame - taken / (1 + COSTS.SOCIAL)),
      spare: Math.round(plan.spare - less - inv.squad / gross), invest: inv,
    },
  }));
}

/** Sommer, nach dem Plan der Phase II: alle KI-Vereine verwenden ihren Überschuss */
export function spendSurplus(world: World): World {
  let w = world;
  const ages = new Map<string, number>();
  for (const l of world.leagues) {
    const xs = world.clubs.filter((c) => c.matchplan && c.leagueId === l.id).map((c) => meanAge(world, c.id));
    ages.set(l.id, xs.reduce((t, x) => t + x, 0) / Math.max(1, xs.length));
  }
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan || !c.plan || !c.lead || c.finances.frozen || c.finances.restructuring) continue;
    w = spendClub(w, c.id, ages.get(c.leagueId) ?? 0);
  }
  return w;
}
