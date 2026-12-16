/**
 * Vereinsgelände für die Anzeige (P-23 V18, V28): eine Liste je Baufläche aus `core` – Karten und Geländebild zeigen dieselbe Liste.
 * Inhalt ohne Bilder und Lage; Zustand in Worten. Statuenallee als eigene Fläche mit ihren Statuen.
 */
import type { Club, GroundsUpkeep, PlotId } from '@ehm/schema';
import { GROUNDS as G } from '../../config/grounds.ts';
import { GROUNDS_PLOTS, STATUE_ALLEY } from './catalog.ts';
import { type GroundsOption, groundsOptions } from './build.ts';
import { conditionLabel } from './layout.ts';
import { groundsUpkeep } from './money.ts';
import { decayStage, emptyGrounds } from './prestige.ts';
import { plotDef, plotValue, statuePrice, stepPrice } from './prices.ts';

export interface GroundsStepView { name: string; price: number; built: boolean }
export interface GroundsStatueView { legendId: string; name: string; condition: string; upkeepOn: boolean; upkeep: number; renovate: GroundsOption | null }
export interface GroundsPlotView {
  key: PlotId | 'statues';
  name: string;
  level: number;
  max: number;
  steps: GroundsStepView[];
  /** Zustand in Worten: Frei, Neu, Gepflegt … Ruine; Statuenallee: Zahl der Sockel in Worten */
  condition: string;
  /** Zustandsstufe 0–4 (Verfallsbild ab `GROUNDS_DECAY_IMAGE`) */
  stage: number;
  next: GroundsOption | null;
  renovate: GroundsOption | null;
  /** Unterhalt je Saison, wenn eingeschaltet; Schalter (null = nichts gebaut) */
  upkeep: number;
  upkeepOn: boolean | null;
  /** laufender Auftrag: Name und Fertigstellung */
  building: { label: string; due: string } | null;
  statues: GroundsStatueView[];
}

/** Zustandsstufe, ab der das Verfallsbild gezeigt wird (V20: ab „Verfällt“) */
export const GROUNDS_DECAY_IMAGE = 2;

const buildLabel = (club: Club, key: string, to: number): string => {
  if (key.startsWith('renovate:')) return 'Renovierung';
  if (key.startsWith('statue:')) return `Statue ${club.hall?.legends.find((l) => `statue:${l.playerId}` === key)?.lastName ?? ''}`.trim();
  return plotDef(key as PlotId).steps[to - 1]?.name ?? key;
};

/** Alle Bauflächen des Vereins für die Anzeige */
export function groundsView(club: Club, date: string): GroundsPlotView[] {
  const g = club.grounds ?? emptyGrounds();
  const opts = groundsOptions(club);
  const share = G.UPKEEP_SHARE;
  const running = (lot: string) => {
    const b = g.builds.find((x) => (x.key.startsWith('renovate:') ? x.key.slice(9) : x.key).split(':')[0] === lot);
    return b ? { label: buildLabel(club, b.key, b.to), due: b.due } : null;
  };
  const out: GroundsPlotView[] = GROUNDS_PLOTS.map((def) => {
    const p = g.plots[def.id];
    const level = p?.level ?? 0;
    return {
      key: def.id, name: def.name, level, max: def.steps.length,
      steps: def.steps.map((s, i) => ({ name: s.name, price: stepPrice(def.id, i + 1), built: i < level })),
      condition: level && p ? conditionLabel(p, date) : 'Frei',
      stage: level && p ? decayStage(p.neglectMonths) : 0,
      next: opts.find((o) => o.key === def.id) ?? null,
      renovate: opts.find((o) => o.key === `renovate:${def.id}`) ?? null,
      upkeep: level ? plotValue(def.id, level) * share : 0,
      upkeepOn: level && p ? p.upkeep : null,
      building: running(def.id),
      statues: [],
    };
  });
  const legendName = (id: string) => { const l = club.hall?.legends.find((x) => x.playerId === id); return l ? `${l.firstName} ${l.lastName}` : 'Legende'; };
  const statues: GroundsStatueView[] = g.statues.map((s: GroundsUpkeep & { legendId: string }, n) => ({
    legendId: s.legendId, name: legendName(s.legendId), condition: conditionLabel(s, date), upkeepOn: s.upkeep, upkeep: statuePrice(n) * share,
    renovate: opts.find((o) => o.key === `renovate:statue:${s.legendId}`) ?? null,
  }));
  const worst = Math.max(0, ...g.statues.map((s) => decayStage(s.neglectMonths)));
  out.push({
    key: 'statues', name: STATUE_ALLEY.name, level: g.statues.length, max: G.STATUE_SOCKETS,
    steps: Array.from({ length: G.STATUE_SOCKETS }, (_, i) => ({ name: statues[i]?.name ?? STATUE_ALLEY.step, price: statuePrice(i), built: i < g.statues.length })),
    condition: g.statues.length ? statues.find((s) => decayStage(g.statues.find((x) => x.legendId === s.legendId)!.neglectMonths) === worst)!.condition : 'Frei',
    stage: worst,
    next: opts.find((o) => o.key.startsWith('statue:')) ?? null,
    renovate: null,
    upkeep: statues.reduce((t, s) => t + s.upkeep, 0),
    upkeepOn: null,
    building: running('statue'),
    statues,
  });
  return out;
}

/** Summen unter den Karten: Unterhalt je Saison, Wert der Bauten, Bauwerke ohne Unterhalt */
export function groundsTotals(club: Club): { upkeep: number; value: number; neglected: number } {
  const g = club.grounds;
  const u = groundsUpkeep(club);
  const neglected = g ? Object.values(g.plots).filter((p) => p && p.level && !p.upkeep).length + g.statues.filter((s) => !s.upkeep).length : 0;
  return { upkeep: u.total, value: u.value, neglected };
}
