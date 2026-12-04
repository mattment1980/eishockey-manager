/**
 * Würfelkurve und Ergebnistabelle (Simulationsumgebung, Lieferung 3): Grundlage für gewürfelte Spielergebnisse im Welt-Lauf.
 *  - Kurve: Heimsieg-Chance aus Stärkeunterschied d (Anzeigepunkte, Heim − Gast) und Heimvorteil e: 1 / (1 + exp(−(a + b·d + c·e)))
 *  - Tabelle: je Chancen-Bereich und Sieger (Heim/Gast) die gemessene Häufigkeit von (Tore Sieger, Tore Verlierer, Art der Entscheidung).
 *    Bewusst keine Poisson-Annahme: Die Engine liefert mehr knappe Verlängerungen und mehr klare Siege als unabhängige Poisson-Tore.
 */
import { F, type Rec } from './play.ts';

const sig = (x: number) => 1 / (1 + Math.exp(-x));

/** Logistische Regression (Newton-Verfahren); X-Zeilen mit führender 1 */
export function logit(X: number[][], y: number[]): number[] {
  const k = X[0].length;
  let b: number[] = new Array(k).fill(0);
  for (let it = 0; it < 40; it++) {
    const g = new Array(k).fill(0), H = Array.from({ length: k }, () => new Array(k).fill(0));
    for (let i = 0; i < X.length; i++) {
      const p = sig(X[i].reduce((t, x, j) => t + x * b[j], 0));
      for (let j = 0; j < k; j++) { g[j] += (y[i] - p) * X[i][j]; for (let l = 0; l < k; l++) H[j][l] += p * (1 - p) * X[i][j] * X[i][l]; }
    }
    const A = H.map((r, i) => [...r, g[i]]);
    for (let i = 0; i < k; i++) {
      let m = i;
      for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]];
      if (Math.abs(A[i][i]) < 1e-12) continue;
      for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= k; c++) A[r][c] -= f * A[i][c]; }
    }
    const step = A.map((r, i) => (Math.abs(r[i]) < 1e-12 ? 0 : r[k] / r[i]));
    b = b.map((v, i) => v + step[i]);
    if (step.every((s) => Math.abs(s) < 1e-9)) break;
  }
  return b;
}

/** Siegchance bei +1 und +3 Stärkepunkten ohne Heimanteil (wie `curve` im alten Labor) und Heimsieg-Chance bei gleicher Stärke */
export function strengthCurve(recs: Rec[]): { p1: number; p3: number; home: number; slope: number } {
  const b = logit(recs.map((r) => [1, r[F.d]]), recs.map((r) => (r[F.gh] > r[F.ga] ? 1 : 0)));
  return { p1: 100 * sig(b[1]), p3: 100 * sig(3 * b[1]), home: 100 * sig(b[0]), slope: b[1] };
}

/** Grenzen der Chancen-Bereiche (Heimsieg-Chance) */
export const BUCKETS = [0.3, 0.42, 0.5, 0.58, 0.7];
export const bucketOf = (p: number) => { let i = 0; while (i < BUCKETS.length && p >= BUCKETS[i]) i++; return i; };

export interface LevelCalibration {
  /** Zahl der Spiele */
  n: number;
  /** a + b·d + c·e */
  coef: [number, number, number];
  /** je Bereich: Ergebnisse bei Heimsieg und bei Gastsieg als [Tore Sieger, Tore Verlierer, Entscheidung 0/1/2, Anzahl] */
  buckets: { home: [number, number, number, number][]; away: [number, number, number, number][] }[];
}

export function calibrateLevel(recs: Rec[]): LevelCalibration {
  const y = recs.map((r) => (r[F.gh] > r[F.ga] ? 1 : 0));
  const coef = logit(recs.map((r) => [1, r[F.d], r[F.edge]]), y) as [number, number, number];
  const maps = Array.from({ length: BUCKETS.length + 1 }, () => ({ home: new Map<string, number>(), away: new Map<string, number>() }));
  recs.forEach((r, i) => {
    const b = bucketOf(winChance(coef, r[F.d], r[F.edge]));
    const m = y[i] ? maps[b].home : maps[b].away;
    const key = `${Math.max(r[F.gh], r[F.ga])}|${Math.min(r[F.gh], r[F.ga])}|${r[F.dec]}`;
    m.set(key, (m.get(key) ?? 0) + 1);
  });
  const list = (m: Map<string, number>) => [...m].map(([k, c]) => [...k.split('|').map(Number), c] as [number, number, number, number]).sort((a, b) => b[3] - a[3] || a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return { n: recs.length, coef, buckets: maps.map((m) => ({ home: list(m.home), away: list(m.away) })) };
}

export const winChance = (coef: [number, number, number], d: number, edge: number) => sig(coef[0] + coef[1] * d + coef[2] * edge);

/**
 * Ein Ergebnis würfeln: `u1` entscheidet den Sieger nach der Kurve, `u2` das Ergebnis aus der Tabelle (beide gleichverteilt in [0, 1)).
 * Leere Bereiche (zu wenige Spiele) fallen auf den nächsten Bereich mit Daten zurück.
 */
export function drawResult(cal: LevelCalibration, d: number, edge: number, u1: number, u2: number): { score: [number, number]; decidedIn: 'REG' | 'OT' | 'SO' } {
  const p = winChance(cal.coef, d, edge);
  const homeWins = u1 < p;
  const b = bucketOf(p);
  let rows: [number, number, number, number][] = [];
  for (let k = 0; k <= BUCKETS.length && !rows.length; k++) for (const i of [b - k, b + k]) { const x = cal.buckets[i]?.[homeWins ? 'home' : 'away']; if (x?.length) { rows = x; break; } }
  if (!rows.length) return { score: homeWins ? [3, 2] : [2, 3], decidedIn: 'REG' };
  const total = rows.reduce((t, r) => t + r[3], 0);
  let acc = u2 * total, pick = rows[rows.length - 1];
  for (const r of rows) { acc -= r[3]; if (acc < 0) { pick = r; break; } }
  return { score: homeWins ? [pick[0], pick[1]] : [pick[1], pick[0]], decidedIn: pick[2] === 0 ? 'REG' : pick[2] === 1 ? 'OT' : 'SO' };
}
