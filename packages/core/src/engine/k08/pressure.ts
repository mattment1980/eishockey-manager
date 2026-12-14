/** Bedrängnis im Abschluss: Faktor auf die Torchance aus dem Duell deckender Verteidiger gegen Schütze. (T-12 B21) */
import { B21_SWITCH, PRESS } from '../../config/pressure.ts';
import { K08_COVER } from '../../config/k08.ts';
import { w, type SK } from './team.ts';

/** Schalter des Prototyps (Standard aus) */
export function pressureOn(): boolean {
  return B21_SWITCH.pressure;
}

/**
 * Faktor auf die Torchance (1 = keine Wirkung), Form nach `PRESS.FORM`. Verteidiger = Deckender des Schützen nach `K08_COVER`;
 * schießt ein Verteidiger von der Linie, ist das der gegnerische Flügel, der dort stört. Gleich gute Spieler → Faktor 1.
 */
export function pressure(shooter: SK, ud: SK[]): number {
  const def = ud[K08_COVER[shooter.pos]];
  const x = PRESS.K * (w(def, PRESS.DEF_W) - w(shooter, PRESS.ATT_W)) / 20;
  return PRESS.FORM === 'logistic' ? 2 / (1 + Math.exp(x)) : Math.exp(-x);
}
