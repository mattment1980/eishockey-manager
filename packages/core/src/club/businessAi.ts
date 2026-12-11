/**
 * KI-Vereine (S-02b): Entscheidungen zum Betrieb zu Saisonbeginn – Grundstufen nach Vereinstyp, angepasst an die Kasse
 * (Minus/Sanierung → sparsam, Überschuss → Vertrieb, Marketing, Fanbetreuung eine Stufe höher, Läden nach Fanbasis).
 */
import type { BizLevel, Club, ClubBusiness, World } from '@ehm/schema';
import { AI_BUSINESS as A } from '../config/business.ts';
import { bizOf } from '../business/effects.ts';
import { policyOf } from '../base/policy.ts';
import { cityClassOf } from '../business/geo.ts';

const UP: Record<BizLevel, BizLevel> = { low: 'normal', normal: 'high', high: 'high' };

export type MoneyState = 'minus' | 'normal' | 'surplus';

/** Betrieb, den die KI für die neue Saison wählt */
export function aiBusinessChoice(club: Club, state: MoneyState): ClubBusiness {
  const next = aiChoice(club, state);
  // Strategie „Geschäftsstelle auf dem Minimum“ (Simulationsumgebung): Reisen, Ausrüstung und Sicherheit bleiben, wie die KI sie wählt
  if (policyOf(club).office !== 'min') return next;
  return { ...next, office: { sales: 'low', marketing: 'low', fans: 'low', admin: 'low' }, media: 'none', shops: { city: 'none', online: 'none' } };
}

function aiChoice(club: Club, state: MoneyState): ClubBusiness {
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
    // Sparen nur, wo es keine Einnahmen kostet (Langzeit-Test 03.12.2026: Sparen an Vertrieb und Fanbetreuung führte in eine Abwärtsspirale);
    // Marketing sparsam wie bisher die Investitionsstufe, Sicherheit und Verwaltung nicht unter normal (Strafen)
    const keep = (l: BizLevel): BizLevel => (l === 'low' ? 'normal' : l);
    return {
      ...next, office: { sales: keep(next.office.sales), marketing: 'low', fans: keep(next.office.fans), admin: keep(next.office.admin) }, media: 'none',
      // Reisen und Ausrüstung nicht kürzen: schwächt die Mannschaft und damit wieder die Einnahmen (Langzeit-Test 03.12.2026)
      shops: { city: 'none', online: 'basic' }, security: keep(next.security), travel: keep(next.travel), equipment: next.equipment === 'top' ? 'good' : next.equipment,
    };
  }
  if (state === 'surplus') {
    next = { ...next, office: { ...next.office, sales: UP[next.office.sales], marketing: UP[next.office.marketing], fans: UP[next.office.fans] } };
    if (club.fanBase >= A.CITY_FANS) next = { ...next, shops: { ...next.shops, city: club.fanBase >= A.FLAGSHIP_FANS && (cc === 'A' || cc === 'B') ? 'flagship' : 'small' } };
  }
  return next;
}

/** Alle KI-Vereine einer Welt (Weltaufbau, Tests) */
export const aiBusinessAll = (world: World): World => ({ ...world, clubs: world.clubs.map((c) => (c.controller.type === 'ai' ? { ...c, business: aiBusinessChoice(c, 'normal') } : c)) });
