/**
 * Prestige des Vereinsgeländes (P-23 V7, V20): Punkte der gebauten Stufen, gewichtet mit dem Zustand; Statuen je `STATUE_POINTS`.
 * Zustand aus den Monaten ohne Unterhalt (B3): je volle `DECAY_MONTHS` eine Stufe schlechter. Blattdatei (Schema, Config, Katalog).
 */
import type { Club, ClubGrounds, GroundsUpkeep, PlotId } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { plotDef } from './prices.ts';

/** Zustandsstufe 0 Gepflegt … 4 Ruine nach den Monaten ohne Unterhalt */
export const decayStage = (neglectMonths: number): number => Math.min(Math.floor(neglectMonths / G.DECAY_MONTHS), G.DECAY.length - 1);

/** Anteil des Prestiges, der im aktuellen Zustand zählt */
export const decayFactor = (e: GroundsUpkeep): number => G.DECAY[decayStage(e.neglectMonths)];

/** Punkte einer Baufläche bis einschließlich Stufe `level` (ohne Zustand) */
export const plotPoints = (id: PlotId, level: number): number => plotDef(id).steps.slice(0, level).reduce((t, s) => t + s.points, 0);

/** Leeres Vereinsgelände (alles unbebaut, Unterhalt eingeschaltet) */
export function emptyGrounds(): ClubGrounds {
  const plots = Object.fromEntries(PLOT_IDS.map((id) => [id, { level: 0, upkeep: true, neglectMonths: 0, owed: 0, builtOn: null }]));
  return { plots: plots as ClubGrounds['plots'], statues: [], builds: [] };
}

/** Prestige-Punkte des Geländes (Stufen und Statuen, jeweils × Zustand); 0 ohne Gelände */
export function groundsPrestige(club: Club): number {
  const g = club.grounds;
  if (!g) return 0;
  let sum = 0;
  for (const id of PLOT_IDS) {
    const p = g.plots[id];
    if (p?.level) sum += plotPoints(id, p.level) * decayFactor(p);
  }
  for (const s of g.statues) sum += G.STATUE_POINTS * decayFactor(s);
  return sum;
}
