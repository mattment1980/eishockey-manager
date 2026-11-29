/** Markt: Bewertung des Spielers (Gehalt, Rolle, Wünsche, Nutzen eines Angebots) */
import { daysBetween, hash01 } from '../calendar.ts';
import { teamStrength } from '../lineup.ts';
import { ageOn, overall, toDisplay } from '../ratings.ts';
import type { Club, Contract, Perks, Player, Terms, World } from '@ehm/schema';
import { PERK_COST, group, isImportDE, roleIdx } from './labels.ts';

/** Gehaltsvorstellung (Jahresgehalt) */
export function expectedSalary(world: World, p: Player): number {
  const q = overall(p);
  const age = ageOn(p.birthDate, world.date);
  let s = isImportDE(p) ? 62_000 + (q - 95) * 2_700 : 30_000 + (q - 75) * 2_000;
  if (age < 24) s += Math.max(0, p.hidden.potential - q) * 350;
  s *= age < 21 ? 0.75 : age < 24 ? 0.9 : age >= 35 ? 0.75 : age >= 33 ? 0.9 : 1;
  return Math.round(Math.max(18_000, Math.min(260_000, s)) / 500) * 500;
}

/** Rolle, die der Spieler aufgrund seiner Stärke erwartet (Vergleich mit der Liga) */
const peerCache = new WeakMap<Player[], Record<string, number[]>>();
function peersOf(world: World, g: string): number[] {
  let c = peerCache.get(world.players);
  if (!c) {
    c = { F: [], D: [], G: [] };
    for (const x of world.players) if (x.contract) c[group(x.position)].push(overall(x));
    for (const k of Object.keys(c)) c[k].sort((a, b) => b - a);
    peerCache.set(world.players, c);
  }
  return c[g];
}

export function expectedRole(world: World, p: Player): Contract['role'] {
  const g = group(p.position);
  const peers = peersOf(world, g);
  const q = overall(p);
  const pct = peers.filter((v) => v > q).length / Math.max(1, peers.length);
  const age = ageOn(p.birthDate, world.date);
  if (age <= 20 && pct > 0.5) return 'prospect';
  return pct < 0.12 ? 'star' : pct < 0.38 ? 'top' : pct < 0.75 ? 'regular' : 'depth';
}

export interface Preferences { money: number; role: number; sport: number; security: number; family: boolean }

export function preferences(world: World, p: Player): Preferences {
  const age = ageOn(p.birthDate, world.date);
  const pr: Preferences = { money: 1, role: 0.6, sport: 0.5, security: 0.3, family: age >= 27 && hash01(`familie:${p.id}`) < 0.6 };
  if (age >= 30) { pr.security += 0.4; pr.money += 0.2; }
  if (age <= 23) { pr.role += 0.5; pr.sport += 0.2; pr.money -= 0.2; }
  for (const t of p.traits) {
    if (t.id === 'diva') pr.role += 0.6;
    if (t.id === 'teamplayer') pr.role -= 0.3;
    if (t.id === 'egoist') pr.money += 0.3;
    if (t.id === 'bigGame') pr.sport += 0.3;
  }
  return pr;
}

/** Wie viel ist dem Spieler ein Perk-Paket wert (in Euro)? */
export function perceivedPerks(world: World, p: Player, perks: Perks): number {
  const imp = isImportDE(p);
  const fam = preferences(world, p).family;
  let v = 0;
  for (const k of Object.keys(PERK_COST) as (keyof Perks)[]) {
    let m = 1;
    if ((k === 'housing' || k === 'flights') && imp) m *= 1.6;
    if ((k === 'housing' || k === 'family') && fam) m *= 1.5;
    if (k === 'family' && !fam) m = 0.3;
    if (k === 'flights' && !imp) m = 0.4;
    if (k === 'car') m *= 1.1;
    v += PERK_COST[k][perks[k]] * m;
  }
  return v;
}

/** Gewicht der tatsächlich zu erwartenden Rolle (Konkurrenz im Kader) gegenüber der erwarteten */
const ROLE_REALITY = 0.6;
/** Ein versprochenes Rollen-Plus über der realistischen Rolle zählt nur zu diesem Anteil … */
const PROMISE_REALISM = 0.4;
/** … und kostet je Stufe darüber hinaus Glaubwürdigkeit in der Verhandlung (ab 2 Stufen) */
const OVERPROMISE_PENALTY = 0.03;

const rankCache = new WeakMap<Club[], string[]>();
export function strengthRanking(world: World): string[] {
  let r = rankCache.get(world.clubs);
  if (!r) {
    const byId = new Map(world.players.map((x) => [x.id, x]));
    r = [...world.clubs].sort((a, b) => teamStrength(b.matchplan!, byId) - teamStrength(a.matchplan!, byId)).map((c) => c.id);
    rankCache.set(world.clubs, r);
  }
  return r;
}

function clubSportScore(world: World, clubId: string): number {
  const ranked = strengthRanking(world);
  const rank = ranked.indexOf(clubId);
  return (ranked.length - 1 - rank) / Math.max(1, ranked.length - 1) - 0.5;
}

/** Rolle, die der Spieler im Verein tatsächlich bekäme (Rang in seiner Positionsgruppe) */
function actualRoleIn(world: World, p: Player, clubId: string, forSeason: number): Contract['role'] {
  const g = group(p.position);
  const mates = world.players.filter((x) => x.id !== p.id && group(x.position) === g && ((x.contract?.clubId === clubId && (forSeason === world.season || x.contract.untilSeason >= forSeason)) || x.nextContract?.clubId === clubId));
  const better = mates.filter((x) => overall(x) > overall(p)).length;
  const slots = g === 'F' ? [2, 6, 9, 12] : g === 'D' ? [1, 3, 5, 6] : [0, 1, 1, 2];
  return better < slots[0] ? 'star' : better < slots[1] ? 'top' : better < slots[2] ? 'regular' : 'depth';
}

export function credibilityOf(world: World, clubId: string): number {
  return world.market.credibility[clubId] ?? 0.8;
}

/** Nutzenwert eines Angebots aus Sicht des Spielers (0 ≈ fair, > 0 attraktiv). */
export function offerUtility(world: World, p: Player, clubId: string, terms: Terms, forSeason: number): number {
  const pr = preferences(world, p);
  const exp = expectedSalary(world, p);
  const age = ageOn(p.birthDate, world.date);
  const expPoints = p.position === 'G' ? 0 : Math.max(0, (toDisplay(overall(p)) - 6) * 4);
  const bonusValue = terms.bonus.perPoint * expPoints * 0.7 + terms.bonus.playoffs * 0.4;
  const money = (terms.salary + perceivedPerks(world, p, terms.perks) + bonusValue) / exp - 1;

  const cred = credibilityOf(world, clubId);
  const expected = roleIdx(expectedRole(world, p));
  const actual = roleIdx(actualRoleIn(world, p, clubId, forSeason));
  const promised = roleIdx(terms.role);
  // Versprochene Rolle wird an der Konkurrenz im Kader gemessen: „Star“ bei zehn besseren Mitspielern glaubt keiner
  const realistic = promised > actual ? actual + (promised - actual) * PROMISE_REALISM : promised;
  const overpromise = Math.max(0, promised - actual - 1) * OVERPROMISE_PENALTY;
  const role = 0.15 * ((realistic - expected) * cred * 0.5 + (actual - expected) * ROLE_REALITY) - overpromise;

  const sport = clubSportScore(world, clubId);
  const wantYears = age >= 30 ? 3 : age <= 23 ? 2 : 2;
  const security = -0.12 * Math.abs(terms.years - wantYears) + (age >= 32 && terms.years >= 2 ? 0.1 : 0);

  let clauses = 0;
  if (terms.clauses.exit) clauses += toDisplay(overall(p)) >= 12 ? 0.1 : 0.04;
  if (terms.clauses.relegation) clauses -= 0.04;

  const g = group(p.position);
  let promises = 0;
  for (const pt of terms.promises) {
    const relevant = (pt === 'top6F' && g === 'F') || (pt === 'top4D' && g === 'D') || (pt === 'starter' && g === 'G') || (pt === 'pp1' && g !== 'G') || pt === 'playoffs';
    if (relevant) promises += (pt === 'playoffs' ? 0.04 + 0.06 * pr.sport : 0.07) * cred;
  }

  const club = world.clubs.find((c) => c.id === clubId)!;
  const attract = ((club.fanBase - 50) / 100) * 0.2;
  const loyalty = p.contract?.clubId === clubId
    ? 0.12 + (p.condition.morale - 55) / 250 - p.contract.promises.filter((x) => x.status === 'broken').length * 0.1
    : 0;
  const noise = (hash01(`passt:${p.id}:${clubId}`) - 0.5) * 0.2;
  return pr.money * money + pr.role * role + pr.sport * sport * 0.5 + pr.security * security + clauses + promises + attract + loyalty + noise;
}

/** Mindestnutzen, ab dem der Spieler unterschreibt – sinkt, wenn die Frist verstrichen ist. */
export function reservation(world: World, p: Player): number {
  const by = world.market.decideBy[p.id];
  if (!by) return 0;
  const overdue = Math.max(0, daysBetween(by, world.date));
  return -0.06 * (overdue / 7);
}
