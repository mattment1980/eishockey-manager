/**
 * Social-Media-Feed (L-07): Inhaltskatalog (statisch) und Erzeugung in einer gespielten Welt.
 * Rein darstellend – der Feed darf keine Werte ändern.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as core from '@ehm/core';
import type { FeedSender } from '@ehm/schema';
import { human60 } from '../fixtures.ts';

const { FEED_POSTS, FEED_IMAGE_POOLS, TERMINE_SPEC, ZUFALL_SPEC, ACTIONS, runFeed, isHuman, YOUTH_NOTE_IDS } = core;
const { SOCIAL } = core.CONFIG;
const FILES = readFileSync(new URL('../../apps/web/src/images.ts', import.meta.url), 'utf8');
const KEYS = ['verein', 'kurz', 'stadt', 'gegner', 'gegnerKurz', 'gegnerStadt', 'ergebnis', 'ergebnisGegner', 'spieler', 'spielerVorname', 'spielerNachname',
  'tore', 'punkte', 'paraden', 'fangquote', 'strafen', 'platz', 'punkteTabelle', 'serie', 'zuschauer', 'trainer', 'kapitaen', 'sponsor', 'ausfall', 'termin', 'runde', 'serienstand', 'tag', 'halle'];
const SUBJECT_KEYS = ['spieler', 'spielerVorname', 'spielerNachname', 'tore', 'punkte', 'paraden', 'fangquote', 'strafen'];

describe('Feed-Katalog', () => {
  it('Kennungen eindeutig, Platzhalter bekannt, Spielerangaben nur mit betroffenem Spieler', () => {
    const ids = new Set<string>();
    const bad: string[] = [];
    for (const p of FEED_POSTS) {
      if (ids.has(p.id)) bad.push(`${p.id}: doppelt`);
      ids.add(p.id);
      for (const [, k] of p.text.matchAll(/\{(\w+)\}/g)) {
        if (!KEYS.includes(k)) bad.push(`${p.id}: unbekannter Platzhalter {${k}}`);
        if (SUBJECT_KEYS.includes(k) && !p.subject) bad.push(`${p.id}: {${k}} ohne subject`);
      }
      if ((p.from === 'player') && !p.subject) bad.push(`${p.id}: Spieler-Post ohne subject`);
      if (p.on !== 'result' && p.on !== 'preview' && (p.if?.won !== undefined || p.if?.home !== undefined || p.if?.derby !== undefined)) bad.push(`${p.id}: Spielbedingung außerhalb eines Spiels`);
      if (p.if?.transfer && p.on !== 'transfer') bad.push(`${p.id}: transfer nur beim Anlass transfer`);
    }
    expect(bad).toEqual([]);
  });

  it('Ereignis-Kennungen in den Bedingungen gibt es', () => {
    const known = new Set<string>([...TERMINE_SPEC.map((e) => e.id), ...ZUFALL_SPEC.map((e) => e.id), ...ACTIONS.map((a) => a.id), ...YOUTH_NOTE_IDS, ...core.SUMMER_FEED_EVENTS, ...core.LEAD_FEED_EVENTS,
      ...[core.KABINE_SPEC, core.ZUEGE_SPEC, core.LAGE_SPEC, core.PRIVAT_SPEC, core.PRAEMIE_SPEC, core.PRESSE_SPEC, core.SCHWERE_SPEC].flat().map((e) => e.id), ...core.PERSONNEL_FEED_EVENTS]);
    const bad = FEED_POSTS.flatMap((p) => (p.if?.event ?? []).filter((id) => !known.has(id)).map((id) => `${p.id}: ${id}`));
    expect(bad).toEqual([]);
  });

  it('jedes schwere Zufallsereignis hat eigene Beiträge: mindestens drei von zwei Absendern, passend zum Ausgang (A-74)', () => {
    const bad = core.SCHWERE_SPEC.filter((e) => {
      const xs = FEED_POSTS.filter((p) => p.if?.event?.includes(e.id));
      const tones = e.direction === 'good' ? ['angry', 'critical'] : ['euphoric', 'positive'];
      return xs.length < 3 || new Set(xs.map((p) => p.from)).size < 2 || xs.some((p) => tones.includes(p.tone));
    }).map((e) => e.id);
    expect(bad).toEqual([]);
  });

  it('Bilder der Pools stehen in FILES (apps/web/src/images.ts)', () => {
    const pools = [...FEED_IMAGE_POOLS.flatMap((p) => p.pool), ...FEED_POSTS.flatMap((p) => p.image ?? [])];
    expect(pools.filter((k) => !FILES.includes(`feed/${k}`))).toEqual([]);
  });

  it('jeder Anlass hat Fan-Posts ohne Bedingung als Rückfall, jeder Absender mit Gewicht hat Posts', () => {
    for (const on of Object.keys(SOCIAL.MIX)) {
      expect(FEED_POSTS.some((p) => p.from === 'fan' && p.on === on), `fan/${on}`).toBe(true);
      for (const [from, w] of Object.entries(SOCIAL.MIX[on]) as [FeedSender, number][]) {
        if (w > 0) expect(FEED_POSTS.some((p) => p.from === from && p.on === on), `${from}/${on}`).toBe(true);
      }
    }
    expect(FEED_POSTS.length).toBeGreaterThanOrEqual(280);
  });
});

describe('Feed im Spiel', () => {
  const w = human60();
  const me = w.clubs.find(isHuman)!;

  it('Manager-Verein hat Posts zur Lage, alle Platzhalter gefüllt, KI-Vereine keine', () => {
    expect(me.feed.posts.length).toBeGreaterThan(10);
    expect(me.feed.posts.length).toBeLessThanOrEqual(SOCIAL.MAX_POSTS);
    for (const p of me.feed.posts) {
      expect(p.text).not.toMatch(/[{}]/);
      expect(p.handle).toMatch(/^[A-Za-z0-9_.]+$/);
    }
    expect(w.clubs.filter((c) => !isHuman(c)).every((c) => c.feed.posts.length === 0)).toBe(true);
    // neueste zuerst
    const dates = me.feed.posts.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('schwere Zufallsereignisse: jedes Mal ein Schwall, nur mit eigenen Beiträgen (A-74)', () => {
    const own = new Map(FEED_POSTS.map((p) => [p.id, p.if?.event ?? []]));
    for (const e of core.SCHWERE_SPEC) {
      let n = 0;
      for (let k = 0; k < 10; k++) {
        const date = core.addDays(w.date, k);
        const log = [{ date, defId: e.id, title: 'Test', text: '', tone: (e.direction === 'good' ? 'good' : 'bad') as 'good' | 'bad' }];
        const x = { ...w, date, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, events: { ...c.events, log }, feed: { ...c.feed, posts: [], last: core.addDays(date, -1) } } : c)) };
        const posts = runFeed(x, me.id, date, []).clubs.find((c) => c.id === me.id)!.feed.posts.filter((p) => own.get(p.def)?.includes(e.id));
        expect(posts.length, `${e.id} ${k}`).toBeGreaterThanOrEqual(2);
        n += posts.length;
      }
      expect(n / 10, e.id).toBeGreaterThanOrEqual(2.5);
    }
  });

  it('gleicher Stand → gleicher Feed (fester Startwert), und nur club.feed ändert sich', () => {
    const date = w.date;
    const a = runFeed(w, me.id, date, []);
    const b = runFeed(w, me.id, date, []);
    expect(a.clubs.find((c) => c.id === me.id)!.feed).toEqual(b.clubs.find((c) => c.id === me.id)!.feed);
    const strip = (x: typeof w) => JSON.stringify({ ...x, clubs: x.clubs.map((c) => ({ ...c, feed: null })) });
    expect(strip(a)).toBe(strip(w));
  });

  it('Menge folgt der Fanbasis (kleiner Verein wenige, großer viele Posts je Woche)', () => {
    // ohne Medienteam: es geht um die Posts der Fans (Beiträge des eigenen Vereins hängen am Medienteam, S-02b)
    const perWeek = (fanBase: number) => {
      let n = 0;
      for (let k = 0; k < 20; k++) {
        // ohne Vereinsleben: Anlässe (P-12, auch als Schwall) haben eigene Posts und sind hier nicht gemeint
        const x = { ...w, clubs: w.clubs.map((c) => (c.id === me.id ? { ...c, fanBase, business: { ...c.business, media: 'none' as const }, events: { ...c.events, log: [] }, feed: { posts: [], roster: [], last: core.addDays(w.date, -7 - k) } } : c)) };
        const date = core.addDays(w.date, -k);
        n += runFeed(x, me.id, date, []).clubs.find((c) => c.id === me.id)!.feed.posts.length;
      }
      return n / 20;
    };
    const small = perWeek(10), big = perWeek(95);
    expect(small).toBeLessThan(2);
    expect(big).toBeGreaterThan(small * 3);
  });
});
