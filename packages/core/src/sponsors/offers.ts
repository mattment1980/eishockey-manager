/** Sponsoring: Werte und Angebote */
import { addDays, hash01 } from '../calendar.ts';
import { toDisplay } from '../ratings.ts';
import { clamp } from '../rng.ts';
import type { Club, SponsorBonus, SponsorOffer, SponsorSlot, SponsorType, World } from '@ehm/schema';
import { SLOT, TYPE, k1, uniqueName } from './catalog.ts';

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

/** Wie attraktiv ist der Verein für Partner? (~0,7–1,3) */
export function attractiveness(world: World, club: Club): number {
  const fill = club.finances.attendance.length ? club.finances.attendance.reduce((a, b) => a + b, 0) / club.finances.attendance.length / club.arena.capacity : 0.75;
  const arch = world.archive.filter((a) => a.leagueId === club.leagueId).at(-1);
  const lastPlace = arch?.finalStandings ? arch.finalStandings.indexOf(club.id) + 1 : 7;
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length || 14;
  return clamp(0.85 + ((club.mood.sponsors - 50) / 50) * 0.12 + ((club.mood.fans - 50) / 50) * 0.06 + ((n / 2 - lastPlace) / n) * 0.2 + (fill - 0.75) * 0.3 + club.fanBase / 1000, 0.7, 1.3);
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
  const v = club.finances.sponsorIncome * SLOT[slot].share * attractiveness(world, club) * TYPE[t].pay * value * (0.9 + hash01(`${key}:wert`) * 0.2);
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
