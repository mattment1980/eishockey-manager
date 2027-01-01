/** Markt: Bewertung des Spielers (Gehalt, Rolle, Wünsche, Nutzen eines Angebots) */
import { marketAge } from '../base/index.ts';
import { YOUNG } from '../config/young.ts';
import { clubOf, contractedTo, playerIndex } from '../base/index.ts';
import { lockerMarket } from '../base/index.ts';
import { clamp, daysBetween, hash01 } from '../base/index.ts';

import { clubsKey, compOfLeague, movesKey, nextLeagueOf, nextSeasonContract, groupsOf, homeNation, isImport, leagueOfClub, p12On, payFactorOf } from '../base/index.ts';
import { overall, toDisplay } from '../base/index.ts';
import { aboveLeagueCap, climbView } from '../training/index.ts';
import { CLIMB } from '../config/talents.ts';
import type { Club, Contract, Perks, Player, Terms, World } from '@ehm/schema';
import { PERK_COST, group, isImportDE, roleIdx } from '../base/index.ts';
import { CAP_WISH, SALARY, ROLE_SHARE, ROLE_SLOTS, UTILITY, HOMEGROWN_DISCOUNT, SALARY_MARKET, PREFS, PERK_VALUE, OUTLOOK } from '../config/market.ts';
import { FINE } from '../config/lead.ts';
import { abroadPrice, askingOf, familyOf, priceAt, priceQ } from './segments.ts';
import { bestStrength } from '../lineup/index.ts';
import { calmOf, hasTrait } from '../team/index.ts';
import { MARKET_TRAITS, BOND, CALM_OFFER, BEST_FRIEND_OFFER } from '../config/market.ts';

/** Gehaltsvorstellung (Jahresgehalt) */
/**
 * Gehaltsvorstellung eines Spielers. Hängt von seiner Stärke und vom Gehaltsniveau der Liga ab:
 * `clubId` = Verein, der verhandelt (sonst der eigene Verein des Spielers; Vereinslose wie 2. Liga).
 */
export function expectedSalary(world: World, p: Player, clubId?: string): number {
  // P-08: ein Markt über alle Ligen – die Forderung hängt nicht mehr vom bietenden Verein ab
  if (Object.keys(world.market.salaryPrices ?? {}).length) return marketSalary(world, p);
  return salaryAt(world, p, payFactorOf(world, clubId ?? p.contract?.clubId));
}

/**
 * Gehaltsniveau, das zur Stärke des Spielers passt (Marktwert): schwache Spieler auf Oberliga-Niveau,
 * Durchschnitt auf Niveau der 2. Liga, starke Spieler auf Niveau der ersten Liga.
 */
export function fitPayFactor(world: World, p: Player): number {
  return strengthPayFactor(world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1), p);
}

/**
 * Gehaltsniveau nach Stärke (rein, ohne Welt – auch für den Weltaufbau): `pays` = Gehaltsniveaus der Ligen.
 * Über Anzeige 12,5 steigt es weiter (Stars der ersten Liga, `SALARY.TOP_*`).
 */
export function strengthPayFactor(pays: number[], p: Player): number {
  return payFactorAt(pays, overall(p));
}

/** Gehaltsniveau nach interner Stärke `ov` (ohne Spieler) */
export function payFactorAt(pays: number[], ov: number): number {
  // Anker der drei Leistungsklassen (der frühere Marktpreis-Index je Liga ist mit dem Gehaltsmarkt P-08 entfallen)
  const lo = Math.min(...pays, 1) * SALARY.LO_FACTOR, mid = 1, hi = Math.max(...pays, 1);
  const q = ov / 10;
  const [a, b, c] = SALARY.ANCHORS;
  if (q <= a) return lo;
  if (q <= b) return lo + (mid - lo) * ((q - a) / (b - a));
  if (q <= c) return mid + (hi - mid) * Math.pow((q - b) / (c - b), SALARY.MID_CURVE);
  return hi > mid ? Math.min(hi * SALARY.TOP_MAX, hi + (q - c) * SALARY.TOP_SLOPE) : hi;
}

/**
 * Gehaltsforderung des Spielers (Marktwert): Was er verlangt, unabhängig davon, wer bietet.
 * Vereine aus tieferen Ligen können starke Spieler deshalb kaum bezahlen.
 */
export function marketSalary(world: World, p: Player): number {
  const ref = marketPrice(world, p);
  const ask = askingOf(world, p);
  return ask === 1 ? ref : Math.round((ref * ask) / SALARY.ROUND) * SALARY.ROUND;
}

/** Forderung gegenüber diesem Verein: Wer seiner Liga entwächst, verlangt für den Schritt nach oben weniger (`CLIMB.DISCOUNT`) */
export function askFrom(world: World, p: Player, clubId: string): number {
  const ask = marketSalary(world, p);
  return climbView(world, p, clubId) === 'up' ? Math.max(Math.min(ask, SALARY.MIN), Math.round((ask * (1 - CLIMB.DISCOUNT)) / SALARY.ROUND) * SALARY.ROUND) : ask;
}

/**
 * B-14: Preis eines jungen Spielers aus dem Segmentpreis seiner Stärke und dem seines Potenzials (Vorschuss auf das Potenzial, im Verhältnis);
 * steigt mit beiden. Untergrenze beider Preise ist das Mindestgehalt, damit der Zuschlag im flachen unteren Markt nicht explodiert.
 */
export function youngPrice(seg: number, segPot: number | null): number {
  const a = Math.max(SALARY.MIN, seg), b = Math.max(a, segPot ?? 0);
  return seg * Math.pow(b / a, SALARY_MARKET.POTENTIAL_EXP);
}

/**
 * Marktpreis eines Spielers ohne Abschlag eines Vereinslosen (P-08): Preis seines Segments, junge Spieler mit Zuschlag für ihr
 * Potenzial, Ausländer mindestens zum Auslandspreis. Solange noch keine Marktpreise gebildet sind: Tabelle (Startwerte).
 */
export function marketPrice(world: World, p: Player): number {
  const q = priceQ(overall(p));
  const seg = priceAt(world.market.salaryPrices ?? {}, q, familyOf(world, p));
  if (seg === null) return salaryAt(world, p, fitPayFactor(world, p));
  const age = marketAge(p.birthDate, world.date);
  let s = age <= YOUNG.AGE_U23 ? youngPrice(seg, priceAt(world.market.salaryPrices ?? {}, Math.max(q, priceQ(p.hidden.potential)), familyOf(world, p))) : seg;
  if (isImportDE(p)) s = Math.max(s, abroadPrice(world, q));
  return Math.round(Math.max(SALARY.MIN, s) / SALARY.ROUND) * SALARY.ROUND;
}

/**
 * Startpreis eines Segments aus der Tabelle (P-08): Inländer nach SALARY (Stärke, Alter der Gruppe, Gehaltsniveau nach Stärke),
 * Ausländer zum Auslandspreis (Außenoption), Torhüter mit `SALARY.GOALIE`. `q` = Anzeige-Stärke der Bandmitte.
 */
export function tablePrice(world: World, q: number, imp: boolean, age: number, goalie = false): number {
  const ov = q * 10;
  const f = payFactorAt(world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1), ov);
  if (imp && world.market.abroadAnchor) return Math.max(SALARY.MIN, abroadPrice(world, q) * (goalie ? SALARY.GOALIE : 1));
  const S = SALARY;
  let s = imp ? S.IMPORT_BASE + (ov - S.IMPORT_REF) * S.IMPORT_PER_POINT : S.LOCAL_BASE + (ov - S.LOCAL_REF) * S.LOCAL_PER_POINT;
  s *= age < 21 ? S.AGE_U21 : age < 24 ? S.AGE_U24 : age >= 35 ? S.AGE_35 : age >= 33 ? S.AGE_33 : 1;
  return Math.max(S.MIN * Math.min(1, f), Math.min(S.MAX, s) * f * (goalie ? S.GOALIE : 1));
}

/** Knappheitsmarkt: Stärkeband eines Spielers (nur Spitze), sonst null */
function salaryAt(world: World, p: Player, f: number): number {
  return salaryOn(world.date, p, f);
}

/** Gehalt nach Stärke, Alter und Gehaltsniveau `f` zum Datum (rein, auch für den Weltaufbau) */
export function salaryOn(date: string, p: Player, f: number): number {
  const q = overall(p);
  const age = marketAge(p.birthDate, date);
  const S = SALARY;
  let s = isImportDE(p) ? S.IMPORT_BASE + (q - S.IMPORT_REF) * S.IMPORT_PER_POINT : S.LOCAL_BASE + (q - S.LOCAL_REF) * S.LOCAL_PER_POINT;
  if (age < 24) s += Math.max(0, p.hidden.potential - q) * S.POTENTIAL_PER_POINT;
  s *= age < 21 ? S.AGE_U21 : age < 24 ? S.AGE_U24 : age >= 35 ? S.AGE_35 : age >= 33 ? S.AGE_33 : 1;
  return Math.round(Math.max(S.MIN * Math.min(1, f), Math.min(S.MAX, s) * f * (p.position === 'G' ? S.GOALIE : 1)) / S.ROUND) * S.ROUND;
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
  // Liste ist absteigend sortiert: Zahl der Stärkeren per Halbierung statt Durchzählen
  let lo = 0, hi = peers.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (peers[mid] > q) lo = mid + 1; else hi = mid; }
  const pct = lo / Math.max(1, peers.length);
  const age = marketAge(p.birthDate, world.date);
  if (age <= ROLE_SHARE.PROSPECT_AGE && pct > ROLE_SHARE.PROSPECT) return 'prospect';
  return pct < ROLE_SHARE.STAR ? 'star' : pct < ROLE_SHARE.TOP ? 'top' : pct < ROLE_SHARE.REGULAR ? 'regular' : 'depth';
}

export interface Preferences { money: number; role: number; sport: number; security: number; family: boolean }

export function preferences(world: World, p: Player): Preferences {
  const age = marketAge(p.birthDate, world.date);
  const pr: Preferences = { ...PREFS.BASE, family: age >= PREFS.FAMILY_FROM && hash01(`familie:${p.id}`) < PREFS.FAMILY_CHANCE };
  if (age >= PREFS.OLD_FROM) { pr.security += PREFS.OLD_SECURITY; pr.money += PREFS.OLD_MONEY; }
  if (age <= PREFS.YOUNG_UNTIL) { pr.role += PREFS.YOUNG_ROLE; pr.sport += PREFS.YOUNG_SPORT; pr.money += PREFS.YOUNG_MONEY; }
  for (const t of p.traits) {
    if (t.id === 'diva') pr.role += PREFS.DIVA_ROLE;
    if (t.id === 'teamplayer') pr.role += PREFS.TEAMPLAYER_ROLE;
    if (t.id === 'egoist') pr.money += PREFS.EGOIST_MONEY;
    if (t.id === 'bigGame') pr.sport += PREFS.BIGGAME_SPORT;
  }
  // P-12 Söldner: Geld zählt mehr, Rolle und Verein weniger; Familienmensch: immer Familie, mehr Sicherheit
  if (hasTrait(p, 'soeldner')) { const f = MARKET_TRAITS.soeldner; pr.money *= f.MONEY; pr.role *= f.ROLE; pr.sport *= f.SPORT; }
  if (hasTrait(p, 'familienmensch')) { pr.family = true; pr.security += MARKET_TRAITS.familienmensch.SECURITY; }
  return pr;
}

/** Wie viel ist dem Spieler ein Perk-Paket wert (in Euro)? */
export function perceivedPerks(world: World, p: Player, perks: Perks): number {
  const imp = isImportDE(p);
  const fam = preferences(world, p).family;
  let v = 0;
  for (const k of Object.keys(PERK_COST) as (keyof Perks)[]) {
    let m = 1;
    if ((k === 'housing' || k === 'flights') && imp) m *= PERK_VALUE.IMPORT_HOUSING_FLIGHTS;
    if ((k === 'housing' || k === 'family') && fam) m *= PERK_VALUE.FAMILY_HOUSING_FAMILY;
    if (k === 'family' && !fam) m = PERK_VALUE.FAMILY_WITHOUT;
    if (k === 'flights' && !imp) m = PERK_VALUE.FLIGHTS_LOCAL;
    if (k === 'car') m *= PERK_VALUE.CAR;
    v += PERK_COST[k][perks[k]] * m;
  }
  return v;
}

const rankCache = new WeakMap<Club[], string[]>();
/** Letzter Rang je Vereinsliste ohne Planänderungen, mit allem, wovon die bestmögliche Aufstellung sonst abhängt */
const rankLast = new WeakMap<Club[], { of: unknown[]; rank: string[] }>();
export function strengthRanking(world: World): string[] {
  let r = rankCache.get(world.clubs);
  if (!r) {
    const key = clubsKey(world), last = rankLast.get(key), of = [world.players, world.staff, world.leagues, world.competitions, world.season, world.date];
    if (last && last.of.every((x, i) => x === of[i])) { rankCache.set(world.clubs, last.rank); return last.rank; }
    const byId = new Map(world.players.map((x) => [x.id, x]));
    // P-09 E42: Rang aus der bestmöglichen Aufstellung (die eingestellte ist steuerbar)
    const str = new Map(world.clubs.filter((c) => c.matchplan).map((c) => [c.id, bestStrength(world, c.id, byId)]));
    r = world.clubs.filter((c) => c.matchplan).sort((a, b) => str.get(b.id)! - str.get(a.id)!).map((c) => c.id);
    rankCache.set(world.clubs, r);
    rankLast.set(key, { of, rank: r });
  }
  return r;
}

function clubSportScore(world: World, clubId: string): number {
  const ranked = strengthRanking(world);
  const rank = ranked.indexOf(clubId);
  return (ranked.length - 1 - rank) / Math.max(1, ranked.length - 1) - 0.5;
}

/** Stärken je Verein, Saison und Positionsgruppe (Cache je Spielerliste; alle Vereine einer Saison in einem Durchgang) */
const rosterCache = new WeakMap<Player[], Map<string, Map<string, { id: string; ov: number }[]>>>();
const NO_ROSTER: { id: string; ov: number }[] = [];
function rosterOverall(world: World, clubId: string, forSeason: number, g: string): { id: string; ov: number }[] {
  let bySeason = rosterCache.get(world.players);
  if (!bySeason) { bySeason = new Map(); rosterCache.set(world.players, bySeason); }
  const sKey = `${world.season}:${forSeason}:${movesKey(world)}`;
  let m = bySeason.get(sKey);
  if (!m) {
    m = new Map();
    const add = (id: string, pg: string, x: Player, ov: number) => { const k = `${id}:${pg}`; const l = m!.get(k); if (l) l.push({ id: x.id, ov }); else m!.set(k, [{ id: x.id, ov }]); };
    for (const x of world.players) {
      const now = forSeason === world.season, cur = (now ? x.contract : nextSeasonContract(world, x))?.clubId ?? null;
      const next = now && x.nextContract && x.nextContract.clubId !== cur ? x.nextContract.clubId : null;
      if (!cur && !next) continue;
      const pg = group(x.position), ov = overall(x);
      if (cur) add(cur, pg, x, ov);
      if (next) add(next, pg, x, ov);
    }
    bySeason.set(sKey, m);
  }
  return m.get(`${clubId}:${g}`) ?? NO_ROSTER;
}

/** Rolle, die der Spieler im Verein tatsächlich bekäme (Rang in seiner Positionsgruppe) */
function actualRoleIn(world: World, p: Player, clubId: string, forSeason: number): Contract['role'] {
  const g = group(p.position);
  const ov = overall(p);
  const better = rosterOverall(world, clubId, forSeason, g).filter((x) => x.id !== p.id && x.ov > ov).length;
  const slots = ROLE_SLOTS[g as keyof typeof ROLE_SLOTS];
  return better < slots[0] ? 'star' : better < slots[1] ? 'top' : better < slots[2] ? 'regular' : 'depth';
}

/**
 * Auf-/Abstiegsaussicht eines Vereins aus Sicht eines Spielers (grob: Platz der Kaderstärke in der eigenen Liga).
 * Grundlage für Klauseln (Abstiegsklausel, Gehalt bei Auf-/Abstieg, Ligavertrag).
 */
export function leagueOutlook(world: World, clubId: string): { level: number; up: number; down: number } {
  // steht der Auf- oder Abstieg fest, zählt die neue Liga
  const league = nextLeagueOf(world, clubId);
  const playable = world.leagues.filter((l) => l.playable).map((l) => l.level);
  const canUp = playable.some((l) => l < league.level);
  const canDown = world.leagues.some((l) => l.level > league.level);
  const same = new Set(world.clubs.filter((c) => nextLeagueOf(world, c.id).id === league.id).map((c) => c.id));
  const ranked = strengthRanking(world).filter((id) => same.has(id));
  const pos = ranked.length > 1 ? ranked.indexOf(clubId) / (ranked.length - 1) : 0.5; // 0 = stärkster
  return {
    level: league.level,
    up: canUp ? OUTLOOK.UP[pos < OUTLOOK.UP_TOP ? 0 : pos < OUTLOOK.UP_NEAR ? 1 : 2] : 0,
    down: canDown ? OUTLOOK.DOWN[pos > OUTLOOK.DOWN_BOTTOM ? 0 : pos > OUTLOOK.DOWN_NEAR ? 1 : 2] : 0,
  };
}

/** Chance auf Playoffs, Finale und Meisterschaft nach Stärkerang in der eigenen Liga; mehrere Staffeln teilen sich einen Titel (E4.24) (gemessen, `FINE.PLAYOFF_CHANCE`/`FINAL_CHANCE`/`TITLE_CHANCE`) (P-09 F5, A-59) */
export function successChance(world: World, clubId: string): { title: number; final: number; playoffs: number } {
  const league = leagueOfClub(world, clubId);
  const same = new Set(world.clubs.filter((c) => c.leagueId === league.id).map((c) => c.id));
  const rank = strengthRanking(world).filter((id) => same.has(id)).indexOf(clubId);
  if (rank < 0) return { title: 0, final: 0, playoffs: 0 };
  const comp = compOfLeague(world, league.id), groups = comp ? groupsOf(comp).length : 1;
  return { title: (FINE.TITLE_CHANCE[rank] ?? 0) / groups, final: (FINE.FINAL_CHANCE[rank] ?? 0) / groups, playoffs: FINE.PLAYOFF_CHANCE[rank] ?? 0 };
}

/** Wert der Playoff-, Final- und Meisterprämie für den Spieler (unsicher: Chance × Abschlag) bzw. erwartete Kosten für den Verein (`risk` = 1) (P-09 F5, A-59) */
export function successBonusValue(world: World, clubId: string, bonus: { playoffs?: number; final?: number; title?: number }, risk = FINE.BONUS_RISK): number {
  if (!bonus.playoffs && !bonus.final && !bonus.title) return 0;
  const ch = successChance(world, clubId);
  return ((bonus.playoffs ?? 0) * ch.playoffs + (bonus.final ?? 0) * ch.final + (bonus.title ?? 0) * ch.title) * risk;
}

/** Wert der Vertragsklauseln aus Sicht des Spielers (Anteil am Nutzen) */
export function clauseValue(world: World, p: Player, clubId: string, terms: Terms): number {
  const c = terms.clauses;
  const pr = preferences(world, p);
  let v = 0;
  if (c.exit) v += toDisplay(overall(p)) >= UTILITY.EXIT_STAR_FROM ? UTILITY.EXIT_STAR : UTILITY.EXIT_OTHER;
  if (!c.relegation && !c.promotionRaise && !c.relegationCut && c.league === null) return v;
  const o = leagueOutlook(world, clubId);
  // Abstiegsklausel: Spieler schätzen die Freiheit, bei Abstieg zu gehen
  // ohne festen Grundwert nur nach Abstiegsrisiko; Jüngere schätzen die Klausel hoch, Ältere wenig (P-09 E38, E15)
  if (c.relegation) v += UTILITY.RELEGATION_PER_RISK * o.down * relegationAgeFactor(marketAge(p.birthDate, world.date));
  // Gehalt bei Aufstieg mehr / bei Abstieg weniger (Verluste wiegen schwerer)
  v += pr.money * (c.promotionRaise * o.up - c.relegationCut * o.down * UTILITY.RELEGATION_CUT_WEIGHT);
  // Ligavertrag: gilt nur in einer bestimmten Stufe – sonst ist der Spieler vereinslos
  if (c.league !== null) {
    const pValid = c.league === o.level ? 1 - o.up - o.down : c.league === o.level - 1 ? o.up : c.league === o.level + 1 ? o.down : 0;
    v -= UTILITY.LEAGUE_CLAUSE_BASE + (1 - pValid) * UTILITY.LEAGUE_CLAUSE_INVALID;
    if (c.league < o.level) v += UTILITY.LEAGUE_CLAUSE_HIGHER * pr.sport; // Reiz der höheren Liga
  }
  return v;
}

export function credibilityOf(world: World, clubId: string): number {
  return world.market.credibility[clubId] ?? UTILITY.CREDIBILITY_START;
}

export { CAP_WISH, SALARY };

/** Rabatt eines Eigengewächses bei der Verlängerung beim Ausbildungsverein (0 = keiner), solange er nicht über der Ligagrenze steht */
export function homegrownDiscount(world: World, p: Player, clubId: string): number {
  if (p12On()) return aboveLeagueCap(world, p, clubId) ? 0 : Math.min(HOMEGROWN_DISCOUNT, Math.max(0, (bondAt(p, clubId) - BOND.START) * BOND.UTIL_PER));
  return p.youthClub === clubId && contractedTo(p, clubId) && !aboveLeagueCap(world, p, clubId) ? HOMEGROWN_DISCOUNT : 0;
}

/**
 * Teile des Nutzens eines Angebots aus Sicht des Spielers (P-12 b6, R25): eine Quelle für den Nutzen und für die Auskünfte im
 * Verhandlungsfenster (Prioritäten, Gründe). Summe = `offerUtility`.
 */
export interface UtilityParts {
  money: number; role: number; sport: number; security: number; clauses: number; promises: number; fans: number; prestige: number;
  stepDown: number; capWish: number; climb: number; abroad: number; clubMan: number; loyalty: number; homegrown: number; locker: number; noise: number;
  calm: number; friend: number;
}

/** Bindung des Spielers an diesen Verein (0 ohne laufenden Vertrag dort) */
function bondAt(p: Player, clubId: string): number {
  return contractedTo(p, clubId) && p.bond?.clubId === clubId ? p.bond.value : 0;
}

/** P-12 b6 Treue aus der Bindung (`BOND.UTIL_*`), negativ unter der Schwelle des Wechselwunschs */
function bondLoyalty(p: Player, clubId: string): number {
  return contractedTo(p, clubId) && p.bond?.clubId === clubId ? (p.bond.value - BOND.UTIL_ZERO) * BOND.UTIL_PER : 0;
}

/** P-12 b6: wie stark die Ruhe im Verein den Spieler kümmert (Charakter und Züge, `CALM_OFFER`) */
export function calmWeight(p: Player): number {
  const ps = p.psyche;
  const t = CALM_OFFER.TRAITS;
  const base = clamp(1 + (100 - ps.composure) / 100 - Math.max(0, ps.ego - 100) / CALM_OFFER.EGO_DIV, CALM_OFFER.MIN, CALM_OFFER.MAX);
  return base * (hasTrait(p, 'soeldner') ? t.soeldner : 1) * (hasTrait(p, 'karrierist') ? t.karrierist : 1)
    * (hasTrait(p, 'vereinsmensch') ? t.vereinsmensch : 1) * (ps.sociability >= CALM_OFFER.SOCIAL_FROM ? CALM_OFFER.SOCIAL : 1);
}

/** P-12 b6: Ruhe im Verein, wie der Spieler sie sieht – eigene genau, fremde unscharf nach Ruf (fest je Spieler und Verein) */
function calmSeen(world: World, p: Player, clubId: string): number {
  const calm = calmOf(world, clubId);
  if (contractedTo(p, clubId)) return calm;
  const known = clubOf(world, clubId)?.fanBase ?? 0; // Bekanntheit: Fanbasis 0–100
  return calm + (hash01(`ruhe:${p.id}:${clubId}`) * 2 - 1) * CALM_OFFER.BLUR * (1 - known / 100);
}

/** P-12 b6: Zug zum besten Freund – er steht im Kader des anbietenden Vereins, der Spieler noch nicht (`BEST_FRIEND_OFFER`) */
function friendPull(world: World, p: Player, clubId: string): number {
  if (!p.bestFriend || contractedTo(p, clubId)) return 0;
  const f = playerIndex(world).get(p.bestFriend);
  if (!f || !contractedTo(f, clubId)) return 0;
  const B = BEST_FRIEND_OFFER;
  return B.VALUE * (p.psyche.sociability >= B.SOCIAL_FROM ? B.SOCIAL : 1) * (hasTrait(p, 'soeldner') ? B.SOELDNER : 1);
}

/** Nutzenwert eines Angebots aus Sicht des Spielers (0 ≈ fair, > 0 attraktiv). */
export function offerUtility(world: World, p: Player, clubId: string, terms: Terms, forSeason: number): number {
  const u = utilityParts(world, p, clubId, terms, forSeason);
  return u.locker + u.homegrown + u.money + u.role + u.sport + u.security + u.clauses + u.promises + u.fans + u.prestige + u.stepDown + u.capWish + u.climb + u.abroad + u.clubMan + u.loyalty + u.noise + u.calm + u.friend;
}

export function utilityParts(world: World, p: Player, clubId: string, terms: Terms, forSeason: number): UtilityParts {
  const pr = preferences(world, p);
  // P-12 Diva: Starallüren – erwartet mehr Gehalt
  const exp = askFrom(world, p, clubId) * (p12On() && hasTrait(p, 'diva') ? 1 + MARKET_TRAITS.diva.PAY : 1);
  const age = marketAge(p.birthDate, world.date);
  const expPoints = p.position === 'G' ? 0 : Math.max(0, (toDisplay(overall(p)) - UTILITY.BONUS_POINTS_FROM) * UTILITY.BONUS_POINTS_PER);
  const bonusValue = terms.bonus.perPoint * expPoints * UTILITY.BONUS_PER_POINT_RISK + successBonusValue(world, clubId, terms.bonus);
  const money = (terms.salary + perceivedPerks(world, p, terms.perks) + bonusValue) / exp - 1;

  const cred = credibilityOf(world, clubId);
  const expected = roleIdx(expectedRole(world, p));
  const actual = roleIdx(actualRoleIn(world, p, clubId, forSeason));
  const promised = roleIdx(terms.role);
  // Versprochene Rolle wird an der Konkurrenz im Kader gemessen: „Star“ bei zehn besseren Mitspielern glaubt keiner
  const realistic = promised > actual ? actual + (promised - actual) * UTILITY.PROMISE_REALISM : promised;
  const overpromise = Math.max(0, promised - actual - 1) * UTILITY.OVERPROMISE_PENALTY;
  const role = UTILITY.ROLE_WEIGHT * ((realistic - expected) * cred * UTILITY.ROLE_PROMISED + (actual - expected) * UTILITY.ROLE_REALITY) - overpromise;

  const sport = clubSportScore(world, clubId);
  // P-12: Familienmensch will länger, Heimweh-Import kurz
  const homesick = hasTrait(p, 'heimweh') > 0 && isImport(p, homeNation(world, clubId));
  const wantYears0 = age >= UTILITY.SECURITY_OLD_FROM ? UTILITY.YEARS_OLD : age <= UTILITY.SECURITY_YOUNG_UNTIL ? UTILITY.YEARS_YOUNG : UTILITY.YEARS_MID;
  const wantYears = homesick ? MARKET_TRAITS.heimweh.WANT_YEARS : wantYears0 + (hasTrait(p, 'familienmensch') ? MARKET_TRAITS.familienmensch.YEARS : 0);
  const security = -UTILITY.SECURITY_PER_YEAR * Math.abs(terms.years - wantYears) + (age >= UTILITY.SECURITY_LONG_FROM && terms.years >= UTILITY.SECURITY_LONG_YEARS ? UTILITY.SECURITY_LONG : 0);

  const clauses = clauseValue(world, p, clubId, terms);

  const g = group(p.position);
  let promises = 0;
  for (const pt of terms.promises) {
    const relevant = (pt === 'top6F' && g === 'F') || (pt === 'top4D' && g === 'D') || (pt === 'starter' && g === 'G') || (pt === 'pp1' && g !== 'G') || pt === 'playoffs';
    if (relevant) promises += (pt === 'playoffs' ? UTILITY.PROMISE_PLAYOFFS + UTILITY.PROMISE_PLAYOFFS_SPORT * pr.sport : UTILITY.PROMISE_OTHER) * cred;
  }

  const club = clubOf(world, clubId)!;
  const attract = ((club.fanBase - UTILITY.FANS_REF) / 100) * UTILITY.FANS;
  // Liga-Prestige: Spieler wollen so hoch spielen, wie ihre Stärke es hergibt (stärker bei ehrgeizigen/jungen Spielern)
  const level = leagueOfClub(world, clubId).level;
  const basePay = strengthPayFactor(world.leagues.filter((l) => l.playable).map((l) => l.payFactor ?? 1), p);
  const fitLevel = basePay >= UTILITY.FIT_L1 ? 1 : basePay >= UTILITY.FIT_L2 ? 2 : 3;
  const prestige = -(UTILITY.PRESTIGE_DOWN + UTILITY.PRESTIGE_DOWN_SPORT * pr.sport) * Math.max(0, level - fitLevel) + UTILITY.PRESTIGE_UP * Math.max(0, fitLevel - level);
  // Abstieg aus der eigenen (passenden) Liga: junge und Spieler im besten Alter verweigern ihn fast immer (M-03)
  const curLevel = p.contract ? leagueOfClub(world, p.contract.clubId).level : null;
  const stepDown = curLevel === null ? 0 : Math.max(0, level - Math.max(curLevel, fitLevel));
  const stepPer = age <= UTILITY.STEP_DOWN_MAX_AGE[0] ? UTILITY.STEP_DOWN[0] : age <= UTILITY.STEP_DOWN_MAX_AGE[1] ? UTILITY.STEP_DOWN[1] : 0;
  const refuseDown = -stepPer * stepDown;
  // Über der Entwicklungsgrenze der Liga: Spieler will unbedingt höher spielen (Entscheidung Matthias 29.11.2026)
  const stuck = aboveLeagueCap(world, p, clubId);
  const capWish = stuck ? -(CAP_WISH + UTILITY.CAP_WISH_SPORT * pr.sport) : 0;
  // P-12 Karrierist: zieht es zu größeren Vereinen (höhere Liga, sportlich stärker), Treue zum eigenen Verein schwach
  const kar = hasTrait(p, 'karrierist') ? MARKET_TRAITS.karrierist : null;
  const climb = kar && p.contract && !contractedTo(p, clubId)
    ? kar.STEP_UP * Math.max(0, (curLevel ?? level) - level) + kar.SPORT * Math.max(0, sport - clubSportScore(world, p.contract.clubId))
    : 0;
  // P-12 Treue: Vereinsmensch mehr, Söldner keine, Weltenbummler (Import) weniger
  const importHere = isImport(p, homeNation(world, clubId));
  const loyal = (kar ? kar.LOYALTY : 1) * (hasTrait(p, 'vereinsmensch') ? MARKET_TRAITS.vereinsmensch.LOYALTY : 1)
    * (hasTrait(p, 'soeldner') ? MARKET_TRAITS.soeldner.LOYALTY : 1) * (importHere && hasTrait(p, 'weltenbummler') ? MARKET_TRAITS.weltenbummler.LOYALTY : 1);
  // P-12 Fremde: Heimweh-Import bleibt ungern, Weltenbummler kommt leicht; Vereinsmensch verlängert günstiger beim eigenen Verein
  const abroad = homesick ? -MARKET_TRAITS.heimweh.STAY : importHere && hasTrait(p, 'weltenbummler') ? MARKET_TRAITS.weltenbummler.COME : 0;
  const clubMan = hasTrait(p, 'vereinsmensch') && contractedTo(p, clubId) ? pr.money * MARKET_TRAITS.vereinsmensch.DISCOUNT : 0;
  const loyalty = loyal * (stuck ? 0 : p12On() ? bondLoyalty(p, clubId) : contractedTo(p, clubId)
    ? UTILITY.LOYALTY + (p.condition.morale - UTILITY.LOYALTY_MORALE_REF) / UTILITY.LOYALTY_MORALE_DIV - p.contract.promises.filter((x) => x.status === 'broken').length * UTILITY.LOYALTY_BROKEN
    : 0);
  const noise = (hash01(`passt:${p.id}:${clubId}`) - 0.5) * UTILITY.NOISE;
  // Eigengewächs: akzeptiert beim Ausbildungsverein ein um HOMEGROWN_DISCOUNT niedrigeres Gehalt
  const homegrown = p12On() ? 0 : pr.money * homegrownDiscount(world, p, clubId);
  // Heimkabine (S-02a): Profibedingungen wirken wie etwas mehr oder weniger Gehalt
  const locker = pr.money * lockerMarket(club);
  return {
    locker, homegrown, money: pr.money * money, role: pr.role * role, sport: pr.sport * sport * UTILITY.SPORT_WEIGHT, security: pr.security * security,
    clauses, promises, fans: attract, prestige, stepDown: refuseDown, capWish, climb, abroad, clubMan, loyalty, noise,
    friend: p12On() ? friendPull(world, p, clubId) : 0,
    calm: p12On() ? (calmSeen(world, p, clubId) / 100) * CALM_OFFER.W * calmWeight(p) : 0,
  };
}

/** Mindestnutzen, ab dem der Spieler unterschreibt – sinkt, wenn die Frist verstrichen ist. */
export function reservation(world: World, p: Player): number {
  const by = world.market.decideBy[p.id];
  if (!by) return 0;
  const overdue = Math.max(0, daysBetween(by, world.date));
  return -UTILITY.DEADLINE_DROP_PER_WEEK * (overdue / 7);
}

/** P-09 E15: Wert der Abstiegsklausel nach Alter (bis 24 ×1,5, 25–29 ×1, ab 30 ×0,5) */
export const relegationAgeFactor = (age: number) => (age <= UTILITY.CLAUSE_YOUNG_UNTIL ? UTILITY.CLAUSE_YOUNG : age >= UTILITY.CLAUSE_OLD_FROM ? UTILITY.CLAUSE_OLD : 1);
