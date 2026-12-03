/**
 * KI-Vereine (S-02b): Entscheidungen zum Betrieb zu Saisonbeginn – Grundstufen nach Vereinstyp, angepasst an die Kasse
 * (Minus/Sanierung → sparsam, Überschuss → Vertrieb, Marketing, Fanbetreuung eine Stufe höher, Läden nach Fanbasis).
 */
import type { BizLevel, Club, ClubBusiness, World } from '@ehm/schema';
import { AI_BUSINESS as A } from '../config/business.ts';
import { cityClassOf } from '../stadium/catchment.ts';
import { bizOf } from './effects.ts';

const UP: Record<BizLevel, BizLevel> = { low: 'normal', normal: 'high', high: 'high' };

export type MoneyState = 'minus' | 'normal' | 'surplus';

/** Betrieb, den die KI für die neue Saison wählt */
export function aiBusinessChoice(club: Club, state: MoneyState): ClubBusiness {
  const p = A.PROFILE[club.profile] ?? A.PROFILE.patron;
  const b = bizOf(club);
  const L = (k: string) => p[k] as BizLevel;
  let next: ClubBusiness = {
    ...b,
    office: { sales: L('sales'), marketing: L('marketing'), fans: L('fans'), admin: L('admin') },
    media: p.media as ClubBusiness['media'],
    shops: { city: p.city as ClubBusiness['shops']['city'], online: p.online as ClubBusiness['shops']['online'] },
    security: L('security'),
    travel: L('travel'),
    equipment: p.equipment as ClubBusiness['equipment'],
  };
  // Läden nur bei passender Fanbasis
  const cc = cityClassOf(club);
  if (club.fanBase < A.CITY_FANS) next = { ...next, shops: { ...next.shops, city: 'none' } };
  if (state === 'minus') {
    return { ...next, office: { sales: 'low', marketing: 'low', fans: 'low', admin: 'normal' }, media: 'none', shops: { city: 'none', online: 'basic' }, travel: 'low', equipment: 'standard' };
  }
  if (state === 'surplus') {
    next = { ...next, office: { ...next.office, sales: UP[next.office.sales], marketing: UP[next.office.marketing], fans: UP[next.office.fans] } };
    if (club.fanBase >= A.CITY_FANS) next = { ...next, shops: { ...next.shops, city: club.fanBase >= A.FLAGSHIP_FANS && (cc === 'A' || cc === 'B') ? 'flagship' : 'small' } };
  }
  return next;
}

/** Alle KI-Vereine einer Welt (Weltaufbau, Tests) */
export const aiBusinessAll = (world: World): World => ({ ...world, clubs: world.clubs.map((c) => (c.controller.type === 'ai' ? { ...c, business: aiBusinessChoice(c, 'normal') } : c)) });
