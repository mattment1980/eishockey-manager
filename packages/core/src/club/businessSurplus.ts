/**
 * Abfluss während der Saison (S-02b, Matthias 03.12.2026, Gegenstück zur Notbremse W-10): Liegt die Hochrechnung einer KI im Winter deutlich
 * über dem Plan, gibt sie das Mehr gleich aus – ein Teil erweitert den Gehaltsrahmen (Verstärkungen im Winter), der Rest geht als Eigenmittel
 * in die Halle (Bauwünsche wie im Sommer). Stellschrauben `config/business.ts` SURPLUS_SPEND.
 */
import { revenueOf } from '../base/index.ts';
import { policyOf } from '../base/index.ts';
import type { World } from '@ehm/schema';
import { SURPLUS_SPEND as S } from '../config/business.ts';
import { seasonOutlook } from '../finance/index.ts';
import { aiVenueWishes } from './venueAi.ts';
import { orderVenueBuild } from '../arena/index.ts';
import { Rng } from '../base/index.ts';
import { updateClub, clubOf } from '../base/index.ts';
import { p23On } from '../base/index.ts';
import { aiGroundsClub } from './groundsAi.ts';

export function aiSurplusSpend(world: World): World {
  const m = Number(world.date.slice(5, 7));
  if (!S.MONTHS.includes(m)) return world;
  let w = world;
  for (const c0 of world.clubs) {
    if (c0.controller.type !== 'ai' || !c0.matchplan || c0.finances.frozen || c0.finances.restructuring) continue;
    // Maßstab Umsatz (P-06), nicht der Etat
    const rev = revenueOf(c0);
    const excess = seasonOutlook(w, c0) - rev * S.KEEP;
    if (excess < rev * S.FROM) continue;
    // 1. Gehaltsrahmen erweitern (gilt bis Saisonende)
    const raise = Math.round((excess * S.SALARY_SHARE) / 10_000) * 10_000;
    if (raise > 0) w = updateClub(w, c0.id, (c) => ({ ...c, finances: { ...c.finances, salaryBudget: c.finances.salaryBudget + raise } }));
    // 2. Rest als Eigenmittel in die Halle
    let rest = excess - raise;
    if (policyOf(c0).venue !== 'none') {
      const rng = new Rng(`${world.seed}:winterbau:${world.date}:${c0.id}`);
      for (const o of aiVenueWishes(w, clubOf(w, c0.id)!, rng)) {
        if (o.operatorOnly || o.cost > rest) continue;
        const r = orderVenueBuild(w, c0.id, o.key, 'cash');
        if (r.error) continue;
        w = r.world; rest -= o.cost;
      }
    }
    // 3. P-23: Prestige zuletzt, nur aus dem Rest und nie unter die Reserve (V19)
    if (p23On()) w = aiGroundsClub(w, c0.id, rest);
  }
  return w;
}
