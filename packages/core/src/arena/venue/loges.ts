/**
 * Logen als Saisonmiete (S-02a, Entscheidung Matthias 03.12.2026): Logen werden für die ganze Saison an Firmen vermietet,
 * nicht als Einzeltickets. Miete je Loge nach Ligaebene × Ansehen bei Sponsoren; vermietet wird ein Anteil nach Ansehen
 * und Treue der Business-Fans. Stellschrauben `ROOMS.LOGE_*` in config/venue.ts.
 */
import type { Club, World } from '@ehm/schema';
import { ROOMS } from '../../config/venue.ts';
import { MARKET_VALUE } from '../../config/economy.ts';
import { marketValue } from '../../marketing/marketValue.ts';
import { levelOfClub } from '../../base/leagues.ts';
import { clamp } from '../../base/rng.ts';

export interface LogeIncome { loges: number; rented: number; perLoge: number; total: number }

export function logeIncome(world: World, club: Club): LogeIncome {
  const loges = club.venue?.blocks.reduce((t, b) => t + b.loges, 0) ?? 0;
  if (!loges) return { loges: 0, rented: 0, perLoge: 0, total: 0 };
  const level = levelOfClub(world, club.id);
  const base = MARKET_VALUE.LEAGUE_BASE[level] ?? MARKET_VALUE.LEAGUE_BASE[3];
  const ratio = clamp(marketValue(world, club).total / Math.max(1, base), ROOMS.LOGE_MV[0], ROOMS.LOGE_MV[1]);
  const perLoge = Math.round(((ROOMS.LOGE_RENT[level] ?? ROOMS.LOGE_RENT[3]) * ratio) / 500) * 500;
  const loyalty = club.fans?.business.loyalty ?? 50;
  const share = clamp(ROOMS.LOGE_BASE + ROOMS.LOGE_MV_SHARE * (ratio - 1) + (loyalty - 50) / ROOMS.LOGE_LOYALTY, ROOMS.LOGE_RANGE[0], ROOMS.LOGE_RANGE[1]);
  const rented = Math.round(loges * share);
  return { loges, rented, perLoge, total: rented * perLoge };
}
