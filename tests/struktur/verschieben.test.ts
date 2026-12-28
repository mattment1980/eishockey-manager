// Werkzeug zum Verschieben (scripts/verschieben.ts) an einem Probeordner: alle Importformen,
// Datei- und Ordnerumzug, Importe in und auf die verschobenen Dateien, Meldung alter Pfade. (P-10 C 2)
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';
import { moveFiles } from '../../scripts/verschieben.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

function probe(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'verschieben-'));
  const w = (f: string, t: string) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), t); };
  w('packages/p/src/a/x.ts', `export const X = 1;\nexport type T = { n: number };\nexport function f(): number { return X; }\n`);
  w('packages/p/src/b/y.ts', [
    `import { X, f } from '../a/x.ts';`,
    `import type { T } from '../a/x.ts';`,
    `import { Z } from '../z.ts';`,
    `export * from '../a/x.ts';`,
    `export { f as g } from '../a/x.ts';`,
    `export type U = import('../a/x.ts').T;`,
    `export const Y: T = { n: X + f() + Z };`,
    `export async function lazy() { return (await import('../a/x.ts')).X; }`,
    `// siehe a/x.ts`,
  ].join('\n') + '\n');
  w('packages/p/src/b/inner/w.ts', `import { Y } from '../y.ts';\nimport { Z } from '../../z.ts';\nexport const W = Y.n + Z;\n`);
  w('packages/p/src/z.ts', `export const Z = 2;\n`);
  w('packages/p/src/index.ts', `export * from './a/x.ts';\nexport * from './b/y.ts';\nexport { W } from './b/inner/w.ts';\n`);
  w('tests/t.ts', `import { W } from '../packages/p/src/b/inner/w.ts';\nimport { X } from '../packages/p/src/a/x.ts';\nconst list = ['packages/p/src/a/x.ts'];\nexport const v = W + X + list.length;\n`);
  w('docs/notiz.md', 'Die Datei `a/x.ts` und packages/p/src/b/y.ts.\nDer Ordner `b/inner/`.\n');
  w('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true, allowImportingTsExtensions: true, noEmit: true }, include: ['packages/*/src/**/*.ts', 'tests/**/*.ts'] }));
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['add', '.'], { cwd: root });
  execFileSync('git', ['-c', 'user.email=p@p', '-c', 'user.name=p', 'commit', '-qm', 'probe'], { cwd: root });
  return root;
}

function typeErrors(root: string): string[] {
  const cfg = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
  const p = ts.createProgram(parsed.fileNames, parsed.options);
  return ts.getPreEmitDiagnostics(p).map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
}

describe('verschieben', () => {
  langsam('Probeordner ist vorher fehlerfrei', () => {
    expect(typeErrors(probe())).toEqual([]);
  });

  langsam('verschiebt Datei und Ordner, passt alle Importformen an, Typprüfung bleibt grün', () => {
    const root = probe();
    const r = moveFiles(root, [['packages/p/src/a/x.ts', 'packages/p/src/base/x.ts'], ['packages/p/src/b', 'packages/p/src/deep/b2']]);
    expect(r.moved.length).toBe(3);
    expect(fs.existsSync(path.join(root, 'packages/p/src/a'))).toBe(false); // leerer Ordner entfernt
    const y = fs.readFileSync(path.join(root, 'packages/p/src/deep/b2/y.ts'), 'utf8');
    expect(y.match(/'\.\.\/\.\.\/base\/x\.ts'/g)?.length).toBe(6); // import, import type, export *, export {}, import()-Typ, dynamisch
    expect(y).toContain(`from '../../z.ts'`); // Import in der verschobenen Datei auf eine nicht verschobene
    expect(y).toContain('// siehe a/x.ts'); // Kommentar bleibt
    const wf = fs.readFileSync(path.join(root, 'packages/p/src/deep/b2/inner/w.ts'), 'utf8');
    expect(wf).toContain(`from '../y.ts'`); // innerhalb des Ordners unverändert
    expect(wf).toContain(`from '../../../z.ts'`);
    const t = fs.readFileSync(path.join(root, 'tests/t.ts'), 'utf8');
    expect(t).toContain(`'../packages/p/src/deep/b2/inner/w.ts'`);
    expect(t).toContain(`const list = ['packages/p/src/a/x.ts'];`); // Zeichenkette nur gemeldet
    expect(r.mentions.some((m) => m.startsWith('tests/t.ts:3'))).toBe(true);
    expect(r.mentions.some((m) => m.startsWith('docs/notiz.md:1'))).toBe(true);
    expect(r.mentions.some((m) => m.startsWith('docs/notiz.md:2'))).toBe(true); // Ordnername
    const status = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
    expect(status).toMatch(/^R {2}packages\/p\/src\/a\/x\.ts -> packages\/p\/src\/base\/x\.ts/m); // git mv
    expect(typeErrors(root)).toEqual([]);
  });

  it('trocken ändert nichts; Ziel, das schon existiert, bricht ab', () => {
    const root = probe();
    const r = moveFiles(root, [['packages/p/src/z.ts', 'packages/p/src/base/z.ts']], { dry: true });
    expect(r.edits.length).toBe(2); // y.ts und w.ts
    expect(fs.existsSync(path.join(root, 'packages/p/src/z.ts'))).toBe(true);
    expect(() => moveFiles(root, [['packages/p/src/z.ts', 'packages/p/src/index.ts']])).toThrow(/existiert/);
  });

  langsam('Aufruf von der Kommandozeile liest alle Paare', () => {
    const root = probe();
    const out = execFileSync('node', ['--import', 'tsx', path.resolve('scripts/verschieben.ts'), '--trocken', '--root', root, 'packages/p/src/z.ts', 'packages/p/src/base/z.ts'], { encoding: 'utf8' });
    expect(out).toContain('[trocken] 1 Dateien, 2 Importe in 2 Dateien');
  });
});
