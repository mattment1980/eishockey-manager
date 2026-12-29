/**
 * Geldplan des Vereins für eine Saison (K-22 Schritt 2, L13, L14, L17): Einnahmen in Klassen, Kosten, eine Reserve, getrennte Budgets.
 *  - sicher: Verträge, Medien, Mäzen, Vermietung · erwartet: Hauptrunde, Fanshop, freie Werbeflächen, eine kurze Playoff-Runde ab Viertelfinale
 *  - riskant: weitere Playoffs und Erfolgsboni der Sponsoren mit ihrer Chance, abzüglich der Prämien, die im selben Fall fällig werden –
 *    Playoff-Prämien der Spieler und die Prämie der ganzen Mannschaft (L60); Final- und Meisterprämien zählen am Platz des Spielers (L62)
 *  - Kosten: dazu das Sommerlager, das der Verein nach seinem Ziel bucht (L60), und die Rücklage für Anträge und Kurz-Trainingslager (L68).
 *    Die Rücklage steht im erwarteten Kontostand (`lead.planEnd`) über der Untergrenze und ist genau dort in der Saison frei
 *  - Reserve: allein aus dem Stresstest. Solange die laufende Saison offen ist, zählt der Kontostand im schlechten Fall – der Puffer
 *    schrumpft also von selbst, sobald das Ergebnis feststeht.
 * Vorsicht steckt nur in der Reserve, die Einnahmen sind treffsicher geschätzt.
 */
import type { Club, ClubPlan, World } from '@ehm/schema';
import { CALC, COSTS } from '../config/economy.ts';
import { LEAD } from '../config/lead.ts';
import { contractedTo, estimate, isHuman, k22Plan, perkCost, policyOf, posGroup, staffOfClub } from '../base/index.ts';
import { successBonusValue } from '../market/index.ts';
import { type Goal, stressTest } from '../lead/index.ts';
import { CORE_STAFF_ROLES, askingSalary, droppableStaff, oversizedStaff, staffQualityAt, staffQualityFor, staffSalary, wantedStaff } from '../people/index.ts';
import { debtRate, expectedIncome, expectedOtherCosts, inSeasonCost, payrollOf, regularGames, securePlayoffs } from './forecast.ts';
import { roundChance } from './postseason.ts';
import { teamBonusCost } from '../effects/index.ts';
import { plannedCampCost } from '../training/index.ts';
import { withStartPrices } from '../arena/index.ts';
import { academyCost, academyCostBuilt } from '../academy/index.ts';

/**
 * `staffCut` = Gehälter der Zusatzstellen, auf die der Plan verzichtet (`dropStaff`): genau die, die der Saisonwechsel dann nicht verlängert oder nicht
 * besetzt (L69).
 * `staffFit` = Personalbudget, nach dem zu teure auslaufende Kernrollen ersetzt werden (`fitStaff`, L81); 0 = niemand wird ersetzt
 * `cover` = was der Verein höchstens vom Konto nehmen kann, wenn das Geld für kein Ziel reicht (L59), in Euro: die geplante Rücklage und alles über der Untergrenze
 */
export interface MoneyPlan { money: ClubPlan['money']; players: number; oneYear: number; perks: number; staffCut: number; staffFit: number; cover: number }

/**
 * Erwartete Prämien aus den heutigen Spielerverträgen: Punkte und Erfolg nach Chance. Final- und Meisterprämien der KI zählen am Platz des Spielers
 * (`signedFor`), beim Manager hier: Sein Budget entsteht ohne Platzplan. Gilt für den Finanzplan und den erwarteten Kontostand (O-139)
 */
export function playerBonuses(world: World, club: Club): { points: number; success: number } {
  const games = regularGames(world, club.id), inSlots = !isHuman(club) && k22Plan();
  let points = 0, success = 0;
  for (const p of world.players) {
    if (!contractedTo(p, club.id)) continue;
    const b = p.contract.bonus;
    points += b.perPoint * CALC.PPG[posGroup(p.position)] * games;
    success += successBonusValue(world, club.id, inSlots ? { playoffs: b.playoffs } : b, 1);
  }
  return { points, success };
}

/** Was das Konto höchstens tragen kann, wenn im Plan Geld fehlt (L59, L54): was der Verein zurücklegen wollte, und alles über der Untergrenze, das nicht schon verplant ist */
export const accountCover = (balance: number, m: { build: number; withdrawal: number; reserve: number }): number =>
  m.build + Math.max(0, balance - m.withdrawal - m.reserve);

/** Betrag vom Konto (L59) in den Plan nehmen: zuerst weniger zurücklegen, dann Geld über der Untergrenze. Nur für ein Jahr, `gap` in Gehältern */
export function coverGap(m: MoneyPlan, gap: number): MoneyPlan {
  const gross = (1 + m.perks) * (1 + COSTS.SOCIAL), sum = Math.min(m.cover, gap * gross), build = Math.min(m.money.build, sum);
  if (sum <= 0) return m;
  // Aufrunden: Ein Bruchteil eines Euros soll kein Ziel kosten
  const more = Math.ceil(sum / gross);
  return { ...m, players: m.players + more, oneYear: m.oneYear + more, cover: m.cover - sum, money: { ...m.money, build: Math.round(m.money.build - build), withdrawal: Math.round(m.money.withdrawal + sum - build) } };
}

/**
 * Zusatztilgung (A-149): Was nach der Pflichtrate über den Schutzkader `keep` (Gehälter samt laufender Verträge) hinausgeht, teilt der Verein auf Schulden
 * und Kader auf – Anteil der Schulden = Schulden nach der Pflichtrate ÷ Kreditlinie, höchstens alles und nie mehr als die Schulden. Zuerst schrumpft das
 * Geld für Einjahresverträge: Bleiben die Playoffs aus, fehlt es an der Zusatztilgung, nicht am Kader. Betrag in Euro
 */
export function paydownOf(m: MoneyPlan, o: { debt: number; line: number; keep: number }): number {
  const left = Math.max(0, o.debt - m.money.carry), room = Math.max(0, m.players - o.keep) * (1 + m.perks) * (1 + COSTS.SOCIAL);
  return Math.floor(Math.min(left, room * Math.min(1, left / Math.max(1, o.line))));
}
export function payDebt(m: MoneyPlan, sum: number): MoneyPlan {
  if (sum <= 0) return m;
  const less = Math.floor(sum / ((1 + m.perks) * (1 + COSTS.SOCIAL)));
  return { ...m, players: m.players - less, oneYear: Math.max(0, m.oneYear - less), money: { ...m.money, paydown: sum } };
}

/**
 * `balance` = Kontostand zu Beginn der geplanten Saison (Schätzung), `open` = Betrag, um den er noch schlechter ausfallen kann (0, wenn die Saison
 * vorbei ist), `before` = Kontostand vor dem Ausgleich durch den Mäzen: davon rechnet die Tilgungsrate (A-124), `built` = in diesem Sommer schon bar vom Konto verbaut, `next` = Plan für die kommende Saison (Personal verlängert zur Forderung). `world` enthält die Ligen der geplanten Saison.
 */
export function moneyPlan(world: World, club0: Club, goal: Goal, o: { balance: number; open: number; next: boolean; before?: number; built?: number; backer?: number; dropStaff?: boolean; fitStaff?: boolean }): MoneyPlan {
  const club = withStartPrices(world, club0);
  const raw0 = expectedIncome(world, club, goal);
  // K-22 L21: Zuschuss des Mäzens nach Bedarf – die Abstimmung (`club/clubPlan.ts`) gibt ihn vor
  const backer = o.backer ?? raw0.backer, raw = { ...raw0, backer, total: raw0.total - raw0.backer + backer };
  const matchday = estimate(world, club.id, 'income', 'matchday', raw.matchday), free = estimate(world, club.id, 'income', 'freeSlots', raw.freeSlots);
  const inc = { ...raw, matchday, freeSlots: free, sponsors: raw.sponsors - raw.freeSlots + free, total: raw.total - raw.matchday + matchday - raw.freeSlots + free };
  const pay = payrollOf(world, club.id);
  const st = stressTest(world, club, { inc, freeSlots: free, players: pay.players, goal });
  const sure = securePlayoffs(club, inc, goal);
  const safe = inc.sponsors - inc.sponsorUpside - free + inc.media + inc.backer + inc.rental + inc.mediaOwn + inc.youthFund;
  const expected = matchday + free + sure;
  // Prämien der heutigen Verträge als Maßstab: Punkte sicher, Erfolg nach Chance
  const bonus = playerBonuses(world, club), points = bonus.points;
  const success = bonus.success + teamBonusCost(club, goal, roundChance(world, club, goal));
  const riskyIn = inc.playoffs - sure + inc.sponsorUpside;
  // Nachwuchsbauten, die in der geplanten Saison fertig werden, kosten ab dann Betrieb (L54)
  const ends = `${world.season + (o.next ? 2 : 1)}-07-31`;
  const inSeason = inSeasonCost(club);
  const other = inSeason + expectedOtherCosts(world, club) + academyCostBuilt(club, world.season, ends) - academyCost(club, world.season).total + plannedCampCost(club, goal);
  // Zusatzstellen, die der Verein am Saisonwechsel neu besetzt (L69): im Plan mit dem üblichen Gehalt, oder er verzichtet darauf
  const vacant = o.next ? wantedStaff(world, club.id).reduce((t, r) => t + staffSalary(r, staffQualityFor(club)), 0) : 0;
  const cut = new Set(o.dropStaff && o.next ? droppableStaff(world, club.id, world.season + 1) : []);
  const all = staffOfClub(world, club.id), staff = all.filter((s) => !cut.has(s));
  const bal = o.balance - o.open;
  const carry = debtRate(club, (o.before ?? o.balance) - o.open);
  // In der laufenden Saison gilt der Korridor der Sommerplanung: ein Wert für Plan und Vereinsführung (O-109)
  const lane = !o.next && club0.lead?.season === world.season ? club0.lead : st;
  // Bar bezahlte Bauten sind vom Konto schon weg, gehören aber zum Geld dieser Saison: Einmalgeld wie ohne sie, davon ab, was verbaut ist (O-110)
  const built = o.built ?? 0, full = bal + built;
  const build = full >= 0 && full < lane.lower ? (lane.lower - full) * LEAD.BUILD_RATE : 0;
  const oneOff = full > lane.upper ? (full - lane.upper) / LEAD.ONE_OFF_YEARS : 0, withdrawal = Math.max(0, oneOff - built), prepaid = built - Math.min(built, oneOff);
  const wages = (x: number) => x / (1 + COSTS.SOCIAL);
  const risky = riskyIn - success;
  // Übersteigen die Erfolgsprämien die riskanten Einnahmen, mindert der Rest das feste Budget
  const fixed = safe + expected - points - other - prepaid - carry - build + Math.min(0, risky);
  // Personalbudget des neuen Plans (Spieler und Staff): Danach richtet sich, welchen Staff sich der Verein leisten kann (L81)
  const personnel = Math.max(0, wages(fixed)) + wages(Math.max(0, risky) + withdrawal);
  const fit = new Set(o.fitStaff && o.next ? oversizedStaff(world, club.id, world.season + 1, personnel) : []), fitQ = staffQualityAt(personnel);
  const wage = (s: (typeof staff)[number]) => (fit.has(s) ? staffSalary(s.role, fitQ) : o.next && s.contract!.untilSeason <= world.season ? askingSalary(s) : s.contract!.salary);
  const staffCore = staff.filter((s) => CORE_STAFF_ROLES.includes(s.role)).reduce((t, s) => t + wage(s), 0);
  const staffExtra = staff.reduce((t, s) => t + wage(s), 0) - staffCore + (o.dropStaff ? 0 : vacant);
  const staffCut = [...cut].reduce((t, s) => t + wage(s), 0) + (o.dropStaff ? vacant : 0);
  // Nebenleistungen (Wohnung, Auto) im heutigen Verhältnis zum Gehalt
  const own = world.players.filter((p) => contractedTo(p, club.id));
  const perks = own.reduce((t, p) => t + perkCost(p.contract!.perks), 0) / Math.max(1, own.reduce((t, p) => t + p.contract!.salary, 0));
  const oneYear = wages(Math.max(0, risky) + withdrawal) / (1 + perks);
  // Strategie (Simulationsumgebung): Faktor auf das Spielerbudget
  const players = (Math.max(0, wages(fixed) - staffCore - staffExtra) / (1 + perks) + oneYear) * (policyOf(club).salary ?? 1);
  const r = Math.round;
  return {
    money: {
      safe: r(safe), expected: r(expected), risky: r(riskyIn), bonuses: r(points + success), otherCosts: r(other + prepaid), reserve: r(lane.lower), build: r(build),
      withdrawal: r(withdrawal), carry: r(carry), staffCore: r(staffCore), staffExtra: r(staffExtra), backer: r(backer), inSeason: r(inSeason),
    },
    players: r(players), oneYear: r(Math.min(players, oneYear)), perks, staffCut: r(staffCut), staffFit: fit.size ? r(personnel) : 0, cover: r(accountCover(bal, { build, withdrawal, reserve: lane.lower })),
  };
}
