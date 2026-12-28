/**
 * Außenwirkung von packages/core (P-10 Block C, Schritt 7). Hilfsdatei für tests/struktur/architektur.test.ts.
 *
 * - `oeffentlicheNamen()`: was `@ehm/core` (core/src/index.ts) exportiert.
 * - `aussenGenutzt()`: welche dieser Namen außerhalb von core genutzt werden (data, sim, Oberfläche, Tests, Skripte):
 *   benannte Importe, `core.X` nach `import * as core`, Destrukturierung aus `await import('@ehm/core')`.
 * - `tiefeImporte()`: Importe außerhalb von core, die an `@ehm/core` vorbei in packages/core/src greifen (Regel 10).
 */
import ts from 'typescript';
import path from 'node:path';

export const REPO = path.resolve(import.meta.dirname, '../..');
const CORE = path.join(REPO, 'packages/core/src') + path.sep;
const INDEX = path.join(REPO, 'packages/core/src/index.ts');
const imCore = (f: string) => path.resolve(f).startsWith(CORE);

let cache: { programm: ts.Program; checker: ts.TypeChecker } | undefined;
function programm() {
  if (cache) return cache;
  const cfg = ts.readConfigFile(path.join(REPO, 'tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, REPO);
  const p = ts.createProgram(parsed.fileNames, { ...parsed.options, incremental: false, tsBuildInfoFile: undefined, noEmit: true });
  cache = { programm: p, checker: p.getTypeChecker() };
  return cache;
}

/** Exporte von @ehm/core: Name → Ursprungsdatei (relativ zum Repo) und ob es nur ein Typ ist */
export function oeffentlicheNamen(): Map<string, { datei: string; nurTyp: boolean }> {
  const { programm: p, checker } = programm();
  const sf = p.getSourceFile(INDEX)!;
  const out = new Map<string, { datei: string; nurTyp: boolean }>();
  for (const s of checker.getExportsOfModule(checker.getSymbolAtLocation(sf)!)) {
    let t = s;
    if (t.flags & ts.SymbolFlags.Alias) t = checker.getAliasedSymbol(t);
    const d = t.declarations?.[0];
    out.set(s.name, { datei: d ? path.relative(REPO, d.getSourceFile().fileName) : '?', nurTyp: !(t.flags & ts.SymbolFlags.Value) });
  }
  return out;
}

const istCoreModul = (spec: ts.Expression | undefined) => !!spec && ts.isStringLiteralLike(spec) && spec.text === '@ehm/core';

/** Außerhalb von core genutzte Namen aus @ehm/core → Fundstellen (Datei) */
export function aussenGenutzt(): Map<string, Set<string>> {
  const { programm: p, checker } = programm();
  const oeff = oeffentlicheNamen();
  const out = new Map<string, Set<string>>();
  const merke = (name: string, datei: string) => { if (!oeff.has(name)) return; if (!out.has(name)) out.set(name, new Set()); out.get(name)!.add(datei); };
  const coreTyp = (e: ts.Expression) => {
    // Ausdruck vom Typ des Moduls @ehm/core (Namensraum-Import, await import('@ehm/core'))
    const t = checker.getTypeAtLocation(e);
    const s = t.getSymbol();
    return !!s && !!s.declarations?.some((d) => path.resolve(d.getSourceFile().fileName) === INDEX);
  };
  for (const sf of p.getSourceFiles()) {
    if (sf.isDeclarationFile || sf.fileName.includes('node_modules') || imCore(sf.fileName)) continue;
    const datei = path.relative(REPO, sf.fileName);
    const besuche = (n: ts.Node) => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && istCoreModul(n.moduleSpecifier)) {
        const nb = ts.isImportDeclaration(n) ? n.importClause?.namedBindings : n.exportClause;
        if (nb && (ts.isNamedImports(nb) || ts.isNamedExports(nb))) for (const e of nb.elements) merke((e.propertyName ?? e.name).text, datei);
      } else if (ts.isPropertyAccessExpression(n) && coreTyp(n.expression)) {
        merke(n.name.text, datei);
      } else if (ts.isObjectBindingPattern(n) && n.parent && ts.isVariableDeclaration(n.parent) && n.parent.initializer) {
        let init: ts.Expression = n.parent.initializer;
        while (ts.isParenthesizedExpression(init)) init = init.expression; // await bleibt: sein Typ ist das geladene Modul
        if (coreTyp(init) || ts.isObjectLiteralExpression(init)) {
          const lit = ts.isObjectLiteralExpression(init) ? init : undefined;
          for (const e of n.elements) {
            const name = (e.propertyName ?? e.name).getText(sf);
            if (coreTyp(init)) merke(name, datei);
            else {
              // { ...(await import('@ehm/core')), X: … }: Namen aus dem Spread
              const spread = !!lit && lit.properties.some((pr) => ts.isSpreadAssignment(pr) && coreTyp(pr.expression));
              const eigen = !!lit && lit.properties.some((pr) => pr.name && pr.name.getText(sf) === name);
              if (spread && !eigen) merke(name, datei);
            }
          }
        }
      } else if (ts.isElementAccessExpression(n) && coreTyp(n.expression) && ts.isStringLiteralLike(n.argumentExpression)) {
        merke(n.argumentExpression.text, datei);
      }
      ts.forEachChild(n, besuche);
    };
    besuche(sf);
  }
  return out;
}

/** Regel 10: Importe außerhalb von core, die nicht über @ehm/core gehen, sondern in packages/core/src greifen */
export function tiefeImporte(): string[] {
  const { programm: p } = programm();
  const out: string[] = [];
  for (const sf of p.getSourceFiles()) {
    if (sf.isDeclarationFile || sf.fileName.includes('node_modules') || imCore(sf.fileName)) continue;
    const besuche = (n: ts.Node) => {
      let spec: string | undefined;
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteralLike(n.moduleSpecifier)) spec = n.moduleSpecifier.text;
      if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) spec = n.arguments[0].text;
      if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && ts.isStringLiteral(n.argument.literal)) spec = n.argument.literal.text;
      if (spec && (spec.startsWith('.') ? imCore(path.resolve(path.dirname(sf.fileName), spec)) : spec.startsWith('@ehm/core/'))) {
        out.push(`${path.relative(REPO, sf.fileName)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} – ${spec}`);
      }
      ts.forEachChild(n, besuche);
    };
    besuche(sf);
  }
  return out;
}
