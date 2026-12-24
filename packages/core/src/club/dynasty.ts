/**
 * Dynastie (K-22 L46, Idee Matthias): Nach genug Titeln in der heutigen Liga verlangt der Vorstand jedes Jahr den Titel und stellt den Kader über alles.
 * Eigener Zustand am Verein (`club.dynasty`); das Saisonziel heißt weiter „Titel“, damit Prämien, Sponsoren und Fans denselben Maßstab behalten.
 * Gilt für KI und Manager gleich. Aufruf nach der Bilanz des Vorstands, vor dem Plan der kommenden Saison.
 */
import type { Club, World } from '@ehm/schema';
import { DYNASTY } from '../config/k22.ts';
import { achieved } from '../board/index.ts';
import { addNews, compOf, isHuman, k22Plan, myNews, nextLeagueOf, updateClub } from '../base/index.ts';
import { slotCost } from '../lead/index.ts';
import { planClub } from './clubPlan.ts';

/** Titel des Vereins in seiner heutigen Liga: laufende Saison und die davor, höchstens `years` Saisons zurück und nicht vor `club.titlesFrom` */
export function titlesOf(world: World, club: Club, years: number): number {
  const from = Math.max(world.season - years + 1, club.titlesFrom ?? 0);
  const now = compOf(world, club.id)?.champion === club.id && world.season >= from ? 1 : 0;
  return now + world.archive.filter((a) => a.season >= from && a.season < world.season && a.leagueId === club.leagueId && a.champion === club.id).length;
}

/** Vertrauensverlust, wenn der Titel ausbleibt: wächst mit jedem Titel der Dynastie */
export const dynastyCost = (titles: number): number => Math.min(DYNASTY.TRUST_MAX, DYNASTY.TRUST + DYNASTY.TRUST_PER_TITLE * Math.max(0, titles - 1));

export function dynastyReview(world: World): World {
  if (!k22Plan()) return world;
  let w = world;
  const tell = (c: Club, text: string) => { if (isHuman(c)) w = addNews(w, [myNews(w.date, text, 'board.dynasty')]); };
  for (const c of world.clubs) {
    if (!c.matchplan || !compOf(world, c.id)) continue;
    const champion = compOf(world, c.id)!.champion === c.id, moved = nextLeagueOf(world, c.id).id !== c.leagueId;
    const d = c.dynasty;
    if (d && moved) {
      w = updateClub(w, c.id, (x) => ({ ...x, dynasty: null, titlesFrom: world.season + 1 }));
      tell(c, 'Mit dem Ligawechsel endet die Dynastie: In der neuen Liga zählen nur neue Titel.');
    } else if (d && champion) {
      w = updateClub(w, c.id, (x) => ({ ...x, dynasty: { ...d, titles: d.titles + 1 } }));
      tell(c, 'Die Dynastie geht weiter: wieder Meister. Der Vorstand erwartet auch in der neuen Saison den Titel, ein Scheitern wiegt jetzt noch schwerer.');
    } else if (d) {
      const over = achieved(world, c.id).level < DYNASTY.FINAL_LEVEL;
      w = updateClub(w, c.id, (x) => ({ ...x, boardConfidence: Math.max(0, x.boardConfidence - dynastyCost(d.titles)), ...(over ? { dynasty: null, titlesFrom: world.season + 1 } : {}) }));
      tell(c, over ? 'Die Dynastie ist vorbei: Der Verein hat das Finale verpasst. Der Vorstand ist enttäuscht und verliert Vertrauen.'
        : 'Das Finale verloren: Der Vorstand wollte den Titel und verliert Vertrauen. Die Dynastie lebt noch, in der neuen Saison zählt nur der Titel.');
    } else {
      const rule = DYNASTY.START[c.profile];
      if (!rule || !champion || moved) continue;
      const titles = titlesOf(world, c, rule.YEARS);
      if (titles < rule.TITLES) continue;
      // Nur, wenn der Verein sich den Mindestkader für den Titel leisten kann
      const next: Club = { ...c, dynasty: { since: world.season + 1, titles } };
      const plan = planClub(updateClub(w, c.id, (x) => ({ ...x, dynasty: next.dynasty })), c.id, 2, world.season + 1);
      if (plan.goal !== 'title' || slotCost(plan.slots, 'from') > plan.players) continue;
      w = updateClub(w, c.id, (x) => ({ ...x, dynasty: next.dynasty }));
      tell(c, 'Der Vorstand ruft eine Dynastie aus: Ab jetzt verlangt er jedes Jahr den Titel. Alles freie Geld geht in den Kader; bleibt der Titel aus, kostet das Vertrauen, mit jedem weiteren Titel mehr.');
    }
  }
  return w;
}
