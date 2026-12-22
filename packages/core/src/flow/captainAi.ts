/**
 * Kapitän der KI-Vereine (E3.53, Regeln und Stellschrauben `CAPTAIN_AI` in config/relations.ts): ernennen, zerstrittenen Kapitän ablösen,
 * Wechsel in der Krise. Ob der Trainer den Richtigen findet, hängt an seiner Motivation und daran, was er von der Kabine sieht.
 */
import type { Club, Player, World } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { COACH_CHANGE } from '../config/market.ts';
import { CAPTAIN_AI } from '../config/relations.ts';
import { daysBetween, fixturesOfClub, hash01, isHuman, p12On, squadOf, staffOfClub, toDisplay, updateClub } from '../base/index.ts';
import { byLeadership } from '../lineup/index.ts';
import { cabinMood, cabinPairs, calmOf, relationOf, standingSeen } from '../team/index.ts';
import { changeCaptain } from './personnel.ts';

/** Wahl des Trainers: der Beliebteste, soweit er es sieht (Treffer), sonst sein eigener Liebling; ein Trainer liegt je Saison immer gleich */
function pickCaptain(world: World, club: Club, pairs = cabinPairs(world, club.id)): { player: Player; hit: boolean } | null {
  const pool = byLeadership(squadOf(world, club.id)).slice(0, CAPTAIN_AI.POOL);
  if (!pool.length) return null;
  const head = staffOfClub(world, club.id).find((s) => s.role === 'headCoach');
  if (!head) return { player: pool[0], hit: false };
  const P = EVT.PSY, chance = P.ADVICE_MIN + ((P.ADVICE_MAX - P.ADVICE_MIN) * toDisplay(head.ratings.motivation)) / 20;
  const hit = hash01(`${club.id}:${world.season}:${head.id}:kapitaen`) < chance;
  const score = new Map(pool.map((p) => [p.id, hit ? standingSeen(world, club.id, p.id, pairs) ?? 0 : relationOf(world, p, head, club.id)]));
  return { player: [...pool].sort((a, b) => score.get(b.id)! - score.get(a.id)!)[0], hit };
}

/** Wöchentlich (montags) in der Saison */
export function aiCaptains(world: World, date: string): World {
  if (!CAPTAIN_AI.ON || !p12On()) return world;
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan) continue;
    const captain = squadOf(w, club.id).find((p) => p.id === club.matchplan!.captain);
    if (!captain) {
      const first = pickCaptain(w, club);
      if (first) w = updateClub(w, club.id, (c) => ({ ...c, matchplan: { ...c.matchplan!, captain: first.player.id } }));
      continue;
    }
    if (club.events.done.some((d) => d.id === 'kapitaenWechsel' && daysBetween(d.date, date) < 300)) continue;
    const pairs = cabinPairs(w, club.id);
    const crisis = cabinMood(w, club.id, pairs) < CAPTAIN_AI.CABIN && calmOf(w, club.id) < CAPTAIN_AI.CALM;
    // Zum Saisonstart, und sobald ein neuer Trainer die Kabine kennt (`COACH_CHANGE.SEE_WEEKS`): nur ein erkannt zerstrittener Kapitän verliert die Binde
    const since = club.events.coaching.since;
    const known = since ? daysBetween(since, date) - COACH_CHANGE.SEE_WEEKS * 7 : -1;
    const review = (known >= 0 && known < 7) || fixturesOfClub(w, club.id).filter((f) => f.result).length <= CAPTAIN_AI.START_GAMES;
    if (!crisis && !(review && (standingSeen(w, club.id, captain.id, pairs) ?? 0) < 0)) continue;
    const next = pickCaptain(w, club, pairs);
    if (!next || next.player.id === captain.id || (!crisis && !next.hit)) continue;
    w = changeCaptain(w, club.id, next.player.id);
  }
  return w;
}
