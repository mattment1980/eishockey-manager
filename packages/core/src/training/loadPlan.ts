import type { Club, LoadPhase, LoadPlanEntry, TrainingIntensity, World } from '@ehm/schema';
import { LOAD_PHASES } from '@ehm/schema';
import { addDays, compOf, fixturesOfClub, freshOf, gamesInWeek, mondayOf, p25On, playerIndex, squadOf, updateClub } from '../base/index.ts';
import { staffLevel } from '../people/index.ts';
import { LOAD, PHASE_INTENSITIES } from '../config/load.ts';
import { COACH_INTENSITIES } from '../config/training.ts';

/**
 * Belastungsphasen und Saisonplan (P-25, Konzept F6, F23, F29): Jede Woche hat eine Phase – Aufbau, Halten, Zuspitzen oder Erholen.
 * Die Phase legt nur die Intensität der Einheiten fest (mit Rücksicht auf die Spiele der Woche); Schwerpunkte bleiben getrennt.
 * Der Saisonplan ist eine Liste „ab Montag gilt Phase“. Der Co-Trainer schlägt ihn vor, der Manager kann ihn ändern.
 * Ist die Mannschaft zu müde, setzt der Co-Trainer die Woche sichtbar eine Phase sanfter (Bremse); der Manager kann das zurücknehmen.
 */

export const LOAD_PHASE_LABEL: Record<LoadPhase, string> = { build: 'Aufbau', hold: 'Halten', peak: 'Zuspitzen', recover: 'Erholen' };

/** Eine Phase sanfter: was die Bremse des Co-Trainers aus einer Phase macht */
const SOFTER: Partial<Record<LoadPhase, LoadPhase>> = { build: 'hold', hold: 'peak' };

/** Intensitäten des Co-Trainers für eine Phase und die Zahl der Spiele der Woche */
export const phaseIntensities = (phase: LoadPhase, games: number): TrainingIntensity[] =>
  (phase === 'hold' ? COACH_INTENSITIES : PHASE_INTENSITIES[phase])[Math.min(3, games)];

/**
 * Saisonplan des Co-Trainers für die laufende Saison eines Vereins, aus dem Spielplan: Vorbereitung Aufbau, Saison Halten,
 * vor den Playoffs Zuspitzen, in den Playoffs Halten. Ein guter Co-Trainer nutzt dazu spielfreie Wochen der Saison zum Aufbau,
 * ein schwacher bleibt bei der Schablone. Ohne Spielplan (Sommer vor dem Saisonwechsel): leer.
 */
export function coachLoadPlan(world: World, clubId: string): LoadPlanEntry[] {
  const mine = fixturesOfClub(world, clubId);
  const regular = (compOf(world, clubId)?.fixtures ?? []).filter((f) => f.stage === 'regular');
  if (!mine.length || !regular.length) return [];
  const first = mondayOf(mine.reduce((m, f) => (f.date < m ? f.date : m), mine[0].date));
  const playoffs = addDays(mondayOf(regular.reduce((m, f) => (f.date > m ? f.date : m), regular[0].date)), 7);
  const peak = addDays(playoffs, -7 * LOAD.PEAK_WEEKS);
  const plan: LoadPlanEntry[] = [{ from: addDays(first, -7 * LOAD.PREP_WEEKS), phase: 'build' }, { from: first, phase: 'hold' }];
  if (staffLevel(world, clubId, 'assistantCoach') >= LOAD.PLAN_GOOD_FROM) {
    // spielfreie Wochen zwischen Saisonstart und Zuspitzen: eine Woche Aufbau
    for (let d = addDays(first, 7); d < peak; d = addDays(d, 7)) {
      if (gamesInWeek(world, clubId, d) > 0) continue;
      plan.push({ from: d, phase: 'build' });
      if (addDays(d, 7) < peak && gamesInWeek(world, clubId, addDays(d, 7)) > 0) plan.push({ from: addDays(d, 7), phase: 'hold' });
    }
  }
  if (peak > first) plan.push({ from: peak, phase: 'peak' });
  plan.push({ from: playoffs, phase: 'hold' });
  return plan;
}

/** Geltender Saisonplan eines Vereins: der des Managers für diese Saison, sonst der Vorschlag des Co-Trainers */
export function loadPlanOf(world: World, club: Club): { entries: LoadPlanEntry[]; byCoach: boolean } {
  const own = club.training.loadPlan;
  if (own && own.season === world.season) return { entries: own.entries, byCoach: false };
  return { entries: coachLoadPlan(world, club.id), byCoach: true };
}

/** Phase einer Woche (Montag `start`) nach dem Saisonplan: der letzte Abschnitt, der bis zu diesem Montag beginnt; davor Halten */
export function plannedPhase(world: World, club: Club, start: string): LoadPhase {
  let phase: LoadPhase = 'hold', from = '';
  for (const e of loadPlanOf(world, club).entries) if (e.from <= start && e.from >= from) { phase = e.phase; from = e.from; }
  return phase;
}

/** Mittlere Frische der aufgestellten Spieler (ohne Aufstellung: des Kaders) */
function lineupFreshness(world: World, club: Club): number {
  const plan = club.matchplan;
  const byId = playerIndex(world);
  const ids = plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies.slice(0, 1)] : [];
  const ps = ids.map((id) => byId.get(id)).filter((p) => !!p);
  const group = ps.length ? ps : squadOf(world, club.id);
  return group.length ? group.reduce((s, p) => s + freshOf(p!.condition), 0) / group.length : 100;
}

/**
 * Phase, die in der Woche tatsächlich trainiert wird: die geplante, oder – wenn die aufgestellten Spieler zu müde sind – eine
 * Phase sanfter (`braked`). Hat der Manager die Bremse für diese Woche zurückgenommen, gilt die geplante.
 */
export function weekPhase(world: World, club: Club, start: string): { phase: LoadPhase; braked?: { from: LoadPhase; to: LoadPhase } } {
  const planned = plannedPhase(world, club, start);
  const softer = SOFTER[planned], below = LOAD.BRAKE[planned];
  if (!softer || below === undefined || club.training.brakeOff === start || lineupFreshness(world, club) >= below) return { phase: planned };
  return { phase: softer, braked: { from: planned, to: softer } };
}

/** Eingabe: Saisonplan des Managers für die laufende Saison (Grenzen rasten auf Montage, je Montag ein Abschnitt) */
export function setLoadPlan(world: World, clubId: string, entries: LoadPlanEntry[]): { world: World; error?: string } {
  if (!p25On()) return { world, error: 'Der Saisonplan ist noch nicht verfügbar.' };
  if (!Array.isArray(entries) || entries.some((e) => !e || typeof e.from !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.from) || !LOAD_PHASES.includes(e.phase))) return { world, error: 'Ungültiger Saisonplan.' };
  const byMonday = new Map<string, LoadPhase>();
  for (const e of entries) byMonday.set(mondayOf(e.from), e.phase);
  const clean = [...byMonday].sort(([a], [b]) => (a < b ? -1 : 1)).map(([from, phase]) => ({ from, phase }));
  return { world: updateClub(world, clubId, (c) => ({ ...c, training: { ...c.training, loadPlan: { season: world.season, entries: clean } } })) };
}

/** Eingabe: Saisonplan wieder dem Co-Trainer überlassen */
export function resetLoadPlanToCoach(world: World, clubId: string): World {
  return updateClub(world, clubId, (c) => { const { loadPlan: _drop, ...training } = c.training; return { ...c, training }; });
}

/** Eingabe: Bremse des Co-Trainers für die Woche `start` zurücknehmen (`off`) oder wieder zulassen */
export function setBrake(world: World, clubId: string, start: string, off: boolean): World {
  return updateClub(world, clubId, (c) => {
    const { brakeOff: _drop, ...training } = c.training;
    return { ...c, training: off ? { ...training, brakeOff: mondayOf(start) } : training };
  });
}
