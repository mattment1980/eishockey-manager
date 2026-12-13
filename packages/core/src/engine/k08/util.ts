/** K-08: kleine gemeinsame Hilfen (Blattdatei ohne Abhängigkeit zu game.ts/play.ts) */
import { K08 } from '../../config/k08.ts';
import type { Side } from '../../base/index.ts';
import type { SK } from './team.ts';

/** Kontext eines Angriffs (für Schuss und Statistik) */
export interface Ctx {
  a: Side; b: Side;
  rebound: boolean; quiet: number; late: boolean; close: boolean;
  helpers: string[];
  shooter?: string; taker?: string; mmGrund?: string;
}

/** Strafe auf der Bank: Restzeit, große Strafe, Spieler */
export interface Box { rem: number; major: boolean; pid: string }

export function ausgang(r: number): string {
  return r >= K08.T_BIG ? 'klar_gewonnen' : r >= 0 ? 'gewonnen' : r >= K08.T_CLEAR ? 'verloren' : 'klar_verloren';
}
const MM_GRUPPEN: Record<string, [string, string]> = { tempo: ['skating', 'agility'], kraft: ['strength', 'bodyChecking'], technik: ['puckHandling', 'passing'], uebersicht: ['hockeyIQ', 'anticipation'] };
/** Worin der Angreifer dem Gegenspieler am deutlichsten überlegen ist (Kommentar nennt den Unterschied) */
export function mmGrund(a: SK, d: SK): string {
  let best = 'tempo', bv = -Infinity;
  for (const g in MM_GRUPPEN) {
    const v = MM_GRUPPEN[g].reduce((s, x) => s + a.v[x] - d.v[x], 0);
    if (v > bv) { bv = v; best = g; }
  }
  return best;
}
export function clutch(p: SK): number {
  return (p.traits.has('bigGame') ? K08.CLUTCH_BIG : 0) + (p.traits.has('leader') ? K08.CLUTCH_LEADER : 0) - (p.traits.has('nervenbuendel') ? K08.CLUTCH_NERV : 0);
}

export function maxBy<T>(xs: T[], f: (x: T) => number): T {
  let best = xs[0], bv = f(best);
  for (let i = 1; i < xs.length; i++) { const v = f(xs[i]); if (v > bv) { bv = v; best = xs[i]; } }
  return best;
}
export const rd = (x: number) => Math.round(x * 100) / 100;
