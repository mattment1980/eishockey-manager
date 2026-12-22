import type { World } from '@ehm/schema';
import { coachGrid, leagueDemand, rulesOf, squadOf } from '@ehm/core';
import { slotsOption, autoMatchplan, beginSeason, seedChemistry, seedFamiliarity, seedDevRef, Rng } from '@ehm/core';
import { checkReferences } from './io.ts';
import { posGroup, ROSTER_MIN } from '@ehm/core';

const group = posGroup;

/**
 * Datensatz vor Spielbeginn neu aufbauen, nachdem sich Vereine oder Kader geändert haben:
 * Aufstellungen, Spielplan, Finanzplanung, Chemie, Eingespieltheit und Entwicklungsstand neu setzen.
 * Gibt Fehler zurück, wenn ein Kader nicht spielfähig ist.
 */
export function rebuildWorld(world: World): { world: World; errors: string[] } {
  const errors = checkReferences({ ...world, clubs: world.clubs.map((c) => ({ ...c, matchplan: null })) });
  for (const c of world.clubs) {
    const roster = squadOf(world, c.id);
    for (const g of ['G', 'D', 'F'] as const) {
      const n = roster.filter((p) => group(p.position) === g).length;
      if (n < ROSTER_MIN[g]) errors.push(`${c.name}: zu wenige ${g === 'G' ? 'Torhüter' : g === 'D' ? 'Verteidiger' : 'Stürmer'} (${n} von mindestens ${ROSTER_MIN[g]}).`);
    }
  }
  if (errors.length) return { world, errors };
  let w: World = {
    ...world,
    competitions: [],
    chemistry: {},
    relations: {},
    closeSince: {},
    scouting: {},
    offseason: null,
    clubs: world.clubs.map((c) => {
      const roster = squadOf(world, c.id);
      const plan = autoMatchplan(roster, { countryCode: 'DE', importSlotsGame: rulesOf(world, c.id).importSlotsGame, tactics: c.matchplan?.tactics, keep: c.matchplan ? { specialTeams: c.matchplan.specialTeams, rules: c.matchplan.rules, matchups: [] } : undefined, slots: slotsOption(world, c.id, roster), grid: coachGrid(world, c.id), demand: leagueDemand(world, c.id) });
      return { ...c, matchplan: plan, familiarity: {}, controller: { type: 'ai' as const } };
    }),
    players: world.players.map((p) => ({ ...p, dev: { ref: {}, history: [] }, youthClub: null })),
  };
  const rng = new Rng(w.seed + 1);
  w = seedDevRef(seedFamiliarity(seedChemistry(w, () => rng.next())));
  return { world: beginSeason(w, w.seed), errors: [] };
}
