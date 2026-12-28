/** Personalnot (S-16): drei Sturmreihen, dann Nachwuchs-Platzhalter je Spiel (nie im Kader, ohne Statistik) */
import { describe, expect, it } from 'vitest';
import { applyShortage, isTemp, matchInputFor, playDay, simulateMatch, overall, prepareMatchday, YOUNG, fillStrength } from '@ehm/core';
import type { Injury, World } from '@ehm/schema';
import { human60 } from '../fixtures.ts';

const inj = (date: string): Injury => ({ kind: 'zerrung', date, out: '2999-01-01', knock: '2999-01-01', est: [99, 99], play: false, relapses: 0, cause: 'game' });

/** Alle Spieler eines Vereins bis auf `keepF` Feldspieler und `keepG` Torhüter verletzen */
function thin(w: World, clubId: string, keepF: number, keepG: number): World {
  let f = 0, g = 0;
  const date = w.date;
  return { ...w, players: w.players.map((p) => {
    if (p.contract?.clubId !== clubId) return p;
    const keep = p.position === 'G' ? g++ < keepG : f++ < keepF;
    return keep ? { ...p, injury: null } : { ...p, injury: inj(date) };
  }) };
}

describe('Personalnot (S-16)', () => {
  const base = prepareMatchday(human60());
  // Paarung, deren Heimverein ohne Personalnot antritt (Testwelt kann Verletzte haben)
  const fixture = base.competitions.flatMap((c) => c.fixtures).find((f) => !f.result && f.date === base.prepared && !matchInputFor(base, f).home.players.some((p) => isTemp(p.id)))!;
  const clubId = fixture.home;

  it('genug Spieler: nichts ändert sich', () => {
    const input = matchInputFor(base, fixture);
    expect(input.home.players.some((p) => isTemp(p.id))).toBe(false);
  });

  it('wenige Ausfälle: drei Sturmreihen, 4. Reihe ohne Eiszeit, kein Platzhalter', () => {
    const w = thin(base, clubId, 16, 2);
    const t = matchInputFor(w, fixture).home;
    expect(t.plan.forwardShares[3]).toBe(0);
    expect(t.players.some((p) => isTemp(p.id))).toBe(false);
    const res = simulateMatch(matchInputFor(w, fixture));
    const line4Only = t.plan.forwardLines[3].filter((id) => !t.plan.forwardLines.slice(0, 3).flat().includes(id));
    expect(line4Only).toEqual([]);
    expect(res.playerStats.filter((s) => s.team === 0 && s.toi > 0).every((s) => t.players.find((p) => p.id === s.playerId)!.injury === null)).toBe(true);
  });

  it('viele Ausfälle und kein Torhüter: Nachwuchs füllt, Stärke im Bereich der Investition, nie im Kader und ohne Statistik', () => {
    const w = thin(base, clubId, 6, 0);
    const t = matchInputFor(w, fixture).home;
    // Helfer = echte U20-Spieler des eigenen Nachwuchses (S-27, zuerst) oder Platzhalter
    const temps = t.players.filter((p) => isTemp(p.id) || (p.youthClub === clubId && !p.contract));
    // Jeder Platz, den keiner der sechs Gesunden besetzt; je nach Verein bleibt einer von ihnen draußen (offene Beobachtung im Backlog)
    const placed = new Set([...t.plan.forwardLines.flat(), ...t.plan.defensePairs.flat()].filter((id) => !temps.some((p) => p.id === id)));
    expect(placed.size).toBeGreaterThanOrEqual(5);
    expect(temps.length).toBe(15 - placed.size + 2);
    // Stärke aus der U20 der eigenen Akademie ± Streuung (K-18 1i/N2)
    const fs = fillStrength(w, w.clubs.find((c) => c.id === clubId)!);
    for (const p of temps.filter((x) => isTemp(x.id))) expect(Math.abs(overall(p) - (p.position === 'G' ? fs.goalie : fs.skater))).toBeLessThanOrEqual(YOUNG.FILL_SPREAD + 1);
    expect(temps.some((p) => p.id === t.plan.goalies[0])).toBe(true);
    const after = playDay(w).world;
    expect(after.players.some((p) => isTemp(p.id))).toBe(false);
    const comp = after.competitions.find((c) => c.fixtures.some((f) => f.id === fixture.id))!;
    expect(Object.keys(comp.stats.regular).some(isTemp)).toBe(false);
    const r = comp.fixtures.find((f) => f.id === fixture.id)!.result!;
    expect(r.nw?.length ?? 0).toBe(temps.filter((p) => isTemp(p.id)).length);
    expect(r.stars?.some((s) => isTemp(s.p))).toBe(false);
  });

  it('Platzhalter je Spiel neu (andere Spiele, andere Namen/IDs)', () => {
    const club = base.clubs.find((c) => c.id === clubId)!;
    const roster = base.players.filter((p) => p.contract?.clubId === clubId).map((p) => (p.position === 'G' ? { ...p, injury: inj(base.date) } : p));
    const a = applyShortage(club.matchplan!, roster, club, fixture, roster[0]);
    const other = { ...fixture, id: `${fixture.id}-x` };
    const b = applyShortage(club.matchplan!, roster, club, other, roster[0]);
    expect(a.temps[0].id).not.toBe(b.temps[0].id);
  });
});
