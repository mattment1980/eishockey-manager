/** Gemeinsame Testwelt und Hilfen */
import type { World, Competition } from '@ehm/schema';
import { humanComp, compOfLeague } from '@ehm/core';
import type { TeamInput } from '@ehm/core';
import { generateWorld } from '@ehm/data';
import { startWorld } from './fixtures.ts';

export const world = startWorld(2026, { singleLeague: true });
export const input = (id: string): TeamInput => {
  const c = world.clubs.find((x) => x.id === id)!;
  return { clubId: c.id, name: c.name, shortName: c.shortName, plan: c.matchplan!, players: world.players.filter((p) => p.contract?.clubId === c.id) };
};

/** Wettbewerb des Manager-Vereins, sonst der 2. Liga (Testwelten mit einer Liga) */
export const comp = (w: World): Competition | null => humanComp(w) ?? compOfLeague(w, 'de-2') ?? w.competitions[0] ?? null;
