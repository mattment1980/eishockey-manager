import type { News, NewsTopic, World } from '@ehm/schema';
import { NEWS_MAX } from '../config/season.ts';

export { NEWS_MAX };

/**
 * Nachricht für den Verein des Managers. `topic` = Art der Meldung – entscheidet über das Info-Fenster
 * (Katalog `NEWS_TOPIC` in `config/news.ts`).
 */
export const myNews = (date: string, text: string, topic: NewsTopic): News => ({ date, kind: 'info', text, mine: true, topic });

/** Nachrichten vorn in den Ticker legen (`items` in Anzeigereihenfolge, neueste zuerst) */
export function addNews(world: World, items: News | News[], max = NEWS_MAX): World {
  const list = Array.isArray(items) ? items : [items];
  if (!list.length) return world;
  return { ...world, market: { ...world.market, news: [...list, ...world.market.news].slice(0, max) } };
}
