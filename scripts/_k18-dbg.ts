import { generateWorld, LAB } from '@ehm/data';
import { payrollOf, levelOfClub } from '@ehm/core';
const sw = process.argv[2] ? JSON.parse(process.argv[2]) : {};
LAB.applyParams(sw);
const base = generateWorld(Number(process.argv[3] ?? 2026));
for (const lv of [1, 2, 3]) {
  const r = base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === lv).map((c) => { const p = payrollOf(base, c.id); return (p.players + p.perks + p.staff) / c.finances.salaryBudget; }).sort((a, b) => a - b);
  console.log(JSON.stringify(sw), 'Liga', lv, 'Median', r[r.length >> 1].toFixed(4));
}
