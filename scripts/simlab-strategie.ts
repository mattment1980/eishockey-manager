/**
 * Simulationsumgebung, Lieferung 4: Vereinsstrategien im Vergleich (Doku `docs/simlab.md`).
 *
 *   pnpm simlab strategie                          alle fertigen Strategien gegen `nur-gehaelter` (Prüfung „nur Gehälter“)
 *   pnpm simlab strategie kontrolle '{"name":"sparfuchs","office":"min","salary":0.9}'   eigene Auswahl, eigene Strategie als JSON
 *   pnpm simlab strategie --liste
 *
 * Optionen: --basis nur-gehaelter (Bezugsstrategie) · --welten 8 · --saisons 15 · --lage mittel (arm,mittel,reich; mehrere mit Komma)
 *           --spiele wuerfel|engine (Standard wuerfel) · --kerne <n> · --start 2026 · --name <ordner> · --frisch · --param '<json>' (Stellschrauben für alle Läufe)
 *
 * Je Lauf (Strategie × Welt × Lage) bekommt ein Verein je Ligaebene die Strategie; derselbe Verein rechnet in derselben Welt
 * mit jeder Strategie, der Vergleich ist gepaart je Welt. Fertige Läufe liegen je Code-Stand im Zwischenspeicher
 * (ein abgebrochener oder erweiterter Lauf rechnet nur das Fehlende).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HELD_SEASONS, checkOverrides, climbs, compareStrategies, resultFromRun, parseRule, phases, RULE_METRICS, SERIES, STRATEGIES, type Overrides, type Rule, type SeriesKey, type StrategyJob, type StrategyResult, type Wealth } from '@ehm/sim';
import { AiPolicySchema } from '@ehm/schema';
import { chart, writeReport } from './simlab-html.ts';
import { ROOT, cachedPool, codeStand as stand, commitLabel, defaultWorkers, fmt, loadCalibration, sign } from './simlab-lib.ts';

const args = process.argv.slice(3);
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k: string) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };

if (flag('--liste')) {
  console.log('Fertige Strategien:');
  for (const [k, v] of Object.entries(STRATEGIES)) console.log(`  ${k.padEnd(24)} ${v.text}\n  ${''.padEnd(24)} ${JSON.stringify(v.policy)}`);
  console.log('\nEigene Strategie als JSON: {"name":"…", "youth":"min", "venue":"none", "office":"min", "staff":"min", "salary":0.9} – was fehlt, entscheidet die KI.');
  console.log('Mit Regeln (nach jeder Saison geprüft): {"name":"vorsichtig","regeln":[{"wenn":"konto < 0.05","dann":{"office":"min","venue":"none"}},{"wenn":"konto > 0.3","dann":{"salary":1.1}}]}');
  console.log('Kennzahlen für Regeln:');
  for (const [k, v] of Object.entries(RULE_METRICS)) console.log(`  ${k.padEnd(12)} ${v}`);
  process.exit(0);
}

const welten = Number(opt('--welten') ?? 8);
const saisons = Number(opt('--saisons') ?? 15);
const start = Number(opt('--start') ?? 2026);
const kerne = Math.max(1, Number(opt('--kerne') ?? defaultWorkers()));
const basis = opt('--basis') ?? 'nur-gehaelter';
const lagen = (opt('--lage') ?? 'mittel').split(',').map((x) => x.trim()) as Wealth[];
const spiele = opt('--spiele') ?? 'wuerfel';
const name = opt('--name') ?? 'strategie-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const frisch = flag('--frisch');
/** Bezug aus einem fertigen Welt-Lauf (`pnpm simlab`) derselben Welten statt eigener Rechnung */
const bezugAus = opt('--bezug-aus');
const params = JSON.parse(opt('--param') ?? '{}') as Overrides;
checkOverrides(params);
for (const l of lagen) if (!['arm', 'mittel', 'reich'].includes(l)) throw new Error(`--lage: arm, mittel oder reich (nicht ${l})`);
if (spiele !== 'engine' && spiele !== 'wuerfel') throw new Error('--spiele engine oder wuerfel');

/** `name:8` rechnet diese Strategie nur 8 Saisons */
const parse = (y: string) => {
  const m = /^([a-z-]+):(\d+)$/.exec(y), x = m ? m[1] : y;
  if (m && Number(m[2]) > saisons) throw new Error(`${y}: höchstens --saisons ${saisons}`);
  return { ...parseOne(x), seasons: m ? Number(m[2]) : saisons };
};
const parseOne = (x: string) => {
  if (STRATEGIES[x]) return { name: x, policy: STRATEGIES[x].policy, rules: STRATEGIES[x].rules };
  const raw = JSON.parse(existsSync(x) ? readFileSync(x, 'utf8') : x) as { name?: string; regeln?: Rule[] };
  const { name: n, regeln, ...rest } = raw;
  for (const r of regeln ?? []) { parseRule(r.wenn); AiPolicySchema.partial().strict().parse(Object.fromEntries(Object.entries(r.dann).filter(([, v]) => v !== null))); }
  return { name: n ?? 'eigen-' + createHash('sha1').update(JSON.stringify(raw)).digest('hex').slice(0, 6), policy: AiPolicySchema.strict().parse(rest), rules: regeln };
};
const list = (args.length ? args : Object.keys(STRATEGIES)).map(parse);
if (!list.some((s) => s.name === basis)) list.unshift(parse(basis));
if (new Set(list.map((s) => s.name)).size !== list.length) throw new Error('Strategien müssen verschiedene Namen haben');

const cal = spiele === 'wuerfel' ? loadCalibration() : null;
const seeds = Array.from({ length: welten }, (_, i) => start + i);
const commit = commitLabel();
const codeStand = stand();
if (bezugAus && spiele !== 'engine') throw new Error('--bezug-aus nur mit --spiele engine');
const bezugDatei = (seed: number) => join(ROOT, 'sim-ergebnisse', bezugAus!, 'laeufe', `basis-${seed}.json`);
if (bezugAus) {
  if (Object.keys(list.find((s) => s.name === basis)!.policy).length) throw new Error('--bezug-aus braucht --basis kontrolle');
  if (Object.keys(params).length) throw new Error('--bezug-aus geht nicht mit --param');
  for (const s of seeds) if (!existsSync(bezugDatei(s))) throw new Error(`Welt ${s} fehlt im Lauf ${bezugAus}`);
}
const gerechnet = bezugAus ? list.filter((s) => s.name !== basis) : list;
const jobs: StrategyJob[] = lagen.flatMap((wealth) => seeds.flatMap((seed) => gerechnet.map((s) => ({ kind: 'strategie' as const, seed, seasons: s.seasons, name: s.name, policy: s.policy, ...(s.rules?.length ? { rules: s.rules } : {}), wealth, cal: cal as StrategyJob['cal'], params }))));
const t0 = Date.now();
console.log(`Strategie-Lauf · ${list.length} Strategien × ${welten} Welten × ${lagen.length} Lage(n) × ${saisons} Saisons = ${jobs.length} Läufe · ${kerne} Worker · Spiele: ${spiele} · Code ${commit}`);
const results = (await cachedPool<StrategyJob, StrategyResult>('strategie', jobs, kerne, frisch, (j) => `${j.name} · Welt ${j.seed} · ${j.wealth}`)).map((r, i) => ({ ...r, name: jobs[i].name }));
if (bezugAus) {
  const eigene = results.slice();
  for (const wealth of lagen) for (const seed of seeds) {
    const run = JSON.parse(readFileSync(bezugDatei(seed), 'utf8')) as { data: unknown[] };
    if (run.data.length < saisons) throw new Error(`Lauf ${bezugAus} hat nur ${run.data.length} Saisons`);
    results.push(resultFromRun({ ...run, data: run.data.slice(0, saisons) }, eigene.find((r) => r.seed === seed && r.wealth === wealth)!, basis));
  }
}
const sekunden = Math.round((Date.now() - t0) / 1000);

const tables = compareStrategies(results, basis, saisons);
const ph = phases(saisons);
const LAGE: Record<Wealth, string> = { arm: 'armer Verein', mittel: 'mittlerer Verein', reich: 'reicher Verein' };
const shown: SeriesKey[] = ['place', 'ppg', 'strength', 'margin', 'balance', 'income', 'fans', 'frame', 'seats', 'youth'];
const md: string[] = [
  `# Strategie-Lauf ${name}`, '',
  `- ${list.length} Strategien, ${welten} Welten (Startwerte ${seeds[0]}–${seeds.at(-1)}), ${saisons} Saisons, Lage: ${lagen.join(', ')}, Spiele: ${spiele === 'wuerfel' ? 'gewürfelt' : 'Engine'}`,
  `- Code: ${commit}, Stand ${codeStand}, Rechenzeit ${sekunden} s auf ${kerne} Workern`,
  `- Bezugsstrategie: \`${basis}\`. Unterschiede sind gepaart je Welt (derselbe Verein, dieselbe Welt); in Klammern das 95-%-Intervall. **Fett** = Unterschied nachweisbar.`,
  '- Platz in der Pyramide: 1 = Erster der Liga 1; Ligen 2 und 3 zählen dahinter weiter. Kleiner ist besser.', '',
  '## Strategien', '', ...list.map((s) => `- \`${s.name}\`: ${STRATEGIES[s.name]?.text ?? 'eigene Strategie'} \`${JSON.stringify(s.policy)}\`${s.rules?.length ? ' Regeln: `' + JSON.stringify(s.rules) + '`' : ''}`), '',
];
for (const h of [...new Set(list.map((s) => s.seasons))].sort((a, b) => a - b)) {
  const cs = climbs(results, basis, h);
  const vs = (p: (typeof cs)[number]['points']) => (!p ? 'Bezug' : !Number.isFinite(p.diff) ? '–' : `${sign(p.diff, 1)} (${Number.isFinite(p.lo) ? `${sign(p.lo, 1)} bis ${sign(p.hi, 1)}` : 'zu wenige Welten'}, n ${p.n})`);
  md.push(`## Punkte, Aufstieg und Etablieren über ${h} Saisons`, '',
    `Etabliert = nach dem ersten Aufstieg über die Startliga ${HELD_SEASONS} Saisons gehalten; beurteilbar sind nur Aufstiege, die lang genug zurückliegen oder schon verloren sind. Punkte: nur Saisons ab der dritten, in denen Verein und Bezug in derselben Liga spielen.`, '',
    '| Startliga | Strategie | Punkte je Spiel % | Aufstieg (Welten) | etabliert | Saisons über der Startliga % | gegen Bezug | darunter % | Saisons im Minus % |', '|---|---|---|---|---|---|---|---|---|',
    ...cs.map((c) => `| ${c.level} | \`${c.name}\` | ${vs(c.points)} | ${c.up} von ${c.worlds} | ${c.held} von ${c.judged} | ${fmt(c.above, 0)} | ${vs(c.aboveVs)} | ${fmt(c.below, 0)} | ${fmt(c.minus, 0)} |`), '');
}
for (const t of tables) {
  md.push(`## ${LAGE[t.wealth]}, Start in Liga ${t.level}`, '', `Vereine: ${t.clubs.join(', ')}`, '');
  const xs = Array.from({ length: saisons }, (_, i) => String(i + 1));
  const others = t.rows.filter((r) => r.name !== basis);
  if (others.length && saisons > 1) {
    md.push(chart({ type: 'lines', title: `Platz in der Pyramide gegen ${basis} je Saison`, unit: 'Plätze; unter null = besser', x: xs, series: others.map((r) => ({ name: r.name, values: r.perSeason.place.map((v) => (Number.isFinite(v) ? v : null)) })), note: 'Mittel über die Welten, gepaart je Welt. Einzelne Saisons streuen stark – die Abschnitte in den Tabellen tragen die Aussage.' }), '');
    md.push(chart({ type: 'lines', title: `Kontostand gegen ${basis} je Saison`, unit: 'Tsd. €; über null = besser', x: xs, series: others.map((r) => ({ name: r.name, values: r.perSeason.balance.map((v) => (Number.isFinite(v) ? v : null)) })) }), '');
  }
  console.log(`\n${LAGE[t.wealth]}, Start in Liga ${t.level}`);
  for (const k of shown) {
    const S = SERIES[k];
    md.push(`**${S.label}**`, '', `| Strategie | ${ph.map((p) => `${p.label} | gegen ${basis}`).join(' | ')} |`, `|---|${ph.map(() => '---|---').join('|')}|`);
    for (const r of t.rows) {
      const cells = r.cells[k].map((c) => {
        const v = c.vs;
        const real = v && Number.isFinite(v.lo) && (v.lo > 0 || v.hi < 0);
        const d = !v ? '–' : `${sign(v.diff, S.digits)} (${Number.isFinite(v.lo) ? `${sign(v.lo, S.digits)} bis ${sign(v.hi, S.digits)}` : 'zu wenige Welten'})`;
        return `${fmt(c.mean, S.digits)} | ${real ? `**${d}**` : d}`;
      });
      md.push(`| \`${r.name}\` | ${cells.join(' | ')} |`);
    }
    md.push('');
  }
  md.push(`| Strategie | sportlich vorn ab Saison | Kontostand vorn ab Saison | Welten mit Abstieg aus den drei Ligen |`, '|---|---|---|---|');
  for (const r of t.rows) md.push(`| \`${r.name}\` | ${r.name === basis ? 'Bezug' : r.ahead.place ?? 'nie'} | ${r.name === basis ? 'Bezug' : r.ahead.balance ?? 'nie'} | ${r.out} von ${welten} |`);
  md.push('', `„Vorn ab Saison“ = erste Saison, ab der die Strategie im Mittel der Welten bis zum Schluss vor \`${basis}\` liegt.`, '');
  // Konsole: Platz und Kontostand am Ende
  const last = ph.length - 1;
  for (const r of t.rows) {
    const p = r.cells.place[last], b = r.cells.balance[last], m = r.cells.margin[last];
    const vs = (c: typeof p, d: number) => (c.vs ? `${sign(c.vs.diff, d)} [${sign(c.vs.lo, d)} … ${sign(c.vs.hi, d)}]` : 'Bezug');
    console.log(`  ${r.name.padEnd(24)} ${ph[last].label}: Platz ${fmt(p.mean, 1).padStart(5)} ${vs(p, 1).padEnd(24)} Kontostand ${fmt(b.mean, 0).padStart(7)} Tsd. ${vs(b, 0).padEnd(26)} Überschuss ${fmt(m.mean, 1)} %  vorn ab: Platz ${r.ahead.place ?? '–'}, Konto ${r.ahead.balance ?? '–'}`);
  }
}
if (welten < 8) { const h = `Hinweis: Mit ${welten} Welt(en) sind die Intervalle sehr breit. Für Entscheidungen mindestens 8 Welten rechnen.`; console.log('\n' + h); md.push(h, ''); }

const outDir = join(ROOT, 'sim-ergebnisse', name);
mkdirSync(outDir, { recursive: true });
const html = writeReport(name, 'Strategien', md, { commit, summary: `${list.length} Strategien × ${welten} Welten × ${saisons} Saisons, Lage ${lagen.join(', ')}` });
writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify({ name, commit, codeStand, seeds, saisons, lagen, spiele, basis, bezugAus, strategien: list, params, sekunden, tabellen: tables, laeufe: results }));
console.log(`\nDashboard: ${html} · Bericht: sim-ergebnisse/${name}/bericht.md · Rohdaten: sim-ergebnisse/${name}/ergebnis.json (${sekunden} s)`);
