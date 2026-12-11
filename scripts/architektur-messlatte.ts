/**
 * Messlatte der Schichten in packages/core/src (P-10 Block C, Schritt 1). Liest nur.
 *
 * Jeder importierte Name wird bis zu seiner Deklaration verfolgt; es zählt der Bereich der
 * Ursprungsdatei, nicht der importierten Datei (keine `index.ts` kann quer weiterleiten).
 * Typ-Importe zählen mit, `base` zählt mit, `content/events/{compile,hooks,format}` gehören zu `effects`.
 *
 * Zuordnung und Reihenfolge: scripts/architektur-schichten.json.
 * - „Ist“: nur die Datei-Zuordnung. Ziel: 0 nach Schritt 3 (Gruppe i).
 * - „offen nach Plan“: Ist, wobei die Umzüge aus `umzuege` schon als erledigt gelten
 *   (für importierende und importierte Deklarationen; private Helfer ziehen mit ihren Nutzern).
 *   Muss von Anfang an 0 sein – sonst fehlt im Plan ein Umzug.
 *
 * Aufruf: pnpm tsx scripts/architektur-messlatte.ts [--liste] [--plan]
 *   --liste  jeden Verstoß mit Namen ausgeben
 *   --plan   auch die durch Umzüge gelösten Verstöße auflisten
 * Ausgang 1 bei unbekanntem Bereich oder Datei ohne Bereich; die Zahl der Verstöße selbst ist kein Fehler.
 */
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..');
const CORE = path.join(REPO, 'packages/core/src') + '/';
const args = new Set(process.argv.slice(2));

type Mapping = { reihenfolge: string[]; dateien: Record<string, string[]>; umzuege: Record<string, string> };
const MAP: Mapping = JSON.parse(fs.readFileSync(path.join(REPO, 'scripts/architektur-schichten.json'), 'utf8'));
const RANK = new Map(MAP.reihenfolge.map((d, i) => [d, i]));
const NEUTRAL = new Set(['config', 'content', 'weg']);
const errors: string[] = [];

for (const [key, d] of Object.entries(MAP.umzuege)) {
  if (!RANK.has(d) && !NEUTRAL.has(d)) errors.push(`Umzug ${key}: unbekannter Bereich „${d}“`);
}
for (const d of Object.keys(MAP.dateien)) if (!RANK.has(d)) errors.push(`Bereich „${d}“ fehlt in der Reihenfolge`);

/** Bereich einer Datei (Pfad relativ zu core/src). */
function domOf(rel: string): string {
  if (rel.startsWith('config/')) return 'config';
  let hit: string | undefined;
  for (const [d, list] of Object.entries(MAP.dateien)) {
    for (const p of list) {
      if (p.endsWith('/') ? rel.startsWith(p) : rel === p) {
        if (hit && hit !== d) errors.push(`${rel}: zwei Bereiche (${hit}, ${d})`);
        hit = d;
      }
    }
  }
  if (hit) return hit;
  if (rel.startsWith('content/')) return 'content';
  if (rel === 'index.ts') return 'root';
  errors.push(`${rel}: ohne Bereich`);
  return '?';
}

const cfg = ts.readConfigFile(path.join(REPO, 'tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, REPO);
const program = ts.createProgram(parsed.fileNames, { ...parsed.options, incremental: false, tsBuildInfoFile: undefined, noEmit: true });
const checker = program.getTypeChecker();
const rel = (f: string) => (f.startsWith(CORE) ? f.slice(CORE.length) : null);

/** Ursprung eines Symbols: Datei (relativ zu core/src, sonst null) und Name der Deklaration. */
function originOf(sym: ts.Symbol | undefined): { file: string | null; name: string } | null {
  if (!sym) return null;
  let s = sym;
  if (s.flags & ts.SymbolFlags.Alias) {
    try { s = checker.getAliasedSymbol(s); } catch { return null; }
  }
  const d = s.declarations?.[0];
  if (!d) return null;
  return { file: rel(d.getSourceFile().fileName), name: s.name };
}

/** Namen der obersten Deklarationen einer Anweisung. */
function declNames(st: ts.Statement): string[] {
  if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isInterfaceDeclaration(st) ||
       ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st)) && st.name) return [st.name.text];
  if (ts.isVariableStatement(st)) return st.declarationList.declarations.map((d) => d.name.getText());
  return [];
}
const isExported = (st: ts.Statement) => !!(ts.getCombinedModifierFlags(st as unknown as ts.Declaration) & ts.ModifierFlags.Export);

/** Wirksamer Bereich einer Deklaration nach Plan (Umzüge, private Helfer folgen ihren Nutzern). */
const planDomCache = new Map<string, Map<string, string>>();
function planDoms(sf: ts.SourceFile, file: string): Map<string, string> {
  const hit = planDomCache.get(file);
  if (hit) return hit;
  const base = domOf(file);
  const dom = new Map<string, string>();
  const exported = new Set<string>();
  const nodes = new Map<string, ts.Node>();
  const symToName = new Map<ts.Symbol, string>();
  for (const st of sf.statements) {
    for (const n of declNames(st)) {
      dom.set(n, MAP.umzuege[`${file}|${n}`] ?? base);
      nodes.set(n, st);
      if (isExported(st)) exported.add(n);
    }
    const ids: ts.Identifier[] = [];
    if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isInterfaceDeclaration(st) ||
         ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st)) && st.name) ids.push(st.name);
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) ids.push(d.name);
    for (const id of ids) { const s = checker.getSymbolAtLocation(id); if (s) symToName.set(s, id.text); }
  }
  // Nutzer je lokaler Deklaration
  const users = new Map<string, Set<string>>();
  for (const [n, node] of nodes) {
    const visit = (x: ts.Node) => {
      if (ts.isIdentifier(x)) {
        const s = checker.getSymbolAtLocation(x);
        const t = s && symToName.get(s);
        if (t && t !== n) { if (!users.has(t)) users.set(t, new Set()); users.get(t)!.add(n); }
      }
      ts.forEachChild(x, visit);
    };
    visit(node);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [n] of nodes) {
      if (exported.has(n) || MAP.umzuege[`${file}|${n}`]) continue;
      const u = users.get(n);
      if (!u || !u.size) continue;
      const ds = new Set([...u].map((x) => dom.get(x)!).filter((d) => d !== 'weg'));
      if (ds.size === 1) {
        const d = [...ds][0];
        if (dom.get(n) !== d) { dom.set(n, d); changed = true; }
      }
    }
  }
  planDomCache.set(file, dom);
  return dom;
}

/** Oberste Deklaration, in der ein Knoten steht (für Importe in Dateien mit Umzügen). */
function enclosingDecl(node: ts.Node): string | null {
  let n: ts.Node = node;
  while (n.parent && !ts.isSourceFile(n.parent)) n = n.parent;
  if (ts.isVariableStatement(n)) {
    for (const d of n.declarationList.declarations) if (node.pos >= d.pos && node.end <= d.end) return d.name.getText();
  }
  const names = declNames(n as ts.Statement);
  return names[0] ?? null;
}

const above = (a: string, b: string) => {
  if (NEUTRAL.has(a) || NEUTRAL.has(b) || a === b) return false;
  const ra = RANK.get(a), rb = RANK.get(b);
  if (ra === undefined || rb === undefined) { errors.push(`unbekannter Bereich in ${a} → ${b}`); return false; }
  return rb > ra;
};

type Viol = { from: string; to: string; fromDom: string; toDom: string; names: Set<string>; open: Set<string> };
const viols = new Map<string, Viol>();
const crossIndex: string[] = [];
const dynamic: string[] = [];
const contentRuntime: string[] = [];

for (const sf of program.getSourceFiles()) {
  const from = rel(sf.fileName);
  if (!from || sf.isDeclarationFile) continue;
  const fromDom = domOf(from);
  if (fromDom === 'config' || from === 'index.ts') continue;

  // Nutzungsstellen je importiertem Alias (für den Plan-Blick)
  const usesOf = new Map<ts.Symbol, Set<string>>();
  const collect = (x: ts.Node) => {
    if (ts.isIdentifier(x) && !(x.parent && (ts.isImportSpecifier(x.parent) || ts.isImportClause(x.parent) || ts.isNamespaceImport(x.parent)))) {
      const s = checker.getSymbolAtLocation(x);
      if (s && s.flags & ts.SymbolFlags.Alias) {
        const d = enclosingDecl(x);
        if (d) { if (!usesOf.has(s)) usesOf.set(s, new Set()); usesOf.get(s)!.add(d); }
      }
    }
    ts.forEachChild(x, collect);
  };
  collect(sf);
  const pd = planDoms(sf, from);

  const record = (toFile: string, name: string, typeOnly: boolean, alias: ts.Symbol | null, isReexport: boolean) => {
    const toDom = domOf(toFile);
    if (fromDom === 'content') {
      if (!typeOnly && toDom !== 'content' && toDom !== 'config') contentRuntime.push(`${from} → ${toFile}: ${name}`);
      return;
    }
    if (!above(fromDom, toDom)) return;
    const key = `${from}|${toFile}`;
    const v = viols.get(key) ?? { from, to: toFile, fromDom, toDom, names: new Set<string>(), open: new Set<string>() };
    viols.set(key, v);
    v.names.add(name + (typeOnly ? ' (Typ)' : ''));
    // nach Plan: Bereich der Ursprungsdeklaration und jeder nutzenden Deklaration
    const toPlan = MAP.umzuege[`${toFile}|${name}`] ?? toDom;
    const users = isReexport ? [null] : [...(alias && usesOf.get(alias)) ?? []];
    const userDoms = users.length ? users.map((u) => (u ? pd.get(u) ?? fromDom : fromDom)) : [fromDom];
    if (toPlan === 'weg' || userDoms.every((d) => d === 'weg' || !above(d, toPlan))) return;
    v.open.add(name);
  };

  const visit = (n: ts.Node) => {
    if (ts.isImportDeclaration(n) && n.importClause) {
      const ic = n.importClause;
      const target = ts.resolveModuleName((n.moduleSpecifier as ts.StringLiteral).text, sf.fileName, parsed.options, ts.sys).resolvedModule?.resolvedFileName;
      const tRel = target ? rel(target) : null;
      const nb = ic.namedBindings;
      if (nb && ts.isNamespaceImport(nb) && tRel) record(tRel, '* as ' + nb.name.text, ic.isTypeOnly, null, false);
      const els: [ts.Identifier, boolean][] = [];
      if (ic.name) els.push([ic.name, ic.isTypeOnly]);
      if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) els.push([e.name, ic.isTypeOnly || e.isTypeOnly]);
      for (const [id, typeOnly] of els) {
        const alias = checker.getSymbolAtLocation(id);
        const o = originOf(alias);
        if (!o || !o.file) continue;
        const isType = typeOnly || !(checker.getAliasedSymbol(alias!).flags & ts.SymbolFlags.Value);
        record(o.file, o.name, isType, alias!, false);
      }
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier) {
      const spec = (n.moduleSpecifier as ts.StringLiteral).text;
      const target = ts.resolveModuleName(spec, sf.fileName, parsed.options, ts.sys).resolvedModule?.resolvedFileName;
      const tRel = target ? rel(target) : null;
      const isIndex = from.endsWith('/index.ts');
      if (!n.exportClause) {
        if (tRel && isIndex && domOf(tRel) !== fromDom) crossIndex.push(`${from} (${fromDom}) export * from ${tRel} (${domOf(tRel)})`);
        else if (tRel && !isIndex) record(tRel, '*', n.isTypeOnly, null, true);
      } else if (ts.isNamedExports(n.exportClause)) {
        for (const e of n.exportClause.elements) {
          const o = originOf(checker.getExportSpecifierLocalTargetSymbol(e));
          if (!o || !o.file) continue;
          if (isIndex) { if (domOf(o.file) !== fromDom) crossIndex.push(`${from} (${fromDom}) export { ${o.name} } aus ${o.file} (${domOf(o.file)})`); }
          else record(o.file, o.name, n.isTypeOnly || e.isTypeOnly, null, true);
        }
      }
    } else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      dynamic.push(`${from}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`);
    } else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteral(n.argument.literal)) {
      const target = ts.resolveModuleName(n.argument.literal.text, sf.fileName, parsed.options, ts.sys).resolvedModule?.resolvedFileName;
      const tRel = target ? rel(target) : null;
      if (tRel) record(tRel, `import(${n.qualifier?.getText() ?? '*'})`, true, null, true);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

if (errors.length) {
  console.error('Fehler in der Zuordnung:\n  ' + [...new Set(errors)].join('\n  '));
  process.exit(1);
}

const all = [...viols.values()].sort((a, b) => (RANK.get(a.fromDom)! - RANK.get(b.fromDom)!) || a.from.localeCompare(b.from));
const pairs = (vs: Viol[]) => new Set(vs.map((v) => `${v.fromDom}→${v.toDom}`)).size;
const open = all.filter((v) => v.open.size);
const typeOnly = all.filter((v) => [...v.names].every((n) => n.endsWith('(Typ)')));

console.log(`Ist: ${all.length} Verstöße (Datei → Ursprungsdatei) in ${pairs(all)} Bereichspaaren` +
  ` – davon ${typeOnly.length} nur mit Typen, ${all.filter((v) => v.fromDom === 'base').length} aus base`);
console.log(`Offen nach Plan (Umzüge als erledigt): ${open.length} in ${pairs(open)} Bereichspaaren`);
console.log(`Weiterleitung quer über index.ts: ${crossIndex.length}  ·  dynamische Importe in core: ${dynamic.length}` +
  `  ·  content/-Daten mit Laufzeit-Import: ${contentRuntime.length}`);

if (args.has('--liste') || args.has('--plan')) {
  console.log('\nVerstöße (Bereich: Datei → Ursprungsdatei: Namen)' + (args.has('--plan') ? '' : ' – nur offene nach Plan; --plan zeigt alle'));
  for (const v of all) {
    if (!args.has('--plan') && !v.open.size) continue;
    const tag = v.open.size ? (v.open.size < v.names.size ? ' [teils offen]' : ' [offen]') : ' [Plan löst]';
    console.log(`  ${v.fromDom}→${v.toDom}: ${v.from} → ${v.to}: ${[...v.names].join(', ')}${tag}`);
  }
  if (crossIndex.length) console.log('\nWeiterleitung quer:\n  ' + crossIndex.join('\n  '));
  if (dynamic.length) console.log('\nDynamische Importe:\n  ' + dynamic.join('\n  '));
  if (contentRuntime.length) console.log('\ncontent/ mit Laufzeit-Import:\n  ' + contentRuntime.join('\n  '));
}
