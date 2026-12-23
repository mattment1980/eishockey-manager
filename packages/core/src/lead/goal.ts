/**
 * P-09 E35, E42: Saisonziel in zwei Stufen aus der bestmöglichen Aufstellung.
 * Vorläufig zur Sommerplanung (nur für den Gehaltsrahmen), endgültig mit dem Abschluss des Monats des Deadline Day (31.08.) –
 * gilt für Sportnote, monatliches Vertrauen, Planungsnote und Aufträge. Rang aus der stärksten Aufstellung, die der Kader hergibt,
 * nicht aus der eingestellten (Manager kann das Ziel nicht über die Aufstellung steuern). Gleich für KI und Manager.
 */
import type { Club, World } from '@ehm/schema';
import { PLAN } from '../config/economy.ts';
import { bestStrength } from '../lineup/index.ts';
import { isHuman } from '../base/index.ts';
import { estimate } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';

const GOAL_TEXT: Record<Goal, string> = { survival: 'Klassenerhalt', prePlayoffs: 'Pre-Playoffs', quarterfinal: 'Viertelfinale', semifinal: 'Halbfinale', title: 'Meisterschaft' };

const ORDER = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
export type Goal = (typeof ORDER)[number];

/** Saisonziel aus dem Rang in der eigenen Liga */
export const goalOfRank = (rank: number): Goal => {
  const R = PLAN.GOAL_RANKS;
  return rank <= R.title ? 'title' : rank <= R.semifinal ? 'semifinal' : rank <= R.quarterfinal ? 'quarterfinal' : rank <= R.prePlayoffs ? 'prePlayoffs' : 'survival';
};

/** Ziel um `shift` Stufen verschoben (Vorstandssitzung des Managers) */
export const shiftGoal = (g: Goal, shift: number): Goal => ORDER[Math.max(0, Math.min(ORDER.length - 1, ORDER.indexOf(g) + shift))];

/** Ränge je Liga aus der bestmöglichen Aufstellung */
export function bestRanks(world: World, clubs: Club[]): Map<string, number> {
  const byLeague = new Map<string, { id: string; s: number }[]>();
  // P-09 E16 (Baustein 5): die eigene Stärke im Ligavergleich schätzt der Cheftrainer
  for (const c of clubs) byLeague.set(c.leagueId, [...(byLeague.get(c.leagueId) ?? []), { id: c.id, s: estimate(world, c.id, 'strength', 'own', bestStrength(world, c.id)) }]);
  const out = new Map<string, number>();
  for (const list of byLeague.values()) list.sort((a, b) => b.s - a.s).forEach((x, i) => out.set(x.id, i + 1));
  return out;
}

/** Endgültige Saisonziele (Abschluss des Monats des Deadline Day): Rang aus dem Kader, der steht, plus Zielverschiebung des Managers */
export function finalGoals(world: World): World {
  const playing = world.clubs.filter((c) => c.matchplan && c.lead && !c.lead.goalFinal);
  if (!playing.length) return world;
  const ranks = bestRanks(world, world.clubs.filter((c) => c.matchplan));
  const out: World = {
    ...world,
    clubs: world.clubs.map((c) => {
      if (!c.matchplan || !c.lead || c.lead.goalFinal) return c;
      const squadGoal = goalOfRank(ranks.get(c.id) ?? 99), shift = c.lead.goalShift;
      return { ...c, seasonGoal: shiftGoal(squadGoal, shift), lead: { ...c.lead, goalFinal: true, ...(shift ? { squadGoal } : {}) } };
    }),
  };
  // Meldung an den Manager: das endgültige Ziel (E49)
  const news = out.clubs.filter((c) => isHuman(c) && c.lead?.goalFinal && playing.some((p) => p.id === c.id))
    .map((c) => myNews(out.date, `Der Kader steht: Der Vorstand legt das Saisonziel endgültig fest – ${GOAL_TEXT[c.seasonGoal ?? 'survival']}.`, 'summer'));
  return addNews(out, news);
}
