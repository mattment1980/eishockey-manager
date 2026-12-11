/**
 * Dateien verschieben und alle relativen Importe anpassen (P-10 Block C, Schritt 2).
 *
 * Aufruf: pnpm tsx scripts/verschieben.ts [--trocken] [--root <pfad>] <alt> <neu> [<alt> <neu> …]
 *   <alt>/<neu>: Datei oder Ordner, relativ zum Repo. Ein Ordner zieht mit allen Dateien darunter um.
 *   --trocken: nur berichten, nichts ändern.
 *
 * Passt an (in packages/, apps/, tests/, scripts/ und Wurzel-*.ts): `import`, `import type`,
 * `export … from`, `export * from`, dynamisches `import('…')` und Typ-`import('…')` – in den
 * verschobenen Dateien und in allen Dateien, die auf sie zeigen. Die Endung bleibt, wie sie war.
 * Verschoben wird mit `git mv` (Verlauf bleibt).
 *
 * Meldet, ändert aber nicht: alte Pfade als Zeichenkette (z. B. `new URL(…)`, Erlaubnislisten),
 * in Kommentaren und unter docs/ bzw. *.md.
 * Danach Pflicht: `pnpm typecheck`.
 */
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export interface MoveReport {
  moved: [string, string][];
  edits: { file: string; from: string; to: string }[];
  /** Fundstellen des alten Pfads außerhalb von Importen: Datei:Zeile – Text */
  mentions: string[];
  /** Relative Importe ohne auflösbares Ziel (nur Hinweis) */
  unresolved: string[];
}

const CODE_DIRS = ['packages', 'apps', 'tests', 'scripts'];
const CODE_EXT = /\.(ts|tsx|mts|cts)$/;

function listFiles(root: string): string[] {
  const out = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  return out.filter((f) => fs.existsSync(path.join(root, f)));
}

/** Alle Modul-Pfade einer Datei mit Lage der Zeichenkette (ohne Anführungszeichen). */
function specifiers(file: string, text: string): { spec: string; start: number; end: number }[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: { spec: string; start: number; end: number }[] = [];
  const add = (lit: ts.StringLiteralLike) => out.push({ spec: lit.text, start: lit.getStart(sf) + 1, end: lit.getEnd() - 1 });
  const visit = (n: ts.Node) => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteralLike(n.moduleSpecifier)) add(n.moduleSpecifier);
    else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) add(n.arguments[0]);
    else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteral(n.argument.literal)) add(n.argument.literal);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

const posix = (p: string) => p.split(path.sep).join('/');

export function moveFiles(root: string, pairs: [string, string][], opts: { dry?: boolean } = {}): MoveReport {
  const all = listFiles(root);
  const allSet = new Set(all);
  // Umzugsliste Datei → Datei
  const map = new Map<string, string>();
  const folders: string[] = [];
  for (const [a0, b0] of pairs) {
    const a = posix(path.normalize(a0)).replace(/\/$/, ''), b = posix(path.normalize(b0)).replace(/\/$/, '');
    if (allSet.has(a)) {
      if (fs.existsSync(path.join(root, b))) throw new Error(`Ziel existiert schon: ${b}`);
      map.set(a, b);
      continue;
    }
    const inside = all.filter((f) => f.startsWith(a + '/'));
    if (!inside.length) throw new Error(`Nicht gefunden: ${a}`);
    folders.push(a + '/');
    for (const f of inside) {
      const t = b + f.slice(a.length);
      if (fs.existsSync(path.join(root, t))) throw new Error(`Ziel existiert schon: ${t}`);
      map.set(f, t);
    }
  }
  const targets = new Set(map.values());
  if (targets.size !== map.size) throw new Error('Zwei Dateien hätten dasselbe Ziel');

  const codeFiles = all.filter((f) => CODE_EXT.test(f) && (CODE_DIRS.some((d) => f.startsWith(d + '/')) || !f.includes('/')));
  const report: MoveReport = { moved: [...map], edits: [], mentions: [], unresolved: [] };
  const newText = new Map<string, string>();

  for (const f of codeFiles) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    const fNew = map.get(f) ?? f;
    const edits: { start: number; end: number; spec: string }[] = [];
    for (const s of specifiers(f, text)) {
      if (!s.spec.startsWith('./') && !s.spec.startsWith('../')) continue;
      const target = posix(path.normalize(path.join(path.dirname(f), s.spec)));
      if (!allSet.has(target)) {
        if (map.has(f) || [...map.keys()].some((k) => target.startsWith(k.replace(/\.[^.]+$/, '')))) report.unresolved.push(`${f}: ${s.spec}`);
        continue;
      }
      const tNew = map.get(target) ?? target;
      if (fNew === f && tNew === target) continue;
      let spec = posix(path.relative(path.dirname(fNew), tNew));
      if (!spec.startsWith('.')) spec = './' + spec;
      if (spec !== s.spec) {
        edits.push({ start: s.start, end: s.end, spec });
        report.edits.push({ file: f, from: s.spec, to: spec });
      }
    }
    if (edits.length) {
      let t = text;
      for (const e of edits.sort((a, b) => b.start - a.start)) t = t.slice(0, e.start) + e.spec + t.slice(e.end);
      newText.set(f, t);
    }
  }

  // Erwähnungen außerhalb von Importen (Code, Kommentare, Doku): voller Pfad ab Repo und Pfad ab src/
  const needles = [...map.keys(), ...folders].flatMap((k) => {
    const n = [k];
    const i = k.indexOf('/src/');
    if (i >= 0) n.push(k.slice(i + 5));
    return n;
  });
  const textFiles = all.filter((f) => /\.(ts|tsx|md|json|mjs|csv|yml|yaml)$/.test(f) && !f.includes('node_modules') && !f.endsWith('pnpm-lock.yaml'));
  for (const f of textFiles) {
    const lines = fs.readFileSync(path.join(root, f), 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (/^\s*(import|export)\b.*\bfrom\s/.test(line) || /^\s*\}\s*from\s/.test(line) || /\bimport\(\s*['"]/.test(line)) return;
      for (const n of needles) {
        const at = line.indexOf(n);
        if (at < 0) continue;
        const before = line[at - 1];
        if (before && /[\w.-]/.test(before)) continue; // z. B. „youthPlan.ts“ für „plan.ts“
        if (before === '/' && !line.slice(0, at).endsWith('src/')) continue; // „k08/rng.ts“ ist nicht „rng.ts“
        report.mentions.push(`${f}:${i + 1} – ${line.trim().slice(0, 140)}`);
        break;
      }
    });
  }

  if (!opts.dry) {
    for (const [f, t] of newText) fs.writeFileSync(path.join(root, f), t);
    for (const [a, b] of map) {
      fs.mkdirSync(path.dirname(path.join(root, b)), { recursive: true });
      execFileSync('git', ['mv', a, b], { cwd: root });
    }
    // leere Ordner entfernen
    for (const a of map.keys()) {
      let d = path.dirname(path.join(root, a));
      while (d.startsWith(root + path.sep) && fs.existsSync(d) && fs.readdirSync(d).length === 0) { fs.rmdirSync(d); d = path.dirname(d); }
    }
  }
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const argv = process.argv.slice(2);
  const dry = argv.includes('--trocken');
  const ri = argv.indexOf('--root');
  const root = ri >= 0 ? path.resolve(argv[ri + 1]) : path.resolve(import.meta.dirname, '..');
  const rest = argv.filter((a, i) => a !== '--trocken' && (ri < 0 || (i !== ri && i !== ri + 1)));
  if (!rest.length || rest.length % 2) { console.error('Aufruf: verschieben.ts [--trocken] [--root <pfad>] <alt> <neu> [<alt> <neu> …]'); process.exit(2); }
  const pairs: [string, string][] = [];
  for (let i = 0; i < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]]);
  const r = moveFiles(root, pairs, { dry });
  console.log(`${dry ? '[trocken] ' : ''}${r.moved.length} Dateien, ${r.edits.length} Importe in ${new Set(r.edits.map((e) => e.file)).size} Dateien angepasst`);
  for (const [a, b] of r.moved) console.log(`  ${a} → ${b}`);
  if (r.unresolved.length) console.log(`\nNicht aufgelöste relative Importe (prüfen):\n  ${r.unresolved.join('\n  ')}`);
  if (r.mentions.length) console.log(`\nAlter Pfad außerhalb von Importen (nicht geändert, ${r.mentions.length}):\n  ${r.mentions.slice(0, 60).join('\n  ')}${r.mentions.length > 60 ? `\n  … ${r.mentions.length - 60} weitere` : ''}`);
  if (!dry) console.log('\nJetzt: pnpm typecheck');
}
