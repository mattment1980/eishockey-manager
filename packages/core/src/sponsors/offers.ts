/** Sponsoring: Werte und Angebote */
import { addDays, hash01 } from '../calendar.ts';
import { toDisplay } from '../ratings.ts';
import { clamp } from '../rng.ts';
import type { Club, SponsorBonus, SponsorOffer, SponsorSlot, SponsorType, World } from '@ehm/schema';
import { SLOT, TYPE, k1, uniqueName } from './catalog.ts';
import { SPONSOR_WORK } from '../config/sponsors.ts';
import { MARKET_VALUE } from '../config/economy.ts';
import { marketValue } from '../marketValue.ts';

/** Aktive Verträge (laufen bis einschließlich `untilSeason`) */
export const activeDeals = (club: Club, season: number) => club.sponsors.deals.filter((d) => d.untilSeason >= season);
export const dealOf = (club: Club, slot: SponsorSlot, season: number) => activeDeals(club, season).find((d) => d.slot === slot);

/** Grundbeträge pro Saison; der Business-Club schwankt mit der Sponsorenstimmung */
export function sponsorAnnual(club: Club, season: number): number {
  const deals = activeDeals(club, season);
  if (!club.sponsors.deals.length) return club.finances.sponsorIncome;
  return deals.reduce((s, d) => s + d.base * (d.slot === 'business' ? 0.8 + club.mood.sponsors / 250 : 1), 0);
}

/** Geschäftsführer des Vereins (Vermarktung 1–20) oder null */
export function businessManager(world: World, clubId: string) {
  const gm = world.staff.find((s) => s.contract?.clubId === clubId && s.role === 'manager');
  return gm ? { staff: gm, skill: toDisplay(gm.ratings.business) } : null;
}

/** Sponsorenmanager des Vereins (Vermarktung 1–20) oder null */
export function sponsorManager(world: World, clubId: string) {
  const s = world.staff.find((x) => x.contract?.clubId === clubId && x.role === 'sponsorManager');
  return s ? { staff: s, skill: toDisplay(s.ratings.business) } : null;
}

/** Faktor „Sponsorenarbeit“ im Marktwert (ohne Sponsorenmanager unter 1) */
export function sponsorWork(world: World, clubId: string): number {
  const s = sponsorManager(world, clubId);
  return s ? 1 + (s.skill - SPONSOR_WORK.PIVOT) * SPONSOR_WORK.PER_POINT : SPONSOR_WORK.NONE;
}

/** Ruf nach Zwangsabstieg/Insolvenz: Faktor auf neue Angebote */
export function stainFactor(world: World, club: Club): number {
  const until = club.sponsors.stainUntil;
  const season = world.offseason ? world.season + 1 : world.season;
  return until !== null && until !== undefined && season <= until ? MARKET_VALUE.STAIN : 1;
}

/**
 * Kurzfristige Stimmung der Partner (~0,85–1,15): Sponsoren- und Fanstimmung.
 * Standort, Fans, Erfolg und Vereinstyp stecken langfristig im Marktwert (marketValue.ts).
 */
export function attractiveness(_world: World, club: Club): number {
  return clamp(1 + ((club.mood.sponsors - 50) / 50) * 0.1 + ((club.mood.fans - 50) / 50) * 0.05, 0.85, 1.15);
}

function pickType(slot: SponsorSlot, key: string): SponsorType {
  const w = SLOT[slot].types;
  const list = Object.entries(w) as [SponsorType, number][];
  const total = list.reduce((s, [, v]) => s + v, 0);
  let r = hash01(key) * total;
  for (const [t, v] of list) if ((r -= v) <= 0) return t;
  return list[0][0];
}

function bonusesFor(type: SponsorType, total: number, club: Club): SponsorBonus[] {
  const b = total * TYPE[type].bonusShare;
  const fill = club.finances.attendance.length ? club.finances.attendance.reduce((a, x) => a + x, 0) / club.finances.attendance.length / club.arena.capacity : 0.75;
  switch (type) {
    case 'konzern': return [{ kind: 'playoffs', amount: k1(b * 0.4) }, { kind: 'semifinal', amount: k1(b * 0.35) }, { kind: 'title', amount: k1(b * 0.6) }];
    case 'brauerei': return [{ kind: 'attendance', amount: k1(b), threshold: Math.round(clamp(fill + 0.03, 0.6, 0.97) * 100) / 100 }];
    case 'bank': return [{ kind: 'top6', amount: k1(b) }];
    case 'startup': return [{ kind: 'title', amount: k1(b * 1.5) }];
    default: return b >= 1000 ? [{ kind: 'playoffs', amount: k1(b) }] : [];
  }
}

/** Neues Angebot für eine Fläche */
export function makeOffer(world: World, club: Club, slot: SponsorSlot, key: string, value = 1, type?: SponsorType): SponsorOffer {
  const t = type ?? pickType(slot, `${key}:typ`);
  const v = marketValue(world, club).total * SLOT[slot].share * attractiveness(world, club) * stainFactor(world, club) * TYPE[t].pay * value * (0.9 + hash01(`${key}:wert`) * 0.2);
  const bonuses = bonusesFor(t, v, club);
  const bonusTotal = bonuses.reduce((s, b) => s + b.amount, 0);
  const base = k1(Math.max(4000, v - bonusTotal * 0.6));
  const [tl, th] = SLOT[slot].termine;
  const termine = clamp(tl + Math.floor(hash01(`${key}:termine`) * (th - tl + 1)) + (t === 'mittelstand' || t === 'autohaus' ? 1 : 0), 0, 5);
  const [fl, fh] = TYPE[t].flex;
  return {
    id: `so-${key}`.replace(/[^a-zA-Z0-9-]/g, ''),
    slot, type: t, name: uniqueName(t, club, key), base, bonuses, termine,
    years: slot === 'naming' ? 2 + Math.floor(hash01(`${key}:jahre`) * 2) : 1 + Math.floor(hash01(`${key}:jahre`) * 3),
    relegationExit: t === 'konzern' || t === 'startup',
    limit: k1(base * (fl + hash01(`${key}:grenze`) * (fh - fl))),
    round: 0,
    until: addDays(world.date, 45),
  };
}

/** Erwarteter Wert eines Angebots pro Saison (für KI und Geschäftsführer) */
export function offerValue(o: Pick<SponsorOffer, 'base' | 'bonuses' | 'termine'>, strategy: 'safe' | 'balanced' | 'bonus' = 'balanced'): number {
  const w = strategy === 'safe' ? 0.25 : strategy === 'bonus' ? 0.85 : 0.55;
  return o.base + o.bonuses.reduce((s, b) => s + b.amount, 0) * w - o.termine * o.base * 0.02;
}
