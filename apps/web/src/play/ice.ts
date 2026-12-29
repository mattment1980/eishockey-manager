/**
 * Eis-Simulation der Darstellung (I-75, Prototyp): Alle Spieler laufen durchgehend mit Schwung und haben zu jedem Zeitpunkt
 * eine Aufgabe – Laufweg je Position, fester Gegenspieler, Druck auf den Scheibenführer. Keine Schlüsselbilder, keine Wirkung
 * auf das Spiel; Zufall nur aus dem festen Startwert.
 *
 * Koordinaten in Sicht des Angreifers: Angriff nach rechts, Eis 200 × 85, Tor bei x = 189. Einheiten: 200 = 60 m.
 */
import { rnd, type Pt } from '../rinkShow.ts';
import { attackSpot, forecheckSpot, killSpot, pointSpot, powerSpot, zoneSpot, type Role, type System } from './systems.ts';

export const DT = 1 / 60;
/** Tempo in Einheiten je Sekunde (28 ≈ 8,4 m/s) und Beschleunigung */
const SKATE = { free: 26, back: 28, holder: 25, acc: 46, /** Seitenkraft in der Kurve: je schneller, desto weiter der Bogen */ turn: 62, /** Puckführer ohne festes Ziel */ cruise: 19 };
const PASS_V = 78, SHOT_V = 135;
/** Mittelpunkte zweier Spieler kommen sich nie näher (Spielerpunkt hat Radius 3,2) */
const BODY = 6.3;
const NET: Pt = [189, 42.5];

/** Platz in der Reihe: 0 LW, 1 C, 2 RW, 3 LD, 4 RD, 5 sechster Feldspieler */
export type Slot = 0 | 1 | 2 | 3 | 4 | 5;
/** Gegenspieler je Angreifer – dieselbe Zuordnung wie in der Engine (`K08_COVER`) */
const COVER: Record<number, number> = { 0: 4, 1: 1, 2: 3, 3: 2, 4: 0 };

export interface Skater {
  id: string; att: boolean; goalie: boolean; slot: Slot;
  x: number; y: number; vx: number; vy: number;
  /** geglättetes Ziel und Blickrichtung */
  tx: number; ty: number; hx: number; hy: number;
  slowUntil: number;
  /** geglättete Beschleunigung und Kurvenlage */
  ax?: number; ay?: number; bend?: number;
}
interface Order { p: Pt; v: number; through?: boolean; /** bleibt am Ziel (Zweikampf, Ausholen) */ stay?: boolean }

export const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Punkt auf dem Eis halten, auch in den runden Ecken (Radius 28) */
export function onIce([x, y]: Pt, pad = 3.6): Pt {
  const r = 28 - pad;
  let px = clamp(x, pad, 200 - pad), py = clamp(y, pad, 85 - pad);
  const cx = px < 28 ? 28 : px > 172 ? 172 : px, cy = py < 28 ? 28 : py > 57 ? 57 : py;
  if (cx !== px && cy !== py) {
    const l = Math.hypot(px - cx, py - cy);
    if (l > r) { px = cx + (px - cx) / l * r; py = cy + (py - cy) / l * r; }
  }
  return [px, py];
}

export class Ice {
  t = 0;
  puck: Pt = [100, 42.5];
  holder: string | null = null;
  /** gespielte Scheibe; `slow` > 0: läuft aus (größer = bremst später) */
  private fly: { to: Pt; v: number; slow: number } | null = null;
  private blend = 0;
  private blendFrom: Pt = [0, 0];
  private orders = new Map<string, Order>();
  /** wer den Scheibenführer angreift (Gegenspieler aus der Engine) */
  presser: string | null = null;
  /** Bully oder Startaufstellung: alle bleiben stehen */
  frozen = false;
  celebrate: string | null = null;
  over = false;
  inZone = false;
  private side = 0; // Seite der Scheibe, geglättet (−1 oben … 1 unten)
  private roles = new Map<string, Role>();
  private rolesFor = '';
  private k = 0;
  readonly byId = new Map<string, Skater>();
  private cover = new Map<string, string>(); // Verteidiger → Mann

  constructor(readonly men: Skater[], private seed: number, readonly emptyNet: boolean, private sys: { att: System; def: System } | null = null) {
    for (const m of men) this.byId.set(m.id, m);
    const def = men.filter((m) => !m.att && !m.goalie), att = men.filter((m) => m.att && !m.goalie);
    const left = new Set(def.map((d) => d.id));
    for (const a of att) {
      const d = def.find((x) => left.has(x.id) && x.slot === COVER[a.slot]);
      if (d) { this.cover.set(d.id, a.id); left.delete(d.id); }
    }
    this.box = def.length < 5 && att.length > def.length;
  }
  private box: boolean;
  /** Angriffssystem gilt fünf gegen fünf (Überzahl hat eigene Formationen) */
  private get even() { return !!this.sys && this.att().length === 5 && this.def().length === 5; }
  /** Seite, auf der die Überzahl überlädt: einmal beim Eintritt festgelegt */
  private load = 0;
  /** Unterzahl: Reihenfolge hoch → tief, damit jeder seinen Platz behält */
  private killOrder: string[] = [];

  /** fester Pseudo-Zufall 0–1 */
  rand(): number { return rnd(this.seed, ++this.k); }
  pick<T>(xs: T[]): T { return xs[Math.min(xs.length - 1, Math.floor(this.rand() * xs.length))]; }
  man(id: string | null | undefined): Skater | undefined { return id ? this.byId.get(id) : undefined; }
  pos(id: string): Pt { const m = this.byId.get(id)!; return [m.x, m.y]; }
  att(): Skater[] { return this.men.filter((m) => m.att && !m.goalie); }
  def(): Skater[] { return this.men.filter((m) => !m.att && !m.goalie); }
  goalie(): Skater | undefined { return this.men.find((m) => !m.att && m.goalie); }

  order(id: string, p: Pt, v = SKATE.holder, through = false, stay = false) { this.orders.set(id, { p: onIce(p), v, through, stay }); }
  /** ohne festes Ziel: der Puckführer zieht im Bogen in den freien Raum */
  cruise(id: string) { this.orders.delete(id); }
  free(id: string) { this.orders.delete(id); }
  freeAll() { this.orders.clear(); }
  slow(id: string | undefined | null, s: number) { const m = this.man(id); if (m) m.slowUntil = this.t + s; }

  take(id: string) {
    this.holder = id; this.fly = null;
    this.blend = 1; this.blendFrom = [...this.puck];
  }
  shoot(to: Pt, v = SHOT_V, slow = 0) { this.holder = null; this.fly = { to, v, slow }; }
  get flying(): boolean { return this.fly !== null; }

  /** freier Passweg: kleinster Abstand eines Gegners zur Linie */
  lane(from: Pt, to: Pt): number {
    let best = 99;
    const dx = to[0] - from[0], dy = to[1] - from[1], l2 = dx * dx + dy * dy || 1;
    for (const d of this.def()) {
      const k = clamp(((d.x - from[0]) * dx + (d.y - from[1]) * dy) / l2, 0, 1);
      if (k < 0.08) continue;
      best = Math.min(best, Math.hypot(d.x - from[0] - dx * k, d.y - from[1] - dy * k));
    }
    return best;
  }
  /** wo der Spieler in `s` Sekunden ist, wenn er weiter auf sein Ziel zuläuft */
  ahead(id: string, s: number): Pt {
    const m = this.byId.get(id)!, o = this.orders.get(id);
    const p: Pt = [m.x + m.vx * s, m.y + m.vy * s];
    if (!o) return onIce(p);
    const d = dist([m.x, m.y], o.p), run = Math.hypot(m.vx, m.vy) * s;
    if (d < 1) return o.p;
    const k = Math.min(1, Math.max(run, 9 * s) / d);
    const q: Pt = [m.x + (o.p[0] - m.x) * k, m.y + (o.p[1] - m.y) * k];
    return onIce([(p[0] + q[0] * 2) / 3, (p[1] + q[1] * 2) / 3]);
  }
  static passTime(d: number) { return d / PASS_V + 0.05; }
  static passSpeed = PASS_V;

  // ------------------------------------------------------------------ Aufgaben

  /** Weg des Puckführers ohne festes Ziel: unter mehreren Bögen der mit dem meisten Platz; die Kurvenlage ändert sich nur allmählich */
  private roam(m: Skater): Pt {
    let best = 0, bs = -1e9;
    const a0 = Math.atan2(m.vy || m.hy, m.vx || m.hx);
    for (let k = -4; k <= 4; k++) {
      const a = a0 + k * 0.42;
      const p: Pt = [m.x + Math.cos(a) * 17, m.y + Math.sin(a) * 17], q = onIce(p, 7);
      let s = -dist(p, q) * 2.2 - Math.abs(k * 0.42 - (m.bend ?? 0)) * 5;
      for (const d of this.def()) s -= Math.max(0, 15 - Math.hypot(d.x + d.vx * 0.3 - p[0], d.y + d.vy * 0.3 - p[1])) * 0.9;
      if (this.inZone) { s -= Math.max(0, 136 - p[0]) * 2.5; if (p[0] > 178 && Math.abs(p[1] - 42.5) < 13) s -= 14; } else s += Math.cos(a) * 11;
      if (s > bs) { bs = s; best = k * 0.42; }
    }
    m.bend = (m.bend ?? 0) + (best - (m.bend ?? 0)) * (1 - Math.exp(-DT / 0.22));
    return [m.x + Math.cos(a0 + m.bend) * 13, m.y + Math.sin(a0 + m.bend) * 13];
  }

  /** Verteidiger an den Platz stellen, den ihr System für die Scheibe vorsieht (Anfangsbild) */
  arrange() { if (this.sys) for (const m of this.def()) { [m.x, m.y] = onIce(this.wantDef(m)); m.tx = m.x; m.ty = m.y; } }
  private killRank(m: Skater): number {
    if (!this.killOrder.length) this.killOrder = this.def().sort((a, b) => (a.slot >= 3 ? 1 : 0) - (b.slot >= 3 ? 1 : 0) || a.y - b.y).map((d) => d.id);
    return this.killOrder.indexOf(m.id);
  }

  /** Platz in der Überzahlformation (nur im Drittel), sonst `null` */
  home(id: string): Pt | null {
    const m = this.man(id);
    if (!m || !this.sys || !this.inZone || !this.box || m.slot > 4 || this.att().length !== 5) return null;
    if (!this.load) this.load = this.puck[1] < 42.5 ? -1 : 1;
    return powerSpot(this.sys.att, m.slot, this.side, this.load);
  }

  private wantAtt(m: Skater): Pt {
    const [px, py] = this.puck, s = this.side, i = m.slot;
    if (this.sys && this.inZone && this.box && i < 5 && this.att().length === 5) {
      if (!this.load) this.load = py < 42.5 ? -1 : 1;
      // geht ein anderer mit der Scheibe an die Blaue, tauscht der Mann an der Blauen den Platz mit ihm
      const h = this.man(this.holder);
      const slot = i === 3 && h?.att && h.slot !== 3 && h.slot < 5 && h.x < 143 ? h.slot : i;
      return powerSpot(this.sys.att, slot, s, this.load);
    }
    if (!this.inZone) {
      if (px < 70) {
        // Aufbau: Flügel an der Bande, Center tief durch die Mitte, zweiter Verteidiger als Absicherung
        if (i === 3) return [Math.max(15, px - 5), py < 42 ? Math.min(58, py + 30) : 25];
        if (i === 4) return [Math.max(15, px - 5), py < 42 ? 60 : Math.max(27, py - 30)];
        if (i === 0) return [clamp(px + 32, 46, 112), 12];
        if (i === 2) return [clamp(px + 32, 46, 112), 73];
        if (i === 5) return [clamp(px + 44, 60, 116), 42];
        return [clamp(px + 17, 34, 104), 42.5 - s * 5];
      }
      // neutrale Zone: drei Bahnen, vor der Scheibe geht niemand ins Drittel
      const line = 121;
      if (i === 0) return [Math.min(line, px + 7), 15];
      if (i === 2) return [Math.min(line, px + 7), 70];
      if (i === 1 || i === 5) return [Math.min(line, px + 3), i === 5 ? 55 : 42.5 - s * 7];
      return [Math.max(20, px - 25), i === 3 ? 29 : 56];
    }
    if (this.even && (i === 3 || i === 4)) {
      // zieht der andere Verteidiger mit der Scheibe herüber, wechselt dieser auf die freie Seite
      const q = i === 3 ? -1 : 1, h = this.man(this.holder), over = h?.att && h.slot === (i === 3 ? 4 : 3) && h.x < 155 && (h.y - 42.5) * q > 0;
      return pointSpot(this.sys!.att, over ? -q : q, s);
    }
    if (i === 3) return [131 + Math.max(0, s) * 5, clamp(24 + s * 9, 13, 42)];
    if (i === 4) return [131 + Math.max(0, -s) * 5, clamp(61 + s * 9, 43, 72)];
    if (i === 5) return [173, 42.5 + s * 14];
    const r = this.roles.get(m.id) ?? 'high';
    if (this.even) return attackSpot(this.sys!.att, r, this.puck, s);
    // steht der Scheibenführer selbst vor dem Tor, löst sich der Mitspieler an den langen Pfosten
    if (r === 'net') return px > 170 && Math.abs(py - 42.5) < 16 ? [174, 42.5 - (py < 42.5 ? -1 : 1) * 15] : [180, 42.5 - s * 5];
    if (r === 'weak') return [167, 42.5 - s * 22];
    return [154, 42.5 + s * 5];
  }

  /** Aufgaben der Stürmer vor dem Tor: nur neu verteilt, wenn die Scheibe den Spieler wechselt; wer eine freie Aufgabe hat, behält sie */
  private assign() {
    const busy = new Set([this.holder, ...this.orders.keys()]);
    const key = [...busy].filter((x) => x && this.man(x)?.att).sort().join() + this.inZone;
    if (!this.inZone || key === this.rolesFor) return;
    this.rolesFor = key;
    const F = this.att().filter((m) => m.slot < 3);
    const free = F.filter((m) => !busy.has(m.id));
    const open = new Set<Role>(['net', 'high', 'weak']);
    const keep = new Map<string, Role>();
    for (const m of free) { const r = this.roles.get(m.id); if (r && open.has(r)) { keep.set(m.id, r); open.delete(r); } }
    // vor dem Tor steht immer jemand, dann der Mann auf der freien Seite
    for (const r of ['net', 'weak', 'high'] as const) {
      if (!open.has(r)) continue;
      const at: Pt = this.even ? attackSpot(this.sys!.att, r, this.puck, this.side) : r === 'net' ? [180, 42.5] : r === 'weak' ? [167, 42.5 - this.side * 22] : [154, 42.5];
      const m = free.filter((x) => !keep.has(x.id)).sort((a, b) => dist([a.x, a.y], at) - dist([b.x, b.y], at))[0];
      if (m) { keep.set(m.id, r); open.delete(r); }
    }
    for (const m of F) { const r = keep.get(m.id); if (r) this.roles.set(m.id, r); else this.roles.delete(m.id); }
  }

  private wantDef(m: Skater): Pt {
    const [px, py] = this.puck, s = this.side;
    const target = this.man(this.holder) ?? null;
    if (m.id === this.presser && target && target.att) {
      // Druck: zwischen Scheibenführer und Tor, auf Tuchfühlung
      const far = !this.inZone && m.slot >= 3;
      // im Aufbau stört der erste Mann je nach System auf Tuchfühlung oder nur aus der Distanz
      const off = this.sys && !this.inZone && px < 62 ? { '1-2-2': 10, '2-1-2': 7.2, leftWingLock: 13, '1-3-1': 22 }[this.sys.def.forecheck] + { aggressive: -5, normal: 0, passive: 6 }[this.sys.def.intensity] : 7.2;
      const gap = far ? clamp((this.puck[0] < 105 ? 20 : 11), 7, 20) : Math.max(7.2, off);
      const d = Math.max(1, dist([target.x, target.y], NET));
      const lead = 0.18;
      const gx = target.x + target.vx * lead, gy = target.y + target.vy * lead;
      return [gx + (NET[0] - target.x) / d * gap, gy + (NET[1] - target.y) / d * gap];
    }
    if (this.sys) {
      if (this.box) { if (this.inZone) return killSpot(this.sys.def, this.killRank(m), this.def().length, this.puck, s); }
      else if (!this.inZone) {
        // Stört ein anderer als der Center, übernimmt der Center dessen Platz
        const pr = this.man(this.presser), slot = m.slot === 1 && pr && !pr.att && pr.slot < 3 ? pr.slot : m.slot;
        return forecheckSpot(this.sys.def, slot, this.puck, s);
      } else if (this.sys.def.zone !== 'man') return zoneSpot(this.sys.def, m.slot, this.puck, s);
    }
    if (!this.inZone) {
      if (m.slot >= 3) {
        // Verteidiger laufen rückwärts vor dem Angriff her und halten die blaue Linie
        const lane = this.man(this.cover.get(m.id));
        const y = m.slot === 4 ? 27 : 58;
        return [clamp(px + (px > 98 ? 17 : 26), 92, 168), y + ((lane ? lane.y : y) - y) * 0.45 + s * 3];
      }
      if (px < 70) return m.slot === 1 ? [px + 22, 42.5 + s * 8] : [px + 38, m.slot === 2 ? 26 : 59];
    }
    if (this.box) {
      // Unterzahl: Viereck (bzw. Dreieck) verschiebt sich mit der Scheibe
      const D = m.slot >= 3;
      if (D) return [177, m.slot === 4 ? 35 + s * 5 : 50 + s * 5];
      const top = m.slot === 2 || (m.slot === 1 && !this.def().some((d) => d.slot === 2));
      return [clamp(150 + (px - 150) * 0.15, 146, 160), top ? 31 + s * 7 : 54 + s * 7];
    }
    const man = this.man(this.cover.get(m.id));
    if (!man) return [168, 42.5 + s * 6];
    // Mann-Deckung zwischen Gegner und Tor: nah vor dem Tor, abgesunken gegen die Blaue und auf der scheibenfernen Seite
    const d = Math.max(1, dist([man.x, man.y], NET));
    const away = clamp(Math.abs(man.y - py) / 60, 0, 1);
    const gap = clamp(5.5 + 0.2 * (d - 12) + away * 6, 7.4, 19);
    let x = man.x + (NET[0] - man.x) / d * gap, y = man.y + (NET[1] - man.y) / d * gap;
    if (man.x > 184) { x = 181; y = 42.5 + clamp(man.y - 42.5, -9, 9); }
    return [Math.min(184, x), y];
  }

  private wantGoalie(m: Skater): Pt {
    if (this.over) return [m.x, m.y];
    if (m.att) return [14 + clamp((this.puck[0] - 60) / 30, 0, 4), 42.5];
    const dx = this.puck[0] - 191, dy = this.puck[1] - 42.5, l = Math.hypot(dx, dy) || 1;
    if (this.puck[0] > 188) return [186.3, 42.5 + clamp(dy, -3.2, 3.2)];
    return [191 + dx / l * 6.2, 42.5 + dy / l * 6.2];
  }

  /** Körper: nie übereinander, wer die Scheibe führt, gibt weniger nach */
  separate(rounds: number) {
    for (let r = 0; r < rounds; r++) for (let i = 0; i < this.men.length; i++) for (let j = i + 1; j < this.men.length; j++) {
      const a = this.men[i], b = this.men[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      if (d >= BODY) continue;
      const wa = a.goalie ? 0.05 : a.id === this.holder ? 0.3 : 1, wb = b.goalie ? 0.05 : b.id === this.holder ? 0.3 : 1;
      const f = (BODY - d) / d * 0.35 / (wa + wb);
      // Schwung aufeinander zu wird mit abgebaut, sonst drücken beide jedes Bild neu gegeneinander und zittern
      const vn = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / d;
      if (vn < 0 && r === 0) { const j = vn * 0.5 / (wa + wb) / d; a.vx += dx * j * wa; a.vy += dy * j * wa; b.vx -= dx * j * wb; b.vy -= dy * j * wb; }
      a.x -= dx * f * wa; a.y -= dy * f * wa; b.x += dx * f * wb; b.y += dy * f * wb;
    }
  }

  // ------------------------------------------------------------------ ein Bild

  step() {
    this.t += DT;
    // Scheibe
    const h = this.man(this.holder);
    if (h) {
      const st: Pt = [h.x + h.hx * 4 - h.hy * 1.3, h.y + h.hy * 4 + h.hx * 1.3];
      this.blend = Math.max(0, this.blend - DT / 0.16);
      const k = this.blend * this.blend * (3 - 2 * this.blend);
      this.puck = onIce([st[0] + (this.blendFrom[0] - st[0]) * k, st[1] + (this.blendFrom[1] - st[1]) * k], 1.2);
    } else if (this.fly) {
      const f = this.fly, dx = f.to[0] - this.puck[0], dy = f.to[1] - this.puck[1], l = Math.hypot(dx, dy);
      const v = f.slow ? clamp(l * f.slow + 10, 10, f.v) : f.v;
      if (l <= v * DT) { this.puck = [...f.to]; this.fly = null; } else this.puck = [this.puck[0] + dx / l * v * DT, this.puck[1] + dy / l * v * DT];
    }
    if (this.puck[0] > 125.5) this.inZone = true;
    const want = clamp((this.puck[1] - 42.5) / 20, -1, 1);
    this.side += (want - this.side) * (1 - Math.exp(-DT / 0.7));
    if (this.frozen) return;
    this.assign();

    for (const m of this.men) {
      let o = this.orders.get(m.id);
      let p: Pt, vm: number, thr = false;
      const own = m.id === this.holder && m.att && !this.over;
      // Ziel erreicht: nicht anhalten, sondern weiterziehen
      if (own && o && !o.stay && dist([m.x, m.y], o.p) < 7) { this.orders.delete(m.id); o = undefined; }
      if (own && !o) { p = this.roam(m); vm = SKATE.cruise; thr = true; }
      else if (o) { p = o.p; vm = o.v; thr = !!o.through; }
      else if (m.goalie) { p = this.wantGoalie(m); vm = 13; }
      else { p = m.att ? this.wantAtt(m) : this.wantDef(m); vm = m.att ? SKATE.free : SKATE.back; }
      // Angreifer ohne Scheibe warten an der blauen Linie
      if (m.att && !this.inZone && m.id !== this.holder && p[0] > 122) p = [122, p[1]];
      if (this.over && !o && !m.goalie) { p = [m.x + m.vx * 0.5, m.y + m.vy * 0.5]; vm = 9; }
      p = onIce(p);
      const tau = own && !o ? 0.03 : o ? 0.1 : m.goalie ? 0.08 : m.id === this.presser ? 0.12 : 0.3;
      const kt = 1 - Math.exp(-DT / tau);
      m.tx += (p[0] - m.tx) * kt; m.ty += (p[1] - m.ty) * kt;
      // Wer an seinem Platz ist, bleibt in leichter Bewegung
      const n = m.goalie || o || own ? 0 : 1.6, ph = rnd(m.slot + (m.att ? 1 : 9), this.seed % 97) * 6.28;
      const gx = m.tx + Math.sin(this.t * 1.5 + ph) * n, gy = m.ty + Math.cos(this.t * 1.15 + ph * 1.7) * n;
      const dx = gx - m.x, dy = gy - m.y, l = Math.hypot(dx, dy);
      if (m.slowUntil > this.t) vm *= 0.35;
      const v = thr ? vm : Math.min(vm, Math.sqrt(2 * SKATE.acc * 0.42 * l), l * 3.4);
      let wx = l > 0.01 ? dx / l * v : 0, wy = l > 0.01 ? dy / l * v : 0;
      // Abstand halten: Mitspieler laufen sich nicht in den Weg
      if (!m.goalie) for (const q of this.men) {
        if (q === m) continue;
        const ex = m.x - q.x, ey = m.y - q.y, e = Math.hypot(ex, ey) || 0.01;
        const R = q.att === m.att ? 13 : 7;
        if (e < R && !(o && q.att !== m.att)) { const f = (R - e) / R * (o ? 7 : 15); wx += ex / e * f; wy += ey / e * f; }
      }
      // Bögen statt Knicke: Richtung ändert sich höchstens so schnell, wie es die Seitenkraft zulässt; dabei wird er etwas langsamer
      const sp = Math.hypot(m.vx, m.vy), wl = Math.hypot(wx, wy);
      if (!m.goalie && sp > 5 && wl > 2) {
        const a = Math.atan2(m.vy, m.vx);
        let da = Math.atan2(wy, wx) - a;
        if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
        if (Math.abs(da) < 2.3) {
          const lim = SKATE.turn / sp * 0.12, turn = clamp(da, -lim, lim), v2 = wl * Math.max(0.5, Math.cos(da / 2));
          wx = Math.cos(a + turn) * v2; wy = Math.sin(a + turn) * v2;
        }
      }
      let ax = (wx - m.vx) / 0.12, ay = (wy - m.vy) / 0.12;
      const al = Math.hypot(ax, ay), am = (SKATE.acc + 24) * (m.goalie ? 1.4 : 1);
      if (al > am) { ax *= am / al; ay *= am / al; }
      const ks = 1 - Math.exp(-DT / 0.07);
      m.ax = (m.ax ?? 0) + (ax - (m.ax ?? 0)) * ks; m.ay = (m.ay ?? 0) + (ay - (m.ay ?? 0)) * ks;
      m.vx += m.ax * DT; m.vy += m.ay * DT;
      m.x += m.vx * DT; m.y += m.vy * DT;
    }
    this.separate(2);
    for (const m of this.men) {
      const q = onIce([m.x, m.y]);
      if (q[0] !== m.x || q[1] !== m.y) { m.vx += (q[0] - m.x) / DT * 0.4; m.vy += (q[1] - m.y) / DT * 0.4; m.x = q[0]; m.y = q[1]; }
      const l = Math.hypot(m.vx, m.vy);
      // Blickrichtung: in Laufrichtung, im Stand und für Verteidiger zur Scheibe
      const px = this.puck[0] - m.x, py = this.puck[1] - m.y, pl = Math.hypot(px, py) || 1;
      const run = m.goalie ? 0 : clamp((l - 4) / 8, 0, 1) * (m.att || m.id === this.holder ? 1 : 0.5);
      const own = m.id === this.holder;
      const fx = l > 0.5 ? m.vx / l : m.hx, fy = l > 0.5 ? m.vy / l : m.hy;
      const wx = own ? (l > 3 ? fx : m.hx) : fx * run + px / pl * (1 - run), wy = own ? (l > 3 ? fy : m.hy) : fy * run + py / pl * (1 - run);
      const kh = 1 - Math.exp(-DT * (own ? 6 : 8));
      const nx = m.hx + (wx - m.hx) * kh, ny = m.hy + (wy - m.hy) * kh, nl = Math.hypot(nx, ny);
      if (nl > 0.05) { m.hx = nx / nl; m.hy = ny / nl; }
    }
  }
}
