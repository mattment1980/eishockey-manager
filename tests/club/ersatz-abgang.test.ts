import { describe, expect, it } from 'vitest';
import type { Player, World } from '@ehm/schema';
import { CONFIG, addDays, contractCost, mondayOf, openLeavers, overall, planClubs, releasePlayer, replaceLeavers } from '@ehm/core';
import { startWorld } from '../fixtures.ts';

const S = CONFIG.SQUAD, base0 = startWorld(2026), season = base0.season;
/** Dezember: Die Kaderplanung gilt schon der nächsten Saison */
const base = planClubs({ ...base0, date: addDays(mondayOf(`${season}-12-06`), 7) }, 1, season + 1);
const isF = (p: Player) => ['C', 'LW', 'RW'].includes(p.position);
const club = base.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && !c.lead!.stage && !c.finances.frozen && base.leagues.find((l) => l.id === c.leagueId)!.level === 1)!.id;
const forwards = (w: World) => w.players.filter((p) => p.contract?.clubId === club && !p.youth && isF(p)).sort((a, b) => overall(b) - overall(a));
const star = forwards(base)[2];
/** Ein Vereinsloser mit dieser Stärke und einer Forderung passend zum Markt */
const withFree = (w: World, like: Player): World => ({ ...w, players: [...w.players, { ...like, id: 'frei', contract: null, nextContract: null, youth: null, youthClub: null, injury: null }], market: { ...w.market, asking: { ...w.market.asking, frei: 0.5 } } });
const mine = (w: World) => w.players.find((p) => p.id === 'frei')?.contract?.clubId === club || w.market.offers.some((o) => o.playerId === 'frei' && o.clubId === club && o.status === 'open');

describe('K-22 Ersatz für Abgänge in der Saison (L57)', () => {
  const gone = releasePlayer(withFree(base, star), club, star.id);
  it('ein Stammspieler wird vermerkt, ein Ergänzungsspieler nicht', () => {
    expect(openLeavers(gone, gone.clubs.find((c) => c.id === club)!)).toMatchObject([{ group: 'F', q: overall(star), cost: contractCost(star.contract!) }]);
    const last = forwards(base).at(-1)!, w = releasePlayer(base, club, last.id);
    expect(openLeavers(w, w.clubs.find((c) => c.id === club)!)).toEqual([]);
  });
  it('holt einen passenden Vereinslosen bis Saisonende, höchstens für das freie Gehalt, und nur einen', () => {
    const w = replaceLeavers(gone, club);
    expect(mine(w)).toBe(true);
    const o = w.market.offers.find((x) => x.playerId === 'frei' && x.clubId === club)!;
    expect(o.terms.years).toBe(1);
    expect(o.forSeason).toBe(season);
    expect(contractCost(o.terms)).toBeLessThanOrEqual(contractCost(star.contract!));
    expect(openLeavers(w, w.clubs.find((c) => c.id === club)!)).toEqual([]);
    expect(replaceLeavers(w, club).market.offers).toEqual(w.market.offers);
  });
  it('zu schwache Vereinslose, Eskalation oder Wechselschluss: kein Ersatz', () => {
    const none: World = { ...gone, players: gone.players.filter((p) => p.contract || p.youth || !isF(p) || overall(p) < overall(star) - S.REPLACE_WITHIN * 10 - 30) };
    expect(replaceLeavers(none, club).market.offers).toEqual(none.market.offers);
    const stage: World = { ...gone, clubs: gone.clubs.map((c) => (c.id === club ? { ...c, lead: { ...c.lead!, stage: 1 } } : c)) };
    expect(replaceLeavers(stage, club)).toBe(stage);
    const late: World = { ...gone, date: `${season + 1}-04-01` };
    expect(replaceLeavers(late, club)).toBe(late);
  });
});
