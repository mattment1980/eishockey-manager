/** Markt außerhalb der Blase (S-17/W-11, Matthias 01.12.2026): Vereinslose wechseln ins Ausland und verschwinden aus der Welt. */
import { marketAge } from '../u23.ts';
import { hash01 } from '../calendar.ts';
import { humanClubIds } from '../managers.ts';
import { ageOn, overall, toDisplay1 } from '../ratings.ts';
import type { Player, World } from '@ehm/schema';
import { FREE_AGENTS as FA } from '../config/market.ts';
import { isImportDE } from './labels.ts';
import { marketNews } from './offers.ts';

/** Chance je Woche, dass ein Vereinsloser den Markt verlässt (0, wenn er bleibt). */
export function leaveChance(world: World, p: Player): number {
  if (p.contract || p.nextContract || p.youth || p.tryout) return 0;
  const age = marketAge(p.birthDate, world.date);
  if (age < FA.MIN_AGE) return 0;
  let c = FA.LEAVE_WEEK;
  if (isImportDE(p)) c *= FA.IMPORT;
  if (toDisplay1(overall(p)) >= FA.STRONG_FROM) c *= FA.STRONG;
  if (age >= FA.AGE_FROM) c *= FA.AGE;
  return Math.min(FA.MAX_WEEK, c);
}

/**
 * Einmal je Marktwoche: Vereinslose ohne offenes Angebot und ohne Einsatz in dieser Saison verlassen den Markt mit `leaveChance`.
 * Steht einer auf der Beobachtungsliste eines Managers, bekommt dieser eine (stille) Meldung.
 */
export function freeAgentsLeave(world: World): World {
  const withOffer = new Set(world.market.offers.filter((o) => o.status === 'open').map((o) => o.playerId));
  const played = new Set(world.competitions.flatMap((c) => [...Object.keys(c.stats.regular), ...Object.keys(c.stats.post)]));
  const gone = new Set<string>();
  for (const p of world.players) {
    if (withOffer.has(p.id) || played.has(p.id)) continue;
    const c = leaveChance(world, p);
    if (c > 0 && hash01(`ausland:${p.id}:${world.date}`) < c) gone.add(p.id);
  }
  if (!gone.size) return world;
  let market = world.market;
  for (const clubId of humanClubIds(world)) {
    for (const id of world.scouting[clubId]?.watch ?? []) {
      if (!gone.has(id)) continue;
      const p = world.players.find((x) => x.id === id)!;
      market = marketNews(market, { date: world.date, kind: 'info', mine: true, topic: 'market.league', text: `${p.firstName} ${p.lastName} (Beobachtungsliste) wechselt ins Ausland und steht nicht mehr zur Verfügung.` });
    }
  }
  const scouting = Object.fromEntries(Object.entries(world.scouting).map(([id, st]) => [id, st.watch.some((x) => gone.has(x)) ? { ...st, watch: st.watch.filter((x) => !gone.has(x)) } : st]));
  return { ...world, players: world.players.filter((p) => !gone.has(p.id)), market, scouting };
}
