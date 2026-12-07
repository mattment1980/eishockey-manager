/**
 * Laufwege der Zeitlupe (Matthias 07.12.2026, „smoother“): Jeder Spieler fährt eine durchgehende, weich gekrümmte Bahn
 * durch seine Schlüsselpunkte (kubische Hermite-Kurve über der Zeit) – ohne vor jedem Punkt abzubremsen. Aus dem Stand
 * beschleunigt er, am Ende rollt er aus (Tangente 0 am Anfang und Ende sowie an Haltepunkten). Reine Darstellung.
 */
import type { Pt } from '../rinkShow.ts';

export interface Knot { t: number; p: Pt }
interface Track { knots: Knot[]; m: Pt[] }

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Bahnen bleiben auf dem Eis (die Kurve darf nicht über die Bande hinausschwingen) */
const onIce = ([x, y]: Pt): Pt => [Math.min(197, Math.max(3, x)), Math.min(82.5, Math.max(2.5, y))];

/** Bahn aus Schlüsselpunkten (Zeit in ms der Szene, Tempo Normal) */
export function track(knots: Knot[]): Track {
  const m: Pt[] = knots.map(() => [0, 0]);
  for (let i = 1; i < knots.length - 1; i++) {
    const a = knots[i - 1], k = knots[i], c = knots[i + 1];
    const dPrev = dist(a.p, k.p), dNext = dist(k.p, c.p);
    // an Haltepunkten (Spieler bleibt stehen) keine Geschwindigkeit, sonst schwingt er über den Punkt hinaus
    if (dPrev < 0.3 || dNext < 0.3) continue;
    const dt = c.t - a.t;
    if (dt <= 0) continue;
    let mx = (c.p[0] - a.p[0]) / dt, my = (c.p[1] - a.p[1]) / dt;
    // höchstens so schnell wie der langsamere Nachbarabschnitt (kein Überschwingen bei kurzen Wegen)
    const cap = Math.min(dPrev / Math.max(1, k.t - a.t), dNext / Math.max(1, c.t - k.t)) * 1.2;
    const l = Math.hypot(mx, my);
    if (l > cap && l > 0) { mx *= cap / l; my *= cap / l; }
    m[i] = [mx, my];
  }
  return { knots, m };
}

/** Punkt auf der Bahn zur Zeit t */
export function at(tr: Track, t: number): Pt {
  const K = tr.knots;
  if (!K.length) return [100, 42.5];
  if (t <= K[0].t) return K[0].p;
  const n = K.length - 1;
  if (t >= K[n].t) return K[n].p;
  let i = 0;
  while (i < n - 1 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], h = b.t - a.t;
  if (h <= 0) return b.p;
  const s = (t - a.t) / h, s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const m0 = tr.m[i], m1 = tr.m[i + 1];
  return onIce([
    h00 * a.p[0] + h10 * h * m0[0] + h01 * b.p[0] + h11 * h * m1[0],
    h00 * a.p[1] + h10 * h * m0[1] + h01 * b.p[1] + h11 * h * m1[1],
  ]);
}

/** Bahnen aller Spieler einer Szene: Startpunkt zur Zeit 0, danach je Takt das Ziel am Taktende */
export function tracks(beats: { ms: number; targets: Map<string, Pt> }[]): Map<string, Track> {
  const knots = new Map<string, Knot[]>();
  let t = 0;
  beats.forEach((b, i) => {
    for (const [id, p] of b.targets) {
      let k = knots.get(id);
      if (!k) { k = [{ t: i === 0 ? 0 : t, p }]; knots.set(id, k); }
      const last = k[k.length - 1];
      // gleicher Punkt wie zuvor: Haltepunkt nur einmal am Ende der Ruhe eintragen
      if (dist(last.p, p) < 0.3 && k.length > 1 && dist(k[k.length - 2].p, p) < 0.3) last.t = t + b.ms;
      else k.push({ t: t + b.ms, p });
    }
    t += b.ms;
  });
  const out = new Map<string, Track>();
  for (const [id, k] of knots) out.set(id, track(k));
  return out;
}
