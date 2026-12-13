/**
 * Lagebild „Ruhe im Verein“ (P-12 b2, R18). Stellschrauben `config/calm.ts`.
 */
import type { Club, ClubProfile, World } from '@ehm/schema';
import { CALM } from '../config/calm.ts';
import { clamp, clubOf, hash01 } from '../base/index.ts';
import { cabinMood } from '../lineup/index.ts';
import { hasPatron } from '../lead/index.ts';

/** Umfeldfaktor eines Vereins: Wert des Vereinstyps plus fester Zufall aus der Kennung (zieht keine Zufallszahl, Weltaufbau bleibt gleich) */
export function rollEnvironment(profile: ClubProfile, clubId: string): number {
  return Math.round((CALM.ENV[profile] + (hash01(`${clubId}:umfeld`) * 2 - 1) * CALM.ENV_SPREAD) * 100) / 100;
}

/** Führungslage (R18), −100 … +100: Vorstandsvertrauen, Fanstimmung, Finanzen (Eskalationsstufe), Mäzen-Stimmung (nur mit Mäzen) */
export function leadershipMood(club: Club): number {
  const part = (v: number, mid: number) => clamp((v - mid) * CALM.SCALE, -100, 100);
  const parts: [number, number][] = [
    [CALM.W.board, part(club.boardConfidence, CALM.MID.board)],
    [CALM.W.fans, part(club.mood.fans, CALM.MID.fans)],
    [CALM.W.finance, CALM.FINANCE[club.lead?.stage ?? 0] ?? 0],
  ];
  if (hasPatron(club)) parts.push([CALM.W.backer, part(club.backer.mood, CALM.MID.backer)]);
  const tot = parts.reduce((s, [w]) => s + w, 0);
  return tot ? parts.reduce((s, [w, v]) => s + w * v, 0) / tot : 0;
}

/** Druck von außen auf die persönliche Mitte der Moral (R18): nur Führungslage × Umfeld, die Kabine steckt schon in den Beziehungen */
export function outsidePressure(club: Club): number {
  return leadershipMood(club) * club.environment;
}

/** Druck von außen je beteiligtem Verein eines Spieltags (für die Moral nach den Spielen; nur mit P-12 aufrufen) */
export function outsidePressures(world: World, fixtures: { home: string; away: string }[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const f of fixtures) for (const id of [f.home, f.away]) {
    const c = clubOf(world, id);
    if (c && !out.has(id)) out.set(id, outsidePressure(c));
  }
  return out;
}

/** Lagebild „Ruhe im Verein“ (R18), −100 … +100: (Kabinenstimmung + Führungslage) × Umfeldfaktor */
export function calmOf(world: World, clubId: string): number {
  const club = clubOf(world, clubId);
  if (!club) return 0;
  return clamp((cabinMood(world, clubId) + leadershipMood(club)) * club.environment, -100, 100);
}

