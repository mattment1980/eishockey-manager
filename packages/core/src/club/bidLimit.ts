/**
 * Höchstgebot der KI (O-151, L85): Der Verein bietet normal mit, bis sein Spielraum erschöpft ist – Marktpreis plus Aufpreis für den Schätzfehler seiner
 * Scouts, je nach Bietertyp und Finanzkraft. Darüber geht er nur, solange der nächstbeste Kandidat das schlechtere Geschäft ist (Plan B).
 * Reine Rechnung; Geldgrenzen setzt `planMarket.ts`.
 */
import type { Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { SLOT_PLAN as SP } from '../config/k22.ts';
import { clubOf, contractedTo, estimateRelSd, isImportDE, nextLeagueOf, overall, payFactorOf, powerBonusOn } from '../base/index.ts';
import { abroadPrice, familyOf, marketPrice, priceAt, priceQ } from '../market/index.ts';

/** Kandidat für den Plan B: sportlicher Wert für den Verein auf dem Platz (interne Punkte, ohne Preis), Kosten je Saison, liegt schon ein fremdes Gebot vor? */
export interface PlanB { worth: number; cost: number; wanted?: boolean }

const median = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const holderCache = new WeakMap<Player[], { q: number; club: string }[]>();
/** Vereine mit einem Spieler dieser Stärke (Anzeige, ± RANGE) unter Vertrag */
function holders(world: World, q: number): Set<string> {
  let all = holderCache.get(world.players);
  if (!all) holderCache.set(world.players, (all = world.players.flatMap((p) => (p.contract && !p.youth ? [{ q: overall(p) / 10, club: p.contract.clubId }] : []))));
  return new Set(all.flatMap((x) => (Math.abs(x.q - q) <= SP.RANGE ? [x.club] : [])));
}

/**
 * Finanzkraft: eigenes Spielerbudget gegen die Vergleichsvereine, stufenlos. Verglichen wird mit dem Schnitt der eigenen Liga; liegt es höher, mit dem mittleren
 * Verein, der Spieler dieser Stärke hat – ein reicher Zweitligist ist bei einem Erstligaspieler nicht der Reichste.
 */
export function financialPower(world: World, clubId: string, forSeason: number, q: number): number {
  const league = (id: string) => (forSeason > world.season ? nextLeagueOf(world, id).id : clubOf(world, id)!.leagueId);
  const clubs = world.clubs.filter((c) => c.matchplan && c.plan), budget = (id: string) => clubOf(world, id)?.plan?.players ?? 0;
  const own = league(clubId), mates = clubs.filter((c) => league(c.id) === own).map((c) => c.plan!.players);
  const has = holders(world, q), peers = clubs.filter((c) => has.has(c.id)).map((c) => c.plan!.players);
  const ref = Math.max(mates.length ? mates.reduce((t, x) => t + x, 0) / mates.length : 0, peers.length ? median(peers) : 0);
  return ref > 0 ? Math.max(0, budget(clubId)) / ref : 1;
}

/** Spielraum in Stärkepunkten (Anzeige): Fehler beim Vergleich zweier Spieler; den eigenen kennt der Verein genau, dort zählt nur der Fehler beim Ersatz */
export const bidRoom = (world: World, clubId: string, p: Player, bidder: number): number =>
  estimateRelSd(world, clubId, 'player') * (overall(p) / 10) * (contractedTo(p, clubId) ? 1 : Math.SQRT2) * SP.BID_SHARE[bidder];

/** Was ein um `points` stärkerer Spieler derselben Art mehr kostet, im Verhältnis auf den Marktpreis des Spielers */
export function surcharge(world: World, p: Player, points: number): number {
  const q = priceQ(overall(p)), fam = familyOf(world, p), abroad = isImportDE(p);
  const at = (x: number) => Math.max(priceAt(world.market.salaryPrices, x, fam) ?? 0, abroad ? abroadPrice(world, x) : 0);
  const base = at(q);
  return base > 0 ? marketPrice(world, p) * Math.max(0, at(q + points) / base - 1) : 0;
}

/** Spielraum in Euro: So viel geht der Verein normal über den Marktpreis; ein reicher geht weiter, ein armer nicht weniger weit (L85, L87) */
export function roomPay(world: World, clubId: string, forSeason: number, p: Player, bidder: number): number {
  const power = financialPower(world, clubId, forSeason, overall(p) / 10);
  return surcharge(world, p, bidRoom(world, clubId, p, bidder)) * (powerBonusOn() ? Math.max(1, power) : power);
}

/**
 * Höchstes Gehalt für einen Spieler, nie unter seinem Marktpreis. `fee` = Ausbildungsentschädigung je Vertragsjahr: Sie zählt zu den Kosten und zehrt am
 * Aufpreis. `worth` = sein Wert auf dem Platz, `room` = freier Anteil am Spielerbudget. Alternativen, um die schon andere bieten, zählen nur, wenn es sonst keine gibt;
 * `always` = was immer geht (der alte Spieler bei einem Austausch, jemand zum kleinsten Preis).
 */
export function bidLimit(world: World, clubId: string, forSeason: number, p: Player, o: { fee: number; bidder: number; worth: number; room: number; others: PlanB[]; always: PlanB[] }): number {
  const price = marketPrice(world, p), power = financialPower(world, clubId, forSeason, overall(p) / 10);
  const normal = price + roomPay(world, clubId, forSeason, p, o.bidder);
  const perPoint = AI_MONEY.VALUE_EURO * payFactorOf(world, clubId) * (1 + AI_MONEY.ROOM_VALUE * o.room) * power;
  const free = o.others.filter((x) => !x.wanted), others = [...(free.length ? free : o.others), ...o.always];
  // Gleich Gute und Bessere zählen mit ihrem Preis, Schwächere mit dem Vorsprung des Spielers dazu
  const planB = others.length ? Math.min(...others.map((x) => x.cost + Math.max(0, o.worth - x.worth) * perPoint)) : 0;
  return Math.max(price, Math.max(normal, planB) - o.fee);
}
