/**
 * Z-5: Baustelle – Spatenstich (Tribünen, Neubau), Ereignisse mit Wahl und Frist, Verzug und Mehrkosten.
 * Läuft täglich in Saison und Sommerpause (`siteDay`). Die Eröffnung vermerkt `finishVenueBuilds` (build.ts).
 * Nur Bauten mit Bauzeit – KI-Vereine bauen ohne Bauzeit (S-02a), deshalb betrifft das praktisch die Manager-Vereine.
 * Inhalte: content/events/baustelle.ts, Stellschrauben `SITE` in config/venue.ts.
 */
import type { Club, VenueBuild, World } from '@ehm/schema';
import { SITE } from '../../config/venue.ts';
import { addDays, daysBetween, hash01, monthKey } from '../../base/calendar.ts';
import { updateClub, clubOf } from '../../base/update.ts';
import { book } from '../../base/ledger.ts';
import { isHuman } from '../../base/managers.ts';
import { addNews, myNews } from '../../base/news.ts';
import { fmtK } from '../../base/format.ts';
import { applyEffects, eventCtx } from '../../effects/events.ts';
import { BAUSTELLE_SPEC } from '../../content/events/baustelle.ts';
import { addSiteNotice, siteKey } from './siteNotice.ts';
import type { EventCtx, Outcome, Effect } from '../../effects/events.ts';
import type { SiteEventSpec } from '../../effects/eventFormat.ts';
import { check } from '../../effects/eventCompile.ts';

// ---------------------------------------------------------------- Baustellen-Ereignisse (Z-5)

/** Ergebnis eines Baustellen-Ereignisses: Verzug in Tagen (negativ = früher fertig), Mehrkosten als Anteil der Bausumme */
export interface SiteOutcome { text: string; tone: Outcome['tone']; delayDays: number; costShare: number; effects: Effect[] }

export interface SiteEventDef {
  id: string;
  weight: number;
  image?: string;
  minWeeks: number;
  title: string;
  text: (label: string) => string;
  options: { id: string; label: string; resolve: (ctx: EventCtx, label: string) => SiteOutcome }[];
  fallback: string;
}

export function compileSite(s: SiteEventSpec): SiteEventDef {
  const range = (v: number | [number, number] | undefined, key: string, ctx: EventCtx) =>
    v === undefined ? 0 : typeof v === 'number' ? v : v[0] + (v[1] - v[0]) * ctx.roll(key);
  const bau = (t: string, label: string) => t.replace(/\{bau\}/g, label);
  return {
    id: s.id, weight: s.weight, image: s.image, minWeeks: s.minWeeks ?? 0, title: s.title, fallback: s.fallback,
    text: (label) => bau(s.text, label),
    options: s.options.map((o) => ({
      id: o.id, label: o.label,
      resolve: (ctx, label) => {
        const r = o.outcomes.find((x) => !x.if || check(x.if, ctx)) ?? o.outcomes[o.outcomes.length - 1];
        return {
          text: bau(r.text, label), tone: r.tone,
          delayDays: Math.round(range(r.delayWeeks, `${s.id}:delay`, ctx) * 7),
          costShare: range(r.costShare, `${s.id}:cost`, ctx),
          effects: (r.effects ?? []) as Effect[],
        };
      },
    })),
  };
}

export const SITE_EVENTS: SiteEventDef[] = BAUSTELLE_SPEC.map(compileSite);
export { siteKey };

const siteOf = (c: Club) => c.venue.site ?? { pending: null, log: [], notices: [] };
/** geplante Bauzeit in Tagen (ohne Verzug) */
const planDays = (b: VenueBuild) => daysBetween(b.start, b.ready) - (b.delayDays ?? 0);
/** Bau mit Spatenstich (Tribünen, Neubau) */
export const hasGroundbreaking = (b: VenueBuild) => SITE.SPATENSTICH_KEYS.includes(b.key.split(':')[0]);
/** Tag des Spatenstichs: einige Tage nach der Bestellung, nie am Tag des Klicks */
export const groundbreakingDate = (b: VenueBuild) =>
  addDays(b.start, Math.min(SITE.SPATENSTICH_AFTER + Math.floor(hash01(`spaten:${b.key}:${b.start}`) * (SITE.SPATENSTICH_SPREAD + 1)), Math.max(1, planDays(b) - 1)));

/** Fortschritt 0–1 eines Baus am Datum */
export function siteProgress(b: VenueBuild, date: string): number {
  const all = Math.max(1, daysBetween(b.start, b.ready));
  return Math.max(0, Math.min(1, daysBetween(b.start, date) / all));
}

/** Offenes Baustellen-Ereignis mit Bau (oder null) */
export function sitePending(world: World, clubId: string): { def: SiteEventDef; build: VenueBuild; due: string; date: string } | null {
  const c = clubOf(world, clubId);
  const p = c && siteOf(c).pending;
  if (!c || !p) return null;
  const def = SITE_EVENTS.find((d) => d.id === p.defId);
  const build = c.venue.builds.find((b) => b.key === p.buildKey);
  return def && build ? { def, build, due: p.due, date: p.date } : null;
}

/** Ereignis beantworten (ohne `optionId`: Standardantwort des Geschäftsführers) */
export function resolveSite(world: World, clubId: string, optionId?: string): World {
  const pend = sitePending(world, clubId);
  if (!pend) return updateClub(world, clubId, (c) => ({ ...c, venue: { ...c.venue, site: { ...siteOf(c), pending: null } } }));
  const { def, build } = pend;
  const opt = def.options.find((o) => o.id === (optionId ?? def.fallback)) ?? def.options[0];
  const date = world.date;
  const ctx = eventCtx(world, clubId, date);
  const r = opt.resolve({ ...ctx, roll: (k) => hash01(`site:${clubId}:${pend.date}:${k}`) }, build.label);
  const cost = Math.round(build.cost * r.costShare);
  let w = updateClub(world, clubId, (c) => {
    // Verzug: Fertigstellung verschiebt sich, frühestens morgen
    const builds = c.venue.builds.map((b) => {
      if (b.key !== build.key) return b;
      let ready = addDays(b.ready, r.delayDays);
      if (ready <= date) ready = addDays(date, 1);
      return { ...b, ready, delayDays: (b.delayDays ?? 0) + daysBetween(b.ready, ready), events: (b.events ?? 0) + 1 };
    });
    let x: Club = { ...c, venue: { ...c.venue, builds } };
    if (cost > 0) {
      if (build.funding === 'operator') x = { ...x, venue: { ...x.venue, operatorRent: (x.venue.operatorRent ?? 0) + Math.round(cost * SITE.OPERATOR_COST_RENT) } };
      else x = book(x, monthKey(date), 'build', -cost, 'site');
    }
    const site = siteOf(x);
    const log = [{ date, defId: def.id, title: def.title, text: r.text, tone: r.tone, label: build.label }, ...site.log].slice(0, 30);
    return { ...x, venue: { ...x.venue, site: { ...site, pending: null, log } } };
  });
  if (r.effects.length) w = applyEffects(w, clubId, r.effects, eventCtx(w, clubId, date));
  if (isHuman(clubOf(w, clubId)!)) {
    const extra = [r.delayDays > 0 ? `${Math.round(r.delayDays / 7) || 1} Wochen Verzug` : r.delayDays < 0 ? `${Math.round(-r.delayDays / 7) || 1} Wochen früher fertig` : '', cost > 0 ? (build.funding === 'operator' ? 'Mehrkosten trägt der Betreiber' : `Mehrkosten ${fmtK(cost)}`) : ''].filter(Boolean).join(', ');
    w = addNews(w, myNews(date, `Baustelle „${build.label}“: ${opt.label}. ${r.text}${extra ? ` (${extra})` : ''}`, 'stadium.build'));
  }
  return w;
}

/** Ein Tag auf den Baustellen aller Vereine: Spatenstich, Frist offener Ereignisse, neue Ereignisse */
export function siteDay(world: World, date: string): World {
  let w = world;
  for (const c0 of world.clubs) {
    if (!c0.venue.builds.length && !siteOf(c0).pending) continue;
    const human = isHuman(c0);
    // Frist abgelaufen → Standardantwort (KI-Vereine antworten sofort)
    const p = siteOf(c0).pending;
    if (p && (p.due <= date || !human)) w = resolveSite({ ...w, date }, c0.id);
    let c = clubOf(w, c0.id)!;
    // Spatenstich (nur Manager-Vereine: Fenster und Feed)
    if (human) {
      for (const b of c.venue.builds) {
        if (hasGroundbreaking(b) && groundbreakingDate(b) <= date && b.ready > date) c = addSiteNotice(c, b, 'spatenstich', date);
      }
      if (c !== clubOf(w, c0.id)) w = updateClub(w, c.id, () => c);
    }
    // neues Ereignis: im Mittel eines je EVENT_EVERY_DAYS Bautage, nicht am Anfang/Ende, mit Abstand
    if (!human || siteOf(c).pending) continue;
    const last = siteOf(c).log[0]?.date;
    if (last && daysBetween(last, date) < SITE.EVENT_GAP) continue;
    const open = c.venue.builds.filter((b) => daysBetween(b.start, date) > SITE.EVENT_MARGIN && daysBetween(date, b.ready) > SITE.EVENT_MARGIN);
    for (const b of open) {
      if (hash01(`site:${c.id}:${b.key}:${date}`) >= 1 / SITE.EVENT_EVERY_DAYS) continue;
      const weeks = planDays(b) / 7;
      const pool = SITE_EVENTS.filter((d) => weeks >= d.minWeeks);
      const total = pool.reduce((s, d) => s + d.weight, 0);
      let x = hash01(`site-pick:${c.id}:${b.key}:${date}`) * total;
      const def = pool.find((d) => (x -= d.weight) < 0) ?? pool[pool.length - 1];
      w = updateClub(w, c.id, (cc) => ({ ...cc, venue: { ...cc.venue, site: { ...siteOf(cc), pending: { defId: def.id, buildKey: b.key, date, due: addDays(date, SITE.DUE_DAYS) } } } }));
      break;
    }
  }
  return w;
}

/** Meilenstein-Fenster gesehen */
export function markSiteNotice(world: World, clubId: string, key: string): World {
  return updateClub(world, clubId, (c) => ({ ...c, venue: { ...c.venue, site: { ...siteOf(c), notices: siteOf(c).notices.map((n) => (n.key === key ? { ...n, seen: true } : n)) } } }));
}

/** Ungesehene Meilensteine (Fenster) */
export const openSiteNotices = (world: World, clubId: string) => {
  const c = clubOf(world, clubId);
  return c ? siteOf(c).notices.filter((n) => !n.seen) : [];
};
