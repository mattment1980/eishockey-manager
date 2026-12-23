/**
 * Transferfenster des Gehaltsmarkts: Ab dem Start der Kaderplanung (`TRANSFER_WINDOW.PLANNING_MONTH`) gilt der Markt für die nächste
 * Saison, davor für die laufende. Früher Teil des Knappheitsmarkts (scarcity.ts, mit dem Gehaltsmarkt P-08 entfallen).
 */
import type { News, World } from '@ehm/schema';
import { TRANSFER_WINDOW } from '../config/market.ts';
import { addDays, addNews, compOf, formatDate, isHuman, myNews } from '../base/index.ts';

/** Beginn der Kaderplanung für die nächste Saison: ab hier darf mit Spielern anderer Vereine verhandelt werden */
export const planningStart = (season: number): string => `${season}-${String(TRANSFER_WINDOW.PLANNING_MONTH).padStart(2, '0')}-01`;

export function transferWindowOf(world: World): { id: string; forSeason: number } {
  const planning = world.date >= planningStart(world.season);
  return planning ? { id: `${world.season}-planung`, forSeason: world.season + 1 } : { id: `${world.season}-saison`, forSeason: world.season };
}

/**
 * Meldungen an den Manager zu den Transferfenstern (A-72), je Tag im Zeitraum (from, to]: Beginn der Verhandlungen für die nächste Saison,
 * Vorwarnung vor dem Wechselschluss und der Wechselschluss selbst. Die Termine kommen aus den Regeln (`planningStart`, `transferDeadline`).
 */
export function windowNews(world: World, from: string, to: string): World {
  const due = (d: string) => d > from && d <= to;
  const news: News[] = [];
  for (const c of world.clubs) {
    const comp = isHuman(c) ? compOf(world, c.id) : null;
    if (!comp || comp.finished) continue;
    const open = planningStart(world.season), last = comp.transferDeadline, warn = addDays(last, -TRANSFER_WINDOW.WARN_DAYS), closed = addDays(last, 1);
    if (due(open)) news.push(myNews(open, 'Das Transferfenster für die nächste Saison ist offen: Ab heute darfst du mit Spielern anderer Vereine verhandeln, deren Vertrag im Sommer ausläuft – und andere mit deinen.', 'market.window'));
    if (due(warn)) news.push(myNews(warn, `Noch zwei Wochen bis zum Wechselschluss: Bis ${formatDate(last)} kannst du vereinslose Spieler für die laufende Saison verpflichten.`, 'market.window'));
    if (due(closed)) news.push(myNews(closed, 'Wechselschluss: Für die laufende Saison sind keine Verpflichtungen mehr möglich. Verträge für die nächste Saison gehen weiter.', 'market.window'));
  }
  return news.length ? addNews(world, news) : world;
}
