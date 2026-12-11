/**
 * Spiel-Engine: ein Spiel simulieren. Die Engine ist K-08 (`engine/k08/`, Doku `docs/engine-k08.md`, Stellschrauben
 * `config/k08.ts`); gemeinsame Typen für Eingabe und Ergebnis in `engine/types.ts`.
 */
import type { MatchInput, MatchResult } from '../base/engineTypes.ts';
import { simulateK08 } from './k08/index.ts';

export function simulateMatch(input: MatchInput): MatchResult {
  return simulateK08(input);
}
