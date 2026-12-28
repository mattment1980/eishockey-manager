/**
 * Regeln für den Aufbau von packages/core (P-10 Block C, Architekturtest). Hilfsdatei für tests/struktur/architektur.test.ts.
 *
 * core/src besteht aus 21 Bereichen (oberster Ordner), dazu config/, content/ und index.ts. Ein Bereich importiert nur aus
 * Bereichen, die in BEREICHE weiter vorn stehen, und das nur über deren index.ts. Geprüft wird auf Ursprungsebene: jeder
 * importierte Name wird bis zu seiner Deklaration verfolgt (der TypeScript-Checker), Typ-Importe zählen mit.
 *
 * `pruefeCore(ersatz)` prüft den echten Quelltext; `ersatz` ersetzt einzelne Dateien im Speicher (für die Proben im Test).
 */
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/** Reihenfolge unten → oben. Import nur nach vorn (tiefer); keine Ausnahmen. */
export const BEREICHE = [
  'base', 'competition', 'people', 'business', 'academy', 'team', 'lineup', 'engine', 'effects', 'training', 'market',
  'marketing', 'arena', 'lead', 'finance', 'board', 'youth', 'season', 'media', 'club', 'flow',
] as const;

export const REPO = path.resolve(import.meta.dirname, '../..');
export const CORE = path.join(REPO, 'packages/core/src');
const RANG = new Map<string, number>(BEREICHE.map((b, i) => [b, i]));
const NEUTRAL = new Set(['config', 'content']);

export type Regel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export interface Verstoss { regel: Regel; datei: string; text: string }

const rel = (abs: string) => path.relative(CORE, abs).split(path.sep).join('/');
/** Bereich einer Datei unter core/src: oberster Ordner (config, content, Bereich) oder 'root' für index.ts der Wurzel */
export const bereichVon = (relPfad: string) => (relPfad.includes('/') ? relPfad.split('/')[0] : 'root');

const alleDateien = (d: string): string[] => fs.readdirSync(d).flatMap((f) => {
  const p = path.join(d, f);
  return fs.statSync(p).isDirectory() ? alleDateien(p) : p.endsWith('.ts') ? [p] : [];
});

let altesProgramm: ts.Program | undefined;

export function pruefeCore(ersatz: Record<string, string> = {}): Verstoss[] {
  const out: Verstoss[] = [];
  const v = (regel: Regel, datei: string, text: string) => out.push({ regel, datei, text });

  // Regel 8: oberste Ebene
  for (const e of fs.readdirSync(CORE)) {
    if (e === 'index.ts' || NEUTRAL.has(e) || RANG.has(e)) continue;
    v(8, e, 'unbekannter Eintrag auf der obersten Ebene von core/src (nur index.ts, config/, content/ und die 20 Bereiche)');
  }

  const ersatzAbs = new Map(Object.entries(ersatz).map(([k, t]) => [path.join(CORE, k), t]));
  const dateien = [...new Set([...alleDateien(CORE), ...ersatzAbs.keys()])];
  const cfg = ts.readConfigFile(path.join(REPO, 'tsconfig.json'), ts.sys.readFile);
  const opts = { ...ts.parseJsonConfigFileContent(cfg.config, ts.sys, REPO).options, incremental: false, tsBuildInfoFile: undefined, noEmit: true };
  const host = ts.createCompilerHost(opts, true);
  const lesen = host.readFile.bind(host);
  host.readFile = (f) => ersatzAbs.get(path.resolve(f)) ?? lesen(f);
  host.fileExists = ((orig) => (f: string) => ersatzAbs.has(path.resolve(f)) || orig(f))(host.fileExists.bind(host));
  const programm = ts.createProgram({ rootNames: dateien, options: opts, host, oldProgram: Object.keys(ersatz).length ? undefined : altesProgramm });
  if (!Object.keys(ersatz).length) altesProgramm = programm;
  const checker = programm.getTypeChecker();

  const ursprung = (sym: ts.Symbol | undefined): string | null => {
    if (!sym) return null;
    let s = sym;
    if (s.flags & ts.SymbolFlags.Alias) { try { s = checker.getAliasedSymbol(s); } catch { return null; } }
    const d = s.declarations?.[0];
    const f = d?.getSourceFile().fileName;
    return f && path.resolve(f).startsWith(CORE + path.sep) ? rel(path.resolve(f)) : null;
  };
  const aufloesen = (spec: string, von: string) => {
    const r = ts.resolveModuleName(spec, von, opts, host).resolvedModule?.resolvedFileName;
    return r && path.resolve(r).startsWith(CORE + path.sep) ? rel(path.resolve(r)) : null;
  };
  const oben = (von: string, zu: string) => (RANG.get(zu) ?? -1) > (RANG.get(von) ?? -1);

  for (const abs of dateien) {
    const sf = programm.getSourceFile(abs);
    if (!sf) continue;
    const datei = rel(abs);
    const b = bereichVon(datei);
    const zeile = (n: ts.Node) => `${datei}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;

    // Regel 7: auf Modulebene nur Deklarationen
    for (const st of sf.statements) {
      const ok = ts.isImportDeclaration(st) || ts.isExportDeclaration(st) || ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)
        || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isEnumDeclaration(st) || ts.isVariableStatement(st)
        || ts.isModuleDeclaration(st) || ts.isEmptyStatement(st);
      if (!ok) v(7, zeile(st), `Anweisung auf Modulebene: ${st.getText(sf).slice(0, 60)}`);
    }

    const besuche = (n: ts.Node) => {
      // Regel 6: keine dynamischen Importe
      if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(n.expression) && n.expression.text === 'require'))) {
        v(6, zeile(n), 'dynamischer Import / require');
      }
      if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteral(n.argument.literal) && n.argument.literal.text.startsWith('.')) {
        v(6, zeile(n), `Typ-import('${n.argument.literal.text}') – als import type schreiben`);
      }
      ts.forEachChild(n, besuche);
    };
    besuche(sf);

    for (const st of sf.statements) {
      if (!(ts.isImportDeclaration(st) || ts.isExportDeclaration(st)) || !st.moduleSpecifier || !ts.isStringLiteral(st.moduleSpecifier)) continue;
      const spec = st.moduleSpecifier.text;
      if (!spec.startsWith('.')) continue;
      if (!spec.endsWith('.ts')) v(6, zeile(st), `Import ohne .ts-Endung: '${spec}'`);
      const ziel = aufloesen(spec, abs);
      if (!ziel) continue;
      const zb = bereichVon(ziel);
      const nurTyp = ts.isImportDeclaration(st)
        ? !!st.importClause?.isTypeOnly || (!!st.importClause && !st.importClause.name && !!st.importClause.namedBindings
          && ts.isNamedImports(st.importClause.namedBindings) && st.importClause.namedBindings.elements.every((e) => e.isTypeOnly))
        : st.isTypeOnly;

      // Regel 5: config/ und content/
      if (b === 'config') { if (zb !== 'config') v(5, zeile(st), `config/ importiert nur config/ und @ehm/schema, nicht ${ziel}`); continue; }
      if (b === 'content') { if (zb !== 'content' && !nurTyp) v(5, zeile(st), `content/ importiert aus core nur Typen (innerhalb von content/ frei): ${ziel}`); continue; }
      if (b === 'root') continue;

      // Regel 3: index.ts reicht nur eigene Dateien weiter
      if (ts.isExportDeclaration(st) && path.basename(datei) === 'index.ts' && zb !== b) {
        v(3, zeile(st), `index.ts reicht ${ziel} weiter (anderer Bereich bzw. config/content)`);
      }
      if (zb === b) {
        // Regel 4: nie den Index des eigenen Bereichs
        if (ziel === `${b}/index.ts`) v(4, zeile(st), `importiert den Index des eigenen Bereichs ${b}`);
        continue;
      }
      if (NEUTRAL.has(zb)) continue;
      // Regel 2: zwischen Bereichen nur über deren index.ts
      if (ziel !== `${zb}/index.ts`) v(2, zeile(st), `Import aus ${zb} nicht über ${zb}/index.ts: ${ziel}`);

      // Regel 1: jeder Name bis zur Deklaration; deren Bereich muss tiefer liegen
      const namen: [string, string | null][] = [];
      if (ts.isImportDeclaration(st) && st.importClause) {
        const ic = st.importClause;
        if (ic.name) namen.push([ic.name.text, ursprung(checker.getSymbolAtLocation(ic.name))]);
        const nb = ic.namedBindings;
        if (nb && ts.isNamespaceImport(nb)) namen.push([`* as ${nb.name.text}`, ziel]);
        if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) namen.push([e.name.text, ursprung(checker.getSymbolAtLocation(e.name))]);
      } else if (ts.isExportDeclaration(st)) {
        if (!st.exportClause || ts.isNamespaceExport(st.exportClause)) namen.push(['*', ziel]);
        else for (const e of st.exportClause.elements) namen.push([e.name.text, ursprung(checker.getExportSpecifierLocalTargetSymbol(e))]);
      }
      for (const [name, u] of namen) {
        const ub = u ? bereichVon(u) : zb;
        if (NEUTRAL.has(ub)) continue;
        if (oben(b, ub)) v(1, zeile(st), `${b} → ${ub}: ${name} (deklariert in ${u ?? ziel})`);
      }
    }
  }
  return out;
}
