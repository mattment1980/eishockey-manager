/**
 * Tutorial (T-12): Jede Zielmarke einer Tour muss in der Oberfläche stehen, sonst zeigt der Hinweis ins Leere.
 * Gesucht wird `data-tour="ziel"`, `data-tour={… 'ziel' …}` oder `tour="ziel"` in apps/web/src.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PAGE_GUIDES } from '../apps/web/src/tutorial/pages.ts';
import { TOUR } from '../apps/web/src/tutorial/tour.ts';
import { FIRST_HINTS } from '../apps/web/src/tutorial/hints.ts';
import { OFFSEASON_PHASES, injuryStatus } from '@ehm/core';
import { offseasonPhase } from '@ehm/data';
import { human60, humanSeason } from './fixtures.ts';

const ROOT = join(__dirname, '../apps/web/src');
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) && !p.includes('tutorial') ? [p] : [];
  });
}
const source = files(ROOT).map((f) => readFileSync(f, 'utf8')).join('\n');
const marked = (t: string) =>
  (/^tab-/.test(t) && source.includes('data-tour={`tab-${t.id}`}') && source.includes(`id: '${t.slice(4)}'`)) ||
  source.includes(`data-tour="${t}"`) || new RegExp(`(data-tour|tour)=\\{[^}]*'${t}'`).test(source) || source.includes(`tour={help ? '${t}'`);

describe('Tutorial', () => {
  it('Seiten-Touren: eindeutige Kennungen, jede mit Seitenkopf-Schritt und Text', () => {
    const ids = PAGE_GUIDES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of PAGE_GUIDES) {
      expect(g.id).toBe(g.sub ? `${g.tab}.${g.sub}` : g.tab);
      expect(g.steps.length).toBeGreaterThan(1);
      expect(['page-banner', 'phase-banner']).toContain(g.steps[0].target);
      for (const s of g.steps) expect(s.text.length).toBeGreaterThan(20);
    }
  });

  it('alle Zielmarken stehen in der Oberfläche', () => {
    const targets = [...PAGE_GUIDES.flatMap((g) => g.steps), ...TOUR].map((s) => s.target).filter((t): t is string => !!t);
    const missing = [...new Set(targets)].filter((t) => !marked(t));
    expect(missing).toEqual([]);
  });

  it('keine Engine-Zahlen in den Tour-Texten (Leistung/Stärke in Prozent)', () => {
    const texts = [...PAGE_GUIDES.flatMap((g) => g.steps), ...TOUR].map((s) => s.text).join('\n');
    expect(texts).not.toMatch(/\d+ ?% (Leistung|Stärke|stärker|schwächer|besser|schlechter)/);
  });

  it('Sommerpause: jede Phase hat eine Seiten-Tour; Hinweise zeigen auf vorhandene Touren', () => {
    const ids = new Set(PAGE_GUIDES.map((g) => g.id));
    for (const ph of OFFSEASON_PHASES) expect(ids.has(`match.${ph.id}`)).toBe(true);
    const hintIds = FIRST_HINTS.map((h) => h.id);
    expect(new Set(hintIds).size).toBe(hintIds.length);
    for (const h of FIRST_HINTS) if (typeof h.page === 'string') expect(ids.has(h.page)).toBe(true);
    const texts = FIRST_HINTS.map((h) => h.text).join('\n');
    expect(texts).not.toMatch(/\d+ ?% (Leistung|Stärke|stärker|schwächer|besser|schlechter)/);
  });

  it('Hinweis-Bedingungen laufen auf echten Spielständen', () => {
    for (const w of [human60(), humanSeason()]) {
      const c = w.clubs.find((x) => x.controller.type === 'human')!;
      const ph = offseasonPhase(w);
      const fired = FIRST_HINTS.filter((h) => h.when(w, c, ph)).map((h) => h.id);
      expect(Array.isArray(fired)).toBe(true);
    }
    // Verletzter beim Manager-Verein → Hinweis „Der erste Verletzte“
    const w0 = human60();
    const c = w0.clubs.find((x) => x.controller.type === 'human')!;
    const injury = FIRST_HINTS.find((h) => h.id === 'injury')!;
    const hurt = w0.players.find((p) => p.contract && injuryStatus(p, w0.date) === 'injured')!;
    expect(hurt).toBeTruthy();
    const w = { ...w0, players: w0.players.map((p) => (p.id === hurt.id ? { ...p, contract: { ...p.contract!, clubId: c.id } } : p)) };
    expect(injury.when(w, c, offseasonPhase(w))).toBe(true);
  });
});
