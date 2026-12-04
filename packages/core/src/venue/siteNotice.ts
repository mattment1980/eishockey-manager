/**
 * Z-5: Meilensteine einer Baustelle (Blattdatei ohne Abhängigkeit zu großen Modulen, X-11): Spatenstich und Eröffnung
 * als Hinweis am Verein (Fenster in der Oberfläche) und als Eintrag im Vereinsleben (Feed-Posts `bau.<art>`).
 */
import type { Club, VenueBuild } from '@ehm/schema';

export type SiteMilestone = 'spatenstich' | 'eroeffnung';
export const siteKey = (b: Pick<VenueBuild, 'key' | 'start'>, kind: SiteMilestone) => `${b.key}@${b.start}:${kind}`;
const TITLE: Record<SiteMilestone, string> = { spatenstich: 'Spatenstich', eroeffnung: 'Eröffnung' };
const TEXT: Record<SiteMilestone, string> = { spatenstich: 'Mit Schaufeln, Helmen und Fotografen beginnt der Bau.', eroeffnung: 'Das Band ist durchschnitten – der Ausbau ist fertig.' };

/** Meilenstein am Verein vermerken (einmal je Bau und Art) */
export function addSiteNotice(club: Club, b: VenueBuild, kind: SiteMilestone, date: string): Club {
  const key = siteKey(b, kind);
  const site = club.venue.site ?? { pending: null, log: [], notices: [] };
  if (site.notices.some((n) => n.key === key)) return club;
  const notices = [...site.notices, { key, kind, label: b.label, date, seen: false }].slice(-30);
  const log = [{ date, defId: `bau.${kind}`, title: `${TITLE[kind]}: ${b.label}`, text: TEXT[kind], tone: 'good' as const }, ...club.events.log].slice(0, 60);
  return { ...club, venue: { ...club.venue, site: { ...site, notices } }, events: { ...club.events, log } };
}
