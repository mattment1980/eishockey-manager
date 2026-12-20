/**
 * Simulationsumgebung, Lieferung 3: Spiel-Labor und Würfeltabelle (Doku `docs/simlab.md`).
 *
 *   pnpm simlab spiel liga1                          alle Paarungen der Liga 1 gegen die Zielwerte (liga2, liga3 entsprechend)
 *   pnpm simlab spiel liga1 '{"K08.K":0.035}'        Variante von Stellschrauben gegen die Basis, gepaart je Spiel
 *   pnpm simlab spiel spiegel2 '{"$team":{"tactics":{"tempo":"slow"}}}'
 *                                                    Mannschaft A (geändert) gegen ihr Spiegelbild, Heimrecht abwechselnd
 *   pnpm simlab eichen                               Würfeltabelle für alle Ligaebenen neu rechnen (`packages/sim/calibration.json`)
 *
 * Optionen: --n 4000 (Spiele je Stand) · --genau 1,5 (Spiele nachlegen, bis die erste Zielkennzahl auf ±1,5 genau ist, höchstens --max 40000)
 *           --tag 39 (Mannschaften nach 39 Spieltagen statt am Saisonstart; `eichen` nimmt 39 als Standard)
 *           --neutral (P-27: Zustand aller Mannschaften am Neutralpunkt aus config/ – Siegchance nur aus Kader und Aufstellung; nicht für eichen)
 *           --zustand (T-14 Schicht 3, M3a: Spiegel mit neutralem Zustand; ohne Variante die Liste `scripts/t14/zustand-m3a.json`; rechnet
 *           die Siege von A über die Stärkekurve der neutralen Liga in Stärkepunkte um und zeigt die Designziele `LAB.ZUSTAND_ZIELE`)
 *           --welten 4 · --start 2026 · --kerne <n> · --ziel goals,big · --name <ordner> · --pick <rang> (Spiegel: welche Mannschaft, 0 = stärkste)
 * Variante = Name aus `data/lab/presets.ts`, JSON-Datei oder JSON. Im JSON steht `$team` für Änderungen an Mannschaft A im Spiegel
 * bzw. an allen Mannschaften im Liga-Szenario (tactics, fitness, form, morale, skaters, forwards, defense, depth, chemistry, familiarity, goalies, backupGoalie,
 * P-22: firstLine, goalieState, shares); alle anderen Schlüssel sind Stellschrauben.
 * P-22: `$teamB` = Änderungen an Mannschaft B im Spiegel; `$spread` = Zustand je Spiel normal verteilt ziehen ({ morale: [60, 10], form: [50, 12],
 * chemistry: [65, 10], fitness: [m, s], seed: 1 }) – alle Mannschaften gleich. Eine JSON-Datei mit einer Liste von Varianten ({ "key": …, … } je Eintrag)
 * rechnet alle in einem Durchgang. `--basis <variante>`: Basis statt „alles wie heute“ (z. B. mit `$spread`), alle Varianten gepaart dagegen.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chart, writeReport } from './simlab-html.ts';
import { join } from 'node:path';
import { LAB } from '@ehm/data';
import { calibrateLevel, checkOverrides, compareMatches, gamesNeeded, matchKpis, MATCH_KPIS, strengthCurve, type KpiCompare, type KpiRow, type LabLeague, type LevelCalibration, type MatchJob, type MatchJobResult, type Overrides, type Rec, type Spread, type TeamMods, type TeamsJob } from '@ehm/sim';
import { ROOT, codeStand, commitLabel, defaultWorkers, engineStand, fmt, parseVariant, pool, runWorker, sign, workerBundle } from './simlab-lib.ts';

const args = process.argv.slice(2);
const cmd = args.shift();
const opt = (k: string) => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const num = (k: string, d: number) => Number((opt(k) ?? String(d)).replace(',', '.'));
const kerne = Math.max(1, num('--kerne', defaultWorkers()));
const welten = Math.max(1, num('--welten', 4));
const start = num('--start', 2026);
const CHUNK = 250;
// Stand der Mannschaften: 0 = Saisonstart, sonst nach so vielen gespielten Spieltagen (Müdigkeit, Verletzte, Form wie in der Saison)
const tag = Math.max(0, num('--tag', cmd === 'eichen' ? 39 : 0));
// P-27 V10: neutraler Zustand (Fitness, Form, Moral, Chemie, Eingespieltheit am Neutralpunkt aus config/); `$spread` entfällt dann
let neutral = args.includes('--neutral');
if (neutral) args.splice(args.indexOf('--neutral'), 1);
// T-14 Schicht 3 (M3a): Zustand je Größe und je Zug in Stärkepunkten, immer neutral
const zustand = args.includes('--zustand');
if (zustand) { args.splice(args.indexOf('--zustand'), 1); neutral = true; }
if (zustand && cmd === 'eichen') { console.error('--zustand gilt nicht für eichen.'); process.exit(1); }
if (neutral && cmd === 'eichen') { console.error('--neutral gilt nicht für eichen: Die Würfeltabelle wird am echten Zustand geeicht.'); process.exit(1); }
const stand = codeStand();
const bundle = await workerBundle(stand);
const commit = commitLabel();

/** Spiele eines Stands rechnen: je Welt gleich viele, in festen Abschnitten (Ergebnis unabhängig von der Zahl der Worker) */
const teamCache = new Map<string, Promise<LabLeague[][]>>();
/** Mannschaften je Welt unter den Stellschrauben der Variante bauen (einmal je Variante) */
function teams(params: Overrides): Promise<LabLeague[][]> {
  const key = JSON.stringify(params);
  let t = teamCache.get(key);
  if (!t) {
    if (tag > 0) process.stderr.write(`  Mannschaften nach ${tag} Spieltagen bauen (${welten} Welt(en)) …\n`);
    const jobs: (TeamsJob & { params: Overrides })[] = Array.from({ length: welten }, (_, w) => ({ kind: 'teams', worldSeed: start + w, day: tag, params }));
    t = pool(jobs, kerne, (j) => runWorker<LabLeague[]>(bundle, j));
    teamCache.set(key, t);
  }
  return t;
}

async function play(base: Omit<MatchJob, 'kind' | 'worldSeed' | 'from' | 'count'>, params: Overrides, from: number, to: number): Promise<{ recs: Rec[]; configHash: string }> {
  const leagues = await teams(params);
  const jobs: (MatchJob & { params: Overrides })[] = [];
  for (let w = 0; w < welten; w++) for (let f = from; f < to; f += CHUNK) jobs.push({ ...base, kind: 'spiel', worldSeed: start + w, from: f, count: Math.min(CHUNK, to - f), params, league: leagues[w].find((l) => l.level === base.level), ...(neutral ? { neutral } : {}) });
  const res = await pool(jobs, kerne, (j) => runWorker<MatchJobResult>(bundle, j));
  return { recs: res.flatMap((r) => r.recs), configHash: res[0]?.configHash ?? '' };
}

if (cmd === 'eichen') {
  // Würfeltabelle: Liga-Szenario mit vier Stufen Heimvorteil, damit die Kurve den Heimvorteil stufenlos abbildet
  const n = num('--n', 12000);
  const per = Math.ceil(n / welten);
  const levels: Record<string, LevelCalibration> = {};
  const t0 = Date.now();
  let hash = '';
  for (const level of [1, 2, 3]) {
    const r = await play({ scenario: 'liga', level, edges: [0, 0.02, 0.04, 0.06], dayGap: true }, {}, 0, per);
    hash = r.configHash;
    levels[level] = calibrateLevel(r.recs);
    const c = levels[level].coef;
    console.log(`Liga ${level}: ${r.recs.length} Spiele · Heimsieg = 1/(1+exp(−(${fmt(c[0], 3)} + ${fmt(c[1], 3)}·d + ${fmt(c[2], 2)}·e))) · +1 Stärkepunkt ${fmt(strengthCurve(r.recs).p1, 1)} %`);
  }
  const out = { hinweis: 'Erzeugt von `pnpm simlab eichen`. Nicht von Hand ändern.', engineStand: engineStand(), configHash: hash, commit, spieleJeLiga: per * welten, welten, start, tag, levels };
  writeFileSync(join(ROOT, 'packages/sim/calibration.json'), JSON.stringify(out) + '\n');
  console.log(`\nWürfeltabelle gespeichert (packages/sim/calibration.json, Engine-Stand ${out.engineStand}, ${Math.round((Date.now() - t0) / 1000)} s).`);
  process.exit(0);
}

// ---- pnpm simlab spiel <szenario> [varianten …]
const name0 = args.find((a) => /^(liga|spiegel)[123]$/.test(a));
if (!name0) {
  console.log('Aufruf: pnpm simlab spiel <liga1|liga2|liga3|spiegel1|spiegel2|spiegel3> [variante …] [--n 4000] [--genau 1,5] [--ziel goals,big]');
  console.log('\nKennzahlen (--ziel):');
  for (const k of MATCH_KPIS) console.log(`  ${k.key.padEnd(8)} ${k.label}${k.only ? ` (nur ${k.only})` : ''}`);
  process.exit(1);
}
args.splice(args.indexOf(name0), 1);
if (zustand && !name0.startsWith('spiegel')) { console.error('--zustand braucht ein Spiegel-Szenario (spiegel1, spiegel2, spiegel3).'); process.exit(1); }
if (zustand && !args.some((a) => !a.startsWith('--') && (a.endsWith('.json') || a.startsWith('{') || a.startsWith('[') || a in LAB.VARIANTEN))) args.push(join(ROOT, 'scripts/t14/zustand-m3a.json'));
const scenario = name0.startsWith('liga') ? 'liga' as const : 'spiegel' as const;
const level = Number(name0.slice(-1));
const primary = (opt('--ziel') ?? (scenario === 'liga' ? 'goals,big' : 'winA')).split(',').map((x) => x.trim()).filter(Boolean);
for (const k of primary) if (!MATCH_KPIS.some((x) => x.key === k && (!x.only || x.only === scenario))) throw new Error(`Unbekannte Zielkennzahl ${k} für ${scenario}`);
const genau = opt('--genau');
const max = num('--max', 40000);
const pickOpt = opt('--pick');
const pick = pickOpt === undefined ? undefined : Number(pickOpt);
const name = opt('--name') ?? `spiel-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`;
let n = num('--n', 4000);

const basisOpt = opt('--basis');
type VariantSpec = Overrides & { $team?: TeamMods; $teamB?: TeamMods; $spread?: Spread; key?: string };
/** Variante zerlegen: Stellschrauben, Änderungen an A/B, gezogener Zustand */
const split = (key: string, spec: VariantSpec) => {
  const { $team, $teamB, $spread, key: k, ...params } = spec;
  checkOverrides(params);
  return { key: k ?? key, params, team: $team, teamB: $teamB, spread: $spread };
};
/** Eine Angabe kann eine Liste von Varianten sein (JSON-Datei oder JSON mit `[ … ]`) */
const varianten = args.flatMap((x) => {
  const v = parseVariant(x, LAB.VARIANTEN);
  const p = v.params as unknown;
  return Array.isArray(p) ? (p as VariantSpec[]).map((e, i) => split(`${v.key}-${i + 1}`, e)) : [split(v.key, p as VariantSpec)];
});
const basis = basisOpt ? split('basis', parseVariant(basisOpt, LAB.VARIANTEN).params as VariantSpec) : { key: 'basis', params: {} as Overrides, team: undefined, teamB: undefined, spread: undefined };
const describe = (v: { params: Overrides; team?: TeamMods; teamB?: TeamMods; spread?: Spread }) =>
  JSON.stringify({ ...v.params, ...(v.team ? { $team: v.team } : {}), ...(v.teamB ? { $teamB: v.teamB } : {}), ...(v.spread ? { $spread: v.spread } : {}) });

const t0 = Date.now();
const baseJob = { scenario, level, pick };
const basisJob = { ...baseJob, team: basis.team, teamB: basis.teamB, spread: basis.spread };
if (basisOpt) console.log(`Basis: ${describe(basis)}`);
const per = () => Math.ceil(n / welten);
console.log(`Spiel-Labor · ${name0} · ${welten} Welt(en) · ${kerne} Worker · Code ${commit} (${stand})`);
let base = await play(basisJob, basis.params, 0, per());
if (genau) {
  // Spiele nachlegen, bis die erste Zielkennzahl genau genug ist
  const need = Math.min(max, gamesNeeded(base.recs, primary[0], Number(genau.replace(',', '.'))));
  if (need > base.recs.length) {
    const from = per();
    n = need;
    console.log(`  ${base.recs.length} Spiele reichen nicht für ±${genau} bei „${primary[0]}“ – rechne auf ${need} Spiele auf${need === max ? ' (Obergrenze)' : ''}.`);
    const more = await play(basisJob, basis.params, from, per());
    // nach Welt ordnen wie bei einem Lauf in einem Stück
    const first = base.recs, add = more.recs, a = from, b = per() - from, merged: Rec[] = [];
    for (let w = 0; w < welten; w++) merged.push(...first.slice(w * a, (w + 1) * a), ...add.slice(w * b, (w + 1) * b));
    base = { recs: merged, configHash: base.configHash };
  }
}
const rows = matchKpis(base.recs, scenario, level);
const show = (r: KpiRow) => `  ${(primary.includes(r.key) ? '★ ' : '  ') + r.label.padEnd(54)} ${fmt(r.value, r.digits).padStart(7)}${r.unit ? ' ' + r.unit : ''}  ${Number.isFinite(r.lo) ? `[${fmt(r.lo, r.digits)} … ${fmt(r.hi, r.digits)}]` : ''.padEnd(4)}  ${r.ziel !== '–' ? `Ziel ${r.ziel}  ${r.ampel}` : ''}`;
console.log(`\nBasis: ${base.recs.length} Spiele`);
for (const r of rows) console.log(show(r));

const outDir = join(ROOT, 'sim-ergebnisse', name);
mkdirSync(outDir, { recursive: true });
const withTarget = rows.filter((r) => r.ziel !== '–');
const md: string[] = [`# Spiel-Labor ${name0} (${name})`, '', ...(basisOpt ? [`- Basis: \`${describe(basis)}\``] : []), `- Spiele je Stand: ${base.recs.length}, Welten: ${welten} (ab Startwert ${start}), Mannschaften ${tag ? `nach ${tag} Spieltagen` : 'vom Saisonstart'}`, `- Code: ${commit}, Stand ${stand}, Config-Prüfsumme der Basis ${base.configHash}`, `- Zielkennzahlen: ${primary.join(', ')}`, '', '## Basis', '', '| Kennzahl | Wert | 95-%-Intervall | Ziel | Ampel |', '|---|---|---|---|---|',
  ...rows.map((r) => `| ${primary.includes(r.key) ? '**' + r.label + '**' : r.label} | ${fmt(r.value, r.digits)}${r.unit ? ' ' + r.unit : ''} | ${Number.isFinite(r.lo) ? `${fmt(r.lo, r.digits)} bis ${fmt(r.hi, r.digits)}` : '–'} | ${r.ziel} | ${r.ampel} |`), ''];

const results: { key: string; params: Overrides; team?: TeamMods; teamB?: TeamMods; spread?: Spread; configHash: string; kpis: KpiRow[]; vergleich: KpiCompare[] }[] = [];
for (const v of varianten) {
  const r = await play({ ...baseJob, team: v.team, teamB: v.teamB, spread: v.spread }, v.params, 0, per());
  const cmp = compareMatches(base.recs, r.recs, scenario, primary);
  const kp = matchKpis(r.recs, scenario, level);
  results.push({ key: v.key, params: v.params, team: v.team, teamB: v.teamB, spread: v.spread, configHash: r.configHash, kpis: kp, vergleich: cmp });
  console.log(`\nVariante ${v.key}  ${describe(v)}`);
  md.push(`## Variante ${v.key}`, '', '`' + describe(v) + '`', '', '| Kennzahl | Basis | Variante | Unterschied | Intervall | sichtbar ab | Gleichlauf | Urteil | Ampel |', '|---|---|---|---|---|---|---|---|---|');
  for (const c of [...cmp].sort((a, b) => Number(b.primary) - Number(a.primary))) {
    const ampel = kp.find((x) => x.key === c.key)?.ampel ?? '';
    md.push(`| ${c.primary ? '**' + c.label + '**' : c.label} | ${fmt(c.base, c.digits)} | ${fmt(c.variant, c.digits)} | ${sign(c.diff, c.digits)} | ${Number.isFinite(c.lo) ? `${sign(c.lo, c.digits)} bis ${sign(c.hi, c.digits)}` : '–'} | ${fmt(c.detectable, c.digits)} | ${fmt(c.corr)} | ${c.verdict} | ${ampel} |`);
    if (!c.primary && c.verdict !== 'echt und relevant') continue;
    console.log(`  ${(c.primary ? '★ ' : '  ') + c.label.padEnd(54)} ${fmt(c.base, c.digits).padStart(7)} → ${fmt(c.variant, c.digits).padStart(7)}  ${sign(c.diff, c.digits).padStart(7)}  [${sign(c.lo, c.digits)} … ${sign(c.hi, c.digits)}]  Gleichlauf ${fmt(c.corr)}  ${c.verdict}${ampel ? `  (${ampel})` : ''}`);
  }
  for (const k of kp.filter((x) => !Number.isFinite(x.lo))) {
    const b = rows.find((x) => x.key === k.key)!;
    console.log(`    ${k.label.padEnd(54)} ${fmt(b.value, k.digits).padStart(7)} → ${fmt(k.value, k.digits).padStart(7)}  (ohne Intervall)${k.ampel ? `  ${k.ampel}` : ''}`);
    md.push(`| ${k.label} | ${fmt(b.value, k.digits)} | ${fmt(k.value, k.digits)} | ${sign(k.value - b.value, k.digits)} | – | – | – | ohne Intervall | ${k.ampel} |`);
  }
  md.push('');
}
if (zustand) {
  // Stärkekurve der neutralen Liga derselben Ebene: Logit je Stärkepunkt; Wirkung = Logit(Siege A) − Logit(Siege A in der Basis), geteilt durch die Steigung
  const lr = await play({ scenario: 'liga', level }, {}, 0, per());
  const p1 = strengthCurve(lr.recs).p1;
  const lg = (pc: number) => Math.log(pc / (100 - pc));
  const k = lg(p1);
  const winB = rows.find((r) => r.key === 'winA')!.value;
  const sp = (pc: number) => (lg(pc) - lg(winB)) / k;
  const tank = matchKpis(lr.recs, 'liga', level).filter((r) => r.key === 'tankTop' || r.key === 'tank4');
  const z = results.map((r) => {
    const win = r.kpis.find((x) => x.key === 'winA')!;
    const v = sp(win.value), lo = sp(win.lo), hi = sp(win.hi);
    const t = LAB.ZUSTAND_ZIELE.find((x) => x.key === r.key);
    const ampel = !t ? 'Info' : v >= t.lo && v <= t.hi ? 'grün' : v >= t.lo - (t.hi - t.lo) * 0.25 && v <= t.hi + (t.hi - t.lo) * 0.25 ? 'gelb' : 'rot';
    return { key: r.key, label: t?.label ?? r.key, win: win.value, v, lo, hi, ziel: t ? `${fmt(t.lo, 2)} bis ${fmt(t.hi, 2)}` : 'ohne Ziel', ampel, note: t?.note ?? 'Plausibilität' };
  });
  const val = (key: string) => z.find((x) => x.key === key)?.v ?? NaN;
  // Moral führt (P-22): Anteil der Moral an „Moral und Fitness top“ (ohne den Fitness-Anteil) größer als Form, Chemie, Torhüter
  const moral = val('moral_fitness_top') - val('fitness_top');
  const others = Math.max(val('form_top'), val('chemie_top'), val('torhueter_top'));
  // E3.17: Fitness zu Moral bei vollem Tank (Tankverbrauch 0, beide gegen denselben Bezug ohne Verbrauch)
  const vt = LAB.VOLLTANK_ZIEL, vtM = val('volltank_moral_top') - val('volltank_basis'), vtF = val('volltank_fitness_top') - val('volltank_basis');
  const ratio = vtM > 0 ? vtF / vtM : NaN;
  const ratioAmpel = !Number.isFinite(ratio) ? 'rot' : ratio >= vt.lo && ratio <= vt.hi ? 'grün' : ratio >= vt.lo - 0.075 && ratio <= vt.hi + 0.075 ? 'gelb' : 'rot';
  console.log(`\nZustand in Stärkepunkten (M3a, Liga ${level}, +1 Stärkepunkt in der neutralen Liga ${fmt(p1, 1)} %, ${lr.recs.length} Spiele):`);
  for (const x of z) console.log(`  ${x.label.padEnd(44)} ${fmt(x.win, 1).padStart(6)} % Siege  ${sign(x.v, 2).padStart(7)} Punkte  [${sign(x.lo, 2)} … ${sign(x.hi, 2)}]  Ziel ${x.ziel}  ${x.ampel}`);
  console.log(`  Moral führt: Moral-Anteil ${sign(moral, 2)} gegen größte andere Größe ${sign(others, 2)} → ${moral > others ? 'ja' : 'nein'}`);
  console.log(`  Voller Tank (E3.17): Fitness ${sign(vtF, 2)} ÷ Moral ${sign(vtM, 2)} = ${fmt(ratio, 2)}  Ziel ${fmt(vt.lo, 2)} bis ${fmt(vt.hi, 2)}  ${ratioAmpel}`);
  for (const r of tank) console.log(`  ${r.label.padEnd(44)} ${fmt(r.value, r.digits)}  (A5, Richtwert Vielspieler −5 bis −8, vierte Reihe −1 bis −2)`);
  md.push(`## Zustand in Stärkepunkten (M3a)`, '', `Stärkekurve der neutralen Liga ${level}: +1 Stärkepunkt = ${fmt(p1, 1)} % (${lr.recs.length} Spiele). Wirkung = (Logit Siege A − Logit Siege A in der Basis) ÷ Logit(+1 Stärkepunkt). Ziele: \`LAB.ZUSTAND_ZIELE\` (T-14 Schicht 3, A1–A4, A30).`, '',
    '| Fall | Siege A | Stärkepunkte | 95-%-Intervall | Ziel | Ampel | Hinweis |', '|---|---|---|---|---|---|---|',
    ...z.map((x) => `| ${x.label} | ${fmt(x.win, 1)} % | ${sign(x.v, 2)} | ${sign(x.lo, 2)} bis ${sign(x.hi, 2)} | ${x.ziel} | ${x.ampel} | ${x.note} |`),
    `| Moral führt (Moral-Anteil gegen größte andere Größe) | – | ${sign(moral, 2)} / ${sign(others, 2)} | – | Moral größer | ${moral > others ? 'grün' : 'rot'} | P-22 |`,
    `| Fitness ÷ Moral bei vollem Tank | – | ${sign(vtF, 2)} / ${sign(vtM, 2)} = ${fmt(ratio, 2)} | – | ${fmt(vt.lo, 2)} bis ${fmt(vt.hi, 2)} | ${ratioAmpel} | ${vt.note} |`,
    ...tank.map((r) => `| ${r.label} (A5, Liga neutral) | – | ${fmt(r.value, r.digits)} | – | ohne Ziel | Info | Richtwert Vielspieler −5 bis −8, vierte Reihe −1 bis −2 (L7) |`), '');
  writeFileSync(join(outDir, 'zustand.json'), JSON.stringify({ level, p1, ligaSpiele: lr.recs.length, faelle: z, moral, others, volltank: { moral: vtM, fitness: vtF, ratio }, tank }));
}
if (withTarget.length) md.splice(md.findIndex((l) => l.startsWith('|')), 0, chart({ type: 'targets', title: 'Kennzahlen mit Zielbereich', rows: withTarget.map((r) => ({ label: r.label + (r.unit ? ` (${r.unit})` : ''), value: r.value, lo: r.lo, hi: r.hi, ziel: r.ziel, ampel: r.ampel, digits: r.digits })), note: 'Intervall: 95 % über die Spiele. Jede Zeile hat ihre eigene Skala.' }), '');
const html = writeReport(name, 'Spiel-Labor', md, { commit, summary: `${name0}, ${base.recs.length} Spiele je Stand${varianten.length ? ` · ${varianten.map((v) => v.key).join(', ')}` : ''}` });
writeFileSync(join(outDir, 'ergebnis.json'), JSON.stringify({ name, szenario: name0, commit, codeStand: stand, welten, start, spiele: base.recs.length, primary, basis: { ...(basisOpt ? { angabe: { params: basis.params, team: basis.team, teamB: basis.teamB, spread: basis.spread } } : {}), configHash: base.configHash, kpis: rows, spiele: base.recs }, varianten: results }));
console.log(`\n${Math.round((Date.now() - t0) / 1000)} s · Dashboard: ${html} · Bericht: sim-ergebnisse/${name}/bericht.md`);
