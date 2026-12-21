/**
 * P-12 K-3: Der Vorstand spürt Pleitenserien – nach jedem Spieltag verliert ein Verein ab der dritten Niederlage in Folge Vertrauen,
 * je länger die Serie, desto mehr (`streakWear`). Nur mit P-12; ohne Schalter bleibt die Welt unverändert.
 */
import type { Fixture, World } from '@ehm/schema';
import { BOARD_STREAK } from '../config/board.ts';
import { REL } from '../config/relations.ts';
import { losingStreak, p12On, updateClub } from '../base/index.ts';
import { streakWear } from '../team/index.ts';

export function boardAfterGames(world: World, fixtures: Fixture[]): World {
  if (!p12On()) return world;
  let w = world;
  for (const f of fixtures) for (const clubId of [f.home, f.away]) {
    const n = losingStreak(w, clubId);
    if (n < REL.LOSS_STREAK) continue;
    const loss = BOARD_STREAK.TRUST * streakWear(n);
    w = updateClub(w, clubId, (c) => ({ ...c, boardConfidence: Math.max(0, Math.round((c.boardConfidence - loss) * 10) / 10) }));
  }
  return w;
}
