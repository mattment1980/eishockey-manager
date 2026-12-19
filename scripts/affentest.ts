/**
 * Affentest (P-27 V9): Ein Manager-Verein ruft je Spieltag (Sommer: je Tag) zufällige Eingaben aus `core/flow/commandList.ts` auf –
 * mit gültigen und ungültigen Werten (fremde und unbekannte Kennungen, Zahlen außerhalb der Spanne, falsche Auswahl, falscher Zeitpunkt).
 * Nach jedem Schritt: Dauerprüfungen (`LAB.invariants`), Schema und Querverweise des Spielstands. Bericht: Abstürze, Eingaben ohne Wirkung
 * und ohne Meldung, kaputte Spielstände.
 *
 *   npx tsx scripts/affentest.ts [--schritte 60] [--eingaben 4] [--seed 1] [--eine-liga] [--aus affentest-ergebnisse]
 *
 * Die Argumenttypen jeder Eingabe liest das Skript einmal mit dem TypeScript-Compiler aus `commandList.ts`; daraus entstehen die Werte.
 * Nur Werkzeug (T-14 Schicht 1 macht die volle Messung); ändert nichts am Spiel.
 */
import ts from 'typescript';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { World } from '@ehm/schema';
import { WorldSchema } from '@ehm/schema';
import { COMMAND_NAMES, PROBE, Rng, offseasonPhase, playDays, runCommand, type CommandName } from '@ehm/core';
import { LAB, checkReferences, ensureAcademy, generateWorld, offseasonDay } from '@ehm/data';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = Number(opt('--schritte', '60'));
const PER_STEP = Number(opt('--eingaben', '4'));
const SEED = Number(opt('--seed', '1'));
const ONE = args.includes('--eine-liga');
const OUT = join(ROOT, opt('--aus', 'affentest-ergebnisse'), `seed-${SEED}`);

// ---------------------------------------------------------------- Argumenttypen aus commandList.ts

type Spec =
  | { k: 'string'; name: string } | { k: 'number'; name: string } | { k: 'boolean' } | { k: 'literal'; values: (string | number | boolean | null)[] }
  | { k: 'object'; props: { name: string; opt: boolean; spec: Spec }[] } | { k: 'array'; elem: Spec } | { k: 'record' } | { k: 'unknown' };
type Param = { name: string; opt: boolean; spec: Spec };

function readSpecs(): Record<string, Param[]> {
  const file = join(ROOT, 'packages/core/src/flow/commandList.ts');
  const cfg = ts.getParsedCommandLineOfConfigFile(join(ROOT, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} })!;
  const program = ts.createProgram([file], cfg.options);
  const tc = program.getTypeChecker();
  const src = program.getSourceFile(file)!;
  let decl: ts.VariableDeclaration | undefined;
  src.forEachChild(function find(n) { if (ts.isVariableDeclaration(n) && n.name.getText() === 'COMMANDS') decl = n; n.forEachChild(find); });
  if (!decl) throw new Error('COMMANDS nicht gefunden');
  const toSpec = (t: ts.Type, name: string, depth: number): Spec => {
    if (depth > 3) return { k: 'unknown' };
    if (t.isUnion()) {
      const parts = t.types.filter((x) => !(x.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Void)));
      if (parts.every((x) => x.isLiteral() || x.flags & (ts.TypeFlags.BooleanLiteral | ts.TypeFlags.Null))) {
        return { k: 'literal', values: parts.map((x) => (x.isLiteral() ? (x.value as string | number) : x.flags & ts.TypeFlags.Null ? null : tc.typeToString(x) === 'true')) };
      }
      // gemischte Vereinigung: den ersten Teil, der kein null ist (Objekt | null → Objekt)
      const main = parts.find((x) => !(x.flags & ts.TypeFlags.Null)) ?? parts[0];
      return main ? toSpec(main, name, depth) : { k: 'unknown' };
    }
    if (t.isLiteral()) return { k: 'literal', values: [t.value as string | number] };
    if (t.flags & ts.TypeFlags.String) return { k: 'string', name };
    if (t.flags & ts.TypeFlags.Number) return { k: 'number', name };
    if (t.flags & (ts.TypeFlags.Boolean | ts.TypeFlags.BooleanLiteral)) return { k: 'boolean' };
    if (tc.isArrayType(t)) return { k: 'array', elem: toSpec(tc.getTypeArguments(t as ts.TypeReference)[0], name, depth + 1) };
    if (tc.isTupleType(t)) return { k: 'array', elem: toSpec(tc.getTypeArguments(t as ts.TypeReference)[0] ?? t, name, depth + 1) };
    if (t.flags & ts.TypeFlags.Object) {
      if (t.getStringIndexType()) return { k: 'record' };
      const props = t.getProperties().map((p) => ({ name: p.getName(), opt: !!(p.flags & ts.SymbolFlags.Optional), spec: toSpec(tc.getTypeOfSymbolAtLocation(p, decl!), p.getName(), depth + 1) }));
      return { k: 'object', props };
    }
    return { k: 'unknown' };
  };
  const out: Record<string, Param[]> = {};
  const type = tc.getTypeAtLocation(decl.name);
  for (const prop of type.getProperties()) {
    const sig = tc.getTypeOfSymbolAtLocation(prop, decl).getCallSignatures()[0];
    if (!sig) continue;
    const params: Param[] = [];
    for (const p of sig.getParameters().slice(2)) {
      const d = p.valueDeclaration as ts.ParameterDeclaration | undefined;
      const pt = tc.getTypeOfSymbolAtLocation(p, decl);
      if (d?.dotDotDotToken && tc.isTupleType(pt)) {
        // Rest-Parameter der Hüllen (ownPlayer …): Elemente des Tupels einzeln
        const tt = (pt as ts.TypeReference).target as ts.TupleType;
        tc.getTypeArguments(pt as ts.TypeReference).forEach((et, i) => params.push({ name: tt.labeledElementDeclarations?.[i]?.name.getText() ?? `a${i}`, opt: !!(tt.elementFlags[i] & ts.ElementFlags.Optional), spec: toSpec(et, tt.labeledElementDeclarations?.[i]?.name.getText() ?? '', 0) }));
      } else params.push({ name: p.getName(), opt: !!d?.questionToken || !!d?.initializer, spec: toSpec(pt, p.getName(), 0) });
    }
    out[prop.getName()] = params;
  }
  return out;
}

// ---------------------------------------------------------------- Werte

function makeGen(rng: Rng) {
  let w: World, me: string;
  const pick = <T>(a: T[]): T | undefined => (a.length ? a[rng.int(0, a.length - 1)] : undefined);
  const ids = {
    player: (own: boolean) => pick(w.players.filter((p) => (p.contract?.clubId === me || p.youthClub === me) === own).map((p) => p.id)),
    staff: (own: boolean) => pick(w.staff.filter((s) => (s.contract?.clubId === me) === own).map((s) => s.id)),
    club: () => pick(w.clubs.filter((c) => c.id !== me).map((c) => c.id)),
    fixture: () => pick(w.competitions.flatMap((c) => c.fixtures).filter((f) => f.home === me || f.away === me).map((f) => f.id)),
  };
  const str = (name: string, bad: boolean): string => {
    const n = name.toLowerCase();
    const own = !bad || rng.chance(0.5);
    const missing = bad && rng.chance(0.3);
    if (missing) return `x-unbekannt-${rng.int(0, 999)}`;
    if (/player|subject|legend|talent|^id$|playerid/.test(n)) return ids.player(own) ?? 'p1';
    if (/staff|coach/.test(n)) return ids.staff(own) ?? 's1';
    if (/club|partner|to$|from$/.test(n)) return ids.club() ?? me;
    if (/fixture|game|match/.test(n)) return ids.fixture() ?? 'f1';
    if (/date|day|until|start/.test(n)) return bad ? '1999-13-45' : w.date;
    return bad ? '' : pick(['a', 'main', 'pro', 'none', 'basis', 'hoch']) ?? 'a';
  };
  const num = (name: string, bad: boolean): number => {
    if (bad) return pick([-1, -1000, 1e9, 0.5, Number.MAX_SAFE_INTEGER]) ?? -1;
    const n = name.toLowerCase();
    if (/price|amount|euro|cost|salary|budget|fee|bonus/.test(n)) return rng.int(0, 200) * 1000;
    if (/level|levels|games|count|weeks|days|years|index|slot|line|pair|row/.test(n)) return rng.int(0, 4);
    return rng.int(0, 100);
  };
  let wrongType = false;
  const val = (s: Spec, name: string, bad: boolean): unknown => {
    // ungültig heißt auch: falscher Typ (selten, die Oberfläche schickt getypte Werte) – im Bericht eigens markiert
    if (bad && rng.chance(0.08)) { wrongType = true; return pick([null, undefined, 42, 'falsch', {}, []]); }
    switch (s.k) {
      case 'string': return str(s.name || name, bad);
      case 'number': return num(s.name || name, bad);
      case 'boolean': return rng.chance(0.5);
      case 'literal': return bad && rng.chance(0.5) ? 'gibt-es-nicht' : pick(s.values);
      case 'array': return Array.from({ length: rng.int(0, 3) }, () => val(s.elem, name, bad));
      case 'record': return {};
      case 'object': return Object.fromEntries(s.props.filter((p) => !p.opt || rng.chance(0.5)).map((p) => [p.name, val(p.spec, p.name, bad && rng.chance(0.5))]));
      default: return bad ? undefined : {};
    }
  };
  return {
    set(world: World, club: string) { w = world; me = club; },
    args(params: Param[], bad: boolean) { wrongType = false; const a = params.filter((p) => !p.opt || rng.chance(0.6)).map((p) => val(p.spec, p.name, bad)); return { a, wrongType }; },
  };
}

// ---------------------------------------------------------------- Lauf

const short = (v: unknown) => { const s = JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x)) ?? 'undefined'; return s.length > 120 ? s.slice(0, 117) + '…' : s; };

const t0 = Date.now();
const specs = readSpecs();
const names = COMMAND_NAMES.filter((n) => specs[n]);
console.log(`Affentest · ${names.length} Eingaben · ${STEPS} Schritte × ${PER_STEP} · Startwert ${SEED}${ONE ? ' · eine Liga' : ''} (Typen gelesen in ${Date.now() - t0} ms)`);

let w = generateWorld(2027 + SEED, ONE ? { singleLeague: true } : undefined);
const me = (ONE ? w.clubs[0] : w.clubs.find((c) => c.leagueId === 'de-2')!).id;
w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
const rng = new Rng(`affentest:${SEED}`);
const gen = makeGen(rng);
const step = (x: World): World => (offseasonPhase(x) !== null ? offseasonDay(x) : playDays(x, 1));

type Stat = { calls: number; bad: number; errors: number; silent: number; crashes: number };
const stats: Record<string, Stat> = Object.fromEntries(names.map((n) => [n, { calls: 0, bad: 0, errors: 0, silent: 0, crashes: 0 }]));
const crashes: { step: number; date: string; name: string; bad: boolean; wrongType: boolean; args: string; error: string }[] = [];
/** erstes Auftreten je Befund (ein kaputter Zustand bleibt meist bestehen) mit den Eingaben des Schritts; `n` = Schritte mit Befund */
const broken: { step: number; date: string; after: string; issue: string; n: number }[] = [];
const silentEx: Record<string, string> = {};
/** Hinweise beim Manager-Verein (O-68): Zustände, die er selbst beheben muss – zählen nicht als kaputter Spielstand */
const hints: Record<string, { step: number; n: number }> = {};
PROBE.on = true;

const checkWorld = (x: World, i: number, after: string) => {
  const issues = [...LAB.invariants(x, `Schritt ${i}`)];
  const parsed = WorldSchema.safeParse(x);
  if (!parsed.success) issues.push(...parsed.error.issues.slice(0, 3).map((e) => `Schema: ${e.path.join('.')}: ${e.message}`));
  issues.push(...checkReferences(x).slice(0, 3).map((e) => `Verweis: ${e}`));
  for (const issue of issues) {
    const key = issue.replace(/^Schritt \d+: /, '');
    const seen = broken.find((b) => b.issue === key);
    if (seen) seen.n++; else broken.push({ step: i, date: x.date, after, issue: key, n: 1 });
  }
  for (const h of LAB.managerHints(x, `Schritt ${i}`)) {
    const key = h.replace(/^Schritt \d+: Hinweis Manager: /, '').replace(/ \(.*$/, '');
    if (hints[key]) hints[key].n++; else hints[key] = { step: i, n: 1 };
  }
  PROBE.log.length = 0;
  return issues.length;
};

checkWorld(w, 0, 'Start');
for (let i = 1; i <= STEPS; i++) {
  const done: string[] = [];
  for (let k = 0; k < PER_STEP; k++) {
    const name = names[rng.int(0, names.length - 1)] as CommandName;
    const bad = rng.chance(0.5);
    gen.set(w, me);
    const { a, wrongType } = gen.args(specs[name], bad);
    const s = stats[name];
    s.calls++; if (bad) s.bad++;
    done.push(`${name}(${short(a).slice(1, -1)})${wrongType ? ' [falscher Typ]' : ''}`);
    try {
      const r = (runCommand as (w: World, c: string, n: CommandName, ...x: unknown[]) => { world: World; error?: string })(w, me, name, ...a);
      if ((r as { crash?: string }).crash) throw new Error((r as { crash?: string }).crash);
      if (r.error) s.errors++;
      else if (r.world === w) { s.silent++; silentEx[name] ??= short(a); }
      w = r.world;
    } catch (e) {
      s.crashes++;
      crashes.push({ step: i, date: w.date, name, bad, wrongType, args: short(a), error: String((e as Error).stack ?? e).split('\n').slice(0, 3).join(' | ') });
    }
  }
  try { w = step(w); } catch (e) {
    crashes.push({ step: i, date: w.date, name: '(Spieltag nach Eingaben)', bad: false, wrongType: false, args: done.join('; '), error: String((e as Error).stack ?? e).split('\n').slice(0, 3).join(' | ') });
    break;
  }
  const n = checkWorld(w, i, done.join('; '));
  if (i % 10 === 0 || n) console.log(`Schritt ${i} · ${w.date} · Abstürze ${crashes.length} · Befunde ${broken.length}`);
}
PROBE.on = false;

// ---------------------------------------------------------------- Bericht
mkdirSync(OUT, { recursive: true });
const rows = Object.entries(stats).filter(([, s]) => s.calls);
const md = [
  `# Affentest · Startwert ${SEED} · ${STEPS} Schritte × ${PER_STEP} Eingaben${ONE ? ' · eine Liga' : ''}`, '',
  `Stand ${w.date} · ${rows.length} von ${names.length} Eingaben aufgerufen · Laufzeit ${Math.round((Date.now() - t0) / 1000)} s`, '',
  '## Abstürze', '', '„falscher Typ“: Wert in einem Typ, den die Oberfläche nie schickt (Schutz der Schnittstelle, für App und Mehrspieler).', '',
  crashes.length ? crashes.map((c) => `- Schritt ${c.step} (${c.date}) **${c.name}**${c.wrongType ? ' (falscher Typ)' : c.bad ? ' (ungültige Werte)' : ''}: ${c.args} → \`${c.error}\``).join('\n') : '- ✓ keine', '',
  '## Kaputte Spielstände (Dauerprüfungen, Schema, Verweise)', '', 'Erstes Auftreten je Befund, mit den Eingaben des Schritts (die Ursache kann auch früher liegen); in Klammern: Schritte mit Befund.', '',
  broken.length ? broken.slice(0, 80).map((b) => `- Schritt ${b.step} (${b.date}, ${b.n}×) nach ${b.after}: ${b.issue}`).join('\n') : '- ✓ ohne Befund', '',
  '## Hinweise beim Manager (kein Fehler, O-68)', '', Object.keys(hints).length ? Object.entries(hints).map(([k, v]) => `- ${k}: ab Schritt ${v.step}, ${v.n}×`).join('\n') : '- keine', '',
  '## Eingaben ohne Wirkung und ohne Meldung', '', 'Welt unverändert, keine Fehlermeldung – bei ungültigen Werten sollte eine Meldung kommen.', '',
  '| Eingabe | Aufrufe | davon ungültig | Meldung | ohne Wirkung/Meldung | Absturz | Beispiel ohne Meldung |', '|---|---|---|---|---|---|---|',
  ...rows.sort((a, b) => b[1].silent - a[1].silent).map(([n, s]) => `| ${n} | ${s.calls} | ${s.bad} | ${s.errors} | ${s.silent} | ${s.crashes} | ${silentEx[n] ? '`' + silentEx[n].replace(/\|/g, '/') + '`' : ''} |`),
];
writeFileSync(join(OUT, 'bericht.md'), md.join('\n') + '\n');
writeFileSync(join(OUT, 'bericht.json'), JSON.stringify({ seed: SEED, steps: STEPS, perStep: PER_STEP, date: w.date, stats, crashes, broken }, null, 1));
console.log(`\nAbstürze ${crashes.length} · kaputte Spielstände ${broken.length} · Bericht ${join(OUT, 'bericht.md')}`);
