/**
 * Saisonziel aus Anspruch, Geld und Kader (K-22 L34, Matthias 24.12.2026) – eine Formel für das Planziel und das endgültige Ziel, nur die
 * Gewichte unterscheiden sich. Je Verein der Rang in der eigenen Liga nach Anspruch (wandert über etwa zehn Jahre), Spielerbudget und
 * Kaderstärke; nach dem gewichteten Mittel werden die Vereine gereiht. So bleibt die Zahl der Titelkandidaten je Liga gleich.
 */
import type { Club, World } from '@ehm/schema';
import { GOAL_WEIGHTS, type GoalWeights } from '../config/k22.ts';
import { LEAD } from '../config/lead.ts';
import { addNews, goalName, isHuman, k22Plan, myNews, probe } from '../base/index.ts';
import { type Goal, bestRanks, boardGoal, shiftGoal } from './goal.ts';
import { initialClaims } from './trust.ts';

const LEVEL: Goal[] = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
/** Wirtschaftliche Stärke: Spielerbudget des letzten Plans, vor dem ersten Plan der Gehaltsrahmen */
const means = (c: Club) => c.plan?.players ?? c.finances.salaryBudget;

/** Rang je Verein in seiner Liga nach den Gewichten `g` */
export function goalRanks(world: World, clubs: Club[], g: GoalWeights): Map<string, number> {
  const squad = bestRanks(world, clubs);
  if (!k22Plan()) return squad;
  const start = initialClaims(world), out = new Map<string, number>();
  const claim = (c: Club) => c.lead?.claim ?? start.get(c.id) ?? 99;
  for (const id of new Set(clubs.map((c) => c.leagueId))) {
    const mates = clubs.filter((c) => c.leagueId === id);
    const rank = (v: (c: Club) => number) => new Map([...mates].sort((a, b) => v(a) - v(b)).map((c, i) => [c.id, i + 1]));
    const byClaim = rank(claim), byMoney = rank((c) => -means(c));
    const score = (c: Club) => g.CLAIM * byClaim.get(c.id)! + g.MONEY * byMoney.get(c.id)! + g.SQUAD * squad.get(c.id)!;
    [...mates].sort((a, b) => score(a) - score(b) || squad.get(a.id)! - squad.get(b.id)!).forEach((c, i) => out.set(c.id, i + 1));
  }
  return out;
}

/**
 * Endgültige Saisonziele (Abschluss des Monats des Deadline Day): vor allem der Kader, der steht, dazu Anspruch und Geld; plus Zielverschiebung des
 * Managers. Liegt das Ziel unter dem Planziel vom Saisonende, kostet das Vertrauen: Die Kaderplanung hat nicht gehalten, was sie versprach (L35).
 * In einer Sparstufe gilt höchstens das Ziel, das zum Rang der wirklichen Kaderstärke passt, und ein niedrigeres Ziel kostet kein Vertrauen: Der Verein
 * hat selbst gespart (T-14 S8, W3).
 */
export function finalGoals(world: World): World {
  const playing = world.clubs.filter((c) => c.matchplan && c.lead && !c.lead.goalFinal);
  if (!playing.length) return world;
  const ranks = goalRanks(world, world.clubs.filter((c) => c.matchplan), GOAL_WEIGHTS.FINAL);
  const squad = bestRanks(world, world.clubs.filter((c) => c.matchplan));
  const missed = new Map<string, { steps: number; planned: Goal }>(), saving = new Set<string>();
  let out: World = {
    ...world,
    clubs: world.clubs.map((c) => {
      if (!c.matchplan || !c.lead || c.lead.goalFinal) return c;
      const full = boardGoal(c, ranks.get(c.id) ?? 99), real = boardGoal(c, squad.get(c.id) ?? 99);
      const saves = c.lead.stage >= 1, lower = saves && LEVEL.indexOf(real) < LEVEL.indexOf(full), own = lower ? real : full, shift = c.dynasty ? 0 : c.lead.goalShift;
      const planned = c.plan?.season === world.season ? c.plan.announced : undefined;
      const steps = planned && !saves ? Math.max(0, LEVEL.indexOf(planned) - LEVEL.indexOf(own)) : 0;
      if (lower) saving.add(c.id);
      if (steps) missed.set(c.id, { steps, planned: planned! });
      if (planned) probe({ kind: 'trust', club: c.id, option: planned, chosen: steps > 0, value: Math.max(0, c.boardConfidence - steps * LEAD.PLAN_MISS) - c.boardConfidence });
      return {
        ...c, seasonGoal: shiftGoal(own, shift), boardConfidence: Math.max(0, c.boardConfidence - steps * LEAD.PLAN_MISS),
        lead: { ...c.lead, goalFinal: true, ...(shift ? { squadGoal: own } : {}) },
      };
    }),
  };
  // Meldung an den Manager: das endgültige Ziel (E49)
  for (const c of out.clubs) {
    if (!isHuman(c) || !c.lead?.goalFinal || !playing.some((p) => p.id === c.id)) continue;
    const m = missed.get(c.id);
    out = addNews(out, [myNews(out.date, `Der Kader steht: Der Vorstand legt das Saisonziel endgültig fest – ${goalName(out, c.id)}.${m ? ` Geplant war ${goalName(out, c.id, m.planned)}. Die Kaderplanung hat das nicht gehalten, der Vorstand verliert Vertrauen.` : ''}${saving.has(c.id) ? ' Weil der Verein sparen muss, richtet es sich nach dem Kader, der wirklich steht.' : ''}`, 'summer')]);
  }
  return out;
}
