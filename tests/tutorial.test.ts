/**
 * Tutorial (T-12): Jede Zielmarke einer Tour muss in der Oberfläche stehen, sonst zeigt der Hinweis ins Leere.
 * Gesucht wird `data-tour="ziel"`, `data-tour={… 'ziel' …}` oder `tour="ziel"` in apps/web/src.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PAGE_GUIDES } from '../apps/web/src/tutorial/pages.ts';
import { TOUR } from '../apps/web/src/tutorial/tour.ts';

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
      expect(g.steps[0].target).toBe('page-banner');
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
});
