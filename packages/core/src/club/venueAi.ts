/**
 * KI-Ausbau der Halle (S-02a, Regeln abgenickt von Matthias 03.12.2026): einmal je Sommer bei der Saisonbilanz.
 * Nutzt dieselben Bauangebote und Prüfungen wie der Manager (`venueOptions`, `orderVenueBuild`). Stellschrauben `AI_VENUE`.
 */
import { stance } from '../base/index.ts';
import { estimate } from '../base/index.ts';
import { revenueOf } from '../base/index.ts';
import { clubOf } from '../base/index.ts';
import { policyOf } from '../base/index.ts';
import type { Club, HomeGameReport, Stand, World } from '@ehm/schema';
import { AI_VENUE as A, VENUE as V } from '../config/venue.ts';
import { Rng } from '../base/index.ts';
import { levelOfClub } from '../base/index.ts';
import { venueOptions, orderVenueBuild, annuity, operatorAnswer, aiUpgradeFacility, aiUpgradeComfort, venueAfter, type VenueOption, type Funding } from '../arena/index.ts';
import { seasonCalc, defaultAssumptions } from '../finance/index.ts';
import { SPORT_ROOMS } from '../config/venue.ts';
import { venueShortfalls } from '../arena/index.ts';
import { pricesOf, venueRental } from '../arena/index.ts';
import { buildRates, leaguesOfLevel, loanRates, nextLeagueOf } from '../base/index.ts';
import { OPERATOR } from '../config/business.ts';
import { arenaPerGame } from '../finance/index.ts';
import { isHuman } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { kioskWait } from '../base/index.ts';
import { SIGNALS, baseDemandOf } from '../arena/index.ts';
import { k22Plan, probe } from '../base/index.ts';

const total = (g: HomeGameReport) => g.attendance.standing + g.attendance.seated + g.attendance.business;

/** Finanzierung für die KI: Eigenmittel mit Reserve, sonst kleiner Kredit; null = nicht leisten */
export function fundingFor(world: World, club: Club, o: VenueOption): Funding | null {
  // Betreiberhalle (S-02b): beim Betreiber beantragen
  if (o.operatorOnly) return operatorAnswer(club, o) ? null : 'operator';
  const f = club.finances;
  if (f.balance < 0 || f.carry > 0 || f.frozen || f.restructuring) return null;
  // Maßstab Umsatz (P-06), nicht der Etat
  const rev = revenueOf(club);
  if (f.balance - o.cost >= rev * A.RESERVE) return 'cash';
  return loanAllowed(world, club, o) ? 'loan' : null;
}

/** Trägt der Verein die Rate? Halle höchstens `LOAN_SHARE`, mit Akademie `LOAN_MAX_SHARE` vom Umsatz (T-14 W2); Kauf und Neubau eigene Grenze */
export function loanAllowed(world: World, club: Club, o: VenueOption): boolean {
  const rev = revenueOf(club), hall = loanRates(club.venue, world.season), rate = annuity(o.cost, o.years);
  if (o.group === 'arena') return hall + rate <= V.LOAN_MAX_ARENA * rev;
  return hall + rate <= A.LOAN_SHARE * rev && buildRates(club, world.season) + rate <= V.LOAN_MAX_SHARE * rev;
}

export const isStand = (o: VenueOption) => o.key.startsWith('block:');

/** Abstiegs-Check (T-14 E3): Die Tribünenkredite müssen auch in der Liga darunter tragbar sein; ohne gespielte Liga darunter zählt der eigene Umsatz */
export function standLoanSafe(world: World, club: Club, o: VenueOption): boolean {
  const below = new Set(leaguesOfLevel(world, nextLeagueOf(world, club.id).level + 1).map((l) => l.id));
  const revs = world.clubs.filter((c) => c.matchplan && below.has(c.leagueId)).map(revenueOf);
  const rev = revs.length ? revs.reduce((t, x) => t + x, 0) / revs.length : revenueOf(club);
  return loanRates(club.venue, world.season, 'stand') + annuity(o.cost, o.years) <= A.STAND_LOAN_DOWN * rev;
}

/** Was die KI diesen Sommer bauen will (Reihenfolge = Priorität) */
export function aiVenueWishes(world: World, club: Club, rng: Rng): VenueOption[] {
  const games = club.stadium.games;
  if (!club.venue.blocks.length || games.length < 5) return [];
  const opts = venueOptions(club).filter((o) => !o.blocked);
  const cap = Math.max(1, club.arena.capacity);
  const level = levelOfClub(world, club.id);
  const wishes: VenueOption[] = [];
  const soldOut = games.filter((g) => g.turnedAway >= Math.max(SIGNALS.TURNED_MIN, cap * SIGNALS.TURNED_SHARE)).length / games.length;
  const fill = games.reduce((t, g) => t + total(g), 0) / games.length / cap;
  // 1. Tribünen: Business-Ebene, wenn dort der größte Überhang ist, sonst Steh- oder Sitzplätze
  // P-09 E18/E46 (Baustein 6): Lust auf Ausbau nach der Geduld des Vorstands statt nach Vereinstyp
  const appetite = club.lead ? Math.min(0.95, stance(club).patience / 8) : A.APPETITE[club.profile] ?? 0.5;
  if (soldOut >= A.SOLDOUT_SHARE && rng.chance(appetite)) {
    const over = (s: Stand) => games.reduce((t, g) => t + Math.max(0, g.demand[s] - g.attendance[s]), 0);
    const stand = (['standing', 'seated', 'business'] as Stand[]).sort((a, b) => over(b) - over(a))[0];
    if (stand === 'business') {
      const vip = opts.find((o) => o.key === 'facility:vip') ?? opts.find((o) => o.key.startsWith('loges:'));
      if (vip) wishes.push(vip);
    } else {
      // Steh- oder Sitzplätze: was sich schneller bezahlt macht (A-150); je Platzart der günstigste Block, Unterrang zuerst
      const block = (s: Stand) => opts.filter((o) => o.key.startsWith('block:') && o.key.endsWith(`:${s}`))
        .sort((a, b) => (a.key.includes(':lower:') ? 0 : 1) - (b.key.includes(':lower:') ? 0 : 1) || a.cost - b.cost)[0];
      const best = ([stand, stand === 'standing' ? 'seated' : 'standing'] as Stand[]).flatMap((s) => block(s) ?? []).map((o) => ({ o, years: venuePayback(world, club, o) }))
        .filter((x) => Number.isFinite(x.years) || x.o.key.endsWith(`:${stand}`)).reduce<{ o: VenueOption; years: number } | null>((m, x) => (m && m.years <= x.years ? m : x), null);
      if (best) wishes.push(best.o);
      // Neubau, wenn kein Platz mehr ist und die Halle fast immer voll
      else if (soldOut >= A.NEW_SOLDOUT && club.finances.balance > revenueOf(club) * A.NEW_BALANCE && rng.chance(A.NEW_CHANCE)) {
        const next = opts.filter((o) => o.key.startsWith('newArena:') && o.seats > 0).sort((a, b) => a.seats - b.seats)[0];
        if (next) wishes.push(next);
      }
    }
  }
  // 1b. Logen (S-02b): Business-Ebene oft ausverkauft und VIP schon ausgebaut
  const bizOut = games.filter((g) => g.demand.business > g.attendance.business * 1.02 && g.attendance.business > 0).length / games.length;
  if (bizOut >= A.SOLDOUT_SHARE && club.venue.facilities.vip >= Math.min(3, A.ROOM_CAP[level] ?? 1) && !wishes.some((o) => o.key.startsWith('loges:'))) {
    const l = opts.find((o) => o.key.startsWith('loges:'));
    if (l) wishes.push(l);
  }
  // 1c. Übernahme der städtischen Halle (S-02b), wenn Kreditrate + Unterhalt − Vermietung unter der Miete liegt
  if (club.venue.ownership === 'city') {
    const buy = opts.find((o) => o.key === 'buy');
    if (buy) {
      const rent = arenaPerGame(world, club) * 26;
      const seats = club.arena.capacity;
      const own = annuity(buy.cost, buy.years) + seats * V.OWN_UPKEEP_PER_SEAT - venueRental({ ...club, venue: { ...club.venue, ownership: 'own' } });
      if (own < rent * A.BUY_MARGIN) wishes.push(buy);
    }
  }
  // 2. Schlangen an den Kiosken
  if (games.filter((g) => total(g) / cap > kioskWait(club)).length / games.length >= A.QUEUE_SHARE) {
    const k = opts.find((o) => o.key === 'facility:kiosks');
    if (k) wishes.push(k);
  }
  // 3. Geld übrig: Räume in fester Reihenfolge bis zur Höchststufe der Liga (K-22: alle möglichen, das Geld teilt der Plan zu)
  const planned = k22Plan();
  if (planned || club.finances.balance > revenueOf(club) * A.SPARE) {
    const capLv = A.ROOM_CAP[level] ?? 1;
    for (const r of A.ROOM_ORDER) {
      const key = r === 'comfort' ? 'comfort' : `facility:${r}`;
      const o = opts.find((x) => x.key === key);
      if (!o || o.to > capLv) continue;
      // T-08 F7: Sportbauten nur mit Einmalgeld – ohne Einmalgeld gleich zum nächsten Raum (sonst blockiert die Medizin die Reihenfolge)
      if (!planned && club.lead && SPORT_ROOMS.includes(r) && !(club.lead.oneOff > 0)) continue;
      if (r === 'comfort' && fill < A.COMFORT_FILL) continue;
      wishes.push(o);
      if (!planned) break;
    }
  }
  return wishes;
}

/**
 * Betreiberhallen (S-02b): Bei Dauer-Ausverkauf baut der Betreiber von selbst einen Block für den Bereich mit dem größten Überhang
 * (auch beim Manager-Verein; die Miete steigt dauerhaft).
 */
export function operatorSummer(world: World): World {
  let w = world;
  const news = [];
  for (const c of world.clubs) {
    if (c.venue.ownership !== 'operator' || !c.matchplan || !c.venue.blocks.length) continue;
    const games = c.stadium.games.filter((g) => !g.playoffs);
    if (games.length < 5 || c.venue.builds.some((b) => b.funding === 'operator')) continue;
    const cap = Math.max(1, c.arena.capacity);
    const soldOut = games.filter((g) => g.turnedAway >= Math.max(SIGNALS.TURNED_MIN, cap * SIGNALS.TURNED_SHARE)).length / games.length;
    if (soldOut < OPERATOR.AUTO_SOLDOUT) continue;
    const over = (s: Stand) => games.reduce((t, g) => t + Math.max(0, g.demand[s] - g.attendance[s]), 0);
    const stand = (['standing', 'seated'] as Stand[]).sort((a, b) => over(b) - over(a))[0];
    const o = venueOptions(c).filter((x) => !x.blocked && x.operatorOnly && x.key.startsWith('block:') && x.key.endsWith(`:${stand}`))
      .sort((a, b) => (a.key.includes(':lower:') ? 0 : 1) - (b.key.includes(':lower:') ? 0 : 1) || a.cost - b.cost)[0];
    if (!o) continue;
    const r = orderVenueBuild(w, c.id, o.key, 'operator', true);
    if (r.error) continue;
    w = r.world;
    if (isHuman(c)) news.push(myNews(world.date, `Halle: Der Betreiber reagiert auf die ständig ausverkaufte Halle und baut aus – ${o.label}. Die Miete steigt dafür dauerhaft.`, 'stadium.build'));
  }
  return addNews(w, news);
}

/** Sommer: alle KI-Vereine prüfen ihre Halle und geben bis zu MAX_ORDERS Bauten in Auftrag */
export function aiVenueSummer(world: World): World {
  let w = operatorSummer(world);
  // Lizenzauflagen (S-02b): KI erfüllt fehlende Mindeststufen ihrer Liga jeden Sommer (per Kredit bzw. über den Betreiber)
  for (const c of world.clubs) {
    if (c.controller.type !== 'ai' || !c.matchplan) continue;
    // Absteiger erfüllen die Auflagen der kommenden Liga, nicht die der alten (B-60); Aufsteiger rüsten beim Ligawechsel nach
    for (const s of venueShortfalls(c, Math.max(levelOfClub(world, c.id), nextLeagueOf(world, c.id).level))) {
      w = s.key === 'comfort' ? aiUpgradeComfort(w, c.id, s.need) : aiUpgradeFacility(w, c.id, s.key, s.need);
    }
  }
  // K-22: Bauwünsche entscheidet die Verwendung des Überschusses nach der Saisonbilanz (`surplus.ts`)
  if (k22Plan()) return w;
  for (const c0 of world.clubs) {
    // Strategie „kein Ausbau“ (Simulationsumgebung): keine Bauwünsche
    if (c0.controller.type !== 'ai' || !c0.matchplan || policyOf(c0).venue === 'none') continue;
    const rng = new Rng(`${world.seed}:halle:${world.season}:${c0.id}`);
    let n = 0;
    // P-09 E11 (Baustein 6): ab Eskalationsstufe 1 keine neuen Bauaufträge
    if (c0.lead && c0.lead.stage >= 1) { probe({ kind: 'venue', club: c0.id, option: '*', chosen: false, reason: 'Eskalationsstufe ≥ 1' }); continue; }
    for (const o of aiVenueWishes(w, c0, rng)) {
      if (n >= A.MAX_ORDERS) { probe({ kind: 'venue', club: c0.id, option: o.key, chosen: false, cost: o.cost, reason: 'Höchstzahl Aufträge' }); continue; }
      const club = clubOf(w, c0.id)!;
      const funding = fundingFor(w, club, o);
      if (!funding) { probe({ kind: 'venue', club: c0.id, option: o.key, chosen: false, cost: o.cost, reason: 'keine Finanzierung' }); continue; }
      // P-09 E18/E21: gebaut wird, was sich innerhalb der Geduld zurückzahlt und den Korridor nicht unterschreitet
      if (club.lead && !venuePays(w, club, o, funding)) { probe({ kind: 'venue', club: c0.id, option: o.key, chosen: false, cost: o.cost, reason: 'zahlt sich nicht zurück' }); continue; }
      const r = orderVenueBuild(w, club.id, o.key, funding);
      probe({ kind: 'venue', club: c0.id, option: o.key, chosen: !r.error, cost: o.cost, reason: r.error ?? funding });
      if (!r.error) { w = r.world; n++; }
    }
  }
  return w;
}

/** P-09 Baustein 6: Amortisation eines Bauauftrags gegen die Geduld; Eigenmittel nur, wenn das Konto über der Untergrenze bleibt */
function venuePays(world: World, club: Club, o: VenueOption, funding: Funding): boolean {
  const L = club.lead!;
  if (funding === 'cash' && club.finances.balance - o.cost < L.lower) return false;
  if (funding === 'operator') return true; // der Betreiber trägt die Bausumme, die Miete steigt (eigene Rechnung des Betreibers)
  // T-08 F7: Sportbauten bringen kein Geld zurück – wie die Sportstufen (E47 c) nur mit Einmalgeld
  if (isSportRoom(o)) return L.oneOff > 0;
  return venuePayback(world, club, o) <= stance(club).patience;
}

export const isSportRoom = (o: VenueOption) => o.key.startsWith('facility:') && SPORT_ROOMS.includes(o.key.split(':')[1]);

/**
 * Fans je Heimspiel der Hauptrunde, die keinen Platz bekamen und auf `seats` neue Plätze passen: höchstens der Überhang des Bereichs `stand` (null = alle Bereiche).
 * `interest` = Zuschauerinteresse der kommenden Saison gegenüber der gespielten (nach einem Abstieg unter 1)
 */
export function missedFans(club: Club, stand: Stand | null, seats: number, interest = 1): number {
  const games = club.stadium.games.filter((g) => !g.playoffs), fewer = 1 - interest;
  const left = (g: HomeGameReport) => Math.max(0, g.turnedAway - fewer * (g.demand.standing + g.demand.seated + g.demand.business));
  return games.reduce((t, g) => t + Math.min(seats, left(g), stand ? Math.max(0, g.demand[stand] * interest - g.attendance[stand]) : Infinity), 0) / Math.max(1, games.length);
}

/** Interesse der Liga, in der der Verein nächste Saison spielt, gegenüber der heutigen; ein Aufstieg zählt erst, wenn die Fans wirklich da sind */
const nextInterest = (world: World, club: Club): number => Math.min(1, baseDemandOf(club, nextLeagueOf(world, club.id).level) / Math.max(1, baseDemandOf(club, levelOfClub(world, club.id))));

/** Jahre, bis ein Bau seine Kosten eingespielt hat (Schätzung des Geschäftsführers); Infinity = nie */
export function venuePayback(world: World, club: Club, o: VenueOption): number {
  const homes = club.stadium.games.filter((g) => !g.playoffs).length || 26;
  const price = club.finances.ticketPrice || 20;
  if (o.seats <= 0) {
    // Ertragsbauten: Mehrertrag = Saisonkalkulation mit Bau minus ohne Bau (Unterhalt, Miete, Vermietung, Logen, Catering eingeschlossen)
    const calc = (c: Club) => seasonCalc({ ...world, clubs: world.clubs.map((x) => (x.id === c.id ? c : x)) }, c.id, defaultAssumptions(c), 'season').result;
    const net = estimate(world, club.id, 'income', `bau:${o.key}`, calc(venueAfter(club, o)) - calc(club));
    return net > 0 ? o.cost / net : Infinity;
  }
  // Neue Plätze verkaufen sich nur an Fans, die bisher draußen bleiben – je Bereich, zu dessen Preis (T-14 W1)
  const stand = isStand(o) ? (o.key.split(':')[4] as Stand) : null;
  const sold = isStand(o) || o.key.startsWith('newArena:') ? missedFans(club, stand, o.seats, nextInterest(world, club)) : o.seats;
  const net = estimate(world, club.id, 'income', `bau:${o.key}`, sold * homes * (stand ? pricesOf(club)[stand] : price) * 0.9) - o.cost * V.UPKEEP_SHARE;
  return net > 0 ? o.cost / net : Infinity;
}
