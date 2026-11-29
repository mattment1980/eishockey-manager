import type { News, World } from '@ehm/schema';

/** Länge des Nachrichten-Tickers */
export const NEWS_MAX = 120;

/** Nachricht für den Verein des Managers */
export const myNews = (date: string, text: string): News => ({ date, kind: 'info', text, mine: true });

/** Nachrichten vorn in den Ticker legen (`items` in Anzeigereihenfolge, neueste zuerst) */
export function addNews(world: World, items: News | News[], max = NEWS_MAX): World {
  const list = Array.isArray(items) ? items : [items];
  if (!list.length) return world;
  return { ...world, market: { ...world.market, news: [...list, ...world.market.news].slice(0, max) } };
}
