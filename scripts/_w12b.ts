import { generateWorld } from '@ehm/data';
import * as core from '@ehm/core';
for (const seed of [2026, 2031, 2027]) {
  const w = generateWorld(seed);
  const byId = new Map(w.players.map((p) => [p.id, p]));
  console.log(seed, [1, 2, 3].map((lv) => {
    const cs = w.clubs.filter((c) => c.matchplan && core.levelOfClub(w, c.id) === lv);
    const r = cs.map((c) => { const p = core.payrollOf(w, c.id); return (p.players + p.perks + p.staff) / c.finances.salaryBudget; }).sort((a, b) => a - b);
    const st = cs.map((c) => core.toDisplay1(core.teamStrength(c.matchplan!, byId)));
    return `L${lv} Median ${(r[r.length >> 1] * 100).toFixed(0)}% max ${(r[r.length - 1] * 100).toFixed(0)}% Stärke ${(st.reduce((a, b) => a + b, 0) / st.length).toFixed(2)}`;
  }).join(' | '));
}
