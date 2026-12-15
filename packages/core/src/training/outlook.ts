import type { Club, Player, TrainingUnit, World } from '@ehm/schema';
import { addDays, clamp, gameDatesInWeek, isHuman, playerIndex } from '../base/index.ts';
import { COND } from '../config/condition.ts';
import { LOAD } from '../config/load.ts';
import { INTENSITY } from '../config/training.ts';
import { freshDrain, recoveredFreshness } from './condition.ts';
import { physioRecovery } from './conditioning.ts';
import { phaseIntensities, plannedPhase } from './loadPlan.ts';
import { recoveryFactor, weekEffect } from './weekLoad.ts';

/**
 * Vorausschau der Frische (P-25, Konzept F29, F34 b): was die aufgestellten Spieler eines Vereins vor ihren nächsten Spielen an
 * Frische haben werden, wenn wie geplant trainiert und mit der heutigen Aufstellung gespielt wird. Gerechnet mit denselben
 * Funktionen wie das Spiel (Trainingskosten der Woche, Verbrauch nach Eiszeit, Erholung über Nacht), ohne Zufall.
 * Ohne Leistungsdiagnostik sieht der Co-Trainer bis zum Ende der laufenden Woche, mit ihr so viele Wochen wie die Stufe.
 */

/** Stufe der Leistungsdiagnostik eines Vereins (0 = keine) */
export const diagnosticsLevel = (club: Club): number => clamp(Math.round(club.diagnostics ?? 0), 0, LOAD.DIAGNOSTICS_COST.length);

/** Preis der Leistungsdiagnostik je Saison für eine Stufe */
export const diagnosticsCost = (level: number): number => (level >= 1 ? LOAD.DIAGNOSTICS_COST[Math.min(level, LOAD.DIAGNOSTICS_COST.length) - 1] : 0);

/** Wochen, die der Co-Trainer vorausschaut */
export const outlookWeeks = (club: Club): number => Math.max(1, diagnosticsLevel(club));

export interface Outlook {
  /** je aufgestelltem Spieler: niedrigste erwartete Frische vor einem Spiel (ohne Spiel im Blickfeld: am Ende) */
  byPlayer: Record<string, number>;
  /** Mannschaftsschnitt der Aufgestellten vor dem nächsten Spiel (ohne Spiel: am Ende des Blickfelds) */
  next: number;
  /** niedrigster Mannschaftsschnitt vor einem Spiel im Blickfeld */
  low: number;
}

/** Einheiten, mit denen der Verein eine Woche voraussichtlich trainiert: eigener Plan des Managers, sonst die Phase des Saisonplans */
function plannedUnits(world: World, club: Club, monday: string, games: number): TrainingUnit[] {
  if (isHuman(club) && club.training.plan) return club.training.plan;
  return phaseIntensities(plannedPhase(world, club, monday), games).map((intensity) => ({ focus: 'offense' as const, intensity }));
}

/** Vorausschau ab Montag `start` (vor dem Training der Woche) über `weeks` Wochen */
export function freshnessOutlook(world: World, club: Club, start: string, weeks = outlookWeeks(club)): Outlook {
  const plan = club.matchplan;
  const byId = playerIndex(world);
  const ids = plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies.slice(0, 1)] : [];
  const players = ids.map((id) => byId.get(id)).filter((p): p is Player => !!p);
  const fresh = new Map(players.map((p) => [p.id, p.condition.freshness]));
  const low = new Map<string, number>();
  const physio = physioRecovery(world, club);
  const teamAvg = () => (players.length ? players.reduce((s, p) => s + fresh.get(p.id)!, 0) / players.length : 100);
  let next: number | null = null, lowTeam: number | null = null;
  for (let w = 0; w < weeks; w++) {
    const monday = addDays(start, 7 * w);
    const games = new Set(gameDatesInWeek(world, club.id, monday));
    const units = plannedUnits(world, club, monday, games.size);
    const load = units.reduce((s, u) => s + INTENSITY[u.intensity].load, 0);
    const clubFactor = physio * recoveryFactor({ ...club.training, week: { start: monday, units, byCoach: true, individual: [], games: games.size, load } });
    // Trainingskosten der Woche als Block am Wochenbeginn (wie im Spiel)
    for (const p of players) fresh.set(p.id, clamp(fresh.get(p.id)! + weekEffect(p, units, games.size, false).fitness, COND.FITNESS_MIN, 100));
    for (let i = 0; i < 7; i++) {
      const day = addDays(monday, i);
      if (games.has(day)) {
        const avg = teamAvg();
        if (next === null) next = avg;
        lowTeam = lowTeam === null ? avg : Math.min(lowTeam, avg);
        for (const p of players) {
          const f = fresh.get(p.id)!;
          low.set(p.id, Math.min(low.get(p.id) ?? 100, f));
          const minutes = p.position === 'G' ? 60 : p.iceAvg ?? (plan!.defensePairs.some((u) => u.includes(p.id)) ? LOAD.GAME_FULL_D : LOAD.GAME_FULL_F);
          fresh.set(p.id, clamp(f - freshDrain(p, minutes), COND.FITNESS_MIN, 100));
        }
      }
      for (const p of players) fresh.set(p.id, recoveredFreshness(p, fresh.get(p.id)!, clubFactor));
    }
  }
  const end = teamAvg();
  const r1 = (v: number) => Math.round(v * 10) / 10;
  return {
    byPlayer: Object.fromEntries(players.map((p) => [p.id, r1(low.get(p.id) ?? fresh.get(p.id)!)])),
    next: r1(next ?? end),
    low: r1(lowTeam ?? end),
  };
}

/** Eingabe: Stufe der Leistungsdiagnostik (0–3) */
export function setDiagnostics(world: World, clubId: string, level: number): { world: World; error?: string } {
  if (!Number.isInteger(level) || level < 0 || level > LOAD.DIAGNOSTICS_COST.length) return { world, error: 'Unbekannte Stufe.' };
  return { world: { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, diagnostics: level } : c)) } };
}
