/**
 * Halle & Ausbau (S-02a): Bauangebote, Bau in Auftrag geben (Eigenmittel oder Kredit), Fertigstellung.
 * Entscheidungen Matthias 03.12.2026: feste Stufen blockweise (Unter-/Oberrang, Logen), VIP und drei Komfortstufen,
 * Räume (Presse, Kabinen, Medizin, Kraftraum, Kioske), Bauen auch in der Saison (großer Ausbau dauert länger), Übernahme und Neubau.
 */
import type { BlockKind, Club, ClubVenue, Facility, VenueBlock, VenueSide, VenueTier, World } from '@ehm/schema';
import { FACILITIES } from '@ehm/schema';
import { VENUE as V } from '../../config/venue.ts';
import { OPERATOR } from '../../config/business.ts';
import { addDays } from '../../base/index.ts';
import { updateClub, clubOf } from '../../base/index.ts';
import { book, buildRates, loanRates, revenueOf } from '../../base/index.ts';
import { monthKey } from '../../base/index.ts';
import { isHuman } from '../../base/index.ts';
import { addNews, myNews } from '../../base/index.ts';
import { fmtK } from '../../base/index.ts';
import {
  SIDES, TIERS, KIND_LABEL, FACILITY_LABEL, LEVEL_LABEL, COMFORT_LABEL,
  isLong, blockLabel, newBlockSeats, buildAt, syncArena, pinCity, newArenaBlocks, totalSeats,
} from './layout.ts';
import { venueShortfalls } from './requirements.ts';
import { levelOfClub } from '../../base/index.ts';
import { addSiteNotice } from './siteNotice.ts';
import { activeLevel, dormantLevels, setActive, type MothballKey } from './mothball.ts';

export type VenueGroup = 'stand' | 'comfort' | 'facility' | 'arena';
export type Funding = 'cash' | 'loan' | 'operator';

export interface VenueOption {
  key: string;
  label: string;
  group: VenueGroup;
  /** Bausumme gesamt und Anteil des Vereins (städtische Halle: Stadt trägt einen Teil) */
  total: number;
  cost: number;
  weeks: number;
  /** Laufzeit eines Kredits */
  years: number;
  /** Plätze mehr (+) oder weniger (−) nach dem Bau */
  seats: number;
  /** Grund, warum es gerade nicht geht (null = möglich) */
  blocked: string | null;
  /** Zielstufe (Räume, Komfort) */
  to: number;
  /** Betreiberhalle (S-02b): nur beim Betreiber zu beantragen (er baut und zahlt, die Miete steigt) */
  operatorOnly?: boolean;
}

const OTHER: Record<BlockKind, BlockKind> = { standing: 'seated', seated: 'standing' };
const r1k = (v: number) => Math.round(v / 1000) * 1000;

/** Jährliche Rate eines Kredits (Annuität) */
export const annuity = (amount: number, years: number) => (amount <= 0 ? 0 : Math.round((amount * V.LOAN.RATE) / (1 - Math.pow(1 + V.LOAN.RATE, -years))));

/** Plätze nach einem Umbau Steh ↔ Sitz */
export const convertedSeats = (b: VenueBlock) => Math.round(b.kind === 'standing' ? b.seats * V.SEATED_FACTOR : b.seats / V.SEATED_FACTOR);

/** Kosten des Komforts bis einschließlich Stufe `lv` bzw. der Räume bis Stufe `lv` (Wert der Anlage) */
export const comfortCost = (lv: number, capacity: number) => (lv <= 0 ? 0 : V.COMFORT_COST[lv - 1] + V.COMFORT_PER_SEAT[lv - 1] * capacity);

/** Alle Bauangebote eines Vereins (auch gesperrte mit Grund) */
export function venueOptions(club: Club): VenueOption[] {
  const v = club.venue;
  const own = v.ownership;
  const share = own === 'city' ? 1 - V.CITY_SHARE : 1;
  const arenaRunning = v.builds.some((b) => b.key.startsWith('newArena'));
  // Betreiberhalle (S-02b): Tribünen, Komfort, Logen und VIP beim Betreiber beantragen statt selbst bauen
  const opLocked = null;
  const standLock = arenaRunning ? 'Neubau läuft' : null;
  const out: VenueOption[] = [];
  const opt = (o: Omit<VenueOption, 'cost'> & { cost?: number }) => out.push({
    ...o, total: r1k(o.total), cost: r1k(o.cost ?? o.total * share),
    operatorOnly: own === 'operator' && (o.group === 'stand' || o.group === 'comfort' || (o.group === 'facility' && !V.OPERATOR_ROOMS.includes(o.key.split(':')[1] as Facility))),
  });
  const block = (side: VenueSide, tier: VenueTier, slot: number) => v.blocks.find((b) => b.side === side && b.tier === tier && b.slot === slot);
  for (const side of SIDES) {
    for (const tier of TIERS) {
      for (let slot = 0; slot < V.SLOTS[side]; slot++) {
        const b = block(side, tier, slot);
        const busy = buildAt(v, side, tier, slot) ? 'Baustelle läuft' : null;
        const pos = { side, tier, slot };
        if (!b) {
          const below = tier === 'upper' ? block(side, 'lower', slot) : true;
          for (const kind of ['standing', 'seated'] as BlockKind[]) {
            const seats = newBlockSeats(side, tier, kind);
            opt({
              key: `block:${side}:${tier}:${slot}:${kind}`, label: `${blockLabel(pos)}: neuer Block mit ${seats} ${KIND_LABEL[kind]}`, group: 'stand',
              total: seats * V.BUILD_PER_SEAT[tier][kind], weeks: V.WEEKS[tier], years: V.LOAN.YEARS.stand, seats, to: 0,
              blocked: standLock ?? busy ?? (below ? null : 'Erst den Unterrang darunter bauen'),
            });
          }
          continue;
        }
        const conv = convertedSeats(b);
        opt({
          key: `convert:${side}:${tier}:${slot}`, label: `${blockLabel(pos)}: Umbau zu ${KIND_LABEL[OTHER[b.kind]]} (${conv} statt ${b.seats})`, group: 'stand',
          total: conv * V.CONVERT_PER_SEAT, weeks: V.WEEKS.convert, years: V.LOAN.YEARS.small, seats: conv - b.seats, to: 0, blocked: standLock ?? busy,
        });
        if (tier === 'lower' && isLong(side)) {
          opt({
            key: `loges:${side}:${slot}`, label: `${blockLabel(pos)}: Logenreihe (${V.LOGES_PER_BLOCK} Logen à ${V.LOGE_SEATS} Plätze, Saisonmiete an Firmen)`, group: 'stand',
            total: V.LOGES_PER_BLOCK * V.LOGE_COST, weeks: V.WEEKS.loges, years: V.LOAN.YEARS.small, seats: 0, to: 0,
            blocked: standLock ?? busy ?? (b.loges > 0 ? 'Logen schon vorhanden' : null),
          });
        }
      }
    }
  }
  // Komfort
  const cap = totalSeats(v);
  const comfortBusy = v.builds.some((b) => b.key === 'comfort' || b.key === 'reopen:comfort') ? 'Baustelle läuft' : dormantLevels(v, 'comfort') ? 'Erst die stillgelegten Stufen wieder öffnen' : null;
  if (v.comfort < 3) {
    const to = v.comfort + 1;
    opt({ key: 'comfort', label: `Komfort Stufe ${to}: ${COMFORT_LABEL[to]}`, group: 'comfort', total: comfortCost(to, cap), weeks: V.WEEKS.comfort[to - 1], years: V.LOAN.YEARS.small, seats: 0, to, blocked: standLock ?? comfortBusy });
  }
  // Räume
  for (const f of FACILITIES) {
    const lv = v.facilities[f];
    if (lv >= 3) continue;
    const to = lv + 1;
    // P-09 E21: erst die stillgelegten Stufen wieder öffnen
    const busy = v.builds.some((b) => b.key === `facility:${f}` || b.key === `reopen:${f}`) ? 'Baustelle läuft' : dormantLevels(v, f) ? 'Erst die stillgelegten Stufen wieder öffnen' : null;
    const lock = f === 'vip' && arenaRunning ? 'Neubau läuft' : opLocked;
    opt({
      key: `facility:${f}`, label: `${FACILITY_LABEL[f]}: Stufe ${to} (${LEVEL_LABEL[to]})${f === 'vip' ? ` – ${V.VIP_SEATS[to - 1]} Business-Plätze mehr` : ''}`, group: 'facility',
      total: V.FACILITY_COST[f][to - 1], weeks: (f === 'vip' ? V.WEEKS.vip : V.WEEKS.facility)[to - 1], years: V.LOAN.YEARS.small, seats: f === 'vip' ? V.VIP_SEATS[to - 1] : 0, to,
      blocked: lock ?? busy,
    });
  }
  // Halle: Übernahme und Neubau (keine Beteiligung der Stadt außer dem Neubau-Zuschuss)
  if (own === 'city') {
    const price = cap * V.BUY_PER_SEAT * V.BUY_COMFORT[v.comfort];
    opt({ key: 'buy', label: `Halle von der Stadt übernehmen (${cap.toLocaleString('de-DE')} Plätze)`, group: 'arena', total: price, cost: price, weeks: 0, years: V.LOAN.YEARS.arena, seats: 0, to: 0, blocked: v.builds.length ? 'Erst laufende Baustellen abschließen' : null });
  }
  for (const [size, seats] of Object.entries(V.NEW_ARENA)) {
    const total = seats * V.NEW_PER_SEAT;
    opt({
      key: `newArena:${size}`, label: `Neubau einer eigenen Halle (${seats.toLocaleString('de-DE')} Plätze, Komfort ${V.NEW_COMFORT})`, group: 'arena',
      total, cost: total * (1 - V.NEW_CITY_GRANT), weeks: V.WEEKS.newArena, years: V.LOAN.YEARS.arena, seats: seats - cap, to: 0,
      blocked: arenaRunning ? 'Neubau läuft schon' : v.builds.some((b) => !b.key.startsWith('facility')) ? 'Erst laufende Baustellen an den Tribünen abschließen' : null,
    });
  }
  return out;
}

/**
 * Betreiberhalle (S-02b): Sagt der Betreiber zu? Tribünen bei hoher Auslastung, Komfort, Logen und VIP bei voller Business-Ebene
 * oder hoher Auslastung. null = Zusage, sonst Grund der Absage.
 */
export function operatorAnswer(club: Club, o: VenueOption, level?: number): string | null {
  // Lizenzauflage der Liga: der Betreiber muss mitziehen
  if (level !== undefined && venueShortfalls(club, level).some((s) => o.key === (s.key === 'comfort' ? 'comfort' : `facility:${s.key}`))) return null;
  const games = club.stadium.games.filter((g) => !g.playoffs).slice(-13);
  if (games.length < OPERATOR.MIN_GAMES) return 'Der Betreiber will erst ein paar Heimspiele sehen';
  const cap = Math.max(1, club.arena.capacity);
  const fill = games.reduce((t, g) => t + g.attendance.standing + g.attendance.seated + g.attendance.business, 0) / games.length / cap;
  const bizFill = games.reduce((t, g) => t + g.attendance.business, 0) / games.length / Math.max(1, club.arena.seats?.business ?? 0);
  if (o.group === 'stand' && !o.key.startsWith('loges:')) return fill >= OPERATOR.FILL ? null : `Der Betreiber baut erst bei voller Halle (Auslastung bisher ${Math.round(fill * 100)} %)`;
  return bizFill >= OPERATOR.BUSINESS_FILL || fill >= OPERATOR.FILL ? null : 'Der Betreiber sieht dafür noch keine Nachfrage (Business-Plätze nicht voll)';
}

/** Bau in Auftrag geben (Eingabe des Managers). Eigenmittel: sofort vom Konto; Kredit: Rate je Saison ab sofort; Betreiber: baut und zahlt (Miete steigt) */
export function orderVenueBuild(world: World, clubId: string, key: string, funding: Funding, force = false): { world: World; error?: string } {
  const club = clubOf(world, clubId);
  if (!club) return { world, error: 'Verein fehlt' };
  const o = venueOptions(club).find((x) => x.key === key);
  if (!o) return { world, error: 'Ausbau nicht möglich' };
  if (o.blocked) return { world, error: o.blocked };
  if (o.operatorOnly && funding !== 'operator') return { world, error: 'Das entscheidet der Betreiber der Halle – beim Betreiber beantragen' };
  if (funding === 'operator') {
    if (club.venue.ownership !== 'operator' || !o.operatorOnly) return { world, error: 'Nur in einer Betreiberhalle' };
    const no = force ? null : operatorAnswer(club, o, levelOfClub(world, clubId));
    if (no) return { world, error: no };
    const ready = addDays(world.date, o.weeks * 7);
    let w = updateClub(world, clubId, (c) => syncArena({ ...c, venue: { ...c.venue, builds: [...c.venue.builds, { key, label: o.label, to: o.to, start: world.date, ready, cost: o.total, funding, delayDays: 0, events: 0 }] } }));
    if (o.weeks === 0) w = finishVenueBuilds(w, world.date);
    return { world: w };
  }
  if (club.finances.frozen) return { world, error: 'Transfersperre – erst das Konto sanieren' };
  const rate = annuity(o.cost, o.years);
  if (funding === 'cash' && club.finances.balance < o.cost) return { world, error: 'Nicht genug Geld auf dem Konto' };
  const limit = o.group === 'arena' ? V.LOAN_MAX_ARENA : V.LOAN_MAX_SHARE;
  // Hallenkauf und Neubau zählen nur gegen die Raten der Halle, alle übrigen Bauten zusammen mit der Akademie (T-14 W2)
  const rates = o.group === 'arena' ? loanRates(club.venue, world.season) : buildRates(club, world.season);
  if (funding === 'loan' && rates + rate > revenueOf(club) * limit)
    return { world, error: `Der Vorstand lehnt ab: Kreditraten${o.group === 'arena' ? '' : ' von Halle und Akademie'} über ${Math.round(limit * 100)} % des Umsatzes` };
  const ready = addDays(world.date, o.weeks * 7);
  let w = updateClub(world, clubId, (c) => {
    let x: Club = { ...c, venue: { ...c.venue, builds: [...c.venue.builds, { key, label: o.label, to: o.to, start: world.date, ready, cost: o.cost, funding, delayDays: 0, events: 0 }] } };
    if (funding === 'cash') x = book(x, monthKey(world.date), 'build', -o.cost, 'cash');
    else x = { ...x, venue: { ...x.venue, loans: [...x.venue.loans, { label: o.label, perYear: rate, fromSeason: world.season, untilSeason: world.season + o.years - 1, kind: key.startsWith('block:') ? 'stand' : 'hall' }] } };
    return syncArena(x);
  });
  if (o.weeks === 0) w = finishVenueBuilds(w, world.date);
  return { world: w };
}

/** Einen fertigen Bau übernehmen */
/** Verein nach Fertigstellung eines Bauangebots (auch für die Bewertung „mit und ohne Bau“, T-08 F7) */
export const venueAfter = (club: Club, o: { key: string; to: number }): Club => apply(club, o.key, o.to);

function apply(club: Club, key: string, to: number): Club {
  const k = key.split(':');
  // P-09 E21: stillgelegte Stufen wieder geöffnet
  if (k[0] === 'reopen') return setActive(club, k[1] as MothballKey, Math.max(activeLevel(club.venue, k[1] as MothballKey), to));
  const v = club.venue;
  let venue: ClubVenue = v;
  if (k[0] === 'block') {
    const [, side, tier, slot, kind] = k as [string, VenueSide, VenueTier, string, BlockKind];
    venue = { ...v, blocks: [...v.blocks, { side, tier, slot: Number(slot), kind, seats: newBlockSeats(side, tier, kind), loges: 0 }] };
  } else if (k[0] === 'convert') {
    venue = { ...v, blocks: v.blocks.map((b) => (b.side === k[1] && b.tier === k[2] && b.slot === Number(k[3]) ? { ...b, kind: OTHER[b.kind], seats: convertedSeats(b) } : b)) };
  } else if (k[0] === 'loges') {
    venue = { ...v, blocks: v.blocks.map((b) => (b.side === k[1] && b.tier === 'lower' && b.slot === Number(k[2]) ? { ...b, loges: V.LOGES_PER_BLOCK } : b)) };
  } else if (k[0] === 'comfort') {
    venue = { ...v, comfort: Math.max(v.comfort, to) };
  } else if (k[0] === 'facility') {
    const f = k[1] as Facility;
    if (v.facilities[f] >= to) return club;
    venue = { ...v, facilities: { ...v.facilities, [f]: to }, businessSeats: v.businessSeats + (f === 'vip' ? V.VIP_SEATS[to - 1] : 0) };
  } else if (k[0] === 'buy') {
    venue = { ...v, ownership: 'own' };
  } else if (k[0] === 'newArena') {
    const n = newArenaBlocks(club, V.NEW_ARENA[k[1]] ?? V.NEW_ARENA.M);
    const facilities = Object.fromEntries(FACILITIES.map((f) => [f, Math.max(v.facilities[f], V.NEW_FACILITY)])) as ClubVenue['facilities'];
    venue = { ...v, ownership: 'own', blocks: n.blocks, businessSeats: n.business, comfort: Math.max(v.comfort, V.NEW_COMFORT), facilities };
  }
  return { ...club, venue };
}

/** Fertige Bauten übernehmen (täglich im Spieltagsablauf und in jeder Phase der Sommerpause) */
export function finishVenueBuilds(world: World, date: string): World {
  if (!world.clubs.some((c) => c.venue.builds.some((b) => b.ready <= date))) return world;
  const news = [];
  const clubs: Club[] = [];
  for (const c0 of world.clubs) {
    const done = c0.venue.builds.filter((b) => b.ready <= date);
    if (!done.length) { clubs.push(c0); continue; }
    let c = pinCity(c0);
    c = { ...c, venue: { ...c.venue, builds: c.venue.builds.filter((b) => b.ready > date) } };
    for (const b of done) c = apply(c, b.key, b.to);
    // Betreiber hat gebaut (S-02b): Miete steigt dauerhaft
    const opRent = done.filter((b) => b.funding === 'operator').reduce((t, b) => t + Math.round(b.cost * OPERATOR.RENT_SHARE), 0);
    if (opRent) c = { ...c, venue: { ...c.venue, operatorRent: (c.venue.operatorRent ?? 0) + opRent } };
    c = syncArena(c);
    // Z-5: Eröffnung als Meilenstein (Fenster, Vereinsleben, Feed)
    if (isHuman(c)) for (const b of done) c = addSiteNotice(c, b, 'eroeffnung', date);
    clubs.push(c);
    if (isHuman(c)) for (const b of done) news.push(myNews(date, `Halle: ${b.label} – fertig. ${c.arena.name} hat jetzt ${c.arena.capacity.toLocaleString('de-DE')} Plätze.`, 'stadium.build'));
  }
  return addNews({ ...world, clubs }, news);
}

/** Kurztext einer laufenden Finanzierung (Anzeige) */
export const fundingText = (cost: number, funding: Funding, years: number) =>
  funding === 'cash' ? `${fmtK(cost)} aus Eigenmitteln` : funding === 'operator' ? `Betreiber baut (${fmtK(cost)}), Miete +${fmtK(cost * OPERATOR.RENT_SHARE)} je Saison`
    : `Kredit ${fmtK(cost)}, ${fmtK(annuity(cost, years))} je Saison über ${years} Jahre`;


/**
 * P-09 E21: Lizenzauflage der KI zuerst aus stillgelegten Stufen decken – sofort wie die Bauten der KI, mit der Gebühr des Wiedereröffnens.
 * Läuft schon eine Wiedereröffnung, bleibt es dabei (kein zweites Mal bauen).
 */
function reopenNowForLicence(c: Club, k: MothballKey, to: number, date: string): Club {
  const cur = activeLevel(c.venue, k), d = dormantLevels(c.venue, k);
  if (!d || cur >= to || c.venue.builds.some((b) => b.key === `reopen:${k}`)) return c;
  const n = Math.min(d, to - cur);
  const share = c.venue.ownership === 'city' ? 1 - V.CITY_SHARE : 1;
  const cap = totalSeats(c.venue);
  let cost = 0;
  for (let lv = cur + 1; lv <= cur + n; lv++) cost += k === 'comfort' ? comfortCost(lv, cap) : V.FACILITY_COST[k][lv - 1];
  const fee = Math.round((V.MOTHBALL.FEE * cost * share) / 1000) * 1000;
  return book(setActive(c, k, cur + n), monthKey(date), 'build', -fee, 'cash');
}

/**
 * KI-Vereine (S-02a): Raum sofort auf Stufe `to` bringen, bezahlt per Kredit (Lizenzauflagen, z. B. Gästekabine nach dem Aufstieg).
 * Ohne Bauzeit und ohne Grenze des Vorstands – die KI plant noch nicht selbst (S-02b).
 */
export function aiUpgradeFacility(world: World, clubId: string, f: Facility, to: number): World {
  return updateClub(world, clubId, (c0) => {
    const c = reopenNowForLicence(c0, f, to, world.date);
    if (!c.venue.blocks.length || c.venue.facilities[f] >= to || c.venue.builds.some((b) => b.key === `reopen:${f}`)) return c;
    const share = c.venue.ownership === 'city' ? 1 - V.CITY_SHARE : 1;
    let cost = 0;
    for (let lv = c.venue.facilities[f] + 1; lv <= to; lv++) cost += V.FACILITY_COST[f][lv - 1] * share;
    const label = `${FACILITY_LABEL[f]}: Stufe ${to} (Lizenzauflage)`;
    const loans = [...c.venue.loans, { label, perYear: annuity(cost, V.LOAN.YEARS.small), fromSeason: world.season, untilSeason: world.season + V.LOAN.YEARS.small - 1, kind: 'licence' as const }];
    const extra = f === 'vip' ? V.VIP_SEATS.slice(c.venue.facilities[f], to).reduce((t, x) => t + x, 0) : 0;
    return syncArena({ ...c, venue: { ...c.venue, facilities: { ...c.venue.facilities, [f]: to }, businessSeats: c.venue.businessSeats + extra, loans } });
  });
}

/**
 * KI-Vereine (S-02b): Komfort sofort auf Stufe `to` (Lizenzauflage). Betreiberhalle: der Betreiber baut, die Miete steigt; sonst Kredit
 * (städtische Halle mit Anteil der Stadt).
 */
export function aiUpgradeComfort(world: World, clubId: string, to: number): World {
  return updateClub(world, clubId, (c0) => {
    const c = reopenNowForLicence(c0, 'comfort', to, world.date);
    if (!c.venue.blocks.length || c.venue.comfort >= to || c.venue.builds.some((b) => b.key === 'reopen:comfort')) return c;
    const cap = totalSeats(c.venue);
    const total = comfortCost(to, cap) - comfortCost(c.venue.comfort, cap);
    const label = `Komfort Stufe ${to} (Lizenzauflage)`;
    if (c.venue.ownership === 'operator') return { ...c, venue: { ...c.venue, comfort: to, operatorRent: (c.venue.operatorRent ?? 0) + Math.round(total * OPERATOR.RENT_SHARE) } };
    const cost = total * (c.venue.ownership === 'city' ? 1 - V.CITY_SHARE : 1);
    const loans = [...c.venue.loans, { label, perYear: annuity(cost, V.LOAN.YEARS.small), fromSeason: world.season, untilSeason: world.season + V.LOAN.YEARS.small - 1, kind: 'licence' as const }];
    return { ...c, venue: { ...c.venue, comfort: to, loans } };
  });
}
