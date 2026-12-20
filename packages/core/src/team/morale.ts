/**
 * P-12 a7 Persönliche Mitte der Moral (R11, `docs/p12-moral-entwurf.md`): wohin die Moral eines Spielers nach jedem Spiel zurückläuft.
 * Berechnet, nicht gespeichert: Charakter, Kabine (Ausreißer zählen mehr), Trainer, Rolle und Eiszeit (gleitender Schnitt; darunter Abzug, deutlich darüber Zuschlag), Heimkabine,
 * Heimweh und Druck von außen (Führungslage × Umfeld, R18; von `flow` als Zahl übergeben, berechnet im Bereich `club`). Stellschrauben `MORALE_MIDDLE` in config/chemistry.ts.
 */
import type { Player, World } from '@ehm/schema';
import { MORALE, MORALE_MIDDLE as M } from '../config/chemistry.ts';
import { clamp, clubOf, lockerMorale, squadOf, staffOfClub } from '../base/index.ts';
import { newImport } from '../people/index.ts';
import { hasTrait } from './pairs.ts';
import { relationOf } from './relations.ts';

const d = (x: number) => (x - 100) / 100;
const hi = (x: number) => Math.max(0, d(x));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Erwartete Eiszeit (Minuten) seiner Rolle */
export const expectedIce = (p: Player) => (p.position === 'G' ? M.EXPECTED_TOI_G : MORALE.EXPECTED_TOI)[p.contract?.role ?? 'depth'] ?? 0;

/** Persönliche Mitte der Moral eines Spielers in seinem Verein (20–90) */
export function moraleMiddle(world: World, p: Player, clubId: string, outside = 0): number {
  const ps = p.psyche;
  let v = M.BASE;
  // Charakter
  for (const [k, w] of Object.entries(M.CHAR)) v += w * d(ps[k as keyof typeof ps]);
  v -= M.EGO * hi(ps.ego);
  // Kabine: die besten und die schlechtesten Beziehungen (Ausreißer zählen mehr als der Schnitt)
  const rel = squadOf(world, clubId).filter((q) => q.id !== p.id).map((q) => relationOf(world, p, q, clubId)).sort((a, b) => b - a);
  const cabin = mean(rel.slice(0, M.BEST_N)) * M.BEST_W + mean(rel.slice(-M.WORST_N)) * M.WORST_W;
  v += cabin * (hasTrait(p, 'einzelgaenger') ? M.LONER : 1);
  // Trainer
  const head = staffOfClub(world, clubId).find((s) => s.role === 'headCoach');
  if (head) v += relationOf(world, p, head, clubId) * M.COACH_W;
  // Rolle und Eiszeit (gleitender Schnitt), Empfindlichkeit nach Charakter
  if (p.iceAvg !== null) {
    const short = expectedIce(p) - MORALE.TOI_GRACE - p.iceAvg;
    if (short > 0) v -= Math.min(M.ICE_MAX, short * M.ICE_PER_MIN) * Math.max(0, 1 + hi(ps.ego) - hi(ps.agreeableness));
    const extra = p.iceAvg - expectedIce(p) - M.ICE_UP_GRACE;
    if (extra > 0) v += Math.min(M.ICE_UP_MAX, extra * M.ICE_UP_PER_MIN);
  }
  // Heimkabine, Heimweh
  const club = clubOf(world, clubId);
  if (club) v += lockerMorale(club);
  if (hasTrait(p, 'heimweh') && newImport(world, p, clubId)) v -= M.HOMESICK;
  // Druck von außen (Führungslage × Umfeld), nach Nervenstärke
  if (outside) v += outside * M.OUTSIDE_W * Math.max(0, 1 - d(ps.composure));
  return clamp(v, M.MIN, M.MAX);
}
