/**
 * T-12 Phase 1: Auswertung der Rechenkette → Markdown (Tabellen für den Phasenbericht) und JSON (Daten).
 *   npx tsx scripts/t12/analyse.ts <Ordner mit phase1-Ergebnissen> <Ausgabeordner>
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { R } from './lib.ts';

const [IN, OUT] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const load = (n: string) => JSON.parse(gunzipSync(readFileSync(join(IN, n + '.json.gz'))).toString());
const has = (n: string) => existsSync(join(IN, n + '.json.gz'));
const md: string[] = [];
const data: Record<string, unknown> = {};
const f1 = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '–');
const pm = (x: number, d = 1) => (x >= 0 ? '+' : '−') + f1(Math.abs(x), d);

// ---------- Kennzahlen je Datensatz ----------
type Rec = number[];
const won = (r: Rec, side: number) => (side === 0 ? r[R.gh] > r[R.ga] : r[R.ga] > r[R.gh]);
/** Kennzahlen eines Satzes Spiele; Spiegel: Sicht A; Liga: alle Spiele */
function kpis(recs: Rec[], mirror: boolean) {
  const n = recs.length;
  const mean = (f: (r: Rec) => number) => recs.reduce((a, r) => a + f(r), 0) / n;
  const p = (f: (r: Rec) => boolean) => (100 * recs.filter(f).length) / n;
  const tot = (r: Rec) => r[R.gh] + r[R.ga];
  const shots = mean((r) => r[R.sh] + r[R.sa]);
  const goalsOnShots = mean((r) => tot(r) - r[R.enh] - r[R.ena] - (r[R.dec] === 2 ? 1 : 0));
  return {
    n,
    winA: mirror ? p((r) => won(r, r[R.aSide])) : NaN,
    home: p((r) => r[R.gh] > r[R.ga]),
    goals: mean(tot),
    ot: p((r) => r[R.dec] > 0),
    so: p((r) => r[R.dec] === 2),
    one: p((r) => Math.abs(r[R.gh] - r[R.ga]) === 1),
    big: p((r) => Math.abs(r[R.gh] - r[R.ga]) >= 3),
    ge10: p((r) => tot(r) >= 10),
    shots,
    save: 100 * (1 - goalsOnShots / shots),
    pp: (100 * mean((r) => r[R.ppgh] + r[R.ppga])) / mean((r) => r[R.pph] + r[R.ppa]),
    pim: mean((r) => r[R.pimh] + r[R.pima]),
    hits: mean((r) => r[R.hitsh] + r[R.hitsa]),
    tank: mean((r) => (Number.isFinite(r[R.tankh]) ? (r[R.tankh] + r[R.tanka]) / 2 : 0)),
    expo: mean((r) => (r[R.exph] + r[R.expa]) / 2),
  };
}
type K = ReturnType<typeof kpis>;
const KEYS: [keyof K, string, number][] = [
  ['winA', 'Siegchance A %', 1], ['home', 'Heimsiege %', 1], ['goals', 'Tore', 2], ['ot', 'Verlängerung %', 1], ['one', 'Ein-Tor-Spiele %', 1],
  ['big', '3+ Tore Unterschied %', 1], ['ge10', '10+ Tore %', 1], ['shots', 'Schüsse aufs Tor', 1], ['save', 'Fangquote %', 1], ['pp', 'Überzahlquote %', 1],
  ['pim', 'Strafminuten', 1], ['hits', 'Checks', 1], ['tank', 'Tankverlust Top-3', 1], ['expo', 'Exposition (Feldspieler-Min.)', 0],
];
/** Wilson-Intervall für einen Anteil in % */
function wilson(pct: number, n: number): [number, number] {
  const p = pct / 100, z = 1.96, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [(100 * (c - h)) / d, (100 * (c + h)) / d];
}
const recsOf = (name: string): Rec[] => load(name).parts.flatMap((p: { recs: Rec[] }) => p.recs);
const booksOf = (name: string) => load(name).parts.map((p: { books?: { n: number; bad: Record<string, number> } }) => p.books).filter(Boolean);

// ---------- 1 Wiederholbarkeit ----------
md.push('## 1 Wiederholbarkeit\n');
if (has('1-wiederholbarkeit')) {
  const rep = load('1-wiederholbarkeit');
  md.push('| Liga | Spiele | gleicher Startwert ×2 | mit/ohne Aufzeichnung | Eingabe kopiert (wie Web-Worker) | 1 Stück gegen 4 Worker | erstes Spiel nach allen anderen |', '|---|---|---|---|---|---|---|');
  const rows: Record<string, unknown> = {};
  for (const [k, v] of Object.entries<any>(rep)) {
    const g = v.one.games, four = v.four.flatMap((x: any) => x.games);
    const c = (f: (x: any, i: number) => boolean) => `${g.filter(f).length}/${g.length}`;
    const row = [c((x) => x.a === x.b), c((x) => x.a === x.ev), c((x) => x.a === x.clone), c((x, i) => x.a === four[i]?.a), v.one.firstAgain === g[0].a ? 'gleich' : 'ANDERS'];
    rows[k] = { n: g.length, row, hashes: g.map((x: any) => x.full) };
    md.push(`| ${k} | ${g.length} | ${row.join(' | ')} |`);
  }
  data.wiederholbarkeit = rows;
}
if (has('1-spieltag')) {
  const d = load('1-spieltag');
  const rows = d.res ?? [];
  const n = rows.filter((r: any) => r.fixture !== '*').length;
  const inp = rows.filter((r: any) => r.fixture !== '*' && r.sameInput).length, res = rows.filter((r: any) => r.fixture !== '*' && r.sameResult).length, pre = rows.filter((r: any) => r.fixture === '*').length;
  md.push('', `Spieltag-Weg (Welt 2026, ab Tag 31, ${new Set(rows.map((r: any) => r.day)).size} Spieltage, ${n} Spiele): gleiche Eingabe wie im Live-Spiel ${inp}/${n}, gleiches Ergebnis ${res}/${n}, Tage mit abweichendem „preplayed“-Ergebnis ${pre}.`);
  const diffs = rows.filter((r: any) => r.diff).slice(0, 3).map((r: any) => `- ${r.day} ${r.fixture}: ${r.diff}`);
  if (diffs.length) md.push('', ...diffs);
  data.spieltag = { n, inp, res, pre, err: d.error };
}

// ---------- 2 Buchhaltung ----------
md.push('', '## 2 Buchhaltung\n');
if (has('2-buchhaltung')) {
  const parts = load('2-buchhaltung');
  const agg: Record<string, number> = {}; let n = 0; const errs: string[] = [];
  for (const p of parts) { if (!p.out.res) { errs.push(`${p.ws}/${p.day}/L${p.level}: ${p.out.error ?? 'hängt ' + p.out.hang}`); continue; } n += p.out.res.n; for (const [k, c] of Object.entries<number>(p.out.res.bad)) agg[k] = (agg[k] ?? 0) + c; }
  md.push(`${n} Spiele (4 Welten × 3 Ligen × Saisonstart/Spieltag 39, Hauptrunde und Playoff im Wechsel, jedes vierte mit Ereignisliste).`, '', '| Regel verletzt | Spiele | Anteil |', '|---|---|---|');
  for (const [k, c] of Object.entries(agg).sort((a, b) => b[1] - a[1])) md.push(`| ${k} | ${c} | ${f1((100 * c) / n, 2)} % |`);
  if (!Object.keys(agg).length) md.push('| – | 0 | 0 % |');
  if (errs.length) md.push('', 'Abbrüche: ' + errs.join('; '));
  data.buchhaltung = { n, agg, errs };
}

// ---------- 3 Grenzfälle ----------
md.push('', '## 3 Grenzfälle (Mannschaft A gegen ihr Spiegelbild, Liga 1, Spieltag 39)\n');
if (has('3-grenzfaelle')) {
  const parts = load('3-grenzfaelle');
  md.push('| Fall | Spiele | Siegchance A % | Tore | Verlängerung % | hängt | Absturz | Buchhaltung (Regeln verletzt) |', '|---|---|---|---|---|---|---|---|');
  const out: Record<string, unknown> = {};
  for (const c of parts) {
    const k = c.recs.length ? kpis(c.recs, true) : null;
    const bad: Record<string, number> = {};
    for (const b of c.books) for (const [x, v] of Object.entries<number>(b?.bad ?? {})) bad[x] = (bad[x] ?? 0) + v;
    const badTxt = Object.entries(bad).filter(([x]) => !x.startsWith('Uhr läuft')).map(([x, v]) => `${x}: ${v}`).join('; ') || '–';
    const errTxt = Object.entries<number>(c.errors).map(([x, v]) => `${x} (${v}×)`).join('; ') || '–';
    md.push(`| ${c.note} | ${c.recs.length} | ${k ? f1(k.winA) : '–'} | ${k ? f1(k.goals, 2) : '–'} | ${k ? f1(k.ot) : '–'} | ${c.hangs.length || '–'} | ${errTxt} | ${badTxt} |`);
    out[c.name] = { n: c.recs.length, k, bad, errors: c.errors, hangs: c.hangs, errEx: c.errEx[0] };
  }
  data.grenzfaelle = out;
}

// ---------- 5 Rauschgrenze ----------
md.push('', '## 5 Rauschgrenze (Basis gegen Basis, 5 Salze, Spieltag 39, Zustand gestreut)\n');
const noise: Record<string, unknown> = {};
for (const sc of ['spiegel', 'liga']) {
  const rows: string[] = [];
  for (const lv of [1, 2, 3]) {
    const names = readdirSync(IN).filter((f) => f.startsWith(`5-rauschen-${sc}${lv}-`)).map((f) => f.replace('.json.gz', ''));
    if (!names.length) continue;
    const ks = names.map((n) => kpis(recsOf(n), sc === 'spiegel'));
    const keys = KEYS.filter(([k]) => sc === 'spiegel' || k !== 'winA');
    for (const [k, label, d] of keys) {
      const v = ks.map((x) => x[k] as number);
      const m = v.reduce((a, b) => a + b, 0) / v.length;
      const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1));
      const span = Math.max(...v) - Math.min(...v);
      rows.push(`| ${sc}${lv} | ${label} | ${f1(m, d + 1)} | ${f1(sd, d + 1)} | ${f1(span, d + 1)} | ${f1(2 * sd, d + 1)} |`);
      noise[`${sc}${lv}.${k}`] = { m, sd, span, runs: v, n: ks[0].n };
    }
  }
  if (rows.length) md.push(`**${sc === 'spiegel' ? 'Spiegel (Mannschaft A gegen ihr Spiegelbild)' : 'Liga (alle Paarungen)'}**, je Lauf ${noise[`${sc}1.goals`] ? (noise[`${sc}1.goals`] as { n: number }).n : '?'} Spiele\n`, '| Szenario | Kennzahl | Mittel | Streuung zwischen Läufen | größter Abstand | Rauschgrenze (2 × Streuung) |', '|---|---|---|---|---|---|', ...rows, '');
}
data.rauschen = noise;

// ---------- 6 Stärkekurve ----------
md.push('## 6 Stärkekurve (Siegchance von A bei Δ Stärkepunkten Vorsprung, Spiegel)\n');
const curve: Record<string, unknown> = {};
const DEL = [0, 0.5, 1, 1.5, 2, 3, 4];
const rowsC: string[] = [];
for (const lv of [1, 2, 3]) for (const day of [0, 39]) {
  const cells: string[] = [];
  const pts: [number, number, number][] = [];
  for (const d of DEL) {
    const name = day === 39 && d === 0 ? `5-rauschen-spiegel${lv}-s1` : `6-kurve-l${lv}-t${day}-d${d}`;
    if (!has(name)) { cells.push('–'); continue; }
    const recs = recsOf(name);
    const k = kpis(recs, true);
    const [lo, hi] = wilson(k.winA, k.n);
    pts.push([d, k.winA, k.n]);
    cells.push(`${f1(k.winA)} (${f1(lo, 0)}–${f1(hi, 0)})`);
  }
  // Steigung der Logit-Kurve je Stärkepunkt (Kleinste Quadrate auf logit(p) gegen Δ, gewichtet mit n·p·(1−p))
  let sw = 0, swx = 0, swy = 0, swxx = 0, swxy = 0;
  for (const [d, p, n] of pts) { const q = Math.min(0.999, Math.max(0.001, p / 100)); const w = n * q * (1 - q); const y = Math.log(q / (1 - q)); sw += w; swx += w * d; swy += w * y; swxx += w * d * d; swxy += w * d * y; }
  const b = (sw * swxy - swx * swy) / (sw * swxx - swx * swx), a = (swy - b * swx) / sw;
  curve[`l${lv}-t${day}`] = { pts, a, b };
  rowsC.push(`| Liga ${lv} | ${day ? 'Spieltag 39 (gestreut)' : 'Saisonstart'} | ${cells.join(' | ')} | ${f1(b, 2)} |`);
}
md.push(`| Liga | Zeitpunkt | ${DEL.map((d) => `Δ ${f1(d, 1)}`).join(' | ')} | Logit-Steigung je Punkt |`, `|---|---|${DEL.map(() => '---').join('|')}|---|`, ...rowsC, '');
// Liga-Szenario: Logit über alle Paarungen (Tagesstärke-Unterschied, Heimvorteil)
const ligaRows: string[] = [];
for (const lv of [1, 2, 3]) for (const [day, names] of [[0, [`6-liga-l${lv}-t0`]], [39, ['s1', 's2', 's3', 's4', 's5'].map((s) => `5-rauschen-liga${lv}-${s}`)]] as [number, string[]][]) {
  const recs = names.filter(has).flatMap(recsOf);
  if (!recs.length) continue;
  const fit = logit2(recs.map((r) => [r[R.gap], r[R.edge]]), recs.map((r) => (r[R.gh] > r[R.ga] ? 1 : 0)));
  const k = kpis(recs, false);
  const p1 = 100 / (1 + Math.exp(-(fit[1]))); // +1 Punkt, gleiche Stärke sonst, ohne Heimvorteil
  const homeEq = 100 / (1 + Math.exp(-(fit[0] + fit[2] * mean(recs.map((r) => r[R.edge])))));
  curve[`liga-l${lv}-t${day}`] = { fit, n: recs.length, k };
  ligaRows.push(`| Liga ${lv} | ${day ? 'Spieltag 39 (gestreut)' : 'Saisonstart'} | ${recs.length} | ${f1(fit[1], 3)} | ${f1(p1)} | ${f1(homeEq)} | ${f1(k.goals, 2)} | ${f1(k.ot)} | ${f1(k.one)} | ${f1(k.big)} | ${f1(k.ge10)} | ${f1(k.home)} |`);
}
md.push('**Liga-Szenario (alle Paarungen, Logit Heimsieg ~ Tagesstärke-Unterschied + Heimvorteil)**\n', '| Liga | Zeitpunkt | Spiele | Steigung je Punkt | +1 Punkt ohne Heimvorteil % | Heimsieg bei gleicher Stärke % | Tore | Verlängerung % | Ein-Tor % | 3+ % | 10+ % | Heimsiege % |', '|---|---|---|---|---|---|---|---|---|---|---|---|', ...ligaRows, '');
data.kurve = curve;

function mean(xs: number[]) { return xs.reduce((a, b) => a + b, 0) / xs.length; }
/** Logistische Regression y ~ b0 + b1·x1 + b2·x2 (Newton-Verfahren) */
function logit2(X: number[][], y: number[]): number[] {
  let b = [0, 0, 0];
  for (let it = 0; it < 30; it++) {
    const g = [0, 0, 0], H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    X.forEach((x, i) => {
      const v = [1, x[0], Number.isFinite(x[1]) ? x[1] : 0];
      const p = 1 / (1 + Math.exp(-(b[0] * v[0] + b[1] * v[1] + b[2] * v[2])));
      for (let j = 0; j < 3; j++) { g[j] += (y[i] - p) * v[j]; for (let k = 0; k < 3; k++) H[j][k] += p * (1 - p) * v[j] * v[k]; }
    });
    for (let j = 0; j < 3; j++) H[j][j] += 1e-9;
    b = b.map((bj, j) => bj + solve3(H, g)[j]);
  }
  return b;
}
function solve3(A: number[][], b: number[]): number[] {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } }
  return M.map((r, i) => r[3] / M[i][i]);
}

// ---------- 4 Würfeltabelle ----------
md.push('## 4 Würfeltabelle\n');
for (const f of ['calibration-alt.json', 'calibration-neu.json']) {
  if (!existsSync(join(IN, f))) continue;
  const c = JSON.parse(readFileSync(join(IN, f), 'utf8'));
  const lv = Object.entries<any>(c.levels).map(([k, v]) => `Liga ${k}: Steigung ${f1(v.curve?.b ?? v.b ?? NaN, 3)}`).join(', ');
  md.push(`- ${f}: engineStand ${c.engineStand}, configHash ${c.configHash}, Commit ${c.commit}; ${lv}`);
  data[f] = { engineStand: c.engineStand, configHash: c.configHash, levels: Object.fromEntries(Object.entries<any>(c.levels).map(([k, v]) => [k, v.curve ?? v.coef ?? Object.keys(v)])) };
}
md.push('', '(Welt-Läufe Engine gegen gewürfelt: eigene Tabelle aus den Berichten der Läufe, siehe Phasenbericht.)');

writeFileSync(join(OUT, 'auswertung.md'), md.join('\n') + '\n');
writeFileSync(join(OUT, 'auswertung.json'), JSON.stringify(data, null, 1));
console.log(md.join('\n'));
