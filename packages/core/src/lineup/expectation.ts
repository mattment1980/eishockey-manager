/** Erwartung eines Spiels: Siegchance des Heimteams aus der Mannschaftsstärke beider Aufstellungen (Fans R23/E3.42, Vorstand E3.46) */
import type { Player, World } from '@ehm/schema';
import { clubOf } from '../base/index.ts';
import { EVT } from '../config/events.ts';
import { teamStrength } from './lineup.ts';

export function homeWinChance(world: World, home: string, away: string, byId: Map<string, Player>, edge = 0): number {
  const s = (id: string) => { const plan = clubOf(world, id)?.matchplan; return plan ? teamStrength(plan, byId) : 100; };
  return 1 / (1 + Math.exp(-(s(home) - s(away) + edge) / EVT.EXPECT_SCALE));
}
