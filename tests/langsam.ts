/**
 * Langsame Tests (ab rund 2 Sekunden) heißen in ihrer Datei `langsam` statt `it`. Der volle Lauf rechnet sie immer; `pnpm check:nah`
 * rechnet sie nur in den Ordnern oder Dateien, die zur Änderung gehören (`EHM_LANGSAM`, Kommaliste relativ zu `tests/`, leer = keine).
 */
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { it } from 'vitest';

/** @param url `import.meta.url` der Testdatei */
export function langsamIn(url: string): typeof it {
  const only = process.env.EHM_LANGSAM;
  if (only === undefined) return it;
  const file = relative(import.meta.dirname, fileURLToPath(url)).replaceAll('\\', '/');
  return only.split(',').some((p) => p && (file === p || file.startsWith(`${p}/`))) ? it : (it.skip as typeof it);
}
