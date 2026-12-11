/**
 * Echo der Sommer-Termine (Z-6): Am Tag eines Termins kommentieren Fans, Spieler, Sponsoren und der Verein ihn im Feed,
 * dazu eine kurze Meldung. Rein darstellend. Welche Termine heute sind, entscheidet der Ablauf (data/offseason.ts).
 */
import { clubOf } from '../base/update.ts';
import type { World } from '@ehm/schema';
import { runFeed, type FeedTermin } from './feed.ts';
import { addNews, myNews } from '../base/news.ts';
import { hash01 } from '../base/calendar.ts';
import { compOf } from '../base/leagues.ts';
import { regularTableOf } from '../competition/standings.ts';
import { SOCIAL } from '../config/social.ts';
import { TERMIN_NEWS } from '../content/feed/termine.ts';

/** Feed und Meldungen eines Manager-Vereins für einen Sommertag (`termine` = Termine an diesem Tag) */
export function summerEcho(world: World, clubId: string, date: string, termine: FeedTermin[]): World {
  let w = runFeed(world, clubId, date, [], { termine });
  const club = clubOf(w, clubId);
  if (!club || !termine.length) return w;
  const comp = compOf(w, clubId);
  const table = comp ? regularTableOf(w, comp, club.leagueId) : [];
  const place = table.findIndex((r) => r.clubId === clubId) + 1;
  const good = !place || place <= Math.ceil(table.length / 2);
  const items = termine.flatMap((t) => {
    const n = TERMIN_NEWS[t.id];
    if (!n) return [];
    const list = SOCIAL.SUMMER_JUDGED.includes(t.id) && !good && n.bad ? n.bad : n.good;
    const text = list[Math.floor(hash01(`echo:${clubId}:${date}:${t.id}`) * list.length) % list.length].replace(/\{verein\}/g, club.name).replace(/\{stadt\}/g, club.city);
    return [myNews(t.date ?? date, text, 'summer')];
  });
  return addNews(w, items);
}

/** Kennungen der Sommer-Termine im Feed (`termin.<id>`), für die Prüfung der Posts */
export const SUMMER_FEED_EVENTS = [...Object.keys(TERMIN_NEWS).map((id) => `termin.${id}`), 'bau.spatenstich', 'bau.eroeffnung'];
