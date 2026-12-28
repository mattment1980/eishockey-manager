/**
 * Welche langsamen Tests gehören zu einer Änderung? (A-97) Ordner unter `tests/` heißen wie die Bereiche in `core/src`, dazu
 * `data`, `lab`, `web` und `struktur` (Wächter über den Code). Genutzt von `pnpm check:nah` (scripts/check.ts), geprüft in
 * tests/struktur/auswahl.test.ts. Die schnellen Tests laufen immer alle; vor dem Merge läuft ohnehin die ganze Reihe.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..');
const CORE = join(ROOT, 'packages/core/src');
const list = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? list(join(d, f)) : f.endsWith('.ts') ? [join(d, f)] : []));

/** Ordner mit Tests */
export const testFolders = (): string[] => readdirSync(join(ROOT, 'tests'), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => d.name).sort();
/** Bereiche in `core/src` (ohne Stellschrauben und Inhalte) */
export const coreAreas = (): string[] => readdirSync(CORE, { withFileTypes: true }).filter((d) => d.isDirectory() && !['config', 'content'].includes(d.name)).map((d) => d.name).sort();

/** Bereiche ohne eigenen Testordner: wo ihre Regeln geprüft werden */
export const ELSEWHERE: Record<string, string[]> = { board: ['lead', 'finance'], competition: ['season'], marketing: ['market', 'finance', 'arena'] };
/** Davon hängt alles ab: alle langsamen Tests */
const ALL = /^(packages\/schema\/|packages\/core\/src\/(base\/|index\.ts)|tests\/[^/]+\.ts$|scripts\/test-fixtures\.ts|vitest\.config\.ts|package\.json|pnpm-lock\.yaml|tsconfig)/;

/** Bereiche, die eine Datei aus `config/` lesen: über den Import oder über `CONFIG.<Name>` */
export function configAreas(file: string): string[] {
  const names = [...readFileSync(join(CORE, 'config', file), 'utf8').matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
  if (!names.length) return [];
  const one = `(?:${names.join('|')})`, reads = new RegExp(`import \\{[^}]*\\b${one}\\b[^}]*\\} from '[^']*config/|\\bCONFIG\\.${one}\\b`);
  return coreAreas().filter((a) => list(join(CORE, a)).some((f) => reads.test(readFileSync(f, 'utf8'))));
}

/** Testordner (oder einzelne Testdateien, relativ zu `tests/`) zu den geänderten Dateien; „alle“ = jede langsame Prüfung */
export function select(changed: string[]): { targets: string[]; all: boolean } {
  const out = new Set<string>(), folders = testFolders();
  const add = (areas: string[]) => { for (const a of areas) for (const t of folders.includes(a) ? [a] : ELSEWHERE[a] ?? []) out.add(t); };
  let all = false;
  for (const f of changed) {
    const own = /^tests\/(.+\/.+\.test\.ts)$/.exec(f), core = /^packages\/core\/src\/(\w+)\/(.+)$/.exec(f);
    if (own) { if (existsSync(join(ROOT, f))) out.add(own[1]); }
    else if (ALL.test(f)) all = true;
    else if (core?.[1] === 'config') { if (core[2] === 'index.ts' || !existsSync(join(ROOT, f))) all = true; else { const a = configAreas(core[2]); if (a.includes('base')) all = true; add(a); } }
    else if (core?.[1] === 'content') add(core[2].startsWith('events') ? ['effects'] : ['media', 'effects']);
    else if (core) add([core[1]]);
    else if (f.startsWith('packages/data/src/lab/') || f.startsWith('packages/sim/') || f.startsWith('scripts/')) add(['lab']);
    else if (f.startsWith('packages/data/')) add(['data', 'season']);
    else if (f.startsWith('apps/web/')) add(['web']);
  }
  // Wächter über den Code gelten für jede Änderung an Code
  if (changed.some((f) => /\.(ts|tsx)$/.test(f))) out.add('struktur');
  return { targets: [...out].sort(), all };
}

/** Geänderte Dateien: was noch nicht eingecheckt ist, sonst alles auf dem Zweig gegenüber `main`; `since` = gegen diesen Stand */
export function changedFiles(since?: string): { files: string[]; against: string } {
  const git = (...a: string[]) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const against = (ref: string) => [...new Set([...git('diff', '--name-only', ref), ...git('ls-files', '-o', '--exclude-standard')])];
  if (since) return { files: against(since), against: since };
  const open = against('HEAD');
  return open.length ? { files: open, against: 'letzter Commit' } : { files: against(git('merge-base', 'HEAD', 'origin/main')[0]), against: 'main' };
}
