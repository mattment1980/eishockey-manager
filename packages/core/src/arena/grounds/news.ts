/**
 * Meldungen des Vereinsgeländes an den Manager (P-23 V26): Bau fertig (letzte Stufe und Statue mit Fenster, sonst nur Liste),
 * Renovierung fertig, Bauwerk baufällig. Texte in `content/grounds/texts.ts`. Nur für Manager-Vereine.
 */
import type { Club, GroundsBuild, News, PlotId } from '@ehm/schema';
import { PLOT_IDS } from '@ehm/schema';
import { fillVars, isHuman, myNews } from '../../base/index.ts';
import { GROUNDS_NEWS as T } from '../../content/grounds/texts.ts';
import { plotDef } from './prices.ts';
import { decayStage } from './prestige.ts';

/** Zustandsstufe „Baufällig“ (V20: Gepflegt 0 … Baufällig 3, Ruine 4) */
const RUINOUS = 3;

const legendName = (club: Club, id: string) => { const l = club.hall?.legends.find((x) => x.playerId === id); return l ? `${l.firstName} ${l.lastName}` : 'einer Legende'; };

/** Meldung zu einem fertigen Auftrag (leer für KI-Vereine) */
export function buildDoneNews(club: Club, b: GroundsBuild, date: string): News[] {
  if (!isHuman(club)) return [];
  if (b.key.startsWith('renovate:')) {
    const k = b.key.slice(9);
    const plot = k.startsWith('statue:') ? `Die Statue von ${legendName(club, k.slice(7))}` : plotDef(k as PlotId).name;
    return [myNews(date, fillVars(T.renovated, { plot }), 'prestige.note')];
  }
  if (b.key.startsWith('statue:')) return [myNews(date, fillVars(T.statue, { name: legendName(club, b.key.slice(7)) }), 'stadium.build')];
  const def = plotDef(b.key as PlotId);
  const vars = { plot: def.name, step: def.steps[b.to - 1].name };
  return b.to >= def.steps.length ? [myNews(date, fillVars(T.last, vars), 'stadium.build')] : [myNews(date, fillVars(T.step, vars), 'prestige.note')];
}

/** Meldungen nach dem Monatsschritt des Verfalls: Bauwerke, die gerade baufällig geworden sind (leer für KI-Vereine) */
export function decayNews(before: Club, after: Club, date: string): News[] {
  if (!isHuman(after) || !after.grounds || !before.grounds) return [];
  const out: News[] = [];
  const turned = (a: number, b: number) => decayStage(a) < RUINOUS && decayStage(b) >= RUINOUS;
  for (const id of PLOT_IDS) {
    const a = before.grounds.plots[id], b = after.grounds.plots[id];
    if (a && b && b.level && turned(a.neglectMonths, b.neglectMonths)) out.push(myNews(date, fillVars(T.ruinous, { plot: plotDef(id).name }), 'prestige.note'));
  }
  for (const s of after.grounds.statues) {
    const a = before.grounds.statues.find((x) => x.legendId === s.legendId);
    if (a && turned(a.neglectMonths, s.neglectMonths)) out.push(myNews(date, fillVars(T.ruinous, { plot: `Die Statue von ${legendName(after, s.legendId)}` }), 'prestige.note'));
  }
  return out;
}
