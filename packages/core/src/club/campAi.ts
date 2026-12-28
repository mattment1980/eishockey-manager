/**
 * KI-Sommerlager (T-14 S3 P4, E3.25): KI-Vereine buchen beim Beginn der Phase Trainingslager ein eigenes Lager wie der Manager – gleiche
 * Arten, Werte und Kosten (`campImpact`), Wahl nach Lage (Moral, Ruhe), Saisonziel und Geld. Ohne Camp-Ereignisse (die beantwortet beim
 * Manager er selbst). Schalter `CAMP.AI_ON`.
 */
import type { Club, World } from '@ehm/schema';
import { isHuman, squadOf } from '../base/index.ts';
import { CAMP } from '../config/camp.ts';
import { planFloor } from '../lead/index.ts';
import { calmOf } from '../team/index.ts';
import { campCost, campImpact, plannedCampCost } from '../training/index.ts';

/** Geld fürs Lager (nur ohne Eskalation): was der Finanzplan dafür vorsieht (L60), dazu der Platz im Saisonplan über der Untergrenze, wie bei Kurz-Trainingslagern – ohne die Rücklage für die Saison (L68) */
const room = (club: Club): number => (club.lead && club.lead.stage === 0 ? plannedCampCost(club, club.seasonGoal) + Math.max(0, club.lead.planEnd - planFloor(club.lead) - (club.plan?.season === club.lead.season ? club.plan.money.inSeason ?? 0 : 0)) : 0);

/** Wahl eines KI-Vereins: Art und Dauer */
export function aiCampChoice(world: World, club: Club): { id: string; days: number } {
  const roster = squadOf(world, club.id);
  const morale = roster.length ? roster.reduce((s, p) => s + p.condition.morale, 0) / roster.length : 50;
  const id = morale < CAMP.AI_TEAM_BELOW || calmOf(world, club.id) < CAMP.AI_CALM_BELOW ? 'team'
    : CAMP.AI_NORDIC_GOALS.includes(club.seasonGoal ?? 'survival') ? 'nordic' : 'home';
  for (const days of [CAMP.AI_DAYS_LONG, CAMP.AI_DAYS_SHORT]) if (campCost(id, days, club) <= room(club)) return { id, days };
  return { id: 'home', days: CAMP.AI_DAYS_LONG };
}

/** Alle KI-Vereine mit Kader buchen und absolvieren ihr Sommerlager (nur mit `CAMP.AI_ON`) */
export function aiSummerCamps(world: World): World {
  if (!CAMP.AI_ON) return world;
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan) continue;
    const c = aiCampChoice(w, club);
    w = campImpact(w, club.id, c.id, c.days, false);
  }
  return w;
}
