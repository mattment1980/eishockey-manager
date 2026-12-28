/**
 * Anträge der laufenden Saison abrechnen (O-108): Kommt der Spieler nicht, für den die Vereinsführung Geld freigegeben hat, ist es wieder frei.
 */
import type { World } from '@ehm/schema';
import { clubOf, contractedTo, playerIndex, updateClub } from '../base/index.ts';

/** Anträge streichen, deren Angebot nicht mehr läuft und auch nicht angenommen wurde: Summe und erwarteter Kontostand stehen danach wie vor dem Antrag */
export function settleRequests(world: World, clubId: string): World {
  const asked = clubOf(world, clubId)?.lead?.asked;
  if (!asked?.length) return world;
  const byId = playerIndex(world);
  const alive = new Set(world.market.offers.filter((o) => o.clubId === clubId && (o.status === 'open' || o.status === 'accepted')).map((o) => o.playerId));
  const gone = asked.filter((x) => !alive.has(x.p) && !(byId.has(x.p) && contractedTo(byId.get(x.p)!, clubId)));
  if (!gone.length) return world;
  const sum = gone.reduce((t, x) => t + x.cost, 0);
  return updateClub(world, clubId, (c) => ({
    ...c, lead: { ...c.lead!, requests: c.lead!.requests - sum, approved: c.lead!.approved - sum, planEnd: c.lead!.planEnd + sum, asked: asked.filter((x) => !gone.includes(x)) },
  }));
}
