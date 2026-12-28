/** Auswahl der langsamen Tests zu einer Änderung (scripts/test-auswahl.ts, `pnpm check:nah`, A-97) */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ELSEWHERE, ROOT, configAreas, coreAreas, select, testFolders } from '../../scripts/test-auswahl.ts';

const TESTS = join(ROOT, 'tests');

describe('Testordner und Auswahl', () => {
  it('jeder Ordner ist ein Bereich aus core oder data, lab, web, struktur; keine Testdatei liegt daneben', () => {
    const known = [...coreAreas(), 'data', 'lab', 'web', 'struktur'];
    for (const f of testFolders()) expect(known, f).toContain(f);
    expect(readdirSync(TESTS).filter((f) => f.endsWith('.test.ts'))).toEqual([]);
  });

  it('jeder Bereich aus core hat einen Testordner oder einen genannten Ersatz', () => {
    const folders = testFolders();
    for (const a of coreAreas()) if (a !== 'base') expect(folders.includes(a) || (ELSEWHERE[a] ?? []).some((x) => folders.includes(x)), a).toBe(true);
  });

  it('geänderte Dateien wählen ihre Bereiche', () => {
    expect(select(['packages/core/src/market/index.ts'])).toEqual({ targets: ['market', 'struktur'], all: false });
    expect(select(['packages/core/src/board/board.ts']).targets).toEqual(['finance', 'lead', 'struktur']);
    expect(select(['packages/data/src/lab/analyse.ts']).targets).toEqual(['lab', 'struktur']);
    expect(select(['tests/struktur/auswahl.test.ts']).targets).toContain('struktur/auswahl.test.ts');
    expect(select(['docs/backlog.csv', 'CLAUDE.md'])).toEqual({ targets: [], all: false });
    expect(select(['packages/schema/src/club.ts']).all).toBe(true);
    expect(select(['packages/core/src/base/rng.ts']).all).toBe(true);
  });

  it('Stellschrauben wählen die Bereiche, die sie lesen', () => {
    expect(configAreas('duels.ts')).toEqual(['engine']);
    expect(configAreas('grounds.ts')).toContain('arena');
    expect(select(['packages/core/src/config/duels.ts']).targets).toEqual(['engine', 'struktur']);
  });

  it('die Bereiche von check:params nennen vorhandene Testdateien', () => {
    const src = readFileSync(join(ROOT, 'scripts/check.ts'), 'utf8'), block = src.slice(src.indexOf('const AREAS'), src.indexOf('\n};'));
    const files = [...block.matchAll(/tests: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
    expect(files.length).toBeGreaterThan(40);
    for (const f of files) expect(existsSync(join(TESTS, `${f}.test.ts`)), f).toBe(true);
  });
});
