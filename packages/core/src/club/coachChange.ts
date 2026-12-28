/**
 * P-12 b7 Trainerwechsel der KI (Matthias 14.12.2026): Der Vorstand entlässt den Cheftrainer in einer echten Krise – Vertrauen unter
 * seiner Geduld, Niederlagenserie, dazu Unruhe oder deutlich hinter dem Saisonziel – und nur, wenn auf dem Markt ein Nachfolger derselben
 * Klasse zu haben ist und bezahlt werden kann (Gehaltsfaktor als Trainerschleuder, Abfindung). Dazu E3.53: deutlich verfehltes Saisonziel (`GOAL`) und Wechsel im Sommer. Stellschrauben `COACH_FIRE`.
 */
import type { Club, Staff, World } from '@ehm/schema';
import { COACH_FIRE } from '../config/board.ts';
import { COACH_CHANGE } from '../config/market.ts';
import { PLAN } from '../config/economy.ts';
import { addNews, compOf, daysBetween, hash01, hitChance, isHuman, p12On, probe, staffOfClub, toDisplay, updateClub } from '../base/index.ts';
import { regularTable } from '../competition/index.ts';
import { askingSalary, coachRefuses, coachSkill, directorOf, hireStaff, recentCoachChanges, releaseStaff, severance } from '../people/index.ts';
import { creditLineOf } from '../lead/index.ts';
import { calmOf } from '../team/index.ts';
import { eventCtx } from '../effects/index.ts';

/** Wie es zum Wechsel kam: Krise (P-12 b7), Saisonziel verfehlt, Sommer (E3.53) */
type CoachWay = 'krise' | 'ziel' | 'sommer';

/** Zugang zum Wechsel: KI-Verein mit Spielbetrieb, Eskalationsstufe, Abstand zum letzten Wechsel */
function mayChange(club: Club, date: string): boolean {
  const F = COACH_FIRE;
  if (isHuman(club) || !club.matchplan || (club.lead?.stage ?? 0) > F.MAX_STAGE) return false;
  return !(club.events.coaching.since && daysBetween(club.events.coaching.since, date) < F.GAP_WEEKS * 7);
}

/**
 * Freie Cheftrainer derselben Klasse, die der Verein bezahlen kann – der beste zuerst. Der Wechsel kostet die Abfindung und das Mehrgehalt (Gehaltsfaktor als
 * Trainerschleuder), das alte Gehalt fällt weg; das Konto darf dabei bis zur Kreditlinie gehen, sonst könnte ein Verein im Minus nie wechseln (O-117).
 * Wer in drei Jahren schon `CREDIT_CHANGES` Trainer entlassen hat, bekommt dafür keinen Kredit mehr und braucht das Geld auf dem Konto (A-142)
 */
export function coachCandidates(w: World, club: Club, date: string): Staff[] {
  const F = COACH_FIRE, old = staffOfClub(w, club.id).find((s) => s.role === 'headCoach');
  if (!old) return [];
  const skill = coachSkill(old);
  const fired = recentCoachChanges(club, date) + 1;
  const factor = COACH_CHANGE.SALARY[Math.min(fired, COACH_CHANGE.SALARY.length) - 1];
  const credit = fired <= COACH_CHANGE.CREDIT_CHANGES ? creditLineOf(club) : 0;
  const cash = club.finances.balance + credit - severance(w, old), pay = old.contract!.salary;
  return w.staff
    .filter((s) => !s.contract && s.role === 'headCoach' && !coachRefuses(w, club.id, s))
    .filter((s) => { const k = coachSkill(s); return k >= skill - F.BELOW && k <= skill + F.ABOVE && Math.max(0, askingSalary(s) * factor - pay) <= cash; })
    .sort((a, b) => coachSkill(b) - coachSkill(a));
}

/** Wahl unter den passenden Nachfolgern: der beste, mit `COACH_FIRE.DIRECTOR` nur, wenn der Sportdirektor ihn findet */
function pickCoach(w: World, club: Club, date: string): Staff | undefined {
  const pool = coachCandidates(w, club, date);
  if (!COACH_FIRE.DIRECTOR || pool.length < 2) return pool[0];
  const key = `${w.seed}:${club.id}:${date}:nachfolger`, sd = directorOf(w, club.id);
  if (hash01(key) < hitChance((sd ? toDisplay(sd.ratings.scouting) : 0) / 20)) return pool[0];
  return pool[Math.floor(hash01(`${key}:wahl`) * pool.length)];
}

/** Cheftrainer entlassen und einen Nachfolger derselben Klasse holen, bezahlbar mit Gehaltsfaktor und Abfindung; null = keiner zu haben */
function replaceCoach(w: World, club: Club, date: string, way: CoachWay): World | null {
  const old = staffOfClub(w, club.id).find((s) => s.role === 'headCoach');
  const pick = pickCoach(w, club, date);
  if (!old || !pick) return null;
  const hired = hireStaff(releaseStaff(w, old.id), club.id, pick.id);
  if (hired.error) return null;
  // Nur Protokoll: Abfindung, Mehrgehalt im Jahr und Konto vor dem Wechsel (O-117)
  if (way === 'sommer') {
    const now = staffOfClub(hired.world, club.id).find((s) => s.id === pick.id);
    probe({ kind: 'coachSummer', club: club.id, option: pick.id, chosen: true, cost: severance(w, old), value: (now?.contract?.salary ?? 0) - (old.contract?.salary ?? 0), data: { balance: club.finances.balance } });
  }
  // Weg des Wechsels merken (nur die neuen Wege, E3.53)
  const next = way === 'krise' ? hired.world : updateClub(hired.world, club.id, (c) => ({ ...c, events: { ...c.events, done: [...c.events.done, { id: 'trainerWechsel', date, option: way }].slice(-200) } }));
  return addNews(next, { date, text: `${club.name} trennt sich von Trainer ${old.firstName} ${old.lastName}. Nachfolger wird ${pick.firstName} ${pick.lastName}.`, kind: 'info', mine: false, topic: 'staff' });
}

/** Will der KI-Vorstand seinen Cheftrainer in der Saison entlassen? Weg „Krise“ oder „Saisonziel verfehlt“, sonst null */
export function coachCase(w: World, club: Club, date: string): CoachWay | null {
  const F = COACH_FIRE, G = F.GOAL;
  if (!mayChange(club, date)) return null;
  const trust = club.boardConfidence;
  if (trust >= Math.max(F.TRUST[club.profile], G.TRUST)) return null;
  const comp = compOf(w, club.id);
  if (!comp) return null;
  const mine = comp.fixtures.filter((f) => f.stage === 'regular' && (f.home === club.id || f.away === club.id));
  const played = mine.filter((f) => f.result).length;
  const last = mine.reduce((m, f) => (f.date > m ? f.date : m), '');
  if (played < Math.min(F.MIN_GAMES, G.TRUST ? G.MIN_GAMES : F.MIN_GAMES) || !last || daysBetween(date, last) < F.LAST_WEEKS * 7) return null;
  const lost = eventCtx(w, club.id, date).losingStreak;
  const place = regularTable(w, club.leagueId).findIndex((r) => r.clubId === club.id) + 1;
  const behind = !!club.seasonGoal && place >= PLAN.GOAL_PLACE[club.seasonGoal] + F.PLACE_BEHIND;
  const crisis = trust < F.TRUST[club.profile] && played >= F.MIN_GAMES && lost >= F.LOSS_STREAK && (calmOf(w, club.id) < F.CALM || behind);
  const missed = trust < G.TRUST && played >= G.MIN_GAMES && lost >= G.LOSS_STREAK && (club.seasonGoal === 'survival' ? place >= G.SURVIVAL_PLACE : behind);
  return crisis ? 'krise' : missed ? 'ziel' : null;
}

/** Wöchentlich (montags): KI-Vorstände prüfen ihren Cheftrainer */
export function aiCoachChanges(world: World, date: string): World {
  let w = world;
  for (const club of world.clubs) {
    const way = coachCase(w, club, date);
    if (way) w = replaceCoach(w, club, date, way) ?? w;
  }
  return w;
}

/** Nach der Saisonbilanz (E3.53): Vertrauen unter der Geduld → neuer Cheftrainer für die nächste Saison */
export function aiCoachSummer(world: World, date: string): World {
  if (!COACH_FIRE.SUMMER || !p12On()) return world;
  let w = world;
  for (const club of world.clubs) if (mayChange(club, date) && club.boardConfidence < COACH_FIRE.TRUST[club.profile]) w = replaceCoach(w, club, date, 'sommer') ?? w;
  return w;
}
