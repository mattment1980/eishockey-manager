/** Bedrängnis im Abschluss: Faktor auf die Torchance aus dem Duell deckender Verteidiger gegen Schütze (T-12 B21, P-26) */
import { K08_COVER } from '../../config/k08.ts';
import type { SK } from './team.ts';
import { DUELS } from '../../config/duels.ts';
import { eff } from './duel.ts';

/**
 * Faktor auf die Torchance (1 = keine Wirkung). Verteidiger = Deckender des Schützen nach `K08_COVER`; schießt ein Verteidiger
 * von der Linie, ist das der gegnerische Flügel, der dort stört. Gleich gute Spieler → Faktor 1. `ud` hat immer 5 Einträge
 * (Unterzahl über die Formation, Verlängerung aufgefüllt).
 */
export function pressure(shooter: SK, ud: SK[], passer: SK | null = null): number {
  const def = ud[K08_COVER[shooter.pos]];
  // Spalten `press.def` gegen `press.att`, im Maßstab der Torchance `DUELS.K_G` (P-29 E5); nach einer Pass-Szene zählt der Passgeber mit (T-14 E2.10)
  const att = passer ? (1 - DUELS.PASS_OPEN) * eff(shooter, 'press.att') + DUELS.PASS_OPEN * eff(passer, 'press.pass') : eff(shooter, 'press.att');
  return Math.exp(-DUELS.K_G * (eff(def, 'press.def') - att) / 20);
}
