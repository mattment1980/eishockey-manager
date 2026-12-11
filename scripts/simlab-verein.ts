/**
 * Simulationsumgebung, Lieferung 5: Vereins-Rechner (Doku `docs/simlab.md`).
 *
 *   pnpm simlab verein plan     Plan gegen Ist je Liga und Buchungsart (Saisonkalkulation gegen Abschlussbilanz)
 *   pnpm simlab verein lauf     ein Verein über viele Jahre bei vorgegebenem Tabellenplatz: wohin laufen Fanbasis, Konto und Etat?
 *   pnpm simlab verein tornado  jede Stellschraube einer Gruppe an beide Enden ihrer Spanne: was bewegt die Zielkennzahl am meisten?
 *
 * Gemeinsame Optionen: --welten · --saisons · --kerne · --start 2026 · --spiele wuerfel|engine (Standard wuerfel) · --name · --frisch · --param '<json>'
 *   plan:    --welten 4 --saisons 6 · --ab 2 (erste Saison, die zählt; die Startsaison einer neuen Welt ist untypisch)
 *   lauf:    --welten 4 --saisons 15 · --platz 2,7,13 (Tabellenplätze einer 14er-Liga) · --lage mittel · --strategie kontrolle
 *   tornado: --welten 2 --saisons 4 · --gruppe Wirtschaft (Gruppe aus `data/lab/catalog.ts`) · --ziel result (Zielkennzahlen, siehe `pnpm simlab --liste`)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAB } from '@ehm/data';
import {
  checkOverrides, compareStrategies, lines, paired, phases, planTables, SERIES, STRATEGIES, TARGETS, winShareOfPlace,
  type Job, type JobResult, type Overrides, type PlanJob, type PlanResult, type SeriesKey, type StrategyJob, type StrategyResult, type Wealth,
} from '@ehm/sim';
import { chart, writeReport } from './simlab-html.ts';
import { ROOT, cachedPool, codeStand, commitLabel, defaultWorkers, fmt, loadCalibration, sign } from './simlab-lib.ts';

const cmd = process.argv[3];
const args = process.argv.slice(4);
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k: string) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
if (!['plan', 'lauf', 'tornado'].includes(cmd)) { console.log('Aufruf: pnpm simlab verein plan | lauf | tornado  (Optionen siehe docs/simlab.md)'); process.exit(cmd ? 1 : 0); }

const start = Number(opt('--start') ?? 2026);
const kerne = Math.max(1, Number(opt('--kerne') ?? defaultWorkers()));
const spiele = opt('--spiele') ?? 'wuerfel';
if (spiele !== 'engine' && spiele !== 'wuerfel') throw new Error('--spiele engine oder wuerfel');
const frisch = flag('--frisch');
const params = JSON.parse(opt('--param') ?? '{}') as Overrides;
checkOverrides(params);
const cal = spiele === 'wuerfel' ? loadCalibration() : null;
const commit = commitLabel();
const name = opt('--name') ?? `verein-${cmd}-` + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const outDir = join(ROOT, 'sim-ergebnisse', name);
const seedsOf = (n: number) => Array.from({ length: n }, (_, i) => start + i);
const t0 = Date.now();
const md: string[] = [];
const finish = (data: unknown, summary: string) => {
  mkdirSync(outDir, { recursive: true });
  const html = writeReport(name, cmd === 'plan' ? 'Plan gegen Ist' : cmd === 'lauf' ? 'Mehrjahreslauf' : 'Tornado', md, { commit, summary });
  writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify(data));
  console.log(`\nDashboard: ${html} · Bericht: sim-ergebnisse/${name}/bericht.md · Rohdaten: sim-ergebnisse/${name}/ergebnis.json (${Math.round((Date.now() - t0) / 1000)} s)`);
};
const head = (title: string, welten: number, saisons: number, extra: string[] = []) => md.push(`# ${title}`, '', `- ${welten} Welten (Startwerte ${start}–${start + welten - 1}), ${saisons} Saisons, Spiele: ${spiele === 'wuerfel' ? 'gewürfelt' : 'Engine'}${Object.keys(params).length ? ', Stellschrauben `' + JSON.stringify(params) + '`' : ''}`, `- Code: ${commit}, Stand ${codeStand()}`, ...extra, '');

// ───────────────────────────────────────────────────────────── Plan gegen Ist
if (cmd === 'plan') {
  const welten = Number(opt('--welten') ?? 4), saisons = Number(opt('--saisons') ?? 6);
  const ab = Math.min(saisons, Number(opt('--ab') ?? (saisons >= 3 ? 2 : 1)));
  const jobs: PlanJob[] = seedsOf(welten).map((seed) => ({ kind: 'plan', seed, seasons: saisons, cal: cal as PlanJob['cal'], params }));
  console.log(`Vereins-Rechner · Plan gegen Ist · ${welten} Welten × ${saisons} Saisons (gewertet ab Saison ${ab}) · ${kerne} Worker · Code ${commit}`);
  const results = await cachedPool<PlanJob, PlanResult>('plan', jobs, kerne, frisch, (j) => `Welt ${j.seed}`);
  const tables = planTables(results, ab);
  head(`Plan gegen Ist ${name}`, welten, saisons, [
    `- Gewertet ab Saison ${ab}. Werte je Verein und Saison in Tsd. €; Ertrag positiv, Kosten negativ.`,
    '- Plan = Saisonkalkulation zum Saisonstart (Standardannahmen des Vereins), Ist = Abschlussbilanz der Saison (zwölf Monate).',
    '- Abweichung = Ist − Plan: positiv verbessert das Ergebnis. Intervall: 95 % über die Welten. **Fett** = nachweisbar von null verschieden.',
  ]);
  for (const t of tables) {
    md.push(`## Liga ${t.level}`, '', `${t.clubSeasons} Vereins-Saisons aus ${t.worlds} Welten. Jahresüberschuss: Plan ${fmt(t.marginPlan, 1)} % vom Ertrag, Ist ${fmt(t.marginActual, 1)} %. Vereine mit Verlust: ${fmt(t.lossShare, 0)} %. Gehaltsrahmen zum Saisonstart zu ${fmt(t.frameUse, 0)} % genutzt (frei: ${fmt(t.frameFree, 0)} Tsd.).`, '',
      chart({ type: 'bars', title: `Liga ${t.level}: Abweichung vom Plan je Buchungsart`, unit: '% vom Ertrag; über null verbessert das Ergebnis', rows: t.rows.filter((r) => r.kind !== 'summe' && Number.isFinite(r.share)).sort((a, b) => Math.abs(b.share) - Math.abs(a.share)).slice(0, 14).map((r) => ({ label: r.label, value: r.share })), note: 'Die 14 größten Abweichungen. Intervalle und alle Posten in der Tabelle.' }), '',
      '| Posten | Plan | Ist | Abweichung | Intervall | Abweichung in % vom Ertrag |', '|---|---|---|---|---|---|');
    console.log(`\nLiga ${t.level}: Jahresüberschuss Plan ${fmt(t.marginPlan, 1)} % → Ist ${fmt(t.marginActual, 1)} % · Vereine mit Verlust ${fmt(t.lossShare, 0)} % · Gehaltsrahmen genutzt ${fmt(t.frameUse, 0)} %`);
    let kind = '';
    for (const r of t.rows) {
      const real = Number.isFinite(r.lo) && (r.lo > 0 || r.hi < 0);
      if (r.kind !== kind && r.kind !== 'summe') md.push(`| *${r.kind === 'ertrag' ? 'Ertrag im Einzelnen' : 'Kosten im Einzelnen'}* | | | | | |`);
      kind = r.kind;
      const d = sign(r.diff, 0);
      md.push(`| ${r.kind === 'summe' ? `**${r.label}**` : r.label} | ${fmt(r.plan, 0)} | ${fmt(r.actual, 0)} | ${real ? `**${d}**` : d} | ${Number.isFinite(r.lo) ? `${sign(r.lo, 0)} bis ${sign(r.hi, 0)}` : '–'} | ${sign(r.share, 1)} |`);
      if (r.kind === 'summe' || (real && Math.abs(r.share) >= 0.5)) console.log(`  ${(r.kind === 'summe' ? '★ ' : '  ') + r.label.padEnd(30)} Plan ${fmt(r.plan, 0).padStart(7)}  Ist ${fmt(r.actual, 0).padStart(7)}  ${d.padStart(6)} Tsd. [${sign(r.lo, 0)} … ${sign(r.hi, 0)}]  ${sign(r.share, 1)} % vom Ertrag`);
    }
    md.push('');
  }
  console.log('\nEinzelposten nur, wenn nachweisbar und mindestens 0,5 % vom Ertrag; alle Posten im Bericht.');
  if (welten < 4) console.log(`Hinweis: Mit ${welten} Welt(en) sind die Intervalle sehr breit.`);
  finish({ name, commit, codeStand: codeStand(), welten, saisons, ab, spiele, params, tabellen: tables, laeufe: results }, `${welten} Welten × ${saisons} Saisons, gewertet ab Saison ${ab}`);
}

// ───────────────────────────────────────────────────────────── Mehrjahreslauf bei festem Tabellenplatz
if (cmd === 'lauf') {
  const welten = Number(opt('--welten') ?? 4), saisons = Number(opt('--saisons') ?? 15);
  const plaetze = (opt('--platz') ?? '2,7,13').split(',').map(Number);
  const lagen = (opt('--lage') ?? 'mittel').split(',') as Wealth[];
  const strat = opt('--strategie') ?? 'kontrolle';
  if (!STRATEGIES[strat]) throw new Error(`Unbekannte Strategie ${strat} (pnpm simlab strategie --liste)`);
  if (!cal) throw new Error('Der Mehrjahreslauf gibt den Tabellenplatz vor und braucht gewürfelte Ergebnisse (--spiele wuerfel).');
  if (plaetze.some((p) => !(p >= 1 && p <= 14))) throw new Error('--platz: Zahlen von 1 bis 14');
  const label = (p: number) => `Platz ${p}`;
  const jobs: StrategyJob[] = lagen.flatMap((wealth) => seedsOf(welten).flatMap((seed) => plaetze.map((p) => ({ kind: 'strategie' as const, seed, seasons: saisons, name: label(p), policy: STRATEGIES[strat].policy, wealth, cal: cal as StrategyJob['cal'], params, winShare: winShareOfPlace(p) }))));
  console.log(`Vereins-Rechner · Mehrjahreslauf · ${plaetze.length} Plätze × ${welten} Welten × ${lagen.length} Lage(n) × ${saisons} Saisons = ${jobs.length} Läufe · ${kerne} Worker · Code ${commit}`);
  const results = (await cachedPool<StrategyJob, StrategyResult>('strategie', jobs, kerne, frisch, (j) => `${j.name} · Welt ${j.seed} · ${j.wealth}`)).map((r, i) => ({ ...r, name: jobs[i].name }));
  const basis = label(plaetze[Math.floor(plaetze.length / 2)]);
  const tables = compareStrategies(results, basis, saisons);
  const ph = phases(saisons);
  const LAGE: Record<Wealth, string> = { arm: 'armer Verein', mittel: 'mittlerer Verein', reich: 'reicher Verein' };
  head(`Mehrjahreslauf ${name}`, welten, saisons, [
    `- Derselbe Verein in derselben Welt, Strategie \`${strat}\`, mit vorgegebener Siegquote: ${plaetze.map((p) => `Platz ${p} = ${fmt(100 * winShareOfPlace(p), 0)} %`).join(', ')} (unabhängig vom Kader).`,
    '- Auf- und Abstieg laufen normal: Wer oben steht, steigt aus Liga 2 und 3 auf. Der Platz ist der in der jeweiligen Liga.',
    '- „Trend“ = Änderung je Saison im letzten Drittel des Laufs; nahe null heißt: Gleichgewicht erreicht.',
  ]);
  const shown: SeriesKey[] = ['fans', 'fill', 'income', 'budget', 'margin', 'balance'];
  const slope = (ys: number[]) => { const v = ys.map((y, i) => [i, y] as const).filter(([, y]) => Number.isFinite(y)); if (v.length < 2) return NaN; const mx = v.reduce((t, p) => t + p[0], 0) / v.length, my = v.reduce((t, p) => t + p[1], 0) / v.length; return v.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / v.reduce((t, p) => t + (p[0] - mx) ** 2, 0); };
  const series = (wealth: Wealth, level: number, nm: string, k: SeriesKey) => Array.from({ length: saisons }, (_, i) => {
    const xs = results.filter((r) => r.name === nm && r.wealth === wealth).map((r) => r.clubs.find((c) => c.level === level)?.series[i]?.[k] ?? NaN).filter(Number.isFinite);
    return xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN;
  });
  for (const t of tables) {
    md.push(`## ${LAGE[t.wealth]}, Start in Liga ${t.level}`, '', `Vereine: ${t.clubs.join(', ')}`, '');
    console.log(`\n${LAGE[t.wealth]}, Start in Liga ${t.level}`);
    const xs = Array.from({ length: saisons }, (_, i) => String(i + 1));
    for (const k of ['fans', 'balance'] as SeriesKey[]) md.push(chart({ type: 'lines', title: `${SERIES[k].label} je Saison`, x: xs, series: t.rows.map((r) => ({ name: r.name, values: series(t.wealth, t.level, r.name, k).map((v) => (Number.isFinite(v) ? v : null)) })), note: 'Mittel über die Welten.' }), '');
    for (const k of shown) {
      const S = SERIES[k];
      md.push(`**${S.label}**`, '', `| Vorgabe | ${ph.map((p) => p.label).join(' | ')} | Trend je Saison am Ende | Verlauf je Saison |`, `|---|${ph.map(() => '---').join('|')}|---|---|`);
      for (const r of t.rows) {
        const ys = series(t.wealth, t.level, r.name, k);
        const last = ph.at(-1)!;
        const tr = slope(ys.slice(last.from, last.to));
        md.push(`| ${r.name} | ${r.cells[k].map((c) => fmt(c.mean, S.digits)).join(' | ')} | ${sign(tr, S.digits + 1)} | ${ys.map((y) => fmt(y, S.digits)).join(' · ')} |`);
        if (k === 'fans') console.log(`  ${r.name.padEnd(9)} Fanbasis ${ys.map((y) => fmt(y, 0)).join(' ')}  · Trend am Ende ${sign(tr, 2)} je Saison`);
      }
      md.push('');
    }
    const lv = t.rows.map((r) => `${r.name}: ${fmt(results.filter((x) => x.name === r.name && x.wealth === t.wealth).map((x) => x.clubs.find((c) => c.level === t.level)?.series.at(-1)?.level ?? NaN).filter(Number.isFinite).reduce((a, b, _i, arr) => a + b / arr.length, 0), 1)}`);
    md.push(`Ligaebene am Ende (Mittel der Welten): ${lv.join(', ')}`, '');
  }
  if (welten < 4) console.log(`\nHinweis: Mit ${welten} Welt(en) sind die Verläufe unruhig.`);
  finish({ name, commit, codeStand: codeStand(), welten, saisons, plaetze, lagen, strategie: strat, params, tabellen: tables, laeufe: results }, `Plätze ${plaetze.join(', ')} × ${welten} Welten × ${saisons} Saisons, Lage ${lagen.join(', ')}`);
}

// ───────────────────────────────────────────────────────────── Tornado
if (cmd === 'tornado') {
  const welten = Number(opt('--welten') ?? 2), saisons = Number(opt('--saisons') ?? 4);
  const gruppe = opt('--gruppe') ?? 'Wirtschaft';
  const ziele = (opt('--ziel') ?? 'result').split(',').map((x) => x.trim());
  for (const k of ziele) if (!TARGETS.some((t) => t.key === k)) throw new Error(`Unbekannte Zielkennzahl ${k} (pnpm simlab --liste)`);
  const ps = LAB.LAB_PARAMS.filter((p) => p.group === gruppe);
  if (!ps.length) throw new Error(`Gruppe „${gruppe}“ gibt es nicht. Gruppen: ${LAB.LAB_GROUPS.join(', ')}`);
  if (gruppe === 'Spiel' && cal) console.log('Hinweis: Stellschrauben der Gruppe „Spiel“ wirken nur mit --spiele engine (gewürfelte Ergebnisse kommen aus der Tabelle).');
  const seeds = seedsOf(welten);
  type V = { key: string; label: string; end: 'tief' | 'hoch' | 'basis'; value: number; params: Overrides };
  const vs: V[] = [{ key: '', label: 'Basis', end: 'basis', value: NaN, params }, ...ps.flatMap((p) => (['tief', 'hoch'] as const).map((end) => ({ key: p.path, label: p.label, end, value: end === 'tief' ? p.min : p.max, params: { ...params, [p.path]: end === 'tief' ? p.min : p.max } })))];
  for (const v of vs) checkOverrides(v.params);
  const jobs = vs.flatMap((v) => seeds.map((seed): Job => ({ seed, seasons: saisons, params: v.params, cal: cal as Job['cal'] })));
  console.log(`Vereins-Rechner · Tornado „${gruppe}“ · ${ps.length} Stellschrauben × 2 Enden + Basis = ${vs.length} Stände × ${welten} Welten × ${saisons} Saisons = ${jobs.length} Läufe · ${kerne} Worker · Code ${commit}`);
  const res = await cachedPool<Job, JobResult>('welt', jobs, kerne, frisch, (j) => `Welt ${j.seed} ${JSON.stringify(j.params)}`);
  const runsOf = (i: number) => res.slice(i * welten, (i + 1) * welten).map((r) => r.run);
  // T-10: Kennzahlen je Stand nur einmal berechnen (vorher je Zielkennzahl neu – bei vielen Zielen Minuten je Ziel)
  const lineCache = new Map<number, ReturnType<typeof lines>>();
  const linesOf = (i: number) => { let l = lineCache.get(i); if (!l) { l = lines(runsOf(i)); lineCache.set(i, l); } return l; };
  const base = linesOf(0).filter((l) => ziele.includes(l.target));
  head(`Tornado ${name}`, welten, saisons, [
    `- Gruppe „${gruppe}“: jede Stellschraube einzeln an das untere und das obere Ende ihrer Prüfspanne (\`data/lab/catalog.ts\`), alles andere wie in der Basis.`,
    '- Unterschied zur Basis gepaart je Welt, 95-%-Intervall. **Fett** = nachweisbar. Sortiert nach der Spanne zwischen beiden Enden.',
  ]);
  const out: unknown[] = [];
  for (const b of base) {
    const rows = ps.map((p, pi) => {
      const side = (k: number) => { const l = linesOf(1 + pi * 2 + k).find((x) => x.key === b.key); return l ? { value: l.value, cmp: paired(b.worlds, l.worlds, 0, 95) } : null; };
      const lo = side(0), hi = side(1);
      return { p, lo, hi, span: Math.abs((hi?.cmp.diff ?? 0) - (lo?.cmp.diff ?? 0)) };
    }).sort((x, y) => y.span - x.span);
    md.push(`## ${b.label} · ${b.liga}`, '', `Basis ${fmt(b.value)} (Ziel ${b.ziel})`, '', chart({ type: 'spans', title: `Wirkung auf „${b.label}“ · ${b.liga}`, unit: 'Unterschied zur Basis: unteres / oberes Ende der Prüfspanne', rows: rows.filter((r) => r.lo && r.hi).map((r) => ({ label: r.p.label, a: r.lo!.cmp.diff, b: r.hi!.cmp.diff, aLabel: String(r.p.min), bLabel: String(r.p.max) })) }), '', '| Stellschraube | Pfad | unteres Ende | Wirkung | oberes Ende | Wirkung | Spanne |', '|---|---|---|---|---|---|---|');
    console.log(`\n${b.label} · ${b.liga}: Basis ${fmt(b.value)} (Ziel ${b.ziel})`);
    const cell = (s: (typeof rows)[number]['lo']) => { if (!s) return '–'; const real = Number.isFinite(s.cmp.lo) && (s.cmp.lo > 0 || s.cmp.hi < 0); const d = `${sign(s.cmp.diff)} (${Number.isFinite(s.cmp.lo) ? `${sign(s.cmp.lo)} bis ${sign(s.cmp.hi)}` : 'zu wenige Welten'})`; return real ? `**${d}**` : d; };
    rows.forEach((r, i) => {
      md.push(`| ${r.p.label} | \`${r.p.path}\` | ${r.p.min} | ${cell(r.lo)} | ${r.p.max} | ${cell(r.hi)} | ${fmt(r.span)} |`);
      if (i < 8) console.log(`  ${r.p.label.slice(0, 44).padEnd(44)} ${String(r.p.min).padStart(8)}: ${sign(r.lo?.cmp.diff ?? NaN).padStart(7)}   ${String(r.p.max).padStart(8)}: ${sign(r.hi?.cmp.diff ?? NaN).padStart(7)}   Spanne ${fmt(r.span)}`);
    });
    md.push('');
    out.push({ key: b.key, label: b.label, liga: b.liga, basis: b.value, zeilen: rows.map((r) => ({ path: r.p.path, label: r.p.label, min: r.p.min, max: r.p.max, tief: r.lo, hoch: r.hi, spanne: r.span })) });
  }
  if (welten < 4) console.log(`\nHinweis: Mit ${welten} Welt(en) zeigt der Tornado nur grobe Wirkungen. Auffällige Stellschrauben mit \`pnpm simlab '<variante>' --welten 8\` bestätigen.`);
  finish({ name, commit, codeStand: codeStand(), welten, saisons, gruppe, ziele, spiele, params, kennzahlen: out }, `Gruppe ${gruppe}, ${welten} Welten × ${saisons} Saisons, Ziel ${ziele.join(', ')}`);
}
