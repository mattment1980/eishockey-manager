/**
 * Mindestbesetzung der KI (O-57): Ein Verein, der ohne Entscheidung des Managers handelt (KI, Co-Trainer), gibt niemanden unter
 * `AI_MONEY.CUT_KEEP` ab. Fällt ein KI-Verein in der Saison trotzdem darunter (Abgänge, die er nicht steuert), zieht er Akademiespieler
 * nach der Regel `tempUp` zu den Profis hoch – dieselbe Regel, die der Manager hat.
 */
import type { Player, World } from '@ehm/schema';
import { AI_MONEY } from '../config/economy.ts';
import { ROSTER_MIN } from '../config/market.ts';
import { compOf, contractSquadOf, group, isHuman, overall, positionsOn, thinnest } from '../base/index.ts';
import { tempUp } from '../academy/index.ts';
import { refreshLineup } from '../market/index.ts';

type Group = 'F' | 'D' | 'G';

/** Verfügbare Spieler einer Positionsgruppe mit Vertrag beim Verein (verliehene zählen nicht) */
const available = (world: World, clubId: string, g: Group) =>
  contractSquadOf(world, clubId).filter((x) => group(x.position) === g && !x.loan).length;

/** Bleibt der Verein nach dem Abgang des Spielers spielfähig (Mindestbesetzung `ROSTER_MIN` seiner Positionsgruppe)? Grenze für Abgaben des Managers (T-14 Schicht 1) */
export function keepsMinimum(world: World, clubId: string, p: Player): boolean {
  const g = group(p.position) as Group;
  return available(world, clubId, g) - (p.loan ? 0 : 1) >= ROSTER_MIN[g];
}

/** Meldung, wenn eine Abgabe des Managers unter die Mindestbesetzung führen würde – mit dem Weg, wie es trotzdem geht (B-32) */
export const belowMinimumText = () =>
  `Ohne ihn wäre der Kader nicht mehr spielfähig (mindestens ${ROSTER_MIN.F} Stürmer, ${ROSTER_MIN.D} Verteidiger, ${ROSTER_MIN.G} Torhüter). Zieh zuerst einen Nachwuchsspieler hoch oder verpflichte einen Vereinslosen.`;

/** Darf der Verein den Spieler abgeben, ohne dass der Manager selbst entscheidet? Nur über der Mindestbesetzung seiner Positionsgruppe. */
export function mayReleaseAuto(world: World, clubId: string, p: Player): boolean {
  const g = group(p.position) as Group;
  return available(world, clubId, g) > AI_MONEY.CUT_KEEP[g];
}

/** Täglich in der Saison: KI-Vereine unter der Mindestbesetzung ziehen die stärksten passenden Akademiespieler hoch (soweit `tempUp` erlaubt) */
export function aiCoverMinimum(world: World): World {
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || club.controller.type !== 'ai' || !club.matchplan) continue;
    const comp = compOf(w, club.id);
    if (!comp || comp.finished) continue;
    let changed = false;
    for (const g of ['G', 'D', 'F'] as const) {
      const youth = w.players.filter((p) => p.youthClub === club.id && p.youth && !p.youth.upUntil && !p.contract && group(p.position) === g)
        .sort((a, b) => overall(b) - overall(a));
      while (youth.length) {
        if (available(w, club.id, g) >= AI_MONEY.CUT_KEEP[g]) break;
        // zuerst für die am dünnsten besetzte Position (B-66)
        const wants = positionsOn() ? thinnest(g, contractSquadOf(w, club.id).filter((x) => !x.loan)) : null;
        const p = youth.splice(Math.max(0, wants ? youth.findIndex((x) => wants.includes(x.position)) : 0), 1)[0];
        const r = tempUp(w, p.id);
        if (!r.error) { w = r.world; changed = true; }
      }
    }
    if (changed) w = refreshLineup(w, club.id);
  }
  return w;
}
