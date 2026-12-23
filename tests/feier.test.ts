/** Meisterfeier (P-31): Ablauf der Folien, Daten zum Titel und Texte; Bilddateien samt Maske vorhanden. */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { buildSlides, partyData, titleOf } from '../apps/web/src/components/feier/show.ts';
import { HEADLINES, PARAGRAPHS, SUBLINES } from '../apps/web/src/components/feier/texts.ts';
import { aiSeason } from './fixtures.ts';

const pool = (n: number) => (g: string) => Array.from({ length: n }, (_, i) => `feier/${g}-${i + 1}`);

describe('Meisterfeier', () => {
  it('beginnt mit dem Pokal, zeigt sechs verschiedene Feierbilder und endet mit der Mannschaft', () => {
    const s = buildSlides('x', pool(12));
    expect(s.map((x) => x.kind)).toEqual(['trophy', 'photo', 'playoffs', 'photo', 'table', 'photo', 'best', 'photo', 'fans', 'photo', 'paper', 'photo', 'team']);
    const photos = s.filter((x) => x.kind === 'photo').map((x) => x.img);
    expect(new Set(photos).size).toBe(6);
    expect(buildSlides('x', pool(12))).toEqual(s);
    expect(buildSlides('y', pool(12))).not.toEqual(s);
  });
  it('kommt auch ohne Bilder aus', () => {
    expect(buildSlides('x', () => []).map((x) => x.kind)).toEqual(['trophy', 'playoffs', 'table', 'best', 'fans', 'paper', 'team']);
  });
  it('nur der Meister feiert; Folien sind gefüllt, kein Platzhalter bleibt stehen', () => {
    const w = aiSeason();
    const champ = w.competitions[0].champion!;
    expect(partyData(w, w.clubs.find((c) => c.id !== champ)!.id)).toBeNull();
    expect(titleOf(w, champ)).not.toBeNull();
    const d = partyData(w, champ)!;
    expect(d.road.length).toBeGreaterThanOrEqual(3);
    for (const r of d.road) expect(r.games.filter((g) => g.own > g.opp).length).toBe(r.won);
    expect(d.best.length).toBe(4);
    expect(d.team.length).toBeGreaterThan(18);
    expect(d.posts.length).toBe(6);
    const text = [d.paper.headline, d.paper.sub, ...d.paper.paras, ...d.posts.flatMap((p) => [p.text, p.name, p.handle])].join('\n');
    expect(text).not.toMatch(/[{}]|undefined|NaN/);
    for (const p of d.posts) expect(p.name && p.handle).toBeTruthy();
  });
  it('jede Textliste hat eine Zeile ohne Bedingung', () => {
    for (const list of [HEADLINES, SUBLINES, ...PARAGRAPHS]) expect(list.some((l) => !l.if)).toBe(true);
  });
  it('zu jedem Bild mit Vereinsfarbe (Typ S) gibt es Bild und Maske', () => {
    const src = readFileSync(new URL('../apps/web/src/images.ts', import.meta.url), 'utf8');
    const keys = [...src.matchAll(/(feier\/[a-z]+-\d+)\^/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    const missing = keys.flatMap((k) => ['', '-maske'].map((s) => `${k}${s}.webp`)).filter((f) => !existsSync(new URL(`../apps/web/public/images/${f}`, import.meta.url)));
    expect(missing).toEqual([]);
  });
});
