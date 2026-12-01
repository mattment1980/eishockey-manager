/**
 * Auto-Aufstellung prüfen (S-20): Spieler auf fremder Position und Mannschaftsstärke in allen Vereinen einer Startwelt.
 *   npx tsx scripts/lineup-check.ts [seed]
 */
import { generateWorld } from '@ehm/data';
import { autoMatchplan, teamStrength, rulesOf, F_SLOTS, D_SLOTS } from '@ehm/core';

const seed = Number(process.argv[2] ?? 2026);
const world = generateWorld(seed);
let clubs = 0, off = 0, offF = 0, offD = 0, cToW = 0, wToC = 0, side = 0, strength = 0, noOff = 0;
for (const c of world.clubs) {
  const roster = world.players.filter((p) => p.contract?.clubId === c.id);
  let plan;
  try { plan = autoMatchplan(roster, { countryCode: 'DE', importSlotsGame: rulesOf(world, c.id).importSlotsGame }); } catch { continue; }
  const byId = new Map(roster.map((p) => [p.id, p]));
  let mine = 0;
  plan.forwardLines.forEach((l) => l.forEach((id, k) => {
    const pos = byId.get(id)!.position, slot = F_SLOTS[k];
    if (pos === slot) return;
    mine++; offF++;
    if (pos === 'C') cToW++; else if (slot === 'C') wToC++; else side++;
  }));
  plan.defensePairs.forEach((l) => l.forEach((id, k) => { if (byId.get(id)!.position !== D_SLOTS[k]) { mine++; offD++; } }));
  off += mine; if (!mine) noOff++;
  strength += teamStrength(plan, byId);
  clubs++;
}
const f1 = (v: number) => v.toFixed(2).replace('.', ',');
console.log(`Startwelt ${seed}: ${clubs} Vereine`);
console.log(`  fremde Position je Verein Ø ${f1(off / clubs)} (Sturm ${f1(offF / clubs)}, Abwehr ${f1(offD / clubs)}) · Vereine ohne: ${noOff}`);
console.log(`  Sturm: Center→Flügel ${cToW}, Flügel→Center ${wToC}, Seitenwechsel ${side}`);
console.log(`  Mannschaftsstärke Ø ${f1(strength / clubs / 10)}`);
