/**
 * P-12 b7 Trainerwechsel der KI (Matthias 14.12.2026): Der Vorstand entlässt den Cheftrainer nur in einer echten Krise – Vertrauen unter
 * seiner Geduld, Niederlagenserie, dazu Unruhe oder deutlich hinter dem Saisonziel – und nur, wenn auf dem Markt ein Nachfolger derselben
 * Klasse zu haben ist und bezahlt werden kann (Gehaltsfaktor als Trainerschleuder, Abfindung). Stellschrauben `COACH_FIRE`.
 */
import type { Staff, World } from '@ehm/schema';
import { COACH_FIRE } from '../config/board.ts';
import { COACH_CHANGE } from '../config/market.ts';
import { PLAN } from '../config/economy.ts';
import { addNews, compOf, daysBetween, isHuman, staffOfClub, toDisplay } from '../base/index.ts';
import { regularTable } from '../competition/index.ts';
import { askingSalary, hireStaff, recentCoachChanges, releaseStaff, severance } from '../people/index.ts';
import { calmOf } from '../team/index.ts';
import { eventCtx } from '../effects/index.ts';

/** Können eines Trainers als Schnitt der Trainerwerte, Anzeige 1–20 */
export function coachSkill(s: Staff): number {
  const r = s.ratings;
  return toDisplay((r.tactics + r.motivation + r.discipline + r.development) / 4);
}

/** Wöchentlich (montags): KI-Vorstände prüfen ihren Cheftrainer */
export function aiCoachChanges(world: World, date: string): World {
  const F = COACH_FIRE;
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan || (club.lead?.stage ?? 0) > F.MAX_STAGE) continue;
    if (club.boardConfidence >= F.TRUST[club.profile]) continue;
    if (club.events.coaching.since && daysBetween(club.events.coaching.since, date) < F.GAP_WEEKS * 7) continue;
    const comp = compOf(w, club.id);
    if (!comp) continue;
    const mine = comp.fixtures.filter((f) => f.stage === 'regular' && (f.home === club.id || f.away === club.id));
    const played = mine.filter((f) => f.result).length;
    const last = mine.reduce((m, f) => (f.date > m ? f.date : m), '');
    if (played < F.MIN_GAMES || !last || daysBetween(date, last) < F.LAST_WEEKS * 7) continue;
    if (eventCtx(w, club.id, date).losingStreak < F.LOSS_STREAK) continue;
    const place = regularTable(w, club.leagueId).findIndex((r) => r.clubId === club.id) + 1;
    const behind = !!club.seasonGoal && place >= PLAN.GOAL_PLACE[club.seasonGoal] + F.PLACE_BEHIND;
    if (!(calmOf(w, club.id) < F.CALM || behind)) continue;
    const old = staffOfClub(w, club.id).find((s) => s.role === 'headCoach');
    if (!old) continue;
    // Nachfolger derselben Klasse, bezahlbar mit Gehaltsfaktor und Abfindung
    const skill = coachSkill(old);
    const fired = recentCoachChanges(club, date) + 1;
    const factor = COACH_CHANGE.SALARY[Math.min(fired, COACH_CHANGE.SALARY.length) - 1];
    const cash = club.finances.balance - severance(w, old);
    const pick = w.staff
      .filter((s) => !s.contract && s.role === 'headCoach')
      .filter((s) => { const k = coachSkill(s); return k >= skill - F.BELOW && k <= skill + F.ABOVE && askingSalary(s) * factor <= cash; })
      .sort((a, b) => coachSkill(b) - coachSkill(a))[0];
    if (!pick) continue;
    const hired = hireStaff(releaseStaff(w, old.id), club.id, pick.id);
    if (hired.error) continue;
    w = addNews(hired.world, { date, text: `${club.name} trennt sich von Trainer ${old.firstName} ${old.lastName}. Nachfolger wird ${pick.firstName} ${pick.lastName}.`, kind: 'info', mine: false, topic: 'staff' });
  }
  return w;
}
