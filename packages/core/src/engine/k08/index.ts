/** Engine K-08 (Zweikämpfe, Offensivpunkte, Spieluhr). Aufbau: team.ts (Mannschaft), game.ts (Ablauf), play.ts (Angriff, Schuss), record.ts (Aufzeichnung). */
import type { MatchInput, MatchResult } from '../../base/engineTypes.ts';
import { Game } from './game.ts';

export function simulateK08(input: MatchInput): MatchResult {
  const g = new Game(input);
  g.run();
  return g.rec.result();
}
