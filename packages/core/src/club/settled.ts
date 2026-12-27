/** Vereinstreue (A-112): Was der Abgang eines eigenen Feldspielers an Reihenchemie kosten würde, in Stärkepunkten (0–200) – so viel mehr ist er dem Verein wert */
import type { Player, World } from '@ehm/schema';
import { CHEM_START } from '../config/chemistry.ts';
import { LOYAL } from '../config/k22.ts';
import { clubOf, contractedTo, k22Market, playerIndex } from '../base/index.ts';
import { pairKey } from '../team/index.ts';

export function settledValue(world: World, clubId: string, p: Player): number {
  if (!k22Market() || p.position === 'G' || !contractedTo(p, clubId)) return 0;
  const plan = clubOf(world, clubId)?.matchplan, unit = plan && [...plan.forwardLines, ...plan.defensePairs].find((u) => u.includes(p.id));
  if (!unit || unit.length < 2) return 0;
  const mates = unit.filter((id) => id !== p.id), byId = playerIndex(world);
  // Wer schon anderswo unterschrieben hat, ist nächste Saison ohnehin weg
  const gain = mates.reduce((t, id) => { const m = byId.get(id); return m && !(m.nextContract && m.nextContract.clubId !== clubId) ? t + Math.max(0, (world.chemistry[pairKey(p.id, id)] ?? CHEM_START) - CHEM_START) : t; }, 0);
  return (gain / mates.length) * LOYAL.SETTLED;
}
