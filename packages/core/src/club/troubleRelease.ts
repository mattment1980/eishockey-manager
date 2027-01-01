/**
 * P-12 b7 Unruhestifter abgeben (Matthias 14.12.2026): Ist die Kabine kaputt und die Ruhe tief im Minus, löst ein KI-Verein den Vertrag
 * seines schlimmsten Unruhestifters auf – nur bis Eskalationsstufe `MAX_STAGE`, nie einen der `PROTECT_TOP` Besten und wenn das Saisonende laut Plan nach der Abfindung über der Untergrenze
 * des Korridors bleibt und die Mindestbesetzung hält, höchstens einer je `TROUBLE_RELEASE.GAP_DAYS`. Meldung: Auflösung in beiderseitigem Einvernehmen.
 */
import type { Club, Player, World } from '@ehm/schema';
import { TROUBLE_RELEASE } from '../config/board.ts';
import { addNews, contractSquadOf, daysBetween, isHuman, overall, updateClub } from '../base/index.ts';
import { planFloor } from '../lead/index.ts';
import { cabinMood, cabinPairs, calmOf, troublemakers } from '../team/index.ts';
import { releaseFee, releasePlayer } from './marketRelease.ts';
import { mayReleaseAuto } from './squadMinimum.ts';

/** Die `PROTECT_TOP` besten Spieler: Von ihnen trennt sich die KI nicht, auch wenn sie als Unruhestifter gelten (Auflösung, Freigabe, Verlängerung) */
export function protectedTop(w: World, clubId: string): Set<string> {
  const n = TROUBLE_RELEASE.PROTECT_TOP;
  return new Set(n ? [...contractSquadOf(w, clubId)].sort((a, b) => overall(b) - overall(a)).slice(0, n).map((p) => p.id) : []);
}

/**
 * Trennung von einem Unruhestifter prüfen: null = kein Anlass (Ruhe, Kabine oder niemand auffällig), sonst wen – oder woran es scheitert
 * (Eskalationsstufe, Pause seit der letzten Auflösung, nur geschützte Spieler, Mindestbesetzung, Geld)
 */
export function troubleCheck(w: World, club: Club, date: string): { release: Player } | { blocked: 'stage' | 'gap' | 'protected' | 'minimum' | 'money' } | null {
  const T = TROUBLE_RELEASE;
  if (isHuman(club) || !club.matchplan || !club.lead) return null;
  if (calmOf(w, club.id) >= T.CALM) return null;
  const pairs = cabinPairs(w, club.id);
  if (cabinMood(w, club.id, pairs) >= T.CABIN) return null;
  const all = troublemakers(w, club.id, pairs).map((x) => x.p);
  if (!all.length) return null;
  if (club.lead.stage > T.MAX_STAGE) return { blocked: 'stage' };
  if (club.events.done.some((d) => d.id === 'unruhestifterAufgeloest' && daysBetween(d.date, date) < T.GAP_DAYS)) return { blocked: 'gap' };
  const top = protectedTop(w, club.id);
  const p = all.find((x) => !top.has(x.id));
  if (!p) return { blocked: 'protected' };
  if (!mayReleaseAuto(w, club.id, p)) return { blocked: 'minimum' };
  return club.lead.planEnd - releaseFee(w, p) < planFloor(club.lead) ? { blocked: 'money' } : { release: p };
}

/** Wöchentlich (montags) */
export function aiReleaseTroublemakers(world: World, date: string): World {
  let w = world;
  for (const club of world.clubs) {
    const r = troubleCheck(w, club, date);
    if (!r || 'blocked' in r) continue;
    const p = r.release;
    w = releasePlayer(w, club.id, p.id);
    // In dieser Saison holt ihn der Verein nicht zurück; der Saisonwechsel leert die Sperre (B-68)
    w = { ...w, market: { ...w.market, blocked: [...w.market.blocked, `${p.id}:${club.id}`] } };
    w = updateClub(w, club.id, (c) => ({ ...c, events: { ...c.events, done: [...c.events.done, { id: 'unruhestifterAufgeloest', date, subjects: [p.id] }].slice(-200) } }));
    w = addNews(w, { date, kind: 'info', mine: false, topic: 'other', text: `${club.name}: In beiderseitigem Einvernehmen wurde der Vertrag mit ${p.firstName} ${p.lastName} aufgelöst.` });
  }
  return w;
}
