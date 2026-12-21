/**
 * P-12 K-3: Der Vorstand spürt Pleitenserien – nach jedem Spieltag verliert ein Verein ab der dritten Niederlage in Folge Vertrauen,
 * je länger die Serie, desto mehr (`streakWear`). Nur mit P-12; ohne Schalter bleibt die Welt unverändert.
 */
import type { Fixture, World } from '@ehm/schema';
import { BOARD_STREAK, BOARD_T14, boardSnapOn } from '../config/board.ts';
import { REL } from '../config/relations.ts';
import { losingStreak, regLosingStreak, p12On, updateClub } from '../base/index.ts';
import { streakWear } from '../team/index.ts';

export function boardAfterGames(world: World, fixtures: Fixture[]): World {
  if (!p12On()) return world;
  let w = world;
  // T-14 E3.43 (A, B): nur reguläre Niederlagen zählen; der Abzug wird Teil des Zwischenstands
  const t14 = boardSnapOn();
  for (const f of fixtures) for (const clubId of [f.home, f.away]) {
    const n = t14 && BOARD_T14.STREAK_REG_ONLY ? regLosingStreak(w, clubId) : losingStreak(w, clubId);
    if (n < REL.LOSS_STREAK) continue;
    const loss = BOARD_STREAK.TRUST * streakWear(n);
    w = updateClub(w, clubId, (c) => {
      const conf = Math.max(0, Math.round((c.boardConfidence - loss) * 10) / 10);
      return { ...c, boardConfidence: conf, ...(t14 && BOARD_T14.STREAK_SNAP ? { boardSnap: c.boardSnap - (c.boardConfidence - conf) } : {}) };
    });
  }
  return w;
}
