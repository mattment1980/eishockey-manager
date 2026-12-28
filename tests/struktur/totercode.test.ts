/**
 * Wächter gegen Überbleibsel (B-11, Matthias 11.12.2026): Mechaniken wurden früher durch Entfernen des Aufrufs abgeschaltet, Funktion,
 * Stellschrauben und Katalog-Einträge blieben stehen – das Labor maß dann Stellschrauben ohne jede Wirkung.
 *  (i)  Jede Stellschraube im Katalog des Labors (`data/lab/catalog.ts`) wird außerhalb der Konfiguration im Code gelesen.
 *  (ii) Jede exportierte Funktion in `core` wird irgendwo verwendet (Kommentare zählen nicht).
 */
import { describe, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { LAB } from '@ehm/data';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const REPO = new URL('../..', import.meta.url).pathname;
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (f === 'node_modules' || f === 'dist') return [];
  return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : [];
});
/** Quelltext ohne Kommentare (grob: Block- und Zeilenkommentare; Zeichenketten mit // sind hier ohne Belang) */
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const SRC = new Map<string, string>();
for (const dir of ['packages/core/src', 'packages/data/src', 'packages/sim/src', 'apps/web/src', 'tests', 'scripts']) {
  for (const f of walk(join(REPO, dir))) SRC.set(relative(REPO, f), code(readFileSync(f, 'utf8')));
}

describe('Wächter gegen Überbleibsel', () => {
  langsam('(i) jede Stellschraube im Katalog des Labors wird im Code gelesen', () => {
    const unread: string[] = [];
    for (const p of LAB.LAB_PARAMS) {
      const parts = p.path.split('.');
      const [obj, key] = [parts[0], parts[1]];
      // Dateien außerhalb der Konfiguration und des Katalogs, die das Objekt einführen (auch unter anderem Namen)
      let read = false;
      for (const [f, s] of SRC) {
        if (!f.startsWith('packages/core/src/') && !f.startsWith('packages/data/src/')) continue;
        if (f.includes('/config/') || f.endsWith('lab/catalog.ts')) continue;
        const names = [obj];
        for (const m of s.matchAll(new RegExp(`\\b${obj}\\s+as\\s+(\\w+)`, 'g'))) names.push(m[1]);
        for (const m of s.matchAll(new RegExp(`(?:const|let)\\s+(\\w+)\\s*=\\s*${obj}\\b`, 'g'))) names.push(m[1]);
        if (!names.some((n) => new RegExp(`\\b${n}\\b`).test(s))) continue;
        if (names.some((n) => new RegExp(`\\b${n}\\s*(\\??\\.)\\s*${key}\\b|\\b${n}\\s*\\[`).test(s)) || new RegExp(`\\{[^}]*\\b${key}\\b[^}]*\\}\\s*=\\s*${obj}\\b`).test(s)) { read = true; break; }
      }
      if (!read) unread.push(p.path);
    }
    expect(unread).toEqual([]);
  });

  /** Bekannte, bewusst stehen gelassene Funktionen ohne Verwendung (Aufräumen in A-30 / P-10) */
  const ALLOWED = new Set(['youth/youth.ts:academyRating', 'base/playerTypes.ts:readSkaterType']);

  langsam('(ii) jede exportierte Funktion in core wird verwendet', () => {
    const unused: string[] = [];
    for (const [f, s] of SRC) {
      if (!f.startsWith('packages/core/src/')) continue;
      for (const m of s.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)) {
        const n = m[1];
        const re = new RegExp(`\\b${n}\\b`, 'g');
        let uses = (s.match(re)?.length ?? 0) - 1;
        for (const [g, t] of SRC) if (g !== f) uses += t.match(re)?.length ?? 0;
        const key = `${relative(join(REPO, 'packages/core/src'), join(REPO, f))}:${n}`;
        if (uses === 0 && !ALLOWED.has(key)) unused.push(key);
      }
    }
    expect(unused).toEqual([]);
  });
});
