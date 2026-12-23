/** Stadion: Catering (Eigenbetrieb/Pächter) und Fanshop */
import { type Refused, isOneOf, refuseInput } from '../../base/index.ts';
import { ClubStadiumSchema } from '@ehm/schema';
import { marketingShop } from '../../business/index.ts';
import { outletsMonth } from '../../business/index.ts';
import { cateringLevelOf, kioskLease, kioskWait, vipSpend } from '../../base/index.ts';
import { compOf } from '../../base/index.ts';
import { hash01 } from '../../base/index.ts';
import { businessManager, traitCount } from '../../people/index.ts';
import { STADIUM_TRAITS } from '../../config/stadium.ts';
import type { ActionDef } from './actions.ts';
import { STANDS } from '@ehm/schema';
import type { Club, World } from '@ehm/schema';
import { ST, map } from './constants.ts';
import { placeOf } from './demand.ts';
import type { GameForecast } from './demand.ts';
import { cateringMode } from './prices.ts';

/** Catering eines Heimspiels: Einnahme und Kosten je nach Betriebsmodell */
export function cateringOf(world: World, club: Club, fc: GameForecast, won: boolean | null, action: ActionDef | null): { income: number; costs: number; revenue: number; incident: number; fixed: number; by: Record<string, number> } {
  const cat = club.stadium.catering;
  // Kioske (S-02a): Angebot nur so gut, wie die Hardware es hergibt; Wartezeiten ab der Schwelle der Kiosk-Stufe
  const level = cateringLevelOf(club);
  const lv = ST.LEVEL[level], pr = ST.PRICING[cat.pricing];
  const from = kioskWait(club);
  const wait = fc.fill > from ? 1 - (fc.fill - from) * 1.5 * (level === 'premium' ? 0.5 : 1) : 1;
  const mood = (won ? 1.06 : 1) * (fc.derby ? 1.08 : 1) * (fc.playoffs ? 1.08 : 1) * (action?.spend ?? 1);
  // VIP-Bereich (S-02a): Hospitality – Business-Gäste geben je Stufe mehr aus
  const biz = (0.85 + club.mood.sponsors / 333) * vipSpend(club);
  const spent = map((s) => fc.attendance[s] * ST.SPEND[s] * lv.spend * pr.spend * wait * mood * (s === 'business' ? biz : 1));
  const revenue = STANDS.reduce((t, s) => t + spent[s], 0);
  // Herkunft der Einnahme (Monatsbuch): Kioske und VIP-Bereich, bei Verpachtung dazu die Grundpacht
  const by = { kiosk: spent.standing + spent.seated, vip: spent.business };
  const cap = club.arena.capacity;
  if (cateringMode(club) === 'lease') {
    const base = cap * ST.LEASE_PER_SEAT * lv.lease * kioskLease(club);
    return { income: Math.round(base + revenue * ST.LEASE_SHARE), costs: 0, revenue: Math.round(revenue), incident: 0, fixed: 0, by: { lease: base, kiosk: by.kiosk * ST.LEASE_SHARE, vip: by.vip * ST.LEASE_SHARE } };
  }
  const gm = businessManager(world, club.id);
  const eff = gm ? 1 - (gm.skill - 10) * 0.006 : 1.03;
  const incident = hash01(`catering:${fc.fixtureId}:${world.season}`) < ST.INCIDENT ? Math.round(3000 + hash01(`catering-hoehe:${fc.fixtureId}`) * 6000) : 0;
  const fixed = cap * ST.STAFF_PER_SEAT * lv.staff;
  return { income: Math.round(revenue), costs: Math.round(revenue * lv.cost * eff + fixed + incident), revenue: Math.round(revenue), incident, fixed: Math.round(fixed), by };
}

/** Fanshop eines Monats: Umsatz und Kosten */
export function shopMonth(world: World, club: Club, month: string): { revenue: number; costs: number } {
  const sh = ST.SHOP[club.stadium.shop];
  const comp = compOf(world, club.id);
  const n = world.clubs.filter((c) => c.leagueId === club.leagueId).length || 14;
  const place = comp ? placeOf(world, club.id) : null;
  const success = 1 + (place ? ((n / 2 + 0.5 - place) / n) * 0.3 : 0) + ((club.mood.fans - 50) / 50) * 0.15
    + traitCount(world, club.id, 'medienliebling') * STADIUM_TRAITS.medienliebling.SHOP; // P-12: seine Trikots gehen gut
  const inPlayoffs = !!comp?.series.some((s) => s.stage === 'playoffs' && !s.winner && (s.high === club.id || s.low === club.id));
  const season = (ST.SHOP_MONTH[month.slice(5)] ?? 1) * (inPlayoffs ? 1.25 : 1);
  const gm = businessManager(world, club.id);
  // S-02b: Marketing wirkt auf den Umsatz; Läden in der Stadt und online mit eigenem Anteil (Grundumsatz = Hallen-Shop „normal“)
  const mk = marketingShop(world, club);
  const base = club.fanBase * ST.SHOP_PER_POINT * success * season * (gm ? 1 + (gm.skill - 10) * 0.01 : 1) * (1 + mk);
  const revenue = base * sh.rev;
  const out = outletsMonth(club, base, mk);
  return { revenue: Math.round(revenue) + out.revenue, costs: Math.round(revenue * ST.SHOP_COST + sh.fixed) + out.costs };
}

export const cateringSwitchNow = (world: World, club: Club) => !!world.offseason || club.stadium.games.length === 0;

/** Betriebsmodell wählen (sofort oder zur nächsten Saison) */
export function setCateringMode(world: World, clubId: string, mode: 'own' | 'lease'): World;
export function setCateringMode(world: World, clubId: string, mode: 'own' | 'lease'): World | Refused {
  if (!isOneOf(mode, ClubStadiumSchema.shape.catering.removeDefault().shape.mode.removeDefault().unwrap().options)) return refuseInput(world);
  return {
    ...world,
    clubs: world.clubs.map((c) => {
      if (c.id !== clubId) return c;
      const cat = c.stadium.catering;
      const now = cateringSwitchNow(world, c);
      return { ...c, stadium: { ...c.stadium, catering: now ? { ...cat, mode, nextMode: null } : { ...cat, nextMode: mode === cateringMode(c) ? null : mode } } };
    }),
  };
}

/** Saisonwechsel: Fanbasis wächst mit vollen Hallen, Erfolg, guter Stimmung und Familienaktionen (höchstens ±3) */
