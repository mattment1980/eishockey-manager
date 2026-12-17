/**
 * Eisfläche im Live-Spiel: berechnet aus dem Ablauf der Engine (`result.replay`) und den Ereignissen,
 * wo Spieler und Scheibe zu einem Zeitpunkt stehen sollen. Keine Spiellogik – die Engine weiß nur,
 * *was* passiert, *wo* (Zone, Schussort) und *wer* beteiligt ist; die Laufwege entstehen aus
 * Formations-Vorlagen je Spielsituation. Das Weichzeichnen der Bewegung übernimmt die Anzeige.
 *
 * Koordinaten wie die Schusskarte: Eisfläche 200 × 85, Tore bei x = 11 und 189.
 * Heim (Seite 0) greift nach rechts an. Vorlagen sind aus Sicht des Teams geschrieben, das nach
 * rechts angreift, und werden für die Gäste gespiegelt.
 */
import type { MatchEvent, MatchResult, ReplayIce, ReplayStep, Side } from '@ehm/core';
import { cutIndex } from './live.ts';

export type Pt = [number, number];

export interface RinkPlayer { id: string; side: Side; x: number; y: number; goalie?: boolean; box?: boolean }
export interface RinkFrame {
  players: RinkPlayer[];
  puck: Pt;
  carrier: string | null;
  /** gerade laufender Schuss (für Leuchtspur) */
  shot: { from: Pt; to: Pt; kind: 'goal' | 'saved' | 'blocked' | 'missed'; side: Side } | null;
  /** Tor innerhalb der letzten Sekunden */
  goal: { side: Side; scorer: string; age: number } | null;
  strength: string;
  /** Spielsituation für die Beschriftung */
  phase: ReplayStep['k'] | 'stop';
  team: Side | null;
}

export const GOAL_X: [number, number] = [189, 11]; // Tor, auf das Seite 0 bzw. 1 schießt
export const CREASE: [Pt, Pt] = [[14, 42.5], [186, 42.5]];
export const BENCH: [Pt, Pt] = [[80, 91], [120, 91]];
export const BOX: [Pt, Pt] = [[90, -6], [110, -6]];

/** Weltkoordinate aus Sicht von `side` (Vorlagen greifen nach rechts an) */
/** Blaue Linie des Angriffsdrittels (Sicht des Angreifers, der nach rechts spielt) */
export const BLUE = 125;
export const W = (side: Side, [x, y]: Pt): Pt => (side === 0 ? [x, y] : [200 - x, 85 - y]);

/** Fester Pseudo-Zufall aus Zahlen (gleiches Bild bei gleichem Zeitpunkt) */
export function rnd(a: number, b = 0): number {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
}
export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

// ------------------------------------------------------------------ Vorlagen
// Reihenfolge der Feldspieler wie in der Engine: Stürmer (Center, linker, rechter Flügel, ggf. 4.), dann Verteidiger.

type Tpl = { F: Pt[]; D: Pt[] };

/** Angriffszone: drei Varianten, die beim Kreisen der Scheibe wechseln */
const OFFENSE: Tpl[] = [
  { F: [[168, 62], [160, 22], [181, 47], [150, 42]], D: [[131, 19], [131, 66]] },
  { F: [[158, 43], [179, 14], [171, 67], [146, 30]], D: [[134, 24], [128, 62]] },
  { F: [[183, 29], [150, 27], [160, 61], [176, 50]], D: [[128, 20], [136, 63]] },
];
/** Überzahl (Umbrella): Schütze oben, zwei an den Kreisen, einer vor dem Tor */
const PP: Tpl = { F: [[180, 44], [158, 15], [158, 70], [170, 42]], D: [[132, 42], [140, 18]] };
const DEF_ZONE: Tpl = { F: [[160, 42], [142, 25], [142, 60], [150, 42]], D: [[176, 35], [176, 51]] };
/** Unterzahl: Box vor dem eigenen Tor */
const PK_BOX: Tpl = { F: [[150, 30], [150, 56], [158, 42], [142, 42]], D: [[174, 32], [174, 54]] };
const BREAKOUT: Tpl = { F: [[44, 42], [60, 12], [60, 73], [52, 30]], D: [[21, 31], [29, 58]] };
const FORECHECK: Tpl = { F: [[32, 36], [50, 60], [70, 30], [60, 45]], D: [[90, 24], [90, 61]] };
const NEUTRAL: Tpl = { F: [[104, 42], [110, 17], [110, 68], [100, 30]], D: [[84, 28], [84, 57]] };
const BACKCHECK: Tpl = { F: [[112, 42], [100, 23], [100, 62], [108, 50]], D: [[132, 30], [132, 55]] };

function place(tpl: Tpl, ids: string[], nF: number): Map<string, Pt> {
  const out = new Map<string, Pt>();
  ids.forEach((id, i) => {
    const isF = i < nF;
    const list = isF ? tpl.F : tpl.D;
    const k = isF ? i : i - nF;
    out.set(id, k < list.length ? list[k] : spare(list[list.length - 1], k - list.length + 1));
  });
  return out;
}

/**
 * Platz für einen Spieler mehr, als die Vorlage vorsieht (etwa drei Verteidiger in einer Reihe): neben den letzten Platz
 * aufgefächert, nie auf denselben Punkt – sonst sieht man zwei Spieler als einen (B-17)
 */
function spare([x, y]: Pt, n: number): Pt {
  const dy = (n % 2 ? 1 : -1) * 9 * Math.ceil(n / 2);
  return [x - 4 * n, Math.min(80, Math.max(5, y + dy))];
}

/** Bully-Aufstellung eines Teams, das (in seiner Sicht) nach rechts spielt, am Punkt `dot` (in seiner Sicht) */
function faceoffTpl(dot: Pt, n: number, nF: number): Pt[] {
  const [fx, fy] = dot;
  const cx = (x: number) => Math.max(15, x);
  const F: Pt[] = [[cx(fx - 2.5), fy], [cx(fx - 4), fy - 13], [cx(fx - 4), fy + 13], [cx(fx - 9), fy]];
  const D: Pt[] = [[cx(fx - 17), fy - 11], [cx(fx - 17), fy + 11]];
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const k = i < nF ? i : i - nF, list = i < nF ? F : D;
    out.push(k < list.length ? list[k] : spare(list[list.length - 1], k - list.length + 1));
  }
  return out;
}

// ------------------------------------------------------------------ Zeitachse

export interface Timeline {
  steps: ReplayStep[];
  ice: ReplayIce[];
  events: MatchEvent[];
  /** Strafen: Spieler, Seite, von–bis */
  penalties: { id: string; side: Side; from: number; to: number }[];
  shots: MatchEvent[];
  goals: MatchEvent[];
  /** Engine-Momentum je 30 Sekunden (K-08, −100 … +100 aus Sicht Heim) – speist das Druckmeter (I-31) */
  momentum?: number[];
}

export function buildTimeline(result: MatchResult): Timeline | null {
  if (!result.replay || result.replay.steps.length === 0) return null;
  const events = result.events;
  const penalties: Timeline['penalties'] = [];
  for (const e of events) {
    if (e.type === 'penalty' && e.players?.player) penalties.push({ id: e.players.player, side: e.team, from: e.t, to: e.t + 120 });
    if (e.type === 'penaltyEnd' && e.players?.player) {
      const p = [...penalties].reverse().find((x) => x.id === e.players!.player && x.to > e.t);
      if (p) p.to = e.t;
    }
  }
  return {
    steps: result.replay.steps,
    ice: result.replay.ice,
    events,
    penalties,
    shots: events.filter((e) => e.type === 'shot' || e.type === 'goal'),
    goals: events.filter((e) => e.type === 'goal'),
    momentum: result.momentum,
  };
}

/** Schussort in Weltkoordinaten (passend zur Schusskarte, aber ohne Streuung je Ereignis-Index) */
export function shotSpot(e: MatchEvent): Pt {
  const a = rnd(e.t, 1), b = rnd(e.t, 2);
  let p: Pt;
  switch (e.location) {
    case 'slot': p = [162 + a * 16, 35 + b * 15]; break;
    case 'rebound': p = [179 + a * 5, 38 + b * 9]; break;
    case 'circle': p = [151 + a * 18, b < 0.5 ? 18 + b * 22 : 56 + (b - 0.5) * 22]; break;
    default: p = [129 + a * 10, 10 + b * 65];
  }
  return W(e.team, p);
}

const SHOT_FLIGHT = 1.2; // Spielsekunden Flugzeit
const SHOT_WINDUP = 3.2; // Spielsekunden vor dem Schuss fährt der Schütze an seinen Platz
const GOAL_SHOW = 6;
/** So lange bleibt die Torszene stehen (Spielsekunden; Takt dort 0,12 → gut 2 Sekunden) */
const GOAL_HOLD = 4;

export function lastAt<T extends { t: number }>(list: T[], t: number): T | undefined {
  const i = cutIndex(list, t);
  return i > 0 ? list[i - 1] : undefined;
}

/** Bild zum Zeitpunkt `now` (Spielsekunde) */
export function frameAt(tl: Timeline, now: number): RinkFrame {
  // Nach einem Tor: Szene des Treffers stehen lassen, Scheibe im Netz, Jubel um den Torschützen
  const g = lastAt(tl.goals, now);
  if (g && now - g.t < GOAL_HOLD) return goalFrame(tl, g, now - g.t);
  return playFrame(tl, now);
}

/** Torszene: Spieler bleiben am Ort des Treffers, die Mitspieler laufen zum Torschützen */
function goalFrame(tl: Timeline, g: MatchEvent, age: number): RinkFrame {
  // Ereigniszeiten sind auf ganze Sekunden gerundet, der Ablauf auf Zehntel: knapp davor ansetzen
  const before = playFrame(tl, g.t - 0.6);
  const scorer = g.players?.scorer ?? '';
  const from = shotSpot(g);
  const net: Pt = [GOAL_X[g.team] + (g.team === 0 ? 1.5 : -1.5), 40 + rnd(g.t, 4) * 5];
  const f = Math.min(1, age / SHOT_FLIGHT);
  const puck: Pt = [from[0] + (net[0] - from[0]) * f, from[1] + (net[1] - from[1]) * f];
  const hug = Math.min(1, Math.max(0, (age - SHOT_FLIGHT) / 1.5));
  const spot = before.players.find((p) => p.id === scorer) ?? { x: from[0], y: from[1] };
  const players = before.players.map((p) => {
    if (p.id === scorer) return { ...p, x: from[0], y: from[1] };
    if (p.side !== g.team || p.goalie || p.box) return p;
    const k = hug * 0.75;
    return { ...p, x: p.x + (spot.x - p.x) * k, y: p.y + (spot.y - p.y) * k };
  });
  return {
    ...before, players, puck, carrier: null,
    shot: age < SHOT_FLIGHT ? { from, to: net, kind: 'goal', side: g.team } : null,
    goal: { side: g.team, scorer, age },
  };
}

export function playFrame(tl: Timeline, now: number): RinkFrame {
  const si = Math.max(0, cutIndex(tl.steps, now) - 1);
  const step = tl.steps[si];
  const nextT = tl.steps[si + 1]?.t ?? step.t + 4;
  const p = Math.min(1, Math.max(0, (now - step.t) / Math.max(0.5, nextT - step.t)));
  const ice = lastAt(tl.ice, now) ?? tl.ice[0];
  const target = new Map<string, Pt>();
  const sideOf = new Map<string, Side>();
  ice.skaters.forEach((ids, s) => ids.forEach((id) => sideOf.set(id, s as Side)));

  const nSk: [number, number] = [ice.skaters[0].length, ice.skaters[1].length];
  /** Vorlage für die Spieler von `side`; `view` = Team, aus dessen Sicht die Vorlage geschrieben ist (Angreifer) */
  const set = (side: Side, tpl: Tpl, dx = 0, view: Side = side) => {
    for (const [id, pt] of place(tpl, ice.skaters[side], ice.forwards[side])) target.set(id, W(view, [pt[0] + dx, pt[1]]));
  };

  let puck: Pt = [100, 42.5];
  let carrier: string | null = null;
  const pickCarrier = (side: Side, salt: number) => {
    const ids = ice.skaters[side];
    return ids.length ? ids[Math.floor(rnd(si, salt) * ids.length)] : null;
  };

  switch (step.k) {
    case 'faceoff': {
      const top = rnd(si, 3) < 0.5;
      const d = step.team;
      const dot: Pt = d === null ? [100, 42.5] : d === 0 ? [31, top ? 20.5 : 64.5] : [169, top ? 20.5 : 64.5];
      for (const s of [0, 1] as Side[]) {
        const own = W(s, dot); // Punkt in der Sicht von s
        const pts = faceoffTpl(own, nSk[s], ice.forwards[s]);
        ice.skaters[s].forEach((id, i) => target.set(id, W(s, pts[i])));
      }
      puck = dot;
      break;
    }
    case 'breakout': {
      const a = step.team as Side, b = (1 - a) as Side;
      set(a, BREAKOUT, p * 14);
      set(b, FORECHECK, p * 10, a);
      const ids = ice.skaters[a];
      carrier = p < 0.55 ? ids[ice.forwards[a]] ?? ids[0] : ids[0];
      break;
    }
    case 'neutral': {
      const a = step.team as Side, b = (1 - a) as Side;
      set(a, NEUTRAL, p * 18);
      set(b, BACKCHECK, p * 10, a);
      carrier = ice.skaters[a][Math.floor(rnd(si, 5) * Math.min(3, ice.forwards[a]))] ?? ice.skaters[a][0];
      break;
    }
    case 'loose': {
      const w: Side = rnd(si, 7) < 0.5 ? 0 : 1;
      set(w, NEUTRAL, -8);
      set((1 - w) as Side, BACKCHECK, -14, w);
      puck = [92 + rnd(si, 8) * 16, rnd(si, 9) < 0.5 ? 8 : 77];
      break;
    }
    case 'offense': {
      const a = step.team as Side, b = (1 - a) as Side;
      const pp = nSk[a] > nSk[b];
      set(a, pp ? PP : OFFENSE[(step.n ?? 0) % OFFENSE.length]);
      set(b, nSk[b] < nSk[a] ? PK_BOX : DEF_ZONE, 0, a);
      carrier = pickCarrier(a, 11 + (step.n ?? 0));
      break;
    }
  }

  // Ereignis in diesem Abschnitt: Beteiligte rücken an die Scheibe
  let shot: RinkFrame['shot'] = null;
  let shooter: string | null = null;
  // Ereigniszeiten sind auf ganze Sekunden gerundet – Toleranz beim Zuordnen zum Abschnitt
  const inStep = (e: MatchEvent | undefined) => !!e && e.t >= now - 0.01 && e.t >= step.t - 0.6 && e.t <= nextT + 0.6;
  const nextShot = tl.shots[cutIndex(tl.shots, now - 0.01)];
  const ev = tl.events[cutIndex(tl.events, now - 0.01)];
  if (inStep(nextShot) && nextShot.t - now <= SHOT_WINDUP) {
    const sh = nextShot.players?.shooter ?? nextShot.players?.scorer;
    if (sh && sideOf.has(sh)) { carrier = sh; target.set(sh, shotSpot(nextShot)); }
  } else if (inStep(ev) && ev.t - now <= SHOT_WINDUP && ev.type !== 'faceoff') {
    const pl = ev.players ?? {};
    const actor = pl.giver ?? pl.hitter;
    if (actor && sideOf.has(actor)) carrier = actor;
  }
  // gerade abgegebener Schuss: Scheibe fliegt
  const last = lastAt(tl.shots, now);
  if (last && now - last.t < SHOT_FLIGHT) {
    const from = shotSpot(last);
    const gx = GOAL_X[last.team];
    const kind = last.type === 'goal' ? 'goal' : (last.result as 'saved' | 'blocked' | 'missed');
    const goalieAt = CREASE[1 - last.team];
    const blocker = last.players?.blocker ? target.get(last.players.blocker) : undefined;
    const to: Pt =
      kind === 'goal' ? [gx + (last.team === 0 ? 1.5 : -1.5), 40 + rnd(last.t, 4) * 5]
        : kind === 'saved' ? goalieAt
          : kind === 'blocked' ? (blocker ?? [from[0] + (last.team === 0 ? 7 : -7), from[1]])
            : [gx + (last.team === 0 ? 4 : -4), rnd(last.t, 5) < 0.5 ? 34 : 51];
    const f = (now - last.t) / SHOT_FLIGHT;
    puck = [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f];
    shot = { from, to, kind, side: last.team };
    carrier = null;
    const sh = last.players?.shooter ?? last.players?.scorer;
    if (sh && sideOf.has(sh)) { target.set(sh, from); shooter = sh; }
  }

  if (carrier && target.has(carrier) && !shot) {
    const c = target.get(carrier)!;
    const s = sideOf.get(carrier)!;
    puck = [c[0] + (s === 0 ? 1.8 : -1.8), c[1] + 0.8];
  }

  // Spieler etwas lebendiger: kleiner Versatz je Spieler und Abschnitt, Gegner orientieren sich zur Scheibe
  const players: RinkPlayer[] = [];
  for (const [id, pt] of target) {
    const s = sideOf.get(id)!;
    const h = hashStr(id);
    let [x, y] = pt;
    if (id !== carrier && id !== shooter) {
      x += (rnd(si, h) - 0.5) * 5;
      y += (rnd(si, h + 1) - 0.5) * 5;
      // zur Scheibe ziehen (Verteidiger stärker)
      const pull = step.team !== null && s !== step.team ? 0.18 : 0.06;
      x += (puck[0] - x) * pull;
      y += (puck[1] - y) * pull;
    }
    // Abseits (B-20): solange die Scheibe nicht im Angriffsdrittel ist, läuft kein Angreifer ohne Scheibe über die blaue Linie
    if (step.team === s && id !== carrier && id !== shooter) {
      const lx = s === 0 ? x : 200 - x, lp = s === 0 ? puck[0] : 200 - puck[0];
      // an der Linie leicht gestaffelt, damit nicht alle auf einem Strich stehen
      const nx = BLUE - 1 - rnd(si, h + 2) * 6;
      if (lp < BLUE && lx > nx) x = s === 0 ? nx : 200 - nx;
    }
    players.push({ id, side: s, x: clampX(x), y: clampY(y) });
  }
  // Torhüter
  ice.goalies.forEach((g, s) => {
    if (!g) return;
    const [cx, cy] = CREASE[s];
    const lean = Math.abs(puck[0] - cx) < 80 ? 0.12 : 0.04;
    players.push({ id: g, side: s as Side, x: cx + (s === 0 ? 1 : -1) * (Math.abs(puck[0] - cx) < 60 ? 2 : 0.5), y: cy + (puck[1] - cy) * lean, goalie: true });
  });
  // Strafbank
  for (const pen of tl.penalties) {
    if (now >= pen.from && now < pen.to) {
      const k = tl.penalties.filter((x) => x.side === pen.side && now >= x.from && now < x.to).indexOf(pen);
      const [bx, by] = BOX[pen.side];
      players.push({ id: pen.id, side: pen.side, x: bx + (pen.side === 0 ? -k * 5 : k * 5), y: by, box: true });
    }
  }

  const lastGoal = lastAt(tl.goals, now);
  const goal = lastGoal && now - lastGoal.t < GOAL_SHOW ? { side: lastGoal.team, scorer: lastGoal.players?.scorer ?? '', age: now - lastGoal.t } : null;
  const lastEv = lastAt(tl.events, now);
  const strength = lastEv && lastEv.type !== 'periodEnd' ? (lastEv.team === 0 ? lastEv.strength : lastEv.strength.split('v').reverse().join('v')) : '5v5';

  return { players, puck, carrier, shot, goal, strength, phase: step.k, team: step.team };
}

const clampX = (x: number) => Math.min(194, Math.max(6, x));
const clampY = (y: number) => Math.min(81, Math.max(4, y));

// ------------------------------------------------------------------ Takt und große Chancen

/**
 * Große Chance (Vorschlag Matthias): Schüsse ab diesem xG (oder Abpraller), nicht geblockt.
 * 0,10 ergibt etwa 15 Szenen je Spiel, darunter rund 40 % der Tore – andere Tore fallen überraschend.
 */
export const BIG_CHANCE_XG = 0.1;
export interface Chance { t: number; ev: MatchEvent }

/** Große Chancen des Spiels; Szenen, die sich überschneiden würden, werden zusammengelegt */
export function bigChances(tl: Timeline, minXg = BIG_CHANCE_XG): Chance[] {
  const out: Chance[] = [];
  for (const e of tl.shots) {
    if (e.result === 'blocked') continue;
    if ((e.xg ?? 0) < minXg && (e.location !== 'rebound' || minXg !== BIG_CHANCE_XG)) continue;
    const prev = out[out.length - 1];
    if (prev && e.t - prev.t < 4) continue;
    out.push({ t: e.t, ev: e });
  }
  return out;
}

/** Welche Einheit gerade auf dem Eis steht, je Team (für die Anzeige neben den Strafbänken) */
export function unitsAt(tl: Timeline, now: number): [string, string] {
  const ev = lastAt(tl.events, now);
  const ice = lastAt(tl.ice, now) ?? tl.ice[0];
  if (!ev || !ice) return ['', ''];
  const n: [number, number] = [ice.skaters[0].length, ice.skaters[1].length];
  const label = (s: Side): string => {
    const o = (1 - s) as Side;
    if (!ice.goalies[s]) return '6 Feldspieler';
    if (n[s] > n[o]) return 'Überzahl';
    if (n[s] < n[o]) return 'Unterzahl';
    if (n[s] === 3) return '3 gegen 3';
    // letzte Meldung mit Reihen-Angabe (nur bei 5-gegen-5)
    for (let i = cutIndex(tl.events, now) - 1; i >= 0 && i > cutIndex(tl.events, now) - 40; i--) {
      const e = tl.events[i];
      if (e.line == null) continue;
      const [l, p] = e.team === s ? [e.line, e.pair] : [e.oppLine, e.oppPair];
      if (l == null) continue;
      return `Reihe ${l + 1} · Verteidigung ${(p ?? 0) + 1}`;
    }
    return '';
  };
  return [label(0), label(1)];
}

// ------------------------------------------------------------------ Druckmeter

/** Breite eines Abschnitts der Druckkurve (Spielsekunden) */
export const PRESSURE_BIN = 30;

/**
 * Druckkurve: je Abschnitt Schussversuche (gewichtet mit xG) und Zeit im Angriffsdrittel beider Teams,
 * Differenz Heim − Gast, gleitend geglättet. Positiv = Heim drückt, negativ = Gäste drücken. Wertebereich etwa −1 … 1.
 */
export function pressureSeries(tl: Timeline): number[] {
  if (tl.momentum?.length) {
    // K-08: Momentum der Engine (Abtastung je 30 Sekunden = PRESSURE_BIN), auf −1 … +1
    const end = Math.max(tl.steps[tl.steps.length - 1]?.t ?? 0, tl.events[tl.events.length - 1]?.t ?? 0);
    const n = Math.ceil(end / PRESSURE_BIN) + 1;
    return Array.from({ length: n }, (_, i) => (tl.momentum![Math.min(i, tl.momentum!.length - 1)] ?? 0) / 100);
  }
  const end = Math.max(tl.steps[tl.steps.length - 1]?.t ?? 0, tl.events[tl.events.length - 1]?.t ?? 0);
  const n = Math.ceil(end / PRESSURE_BIN) + 1;
  const raw: [number, number][] = Array.from({ length: n }, () => [0, 0]);
  for (const e of tl.shots) {
    const w = (e.result === 'blocked' ? 0.6 : 1) + 8 * (e.xg ?? 0);
    raw[Math.floor(e.t / PRESSURE_BIN)][e.team] += w;
  }
  for (let i = 0; i < tl.steps.length; i++) {
    const s = tl.steps[i];
    if (s.k !== 'offense' || s.team === null) continue;
    const dur = Math.min(10, (tl.steps[i + 1]?.t ?? s.t) - s.t);
    raw[Math.floor(s.t / PRESSURE_BIN)][s.team] += dur * 0.12;
  }
  const out: number[] = [];
  let ema = 0;
  for (const [h, a] of raw) {
    ema = ema * 0.8 + (h - a) * 0.2;
    out.push(Math.max(-1, Math.min(1, ema / 2.4)));
  }
  return out;
}
