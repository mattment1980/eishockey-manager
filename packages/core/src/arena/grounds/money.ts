/**
 * Geld des Vereinsgeländes (P-23 V11): Bausumme der Bauwerke und Unterhalt je Saison (Anteil `UPKEEP_SHARE` der Bausumme, nur wo
 * eingeschaltet). Der Unterhalt fließt über `fixedMonth` in Planung, Gehaltsrahmen und Monatsbuchung. Blattdatei.
 */
import type { Club } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { plotValue, statuePrice } from './prices.ts';

/** Bausumme je Bauwerk (Schlüssel wie in den Aufträgen: Baufläche bzw. `statue:<legendId>`) */
export function groundsValues(club: Club): { key: string; value: number; upkeep: boolean }[] {
  const g = club.grounds;
  if (!g) return [];
  const out: { key: string; value: number; upkeep: boolean }[] = [];
  for (const id of PLOT_IDS) {
    const p = g.plots[id];
    if (p?.level) out.push({ key: id, value: plotValue(id, p.level), upkeep: p.upkeep });
  }
  g.statues.forEach((s, n) => out.push({ key: `statue:${s.legendId}`, value: statuePrice(n), upkeep: s.upkeep }));
  return out;
}

/** Unterhalt je Saison (eingeschaltete Bauwerke) und Bausumme aller Bauwerke */
export function groundsUpkeep(club: Club): { total: number; value: number } {
  const all = groundsValues(club);
  return {
    total: all.reduce((t, x) => t + (x.upkeep ? x.value * G.UPKEEP_SHARE : 0), 0),
    value: all.reduce((t, x) => t + x.value, 0),
  };
}
