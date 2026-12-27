/**
 * P-12 b5b Gegenmittel am Personal (Matthias 14.12.2026): Suspendierung, Trainerwechsel („Neuer Besen“), Kapitänswechsel.
 * Wirkungen über das Event-Vokabular (Moral, Beziehungen, Bindung, Sperre); Stellschrauben `COACH_CHANGE` (config/market.ts),
 * `PERSONNEL` (config/events.ts). Die Sperre nimmt den Spieler aus der Kabine (`cabinPairs`).
 */
import { INPUT_MSG, type Refused, isNum, refuseInput } from '../base/index.ts';
import type { Matchplan, World } from '@ehm/schema';
import { BOARD_T14, COACH_FIRE } from '../config/board.ts';
import { COACH_CHANGE } from '../config/market.ts';
import { coachSkill, leagueCoachSkill } from '../people/index.ts';
import { EVT } from '../config/events.ts';

import { clubOf, daysBetween, fixturesOfClub, p12On, squadOf, staffOfClub, updateClub } from '../base/index.ts';
import { relationOf } from '../team/index.ts';
import { matchplanError } from '../lineup/index.ts';
import { applyEffects, logEvent, type Effect } from '../effects/index.ts';
import { recentCoachChanges } from '../people/index.ts';
import { lageCtx } from './lageEvents.ts';

const name = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;

/** Spieler suspendieren: 1, 3 oder bis auf Weiteres (`EVT.PERSONNEL.UNTIL_FURTHER` Spiele) – raus aus Aufstellung und Kabine */
export function suspendPlayer(world: World, clubId: string, playerId: string, games: number): World;
export function suspendPlayer(world: World, clubId: string, playerId: string, games: number): World | Refused {
  if (!isNum(games, 1)) return refuseInput(world, INPUT_MSG.number);
  const p = squadOf(world, clubId).find((x) => x.id === playerId);
  if (!p || p.suspended > 0) return world;
  const n = Math.max(1, Math.min(EVT.PERSONNEL.UNTIL_FURTHER, Math.round(games)));
  const long = n >= EVT.PERSONNEL.UNTIL_FURTHER;
  const ctx = lageCtx(world, clubId, world.date, { subject: p });
  const effects: Effect[] = [
    { kind: 'suspend', games: n },
    { kind: 'morale', target: 'subject', amount: EVT.PERSONNEL.SUSP_MORALE * (long ? 2 : 1), react: { key: 'ego', k: 1 } },
    { kind: 'bond', target: 'subject', amount: EVT.PERSONNEL.SUSP_BOND * (long ? 2 : 1) },
    { kind: 'relation', between: 'subjectCoach', amount: EVT.PERSONNEL.SUSP_COACH * (long ? 1.5 : 1) },
    { kind: 'relation', between: 'friendsCoach', amount: EVT.PERSONNEL.SUSP_FRIENDS },
    { kind: 'relation', between: 'enemiesCoach', amount: EVT.PERSONNEL.SUSP_ENEMIES },
  ];
  const w = applyEffects(world, clubId, effects, ctx);
  return logEvent(w, clubId, { date: world.date, defId: 'suspendierung', title: 'Suspendierung', text: `${name(p)} ist ${long ? 'bis auf Weiteres' : `für ${n} ${n === 1 ? 'Spiel' : 'Spiele'}`} suspendiert.`, tone: 'mixed', loud: true }, 'suspendierung', { subjects: [p.id] });
}

/** Suspendierung aufheben */
export function liftSuspension(world: World, clubId: string, playerId: string): World {
  if (!squadOf(world, clubId).some((x) => x.id === playerId)) return world;
  return { ...world, players: world.players.map((x) => (x.id === playerId ? { ...x, suspended: 0 } : x)) };
}

/**
 * „Neuer Besen“ (wöchentlich): in der ersten Woche eines neuen Cheftrainers nach einer Entlassung. Moral-Schub für alle außer Spielern mit
 * enger Beziehung zum alten Trainer; Schub je Zahl der Wechsel in 3 Jahren (`COACH_CHANGE.BOOST`, ab dem dritten umgekehrt), Feuerwehrmann stärker.
 * Vorstand/Fans: Wechsel in der Krise = Handeln, zweiter Wechsel in einer Saison = Chaos.
 */
export function newCoachWeek(world: World, clubId: string, date: string): World {
  const club = clubOf(world, clubId);
  const co = club?.events.coaching;
  if (!club || !co?.since || !co.changes.length) return world;
  // Nur nach einer Entlassung: Lief der alte Vertrag aus (K-22 L81), ist es kein neuer Besen, auch wenn der Verein früher einmal jemanden entlassen hat
  if (daysBetween(co.changes.at(-1)!, co.since) > COACH_CHANGE.SUMMER_DAYS) return world;
  // E3.53: Wechsel im Sommer – wirkt in der ersten Woche der Saison, solange unter dem neuen Trainer noch kein Spiel war
  const summer = COACH_FIRE.SUMMER && daysBetween(co.since, date) < COACH_CHANGE.SUMMER_DAYS && !fixturesOfClub(world, clubId).some((f) => f.result && f.date >= co.since!);
  if (daysBetween(co.since, date) > 7 && !summer) return world;
  if (club.events.done.some((d) => d.id === 'neuerBesen' && d.date >= co.since!)) return world;
  const head = staffOfClub(world, clubId).find((s) => s.role === 'headCoach');
  const prev = world.staff.find((s) => s.id === co.prev);
  const n = recentCoachChanges(club, date);
  const fire = head?.traits.some((t) => t.id === 'feuerwehrmann' && t.strength >= 50) ? COACH_CHANGE.FIRE : 1;
  const raw = COACH_CHANGE.BOOST[Math.min(n, COACH_CHANGE.BOOST.length) - 1];
  const boost = raw > 0 ? raw * fire : raw;
  const close = new Set(prev ? squadOf(world, clubId).filter((p) => relationOf(world, p, prev, clubId) >= COACH_CHANGE.CLOSE).map((p) => p.id) : []);
  let w: World = { ...world, players: world.players.map((p) => (squadOf(world, clubId).some((q) => q.id === p.id) && !close.has(p.id)
    ? { ...p, condition: { ...p.condition, morale: Math.max(0, Math.min(100, p.condition.morale + boost)) } } : p)) };
  const thisSeason = co.changes.filter((d) => daysBetween(d, date) < 300).length;
  // E3.55: Vertrauensvorschuss statt fester Punkte – Anteil des Wegs zur Mitte nach Können gegen die Cheftrainer der Ligastufe und Zahl der Entlassungen
  const T = COACH_CHANGE.TRUST, skill = head ? coachSkill(head) : 0;
  const share = T.MAX > 0 ? (head ? Math.max(0, Math.min(T.MAX, T.BASE + T.PER * (skill - leagueCoachSkill(world, clubId, skill)))) : 0) * (T.REPEAT[n - 1] ?? 0) : null;
  if (share !== null && thisSeason < 2) w = updateClub(w, clubId, (c) => ({ ...c, boardConfidence: Math.round((c.boardConfidence + Math.max(0, BOARD_T14.SUMMER_MID - c.boardConfidence) * share) * 10) / 10,
    mood: { ...c.mood, fans: c.boardConfidence < COACH_CHANGE.CRISIS ? Math.min(100, c.mood.fans + COACH_CHANGE.ACT_FANS) : c.mood.fans } }));
  else w = updateClub(w, clubId, (c) => thisSeason >= 2
    ? { ...c, boardConfidence: Math.max(0, c.boardConfidence + COACH_CHANGE.CHAOS_BOARD) }
    : c.boardConfidence < COACH_CHANGE.CRISIS
      ? { ...c, boardConfidence: Math.min(100, c.boardConfidence + COACH_CHANGE.ACT_BOARD), mood: { ...c.mood, fans: Math.min(100, c.mood.fans + COACH_CHANGE.ACT_FANS) } }
      : c);
  const text = boost > 0 ? `Neuer Trainer, neue Chance: Die Spieler wollen sich beweisen${close.size ? ' – nur die Vertrauten des alten Trainers bleiben skeptisch' : ''}.`
    : 'Schon wieder ein neuer Trainer. In der Kabine nimmt das niemand mehr ernst.';
  return logEvent(w, clubId, { date, defId: 'neuerBesen', title: 'Neuer Besen', text, tone: boost > 0 ? 'good' : 'bad', loud: true }, 'neuerBesen');
}

/**
 * Aufstellung setzen – die eine Eingabe dafür. Erst die Prüfung (`matchplanError`, T-12 B8): Ein ungültiger Plan wird mit Meldung
 * abgelehnt und die Welt bleibt unverändert. P-12 b5b: ein Kapitänswechsel hat Gewinner und Verlierer.
 */
export function setMatchplanP12(world: World, clubId: string, plan: Matchplan): { world: World; error?: string } {
  const error = matchplanError(world, clubId, plan);
  if (error) return { world, error };
  return { world: applyMatchplan(world, clubId, plan) };
}

/** Kapitän wechseln (KI, E3.53): dieselben Wirkungen wie beim Manager */
export function changeCaptain(world: World, clubId: string, playerId: string): World {
  const plan = clubOf(world, clubId)?.matchplan;
  return plan ? applyMatchplan(world, clubId, { ...plan, captain: playerId }) : world;
}

function applyMatchplan(world: World, clubId: string, plan: Matchplan): World {
  const club = clubOf(world, clubId);
  const old = club?.matchplan?.captain;
  let w = updateClub(world, clubId, (c) => ({ ...c, matchplan: plan }));
  if (!p12On() || !club || !old || !plan.captain || old === plan.captain) return w;
  const roster = squadOf(w, clubId);
  const neu = roster.find((p) => p.id === plan.captain), alt = roster.find((p) => p.id === old);
  if (!neu) return w;
  const changes = club.events.done.filter((d) => d.id === 'kapitaenWechsel' && daysBetween(d.date, w.date) < 300).length;
  let ctx = lageCtx(w, clubId, w.date, { subject: neu });
  w = applyEffects(w, clubId, [{ kind: 'morale', target: 'subject', amount: EVT.PERSONNEL.CAPTAIN_NEW }, { kind: 'relation', between: 'subjectCoach', amount: EVT.PERSONNEL.CAPTAIN_COACH }], ctx);
  if (alt) {
    ctx = lageCtx(w, clubId, w.date, { subject: alt });
    w = applyEffects(w, clubId, [
      { kind: 'morale', target: 'subject', amount: EVT.PERSONNEL.CAPTAIN_OLD, react: { key: 'ego', k: 1 } },
      { kind: 'relation', between: 'subjectCoach', amount: -EVT.PERSONNEL.CAPTAIN_COACH },
      { kind: 'relation', between: 'friendsCoach', amount: EVT.PERSONNEL.SUSP_FRIENDS / 2 },
    ], ctx);
  }
  if (changes >= 1) w = applyEffects(w, clubId, [{ kind: 'relation', between: 'teamCoach', amount: EVT.PERSONNEL.CAPTAIN_CHAOS }], lageCtx(w, clubId, w.date));
  const text = `${name(neu)} ist neuer Kapitän${alt ? ` – ${name(alt)} muss die Binde abgeben` : ''}.`;
  w = logEvent(w, clubId, { date: w.date, defId: 'kapitaenWechsel', title: 'Kapitänswechsel', text, tone: 'mixed', loud: true }, 'kapitaenWechsel', { subjects: [neu.id, ...(alt ? [alt.id] : [])] });
  return w;
}

/** Kennungen der Personal-Anlässe im Vereinsleben (Feed-Bedingungen, P-12 12c) */
export const PERSONNEL_FEED_EVENTS = ['suspendierung', 'neuerBesen', 'kapitaenWechsel'];
