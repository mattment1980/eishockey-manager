/**
 * P-12 b7 Topf der Vereinsführung für bezahlte Mannschaftsmaßnahmen (KI): Anteil am Umsatz nach Vereinstyp (`TEAM_FUND`), nur ohne
 * Eskalation. Ausgegeben ist, was die gebuchten Termine der laufenden Saison gekostet haben – kein Speicherwert.
 */
import type { World } from '@ehm/schema';
import { TEAM_FUND } from '../config/lead.ts';
import { clubOf, moneyScale, revenueOf } from '../base/index.ts';
import { terminDef } from '../effects/index.ts';

/** Grundkosten eines Termins, der aus dem Topf bezahlt wird (P-12-Termine mit Kosten), sonst null */
export function fundCost(id: string): number | null {
  const d = terminDef(id);
  return d && d.only === 'p12' && d.cost ? d.cost : null;
}

/** Was vom Topf in dieser Saison noch frei ist (0 in der Eskalation) */
export function teamFundLeft(world: World, clubId: string): number {
  const club = clubOf(world, clubId);
  if (!club || (club.lead?.stage ?? 0) > 0) return 0;
  const scale = moneyScale(club);
  const from = `${world.season}-07-01`;
  const spent = club.events.done.filter((d) => d.date >= from).reduce((s, d) => s + (fundCost(d.id) ?? 0) * scale, 0);
  // Spezialklinik (P-25) geht aus demselben Topf
  const clinic = club.loadMoney?.season === world.season ? club.loadMoney.clinic : 0;
  return Math.max(0, revenueOf(club) * TEAM_FUND[club.profile] - spent - clinic);
}
