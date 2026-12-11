/**
 * Leistung einer Saison (S-23, Z-3): Notenschnitt gegenüber dem Ligaschnitt bzw. – in Ligen ohne Noten – Leistung gegenüber der
 * Erwartung an die Rolle. Blattdatei (nur Liga-Helfer), genutzt von der Saisonbewertung (`development.ts`) und den Exit-Gesprächen.
 */
import type { World, Player, Competition } from '@ehm/schema';
import { compOf, humanComp } from '../base/leagues.ts';
import { seasonClubOf } from '../base/loanStats.ts';
import { isDefenseman } from '../base/positions.ts';
import { DEV } from '../config/development.ts';

/** Erwartete Punkte je Spiel nach Rolle (Feldspieler; Verteidiger × 0,6) */
export const EXPECTED_PPG: Record<string, number> = { star: 0.85, top: 0.6, regular: 0.35, depth: 0.15, prospect: 0.15 };

const statsOf = (comp: Competition | null | undefined, id: string) => {
  const r = comp?.stats.regular[id], po = comp?.stats.post[id];
  return { r, po };
};

/** Wettbewerb, in dem ein Spieler die Saison gespielt hat */
const compOfPlayer = (world: World, p: Player) => (p.contract ? compOf(world, seasonClubOf(world, p)!) : humanComp(world));

/** Leistung gegenüber der Erwartung an die Rolle (1 = wie erwartet); zu wenige Spiele → 1 */
export function rolePerf(world: World, p: Player): number {
  const { r, po } = statsOf(compOfPlayer(world, p), p.id);
  const gp = (r?.gp ?? 0) + (po?.gp ?? 0);
  if (p.position === 'G') {
    const sa = (r?.sa ?? 0) + (po?.sa ?? 0), ga = (r?.ga ?? 0) + (po?.ga ?? 0);
    const svp = sa > 0 ? (sa - ga) / sa : null;
    return svp !== null && (r?.gs ?? 0) >= 8 ? 1 + (svp - 0.9) * 25 : 1;
  }
  const points = (r?.g ?? 0) + (po?.g ?? 0) + (r?.a ?? 0) + (po?.a ?? 0);
  const role = p.contract?.role ?? 'regular';
  return gp >= 15 ? (points / gp) / (EXPECTED_PPG[role] * (isDefenseman(p) ? 0.6 : 1)) : 1;
}

const leagueMean = new WeakMap<Competition, number | null>();

/** Notenschnitt aller benoteten Spiele einer Liga (null = keine Noten) */
export function leagueGradeMean(comp: Competition): number | null {
  if (leagueMean.has(comp)) return leagueMean.get(comp)!;
  let sum = 0, n = 0;
  for (const part of [comp.stats.regular, comp.stats.post]) for (const s of Object.values(part)) { sum += s.gr ?? 0; n += s.gn ?? 0; }
  const v = n ? sum / n / 2 : null;
  leagueMean.set(comp, v);
  return v;
}

export interface SeasonScore {
  /** Leistungswert (positiv = besser als der Schnitt), 0 = neutral */
  score: number;
  /** Notenschnitt (null = zu wenige Noten) */
  grade: number | null;
  /** benotete Spiele */
  games: number;
}

/** Leistungswert der Saison: Noten, sonst Statistik gegenüber der Rolle */
export function seasonScore(world: World, p: Player): SeasonScore {
  const comp = compOfPlayer(world, p);
  if (!comp) return { score: 0, grade: null, games: 0 };
  const { r, po } = statsOf(comp, p.id);
  const games = (r?.gn ?? 0) + (po?.gn ?? 0);
  const mean = leagueGradeMean(comp);
  const max = DEV.GRADE_SCORE_MAX;
  const cl = (x: number) => Math.max(-max, Math.min(max, x));
  if (mean !== null) {
    if (games < DEV.GRADE_MIN_GAMES) return { score: 0, grade: games ? ((r?.gr ?? 0) + (po?.gr ?? 0)) / games / 2 : null, games };
    const grade = ((r?.gr ?? 0) + (po?.gr ?? 0)) / games / 2;
    return { score: cl((mean - grade) / DEV.GRADE_SPREAD), grade: Math.round(grade * 100) / 100, games };
  }
  const gp = (r?.gp ?? 0) + (po?.gp ?? 0);
  if (gp < DEV.GRADE_MIN_GAMES) return { score: 0, grade: null, games: 0 };
  return { score: cl((rolePerf(world, p) - 1) * DEV.PERF_SCORE), grade: null, games: 0 };
}
