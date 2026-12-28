/** Wer beim Schuss auf dem Eis steht, mit seinem Platz in der Reihe (I-75, Prototyp) */
import type { MatchResult, Side } from '@ehm/core';
import type { Player } from '@ehm/schema';
import type { Cast } from './film.ts';
import type { Slot } from './ice.ts';

const SLOT: Record<string, Slot> = { LW: 0, C: 1, RW: 2, LD: 3, RD: 4 };

export function castAt(replay: NonNullable<MatchResult['replay']>, t: number, byId: Map<string, Player>): Cast[] {
  // Ereignis und Wechsel auf der gleichen Zehntelsekunde: der Wechsel kommt danach
  const ice = [...replay.ice].reverse().find((x) => x.t <= t - 0.05) ?? replay.ice[0];
  const out: Cast[] = [];
  for (const side of [0, 1] as Side[]) {
    const ids = ice.skaters[side], nF = ice.forwards[side];
    const free = new Set<Slot>([0, 1, 2, 3, 4, 5]);
    const rest: { id: string; f: boolean }[] = [];
    ids.forEach((id, i) => {
      const s = SLOT[byId.get(id)?.position ?? ''];
      if (s !== undefined && free.has(s) && (s < 3) === (i < nF)) { free.delete(s); out.push({ id, side, goalie: false, slot: s }); } else rest.push({ id, f: i < nF });
    });
    for (const r of rest) {
      const s = ((r.f ? [1, 0, 2, 3, 4, 5] : [3, 4, 1, 0, 2, 5]) as Slot[]).find((k) => free.has(k)) ?? 5;
      free.delete(s);
      out.push({ id: r.id, side, goalie: false, slot: s });
    }
    const g = ice.goalies[side];
    if (g) out.push({ id: g, side, goalie: true, slot: 1 });
  }
  return out;
}
