/** Geschäftsführer und Sponsorenmanager eines Vereins (Blattdatei, X-11) */
import type { World } from '@ehm/schema';
import { toDisplay } from '../base/ratings.ts';
import { SPONSOR_WORK } from '../config/sponsors.ts';
import { contractedTo } from '../base/update.ts';

/** Geschäftsführer des Vereins (Vermarktung 1–20) oder null */
export function businessManager(world: World, clubId: string) {
  const gm = world.staff.find((s) => contractedTo(s, clubId) && s.role === 'manager');
  return gm ? { staff: gm, skill: toDisplay(gm.ratings.business) } : null;
}

/** Sponsorenmanager des Vereins (Vermarktung 1–20) oder null */
export function sponsorManager(world: World, clubId: string) {
  const s = world.staff.find((x) => contractedTo(x, clubId) && x.role === 'sponsorManager');
  return s ? { staff: s, skill: toDisplay(s.ratings.business) } : null;
}

/** Faktor „Sponsorenarbeit“ im Marktwert (ohne Sponsorenmanager unter 1) */
export function sponsorWork(world: World, clubId: string): number {
  const s = sponsorManager(world, clubId);
  return s ? 1 + (s.skill - SPONSOR_WORK.PIVOT) * SPONSOR_WORK.PER_POINT : SPONSOR_WORK.NONE;
}

