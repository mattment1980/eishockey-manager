/**
 * P-12 b7 Unruhestifter abgeben (Matthias 14.12.2026): Ist die Kabine kaputt und die Ruhe tief im Minus, löst ein KI-Verein den Vertrag
 * seines schlimmsten Unruhestifters auf – nur ohne Eskalation und wenn das Saisonende laut Plan nach der Abfindung über der Untergrenze
 * des Korridors bleibt und die Mindestbesetzung hält, höchstens einer je `TROUBLE_RELEASE.GAP_DAYS`. Meldung: Auflösung in beiderseitigem Einvernehmen.
 */
import type { World } from '@ehm/schema';
import { TROUBLE_RELEASE } from '../config/board.ts';
import { addNews, daysBetween, isHuman, updateClub } from '../base/index.ts';
import { cabinMood, cabinPairs, calmOf, troublemakers } from '../team/index.ts';
import { releaseFee, releasePlayer } from './marketRelease.ts';
import { mayReleaseAuto } from './squadMinimum.ts';

/** Wöchentlich (montags) */
export function aiReleaseTroublemakers(world: World, date: string): World {
  const T = TROUBLE_RELEASE;
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan || !club.lead || club.lead.stage > 0) continue;
    if (club.events.done.some((d) => d.id === 'unruhestifterAufgeloest' && daysBetween(d.date, date) < T.GAP_DAYS)) continue;
    const pairs = cabinPairs(w, club.id);
    if (cabinMood(w, club.id, pairs) >= T.CABIN || calmOf(w, club.id) >= T.CALM) continue;
    const worst = troublemakers(w, club.id, pairs)[0];
    if (!worst || !mayReleaseAuto(w, club.id, worst.p)) continue;
    const fee = releaseFee(w, worst.p);
    if (club.lead.planEnd - fee < club.lead.lower) continue;
    const p = worst.p;
    w = releasePlayer(w, club.id, p.id);
    w = updateClub(w, club.id, (c) => ({ ...c, events: { ...c.events, done: [...c.events.done, { id: 'unruhestifterAufgeloest', date, subjects: [p.id] }].slice(-200) } }));
    w = addNews(w, { date, kind: 'info', mine: false, topic: 'other', text: `${club.name}: In beiderseitigem Einvernehmen wurde der Vertrag mit ${p.firstName} ${p.lastName} aufgelöst.` });
  }
  return w;
}
