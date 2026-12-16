/**
 * Preise und Bauzeit des Vereinsgeländes (P-23 V9, V10): fest für alle Vereine, Preis je Punkt nach der Stufe des Bauschritts.
 * Stellschrauben `config/grounds.ts`. Blattdatei (Schema, Config, Katalog).
 */
import type { PlotId } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { GROUNDS_PLOTS, type GroundsPlotDef } from './catalog.ts';

/** Eintrag einer Baufläche im Katalog */
export const plotDef = (id: PlotId): GroundsPlotDef => GROUNDS_PLOTS.find((p) => p.id === id)!;

/** Wert einer Stellschraube je Stufe 1… (über die Liste hinaus gilt der letzte Wert) */
const atLevel = (list: number[], level: number) => list[Math.min(level, list.length) - 1];

/** Preis des Bauschritts auf Stufe `level` (1…) einer Baufläche: Punkte × Preis je Punkt dieser Stufe */
export const stepPrice = (id: PlotId, level: number): number => plotDef(id).steps[level - 1].points * atLevel(G.POINT_PRICE, level);

/** Bauzeit des Bauschritts auf Stufe `level` in Monaten */
export const stepMonths = (level: number): number => atLevel(G.BUILD_MONTHS, level);

/** Bausumme einer Baufläche bis einschließlich Stufe `level` */
export const plotValue = (id: PlotId, level: number): number => {
  let sum = 0;
  for (let l = 1; l <= level; l++) sum += stepPrice(id, l);
  return sum;
};

/** Preis der Statue Nummer `n` (0 = erste): erste `STATUE_PRICE`, jede weitere teurer um `STATUE_STEP` */
export const statuePrice = (n: number): number => G.STATUE_PRICE + n * G.STATUE_STEP;
