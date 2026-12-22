/**
 * P-12 K-3: Der Vorstand spürt Serien. Ohne `BOARD_STREAK.EXPECT` kostet jede Niederlage ab der dritten in Folge Vertrauen, je länger die
 * Serie, desto mehr (`streakWear`). Mit EXPECT (E3.46) zählen auch Siegesserien, beides gegen die Erwartung des Spiels.
 * Nur mit P-12; ohne Schalter bleibt die Welt unverändert.
 */
import type { Fixture, World } from '@ehm/schema';
import { BOARD_STREAK } from '../config/board.ts';
import { FANS_T14 } from '../config/events.ts';
import { REL } from '../config/relations.ts';
import { clamp, losingStreak, p12On, playerIndex, updateClub, winStreak } from '../base/index.ts';
import { homeWinChance } from '../lineup/index.ts';
import { streakWear } from '../team/index.ts';

export function boardAfterGames(world: World, fixtures: Fixture[]): World {
  if (!p12On()) return world;
  let w = world;
  for (const f of fixtures) for (const clubId of [f.home, f.away]) {
    const lost = losingStreak(w, clubId);
    const won = BOARD_STREAK.EXPECT ? winStreak(w, clubId, true) : 0;
    const n = Math.max(lost, won);
    if (n < REL.LOSS_STREAK) continue;
    let step = -BOARD_STREAK.TRUST * streakWear(n);
    if (BOARD_STREAK.EXPECT) {
      const home = homeWinChance(w, f.home, f.away, playerIndex(w), FANS_T14.HOME_EDGE);
      const chance = clubId === f.home ? home : 1 - home;
      step = BOARD_STREAK.TRUST * streakWear(n) * 2 * (won ? 1 - chance : -chance);
    }
    w = updateClub(w, clubId, (c) => ({ ...c, boardConfidence: clamp(Math.round((c.boardConfidence + step) * 10) / 10, 0, 100) }));
  }
  return w;
}
