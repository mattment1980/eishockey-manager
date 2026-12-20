/**
 * T-14 Schicht 3 P3 (Matthias 20.12.2026): Eichung der Note gegen die Erwartung (`GRADES.REL`).
 * Rechnet Spieltage einer oder mehrerer Welten, sammelt je Spieler und Spiel die Leistungspunkte und die Merkmale der Erwartung
 * (Nennwerte, `gradeSamples`), passt die Gewichte je Gruppe (Stürmer, Verteidiger, Torhüter) mit kleinsten Quadraten an und eicht
 * danach die Kurve der Note so, dass das Mittel je Gruppe = `GRADES.REL.BASE` ist und die Verteilung der Zielverteilung folgt.
 * Schätzt zuletzt den Faktor `COND.FORM_GRADE_K` für eine Streuung der Form ≈ 11 (E3.18).
 *
 * Aufruf: npx tsx scripts/t14/noten-erwartung.ts [welten=1] [spieltage=60]
 * Ausgabe: Werte zum Eintragen in config/grades.ts und config/condition.ts, Kontrolle je Liga.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { generateWorld } from '@ehm/data';
import { CONFIG, gradeExpect, gradeSamples, playDay, simulateMatch, levelOfClub, type MatchPlayer } from '@ehm/core';

const welten = Number(process.argv[2] ?? 1);
const tage = Number(process.argv[3] ?? 60);
type G = 'F' | 'D' | 'G';
interface S { g: G; y: number; f: number[]; lv: number; steadyK: number }
const S: S[] = [];

const cache = process.env.NOTEN_CACHE;
if (cache && existsSync(cache)) S.push(...(JSON.parse(readFileSync(cache, 'utf8')) as S[]));
else for (let seed = 1; seed <= welten; seed++) {
  let w = generateWorld(seed);
  const play: MatchPlayer = (input, ctx) => {
    const res = simulateMatch(input);
    const byId = new Map(ctx.world.players.map((p) => [p.id, p]));
    for (const t of [input.home, input.away]) for (const p of t.players) if (!byId.has(p.id)) byId.set(p.id, p);
    const plans: [typeof input.home.plan, typeof input.away.plan] = [input.home.plan, input.away.plan];
    const lv = levelOfClub(ctx.world, ctx.fixture.home);
    for (const [id, x] of Object.entries(gradeSamples(res, plans, (i) => byId.get(i)?.position, gradeExpect(plans, byId)))) {
      if (!x.features) continue;
      const p = byId.get(id)!;
      const steady = CONFIG.COND.STEADY_MAX - p.hidden.consistency / CONFIG.COND.STEADY_DIV;
      S.push({ g: x.group, y: x.points, f: x.features, lv, steadyK: CONFIG.COND.STEADY_PERF_BASE + steady * (1 - CONFIG.COND.STEADY_PERF_BASE) });
    }
    return res;
  };
  for (let d = 0; d < tage; d++) {
    const r = playDay(w, { play });
    if (!Object.keys(r.results).length) break;
    w = r.world;
  }
  console.log(`Welt ${seed}: ${S.length} Notenfälle bisher`);
}
if (cache && !existsSync(cache)) writeFileSync(cache, JSON.stringify(S));
const bad = S.filter((s) => !Number.isFinite(s.y) || s.f.some((x) => !Number.isFinite(x)));
if (bad.length) { console.log(`ungültige Fälle: ${bad.length}, Beispiel ${JSON.stringify(bad[0])}`); S.splice(0, S.length, ...S.filter((s) => !bad.includes(s))); }

/** kleinste Quadrate über die Normalgleichungen (Gauß mit Pivot) */
function ols(xs: number[][], ys: number[]): number[] {
  const k = xs[0].length, A = Array.from({ length: k }, () => new Array(k + 1).fill(0));
  xs.forEach((x, n) => { for (let i = 0; i < k; i++) { for (let j = 0; j < k; j++) A[i][j] += x[i] * x[j]; A[i][k] += x[i] * ys[n]; } });
  for (let i = 0; i < k; i++) {
    let m = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]];
    for (let r = 0; r < k; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = i; c <= k; c++) A[r][c] -= q * A[i][c]; }
  }
  return A.map((row, i) => row[k] / row[i]);
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const r4 = (x: number) => Math.round(x * 10000) / 10000;

const BASE = CONFIG.GRADES.REL.BASE;
const TARGET = [0.03, 0.2, 0.45, 0.25, 0.07]; // 1,0–1,5 · 2,0–2,5 · 3,0–3,5 · 4,0–4,5 · 5,0–6,0
const bin = (g: number) => { const h = Math.round(Math.max(1, Math.min(6, g)) * 2) / 2; return h < 2 ? 0 : h < 3 ? 1 : h < 4 ? 2 : h < 5 ? 3 : 4; };
interface Curve { SHIFT: number; NEG: number; POS: number; EXP: number }
const gradeOf = (x: number, c: Curve) => { const z = x + c.SHIFT; return Math.max(1, Math.min(6, BASE - (z > 0 ? c.POS * z ** c.EXP : c.NEG * z))); };
/** Abweichung von der Zielverteilung plus Strafe für ein Mittel neben BASE (Form darf nicht driften) */
function loss(rs: number[], c: Curve): number {
  const h = [0, 0, 0, 0, 0]; let m = 0;
  for (const r of rs) { const g = gradeOf(r, c); h[bin(g)]++; m += g; }
  return h.reduce((a, n, i) => a + (n / rs.length - TARGET[i]) ** 2, 0) + 4 * (m / rs.length - BASE) ** 2;
}
/** einfache Koordinatensuche mit kleiner werdender Schrittweite */
function fitCurve(rs: number[], start: Curve): Curve {
  let c = { ...start }, best = loss(rs, c);
  const keys: (keyof Curve)[] = ['SHIFT', 'NEG', 'POS', 'EXP'];
  for (let step = 0.2; step > 0.002; step /= 2) {
    let improved = true;
    while (improved) {
      improved = false;
      for (const k of keys) for (const s of [step, -step]) {
        const t = { ...c, [k]: c[k] + s };
        if (t.NEG <= 0 || t.POS <= 0 || t.EXP < 0.4 || t.EXP > 1.6) continue;
        const l = loss(rs, t);
        if (l < best) { best = l; c = t; improved = true; }
      }
    }
  }
  return c;
}

const out: Record<string, unknown> = {};
const devs: { d: number; lv: number }[] = [];
for (const g of ['F', 'D', 'G'] as G[]) {
  const xs = S.filter((s) => s.g === g);
  const wts = ols(xs.map((s) => s.f), xs.map((s) => s.y));
  const rs = xs.map((s) => s.y - s.f.reduce((a, v, i) => a + v * wts[i], 0));
  const curve = fitCurve(rs, { ...CONFIG.GRADES.REL.CURVE[g] });
  out[g] = { weights: wts.map(r4), curve: Object.fromEntries(Object.entries(curve).map(([k, v]) => [k, r4(v)])) };
  const grades = rs.map((r) => gradeOf(r, curve));
  const h = [0, 0, 0, 0, 0]; grades.forEach((x) => h[bin(x)]++);
  console.log(`\n${g}: ${xs.length} Fälle · Gewichte [${wts.map((x) => x.toFixed(3)).join(', ')}] · Streuung Punkte ${sd(xs.map((s) => s.y)).toFixed(3)} → Rest ${sd(rs).toFixed(3)}`);
  console.log(`   Kurve ${JSON.stringify(out[g] && (out[g] as { curve: unknown }).curve)} · Ø Note ${mean(grades).toFixed(2)} · Verteilung ${h.map((n) => (100 * n / xs.length).toFixed(1)).join(' / ')} % (Ziel ${TARGET.map((x) => x * 100).join(' / ')})`);
  for (const lv of [1, 2, 3]) {
    const gl = grades.filter((_, i) => xs[i].lv === lv);
    if (gl.length) console.log(`   Liga ${lv}: Ø Note ${mean(gl).toFixed(2)} (${gl.length})`);
  }
  xs.forEach((s, i) => devs.push({ d: (BASE - grades[i]) * s.steadyK, lv: s.lv }));
}
// Form: f' = f + (50 − f) × REVERT + K × d → Streuung ≈ K × sd(d) / √(1 − (1 − REVERT)²) bei einem Spiel je Spieltag (Näherung)
const R = CONFIG.COND.FORM_REVERT, sdD = sd(devs.map((x) => x.d));
const K = 11 * Math.sqrt(1 - (1 - R) ** 2) / sdD;
console.log(`\nForm: Streuung je Spiel (Mittelnote − Note) × Beständigkeit = ${sdD.toFixed(3)}, Ø ${mean(devs.map((x) => x.d)).toFixed(3)} → FORM_GRADE_K ≈ ${K.toFixed(2)} für Streuung 11 (Näherung)`);
console.log('\nGRADES.REL:', JSON.stringify(out));
