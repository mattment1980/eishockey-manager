import { describe, expect, it } from 'vitest';
import type { World } from '@ehm/schema';
import { generateWorld } from '@ehm/data';
import { nextLeagueOf, overall, planClubs, strengthForGoal, leagueStrengths } from '@ehm/core';

const ORDER = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
/** Startwelt im Mai: Saison für beendet erklärt, je Liga steigt der Schwächste ab, der Stärkste ist Meister */
function may(seed: number): World {
  const w = generateWorld(seed);
  const top = (id: string) => { const xs = w.players.filter((p) => p.contract?.clubId === id && !p.youth).map(overall).sort((a, b) => b - a).slice(0, 20); return xs.reduce((a, b) => a + b, 0) / xs.length; };
  return { ...w, date: `${w.season + 1}-05-11`, competitions: w.competitions.map((c) => {
    const ids = w.clubs.filter((x) => x.matchplan && x.leagueId === c.leagueId).map((x) => x.id).sort((a, b) => top(b) - top(a));
    return { ...c, finished: true, champion: ids[0], promoted: null, down: [ids.at(-1)!] };
  }) };
}
const m = may(2026), w = planClubs(m, 2, m.season + 1);

describe('K-22 Planziel passt zur geplanten Stärke (L55)', () => {
  const strengths = (id: string) => { const l = nextLeagueOf(w, id).id; return leagueStrengths(w, w.clubs.filter((c) => c.matchplan && nextLeagueOf(w, c.id).id === l).map((c) => c.id)); };
  it('kein Verein verkündet ein Ziel, von dem sein Plan weiter weg ist, als das Geld erklärt', () => {
    let weak = 0;
    for (const c of w.clubs.filter((x) => x.matchplan && x.plan)) {
      const p = c.plan!, S = strengths(c.id);
      expect(p.announced, c.name).toBe(p.goal);
      if (p.strength < strengthForGoal(S, 'survival') - 0.5) { weak++; expect(p.goal, c.name).toBe('survival'); }
      if (p.goal !== 'survival') expect(strengthForGoal(S, p.goal) - p.strength, c.name).toBeLessThanOrEqual(0.5);
      expect(ORDER.indexOf(p.goal), c.name).toBeLessThanOrEqual(ORDER.indexOf(p.wish));
    }
    expect(weak).toBeGreaterThan(0);
  });
  it('gilt auch für den Manager', () => {
    const c = w.clubs.find((x) => x.matchplan && x.plan && x.plan.wish !== 'survival' && x.plan.goal === 'survival' && x.plan.strength < strengthForGoal(strengths(x.id), 'survival') - 0.5)!;
    expect(c).toBeDefined();
    const h = planClubs({ ...m, clubs: m.clubs.map((x) => (x.id === c.id ? { ...x, controller: { type: 'human' as const } } : x)) }, 2, m.season + 1);
    expect(h.clubs.find((x) => x.id === c.id)!.plan!.announced).toBe('survival');
  });
});
