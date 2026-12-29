/**
 * Regie der Szene (I-75, Prototyp): führt den Angriff aus `attack.ts` als einen durchgehenden Spielzug auf der Eis-Simulation auf.
 * Fakten (wer, gegen wen, Art der Szene, Passgeber, Schütze, Ergebnis) kommen aus der Engine. Was sie nicht kennt – der Weg der
 * Scheibe dazwischen, Laufwege und genaue Orte –, entsteht hier mit festem Zufall, ohne Wirkung auf das Spiel.
 */
import type { MatchResult, Side } from '@ehm/core';
import { rnd, W, type Pt } from '../rinkShow.ts';
import type { System } from './systems.ts';
import { attackOf, type Act, type Attack } from './attack.ts';
import { DT, Ice, clamp, dist, onIce, type Skater, type Slot } from './ice.ts';

export interface FilmPlayer { id: string; side: Side; goalie: boolean }
export interface FilmFrame { /** x, y, Blickrichtung x, y je Spieler */ p: Float32Array; puck: Pt; holder: number }
export interface Film {
  side: Side; players: FilmPlayer[]; frames: FilmFrame[];
  /** Kommentar: ab Sekunde t */
  lines: { t: number; text: string }[];
  /** Schützen (Index) ab Sekunde t hervorheben */
  shooter: { t: number; i: number } | null;
  /** Tor fällt bei Sekunde t */
  goalAt: number | null;
  seconds: number;
}
export const FPS = 30;

export interface Cast { id: string; side: Side; goalie: boolean; slot: Slot }
/** Sätze: `scene` für Szenen aus dem Kommentar-Katalog, `shot`/`end` für Schuss n und seinen Ausgang */
export interface Voice {
  name(id: string | undefined): string;
  scene(act: Act): string;
  dump(by: string): string;
  build(): string;
  start(a: Attack): string;
  shot(n: number): string;
  end(n: number): string;
}

type SceneEntry = NonNullable<MatchResult['scenes']>[number];
type Go = Generator<void, void, void>;
const NETY = 42.5;

class Director {
  lines: Film['lines'] = [];
  shooter: Film['shooter'] = null;
  goalAt: number | null = null;
  private lastSay = -9;
  constructor(readonly ice: Ice, readonly atk: Attack, readonly voice: Voice) {}

  say(text: string, force = false) {
    if (!text || (!force && this.ice.t - this.lastSay < 1.1)) return;
    this.lastSay = this.ice.t;
    this.lines.push({ t: this.ice.t, text });
  }
  private get r() { return this.ice.rand(); }
  private span(a: number, b: number) { return a + (b - a) * this.r; }
  /** Seite, auf der die Scheibe liegt: −1 oben, 1 unten */
  private get half() { return this.ice.puck[1] < NETY ? -1 : 1; }
  private y(half: number, off: number) { return NETY + half * off; }

  *wait(s: number): Go { const end = this.ice.t + s; while (this.ice.t < end) yield; }
  /** Scheibenführer oder Läufer fährt durch die Punkte, ohne an einem anzuhalten */
  *skate(id: string, pts: Pt[], v?: number, near = 8): Go {
    for (let i = 0; i < pts.length; i++) {
      const last = i === pts.length - 1, p = onIce(pts[i]);
      this.ice.order(id, p, v, true);
      const end = this.ice.t + dist(this.ice.pos(id), p) / 13 + 0.7;
      while (dist(this.ice.pos(id), p) > (last ? near : 9) && this.ice.t < end) yield;
    }
  }
  /** freie Stelle in einem Bereich: kurzer Weg, freie Passbahn, nicht zu nah am Gegner – unter guten Stellen entscheidet der Zufall */
  private spot(who: string, from: Pt, x: [number, number], y: [number, number], want = 22): Pt {
    // in Überzahl nimmt jeder die Scheibe an seinem Platz in der Formation an
    const home = this.ice.home(who);
    if (home) { x = [home[0] - 5, home[0] + 5]; y = [home[1] - 5, home[1] + 5]; }
    let best: Pt = [x[0], y[0]], bs = -1e9;
    for (let i = 0; i < 14; i++) {
      const p = onIce([this.span(x[0], x[1]), this.span(y[0], y[1])]);
      const lane = Math.min(12, this.ice.lane(from, p)), walk = dist(this.ice.pos(who), p);
      const near = Math.min(14, ...this.ice.def().map((d) => dist([d.x, d.y], p)));
      const s = lane * 2.2 + near * 0.8 - walk * 0.55 - Math.abs(dist(from, p) - want) * 0.25 + this.r * 9;
      if (s > bs) { bs = s; best = p; }
    }
    return best;
  }
  /** Pass zum Mitspieler, der dabei in den Raum `at` läuft; der Passgeber fährt weiter, bis die Bahn frei ist */
  *pass(to: string, at: Pt, o: { patience?: number; glide?: Pt; close?: number } = {}): Go {
    const ice = this.ice, from = ice.holder;
    if (!from || from === to) { yield* this.skate(to, [at]); return; }
    ice.order(to, at, 27);
    // der Passgeber bleibt in Bewegung und zieht in den freien Raum, bis die Bahn offen ist
    if (o.glide) ice.order(from, o.glide, 16, true); else ice.cruise(from);
    const t0 = ice.t, max = t0 + (o.patience ?? 1.5);
    while (ice.t < max) {
      const d = dist(ice.pos(to), at);
      const aim = ice.ahead(to, Ice.passTime(dist(ice.puck, at)));
      if (ice.t - t0 > 0.2 && d < (o.close ?? 13) && ice.lane(ice.puck, aim) > 4.6) break;
      yield;
    }
    let aim: Pt = at;
    for (let i = 0; i < 4; i++) aim = ice.ahead(to, Ice.passTime(dist(ice.puck, aim)));
    ice.shoot(aim, Ice.passSpeed);
    ice.free(from);
    ice.order(to, aim, 27);
    ice.presser = this.guard(to);
    while (ice.flying && dist(ice.puck, ice.pos(to)) > 4.6) yield;
    ice.take(to);
  }
  /** Gegenspieler eines Angreifers: der nächste, der ihn stellen kann */
  private guard(id: string): string | null {
    const p = this.ice.pos(id);
    return this.ice.def().map((d) => ({ d, k: dist([d.x + 3, d.y], p) })).sort((a, b) => a.k - b.k)[0]?.d.id ?? null;
  }
  private press(opp: string | undefined, holder: string) {
    this.ice.presser = opp && this.ice.man(opp) ? opp : this.guard(holder);
  }
  /** Scheibe frei (Einwurf, Abpraller): läuft aus und wird vom Spieler geholt */
  *chase(id: string, to: Pt, opp?: string, v = 95, glide = 1.7): Go {
    const ice = this.ice;
    ice.freeAll();
    ice.shoot(onIce(to, 2.4), v, glide);
    const end = ice.t + 4;
    while (ice.t < end) {
      ice.order(id, ice.puck, 28, true);
      if (opp && ice.man(opp)) ice.order(opp, [ice.puck[0] + 3.5, ice.puck[1] + (ice.puck[1] < NETY ? 4 : -4)], 25);
      if (dist(ice.pos(id), ice.puck) < 5) break;
      yield;
    }
    if (opp) ice.free(opp);
    ice.take(id);
  }

  private closest(): string { const p = this.ice.puck; return this.ice.att().sort((a, b) => dist([a.x, a.y], p) - dist([b.x, b.y], p))[0].id; }
  /** Liegt die Scheibe frei, holt sie der nächste Angreifer */
  *collect(): Go {
    const ice = this.ice;
    if (ice.man(ice.holder)?.att) return;
    const id = this.closest(), end = ice.t + 3;
    while (ice.t < end && dist(ice.pos(id), ice.puck) > 5) { ice.order(id, ice.puck, 28, true); yield; }
    ice.take(id);
  }

  // ------------------------------------------------------------------ Spielzug

  *run(): Go {
    const ice = this.ice, acts = this.atk.acts;
    yield* this.opening();
    let shots = 0;
    for (let i = 0; i < acts.length; i++) {
      const act = acts[i], next = acts[i + 1];
      if (!act.rebound) yield* this.collect();
      if (act.k === 'schuss') { yield* this.shot(act, shots++, acts[i - 1], next); continue; }
      if (act.k === 'aufbau') yield* this.breakout(act, next);
      else if (act.k === 'stretch') yield* this.stretch(act, next);
      else if (act.k === 'eintritt') yield* this.entry(act, next);
      else if (act.k === 'einwurf') yield* this.dump(act);
      else yield* this.zone(act, next, i);
    }
    ice.over = true;
    yield* this.wait(this.goalAt !== null ? 0.2 : 0.5);
  }

  /** Anfangsbild: Scheibe gewinnen */
  *opening(): Go {
    const ice = this.ice, a = this.atk, w = a.starter && ice.man(a.starter) ? a.starter : this.closest();
    this.say(this.voice.start(a), true);
    if (a.start === 'bully') {
      ice.frozen = true;
      yield* this.wait(0.75);
      ice.frozen = false;
      // Center gewinnt nach hinten: zum Verteidiger auf seiner Seite oder zum Flügel
      const back = ice.att().filter((m) => m.id !== w).sort((x, y) => (x.slot >= 3 ? 0 : 8) + dist([x.x, x.y], ice.puck) - (y.slot >= 3 ? 0 : 8) - dist([y.x, y.y], ice.puck));
      const to = back[Math.floor(this.r * 2) % Math.max(1, back.length)];
      if (to) {
        ice.shoot([to.x + 3, to.y], 52);
        while (ice.flying && dist(ice.puck, [to.x, to.y]) > 4.6) yield;
        ice.take(to.id);
        this.press(undefined, to.id);
      } else if (w) ice.take(w);
      yield* this.wait(0.25);
    } else if (a.start === 'forecheck' || a.start === 'konter') {
      // der Gegner führt die Scheibe, unser Spieler stiehlt sie
      const v = a.loser && ice.man(a.loser) ? ice.man(a.loser)! : ice.man(ice.holder)!;
      const dir = a.start === 'forecheck' ? -1 : -1;
      ice.order(v.id, [v.x + dir * 16, v.y + (v.y < NETY ? 5 : -5)], 17, true);
      const end = ice.t + 1.6;
      while (w && ice.t < end) {
        ice.order(w, [v.x + v.vx * 0.15 - 2, v.y + v.vy * 0.15], 28, true);
        if (dist(ice.pos(w), ice.puck) < 5.2 && ice.t > 0.5) break;
        yield;
      }
      if (w) ice.take(w);
      ice.free(v.id);
      ice.slow(v.id, 0.7);
      ice.presser = null;
      yield* this.wait(0.12);
    } else if (a.start === 'frei' && w) {
      if (a.loser && ice.man(a.loser)) ice.order(a.loser, [ice.puck[0] + 4, ice.puck[1] + 3], 22);
      ice.order(w, ice.puck, 27, true);
      const end = ice.t + 2;
      while (dist(ice.pos(w), ice.puck) > 5 && ice.t < end) yield;
      ice.take(w);
      if (a.loser) { ice.free(a.loser); ice.slow(a.loser, 0.5); }
      ice.presser = null;
    } else yield* this.wait(0.15);
  }

  /** wer die Scheibe für die nächste Szene braucht (`null` = egal) */
  private needs(next: Act | undefined): string | null {
    if (!next) return null;
    if (next.k === 'schuss') return next.passer ?? next.actor ?? null;
    return next.actor && this.ice.man(next.actor) ? next.actor : null;
  }

  *breakout(act: Act, next?: Act): Go {
    // Hat die Reihe seit dem Aufbau gewechselt, baut der auf, der jetzt hinten steht (Satz dann ohne Namen)
    const ice = this.ice, on = !!ice.man(act.actor), c = on ? act.actor! : ice.holder!;
    this.say(on ? this.voice.scene(act) : this.voice.build());
    this.press(act.opp, c);
    const m = ice.man(c)!, up = m.y < NETY ? -1 : 1;
    if (ice.holder !== c) yield* this.pass(c, [Math.max(30, m.x), m.y]);
    if (m.slot < 3) yield* this.skate(c, [[52, this.y(up, 29)], [70, this.y(up, 24)]], 23);
    else if (act.art === 'd2d') {
      const o = ice.att().find((x) => x.slot >= 3 && x.id !== c);
      yield* this.skate(c, [[17, this.y(up, 22)]], 16);
      if (o) { yield* this.pass(o.id, [21, this.y(-up, 20)], { patience: 0.9 }); yield* this.skate(o.id, [[38, this.y(-up, 22)]], 21); }
    } else if (act.art === 'carry' && on) yield* this.skate(c, [[26, this.y(up, 23)], [48, this.y(up, 12)], [66, this.y(up, 4)]], 25);
    else yield* this.skate(c, [[20, this.y(up, 24)], [34, this.y(up, 20)]], 20);
    if (act.clear) ice.slow(act.opp, 0.9);
    if (next?.k === 'stretch') return;
    // Aufbaupass: zu dem, der den nächsten Schritt macht, sonst auf die freie Bahn
    const want = this.needs(next);
    const F = ice.att().filter((x) => x.slot < 3 && x.id !== ice.holder);
    const to = next?.k === 'einwurf' ? this.pickFree(F.filter((x) => x.id !== want)) : want && want !== ice.holder ? want : null;
    if (to && ice.holder !== to) {
      const q = ice.man(to)!, lane = q.slot === 0 ? [11, 26] : q.slot === 2 ? [59, 74] : [32, 53];
      const x0 = clamp(ice.puck[0] + 20, 46, 92);
      yield* this.pass(to, this.spot(to, ice.puck, [x0, x0 + 20], [lane[0], lane[1]], 32));
    }
  }
  private pickFree(xs: Skater[]): string | null {
    if (!xs.length) return null;
    return xs.map((m) => ({ m, s: Math.min(12, this.ice.lane(this.ice.puck, [m.x, m.y])) + this.r * 8 })).sort((a, b) => b.s - a.s)[0].m.id;
  }

  /** Konter: Antritt oder langer Pass auf den Schnellsten */
  *stretch(act: Act, next?: Act): Go {
    const ice = this.ice;
    const want = this.needs(next), fast = act.actor && ice.man(act.actor) ? act.actor : want ?? ice.holder!;
    const run = fast === ice.holder ? fast : fast;
    if (this.atk.start !== 'konter') this.say(this.voice.scene(act));
    ice.presser = null;
    for (const d of ice.def()) if (d.id !== act.opp) ice.slow(d.id, d.x < ice.puck[0] + 12 ? 1.6 : 0.5);
    if (run !== ice.holder) {
      const q = ice.man(run)!, half = q.y < NETY ? -1 : 1;
      const x = clamp(Math.max(ice.puck[0] + 34, q.x + 16), 70, 118);
      yield* this.pass(run, this.spot(run, ice.puck, [x - 6, x + 8], [this.y(half, half < 0 ? 26 : 8), this.y(half, half < 0 ? 8 : 26)].sort((a, b) => a - b) as [number, number], 40), { patience: 1.3 });
    }
    this.press(act.opp, ice.holder!);
    const half = this.half;
    yield* this.skate(ice.holder!, [[118, this.y(half, this.span(8, 20))], [138, this.y(half, this.span(10, 24))]], 28);
  }

  /** Eintritt ins Drittel: getragen oder mit Pass an der blauen Linie */
  *entry(act: Act, next?: Act): Go {
    const ice = this.ice, c = act.actor!;
    if (!ice.man(c)) return;
    if (ice.holder !== c) { const q = ice.man(c)!; yield* this.pass(c, this.spot(c, ice.puck, [clamp(ice.puck[0] + 8, 60, 100), clamp(ice.puck[0] + 28, 76, 112)], q.y < NETY ? [14, 40] : [45, 71], 28)); }
    this.say(this.voice.scene(act));
    this.press(act.opp, c);
    const half = this.half;
    if (act.art === 'pass') {
      yield* this.skate(c, [[108, this.y(half, this.span(8, 22))]], 25, 7);
      const want = this.needs(next);
      const to = want && want !== c && (ice.man(want)?.slot ?? 9) < 3 ? want : this.pickFree(ice.att().filter((x) => x.slot < 3 && x.id !== c));
      if (to) {
        const q = ice.man(to)!, h = q.y < NETY ? -1 : 1;
        const at: Pt = [this.span(130, 138), this.y(h, this.span(12, 27))];
        yield* this.pass(to, at, { patience: 1, close: 16 });
        yield* this.skate(to, [[this.span(142, 152), at[1]]], 25);
      }
    } else {
      // außen vorbei oder nach innen ziehen
      const wide = this.r < 0.55 || !act.clear;
      if (act.clear) { yield* this.skate(c, [[116, this.y(half, wide ? 24 : 16)]], 27); ice.slow(act.opp, 0.9); }
      yield* this.skate(c, [[128, this.y(half, wide ? 29 : 13)], [this.span(144, 156), this.y(half, wide ? this.span(24, 30) : this.span(4, 14))]], 27);
    }
  }

  /** Einwurf: Scheibe tief ins Eck, Rennen und Zweikampf an der Bande */
  *dump(act: Act): Go {
    const ice = this.ice, c = act.actor!;
    if (!ice.man(c)) return;
    if (ice.holder === c) { const o = this.pickFree(ice.att().filter((x) => x.id !== c && x.slot < 3)); if (o) yield* this.pass(o, [clamp(ice.puck[0] + 14, 70, 100), ice.pos(o)[1]], { patience: 1 }); }
    const h = ice.holder!;
    const lane = ice.pos(h)[1];
    // der Jäger holt schon Schwung, während die Scheibe zur Mittellinie kommt
    ice.order(c, [120, ice.pos(c)[1]], 27);
    if (ice.puck[0] < 98) yield* this.skate(h, [[102, lane + (NETY - lane) * 0.15]], 26, 7);
    this.say(this.voice.dump(h));
    const half = ice.pos(c)[1] < NETY ? -1 : 1;
    // der Jäger hat schon Schwung, wenn die Scheibe die Linie überquert
    yield* this.chase(c, [this.span(180, 188), this.y(half, this.span(24, 31))], act.opp, 90, 1.05);
    this.press(act.opp, c);
    this.say(this.voice.scene(act));
    if (!act.clear) yield* this.battle(c, act.opp, 0.6);
    else ice.slow(act.opp, 0.8);
  }
  /** Zweikampf an der Bande: Schulter an Schulter, die Scheibe wird abgeschirmt */
  *battle(c: string, opp: string | undefined, s: number): Go {
    const ice = this.ice, p = ice.pos(c), dir = this.r < 0.5 ? 1 : -1, end = ice.t + s;
    let i = 0;
    while (ice.t < end) {
      const k = Math.sin((ice.t - end + s) * 5) * 4 * dir;
      ice.order(c, [p[0] + k, p[1] + (p[1] < NETY ? -1 : 1) * 1.5], 13, false, true);
      if (opp && ice.man(opp)) { const q = ice.pos(c); ice.order(opp, [q[0] + 2 - k * 0.4, q[1] + (q[1] < NETY ? 5.5 : -5.5)], 14); }
      i++;
      yield;
    }
    if (opp) { ice.free(opp); ice.slow(opp, 0.45); }
  }

  /** Szene im Angriffsdrittel */
  *zone(act: Act, next: Act | undefined, idx: number): Go {
    const ice = this.ice, c = act.actor!;
    if (!ice.man(c)) return;
    const m = ice.man(c)!, half = this.half;
    const clear = !!act.clear;
    // Scheibe erst zum Handelnden: der Anspielpunkt passt zu dem, was er gleich macht
    const get = function* (this: Director, x: [number, number], y: [number, number], want = 24): Go {
      if (ice.holder !== c) yield* this.pass(c, this.spot(c, ice.puck, x, y, want));
      this.press(act.opp, c);
    }.bind(this);
    const rng = (h: number, a: number, b: number): [number, number] => (h < 0 ? [NETY - b, NETY - a] : [NETY + a, NETY + b]);
    if (act.art === 'ecke') {
      if (ice.holder !== c) {
        // Scheibe tief gespielt, unser Mann holt sie aus der Ecke
        this.say(this.voice.scene(act));
        yield* this.chase(c, [this.span(181, 188), this.y(half, this.span(23, 31))], act.opp, 80);
      } else { this.press(act.opp, c); this.say(this.voice.scene(act)); yield* this.skate(c, [[this.span(178, 186), this.y(half, this.span(24, 31))]], 25); }
      this.press(act.opp, c);
      yield* this.battle(c, act.opp, clear ? 0.5 : 1);
      const way = Math.floor(this.r * 3);
      if (way === 0) yield* this.skate(c, [[170, this.y(half, 32)], [160, this.y(half, 25)]], 22);
      else if (way === 1) yield* this.skate(c, [[194, this.y(half, 14)], [195.5, this.y(half, 2)], [192, this.y(-half, 14)]], 23);
      else yield* this.skate(c, [[179, this.y(half, 22)], [172, this.y(half, 17)]], 21);
      return;
    }
    if (act.art === 'kreisen') {
      if (m.slot >= 3 && ice.holder !== c) yield* get([132, 142], rng(half, 14, 30));
      else yield* get([158, 176], rng(half, 20, 33));
      this.say(this.voice.scene(act));
      const h = this.half, way = Math.floor(this.r * 4);
      if (way === 0) yield* this.skate(c, [[182, this.y(h, 30)], [194, this.y(h, 15)], [196, NETY], [191, this.y(-h, 16)], [180, this.y(-h, 22)]], 25);
      else if (way === 1) yield* this.skate(c, [[172, this.y(h, 34)], [155, this.y(h, 31)], [146, this.y(h, 17)], [153, this.y(h, 6)]], 24);
      else if (way === 2) yield* this.skate(c, [[180, this.y(h, 29)], [187, this.y(h, 20)], [178, this.y(h, 17)], [166, this.y(h, 24)]], 23);
      else yield* this.skate(c, [[156, this.y(h, 26)], [147, this.y(h, 8)], [150, this.y(-h, 12)], [160, this.y(-h, 22)]], 24);
      if (clear) ice.slow(act.opp, 0.8);
      return;
    }
    if (act.art === 'linie') {
      const dy = m.slot === 3 ? [16, 36] : m.slot === 4 ? [49, 69] : [30, 55];
      yield* get([130, 135], dy as [number, number], 34);
      this.say(this.voice.scene(act));
      const y = ice.pos(c)[1], seat = ice.home(c), to = clamp(y + (y < NETY ? 1 : -1) * (seat ? this.span(4, 8) : this.span(9, 20)), 13, 72);
      if (seat) { yield* this.skate(c, [[seat[0] - 3, to]], 15); if (clear) ice.slow(act.opp, 0.7); return; }
      yield* this.skate(c, [[this.span(131, 138), to]], clear ? 23 : 20);
      if (clear) { ice.slow(act.opp, 0.7); yield* this.skate(c, [[this.span(140, 147), to + (NETY - to) * 0.2]], 21); }
      return;
    }
    if (act.art === 'torraum') {
      const h = this.half;
      yield* get([166, 180], rng(h, 8, 22), 20);
      // hat er die Scheibe schon weiter draußen, fährt er erst vors Tor – der Satz passt sonst nicht zum Bild
      if (ice.pos(c)[0] < 160) yield* this.skate(c, [[166, this.y(h, 14)]], 25);
      this.say(this.voice.scene(act));
      yield* this.skate(c, [[this.span(173, 178), this.y(h, 11)], [this.span(178, 181), this.y(h, this.span(3, 7))]], clear ? 23 : 19, 5);
      if (!clear) yield* this.wait(0.2);
      else ice.slow(act.opp, 0.7);
      return;
    }
    // Pass in den Slot oder quer: der Handelnde spielt ihn, angenommen wird er vom nächsten Handelnden
    const deep = this.r < 0.4;
    yield* get(deep ? [176, 187] : [152, 170], rng(half, act.art === 'quer' ? 15 : 18, act.art === 'quer' ? 27 : 32));
    this.say(this.voice.scene(act));
    if (!clear) yield* this.skate(c, [[clamp(ice.pos(c)[0] + this.span(-6, 8), 146, 186), ice.pos(c)[1]]], 18);
    else ice.slow(act.opp, 0.6);
    if (next?.k === 'schuss') return; // der Schuss-Akt spielt den Pass auf den Schützen
    const want = this.needs(next), h = this.half;
    const to = want && want !== c ? want : this.pickFree(ice.att().filter((x) => x.slot < 3 && x.id !== c));
    if (!to) return;
    const far = (ice.man(to)?.slot ?? 0) >= 3;
    const box: [[number, number], [number, number]] = far ? [[132, 142], rng(-h, 4, 26)] : act.art === 'quer' ? [[156, 176], rng(-h, 10, 24)] : [[158, 172], [34, 51]];
    yield* this.pass(to, this.spot(to, ice.puck, box[0], box[1], 28));
    void idx;
  }

  *shot(act: Act, n: number, prev: Act | undefined, next: Act | undefined): Go {
    const ice = this.ice, S = act.actor!;
    if (!ice.man(S)) return;
    const s = ice.man(S)!, g = ice.goalie(), isD = s.slot >= 3;
    const passSc = prev?.k === 'szene' ? prev.art : undefined;
    if (act.rebound) {
      // Abpraller: der Schütze ist zuerst an der Scheibe
      const end = ice.t + 1.4;
      while (ice.t < end && dist(ice.pos(S), ice.puck) > 4.8) { ice.order(S, ice.puck, 29, true); yield; }
      ice.take(S);
      yield* this.wait(0.16);
    } else {
      const from = ice.puck, h = this.half;
      let x: [number, number], y: [number, number];
      if (isD && passSc !== 'slotpass') { x = [136, 150]; y = [24, 61]; }
      else if (passSc === 'linie') { x = [150, 168]; y = h < 0 ? [40, 66] : [19, 45]; }
      else if (passSc === 'quer') { x = [160, 177]; y = h < 0 ? [50, 66] : [19, 35]; }
      else if (passSc === 'slotpass') { x = [160, 176]; y = [33, 52]; }
      else if (passSc === 'torraum') { x = [170, 180]; y = [34, 51]; }
      else { x = [156, 174]; y = h < 0 ? [18, 40] : [45, 67]; }
      const at = this.spot(S, from, x, y, 26);
      this.shooter = { t: ice.t, i: ice.men.indexOf(s) };
      const direct = ice.holder !== S;
      if (direct) yield* this.pass(S, at, { patience: 1.7, close: 7 });
      else { this.press(undefined, S); if (prev?.art !== 'torraum') yield* this.skate(S, [at], 23, 6); }
      // Ausholen
      { const m = ice.man(S)!; ice.order(S, [m.x + clamp(m.vx, -14, 14) * 0.35 + 3, m.y + clamp(m.vy, -14, 14) * 0.35 + (NETY - m.y) * 0.06], 15, false, true); }
      this.say(this.voice.shot(n), true);
      yield* this.wait(direct ? 0.22 : 0.34);
    }
    if (!this.shooter) this.shooter = { t: ice.t, i: ice.men.indexOf(s) };
    if (act.rebound) this.say(this.voice.shot(n));
    const at = ice.puck, corner = this.r < 0.5 ? -1 : 1;
    const net: Pt = [190.6, NETY + corner * this.span(1.1, 1.9)];
    ice.free(S);
    const blocker = act.blocker ? ice.man(act.blocker) : undefined;
    if (act.result === 'geblockt') {
      const B = blocker ?? ice.man(this.guard(S))!;
      const p: Pt = [at[0] + (net[0] - at[0]) * 0.32, at[1] + (net[1] - at[1]) * 0.32];
      ice.order(B.id, p, 34);
      ice.shoot(p); while (ice.flying && dist(ice.puck, [B.x, B.y]) > 3.4) yield;
      this.say(this.voice.end(n), true);
      ice.free(B.id);
      ice.shoot(onIce([p[0] - this.span(4, 14), p[1] + corner * this.span(14, 26)], 2.4), 55, 1.7);
      yield* this.wait(0.9);
      return;
    }
    if (act.result === 'tor') {
      // Torhüter fährt in die falsche Ecke bzw. kommt zu spät
      if (g) ice.order(g.id, [186.2, NETY - corner * this.span(1.2, 3)], 15);
      ice.shoot(net);
      while (ice.flying) yield;
      this.goalAt = ice.t;
      this.say(this.voice.end(n), true);
      ice.over = true;
      ice.freeAll();
      yield* this.cheer(S);
      return;
    }
    if (act.result === 'gehalten') {
      if (g) ice.order(g.id, [185.6, NETY + (net[1] - NETY) * 1.6], 26);
      const stop: Pt = [184.6, NETY + (net[1] - NETY) * 1.8];
      ice.shoot(stop);
      while (ice.flying) yield;
      this.say(this.voice.end(n), true);
      if (next?.k === 'schuss' && next.rebound) {
        ice.shoot([this.span(174, 180), NETY + corner * this.span(4, 11)], 45, 1.7);
        if (g) ice.order(g.id, [185.8, stop[1]], 8);
        return;
      }
      // festgehalten: das Spiel läuft aus
      if (g) ice.free(g.id);
      ice.over = true;
      yield* this.wait(2.4);
      return;
    }
    // vorbei: hinter dem Tor an die Bande
    if (g) ice.order(g.id, [185.9, NETY + corner * 2], 18);
    ice.shoot([198.2, NETY + corner * this.span(6, 13)]);
    while (ice.flying) yield;
    this.say(this.voice.end(n), true);
    ice.shoot(onIce([this.span(180, 190), NETY + corner * this.span(24, 31)], 2.4), 60, 1.7);
    if (g) ice.free(g.id);
    yield* this.wait(1);
  }

  /** Jubel: der Torschütze dreht zur Bande ab, die Mitspieler kommen dazu, der Gegner rollt aus */
  *cheer(S: string): Go {
    const ice = this.ice, h = ice.pos(S)[1] < NETY ? -1 : 1, end = ice.t + 3.2;
    const spot = onIce([clamp(ice.pos(S)[0] - 8, 140, 172), this.y(h, 32)]);
    ice.order(S, spot, 21);
    const mates = ice.att().filter((m) => m.id !== S);
    mates.forEach((m, i) => {
      const w = (i / Math.max(1, mates.length - 1) - 0.5) * 2.5;
      ice.order(m.id, [spot[0] + Math.sin(w) * 9, spot[1] - h * Math.cos(w) * 8.5], 20 - i);
    });
    while (ice.t < end) yield;
  }
}

// ------------------------------------------------------------------ Anfangsbilder (Sicht des Angreifers)

const row = (...p: Pt[]) => p;
type Set0 = { att: Pt[]; def: Pt[]; puck: Pt };
function opening(a: Attack, up: number, cs: Slot | undefined, ls: Slot | undefined, r: (k: number) => number): Set0 {
  // up = −1: oben; Listen nach Platz (LW, C, RW, LD, RD, 6.)
  const f = (p: Pt): Pt => (up < 0 ? p : [p[0], 85 - p[1]]);
  const m = (xs: Pt[]): Pt[] => (up < 0 ? xs : [f(xs[2]), f(xs[1]), f(xs[0]), f(xs[4]), f(xs[3]), f(xs[5] ?? [100, 42])]);
  const j = (xs: Pt[]): Pt[] => xs.map(([x, y], i) => [x + (r(i + 3) - 0.5) * 6, y + (r(i + 13) - 0.5) * 6]);
  switch (a.start) {
    case 'forecheck':
      return { att: j(m(row([172, 26], [163, 45], [156, 66], [124, 27], [126, 58], [170, 50]))), def: j(m(row([148, 70], [158, 38], [147, 14], [181, 58], [186, 22]))), puck: f([186, 24]) };
    case 'konter':
      if (a.where === 'einstieg_abgefangen') return { att: j(m(row([86, 20], [78, 42], [88, 66], [62, 29], [60, 56], [80, 50]))), def: j(m(row([84, 66], [80, 32], [104, 22], [98, 56], [94, 34]))), puck: f([80, 34]) };
      return { att: j(m(row([57, 24], [30, 44], [55, 62], [33, 27], [28, 56], [40, 40]))), def: j(m(row([39, 64], [37, 47], [30, 19], [68, 58], [70, 26]))), puck: f([34, 20]) };
    case 'frei': {
      const x = 92 + r(1) * 16;
      return { att: j(row([88, 18], [82, 42], [88, 68], [62, 29], [62, 57], [80, 50])), def: j(row([116, 66], [118, 43], [114, 20], [140, 57], [140, 28])), puck: f([x, 13 + r(2) * 14]) };
    }
    case 'mitte':
      return { att: j(row([82, 17], [78, 42], [84, 68], [58, 29], [58, 57], [74, 50])), def: j(row([108, 66], [104, 43], [106, 20], [122, 57], [122, 28])), puck: [84, 42] };
    case 'bully': {
      const x = a.where === 'abwehr' ? 31 : a.where === 'angriff' ? 169 : 100, y = a.where === 'mitte' ? 42.5 : up < 0 ? 20.5 : 64.5;
      const L = (dx: number, dy: number): Pt => onIce([x + dx, y + dy]);
      const back = a.where === 'angriff' ? -36 : -18, deep = a.where === 'abwehr' ? -16 : back;
      return {
        att: [L(-5, -14), L(-4.6, 0), L(-5, 14), L(deep, a.where === 'mitte' ? -13 : -6), L(deep, a.where === 'mitte' ? 13 : a.where === 'angriff' ? 34 * -up : 16 * -up), L(-14, 0)],
        def: [L(5, 14), L(4.6, 0), L(5, -14), L(a.where === 'angriff' ? 14 : 18, 11), L(a.where === 'angriff' ? 13 : 18, -11)], puck: [x, y],
      };
    }
    case 'drittel':
      return { att: j(m(row([170, 20], [160, 42], [178, 52], [132, 24], [132, 60], [174, 44]))), def: j(m(row([148, 54], [167, 38], [148, 26], [180, 46], [176, 26]))), puck: f([170, 18]) };
    default: {
      // Aufbau: hinter bzw. neben dem eigenen Tor
      const w = cs !== undefined && cs < 3;
      return { att: j(m(row([44, 12], [36, 46], [48, 73], [12, 22], [15, 58], [60, 44]))), def: j(m(row([66, 58], [40, 30], [66, 26], [96, 57], [96, 28]))), puck: w ? f([44, 14]) : f([11, 21]) };
    }
  }
}

/** Ein Schuss (Eintrag `i` im Szenenprotokoll) als durchgehender Film */
export function makeFilm(scenes: SceneEntry[], i: number, cast: Cast[], voiceOf: (a: Attack) => Voice, seed: number, systems?: [System, System]): Film {
  const atk = attackOf(scenes, i), side = scenes[i].side;
  const slotOf = (id: string | undefined) => cast.find((c) => c.id === id)?.slot;
  const first = atk.acts[0];
  const holderId = atk.start === 'aufbau' ? first?.actor : atk.starter;
  const hs = slotOf(holderId), ls = slotOf(atk.loser);
  const r = (k: number) => rnd(seed, 500 + k);
  // Seite so, dass der erste Scheibenführer dort zu Hause ist
  const up = atk.start === 'forecheck' && ls !== undefined && ls !== 1 ? (ls === 4 || ls === 2 ? -1 : 1) : hs === 0 || hs === 3 ? -1 : hs === 2 || hs === 4 ? 1 : r(0) < 0.5 ? -1 : 1;
  const s0 = opening(atk, up, hs, ls, r);
  const empty = !cast.some((c) => c.goalie && c.side !== side);
  const men: Skater[] = cast.map((c) => {
    const att = c.side === side;
    const p: Pt = c.goalie ? (att ? [14, NETY] : [185, NETY]) : onIce((att ? s0.att : s0.def)[c.slot] ?? [100, 42]);
    return { ...c, att, x: p[0], y: p[1], vx: 0, vy: 0, tx: p[0], ty: p[1], hx: att ? 1 : -1, hy: 0, slowUntil: 0 } as Skater & { side: Side };
  });
  const ice = new Ice(men, seed, empty, systems ? { att: systems[side], def: systems[1 - side] } : null);
  ice.puck = s0.puck;
  const at = (id: string | undefined, p: Pt) => { const q = ice.man(id); if (q) { [q.x, q.y] = onIce(p); q.tx = q.x; q.ty = q.y; } };
  if (atk.start === 'aufbau' && holderId) { const q = ice.man(holderId); if (q && q.slot === 1) at(holderId, [20, 30]); ice.holder = holderId; if (q) ice.puck = [q.x + 4, q.y]; }
  else if (atk.start === 'forecheck' || atk.start === 'konter') {
    // der Gegner mit Scheibe: der genannte Verlierer oder der Nächste bei der Scheibe
    const v = ice.man(atk.loser) ?? ice.def().sort((x, y) => dist([x.x, x.y], s0.puck) - dist([y.x, y.y], s0.puck))[0];
    if (v) {
      const old: Pt = [v.x, v.y], sw = ice.def().find((x) => x !== v && dist([x.x, x.y], s0.puck) < 9);
      if (sw) at(sw.id, old);
      at(v.id, s0.puck); v.hx = -1; v.vx = -8;
      ice.holder = v.id;
      const w = ice.man(atk.starter);
      if (w) {
        const p: Pt = [s0.puck[0] - 17, s0.puck[1] + (s0.puck[1] < NETY ? 9 : -9)];
        const busy = ice.att().find((x) => x !== w && dist([x.x, x.y], p) < 9);
        if (busy) at(busy.id, [w.x, w.y]);
        at(w.id, p);
      }
    }
  } else if (atk.start === 'frei') {
    at(atk.starter, [s0.puck[0] - 17, s0.puck[1] + 5 * -up]); at(atk.loser, [s0.puck[0] + 19, s0.puck[1] + 4 * -up]);
  } else if (atk.start === 'bully') {
    const swap = (id: string | undefined) => { const q = ice.man(id); if (!q || q.slot === 1) return; const c = ice.men.find((x) => x.att === q.att && x.slot === 1 && !x.goalie); if (c) { const p: Pt = [c.x, c.y]; at(c.id, [q.x, q.y]); at(q.id, p); } };
    swap(atk.starter); swap(atk.loser);
    for (const q of ice.men) { const dx = ice.puck[0] - q.x, dy = ice.puck[1] - q.y, l = Math.hypot(dx, dy) || 1; q.hx = dx / l; q.hy = dy / l; }
  } else if (atk.start === 'mitte') {
    // beim Einwurf spielt ein anderer die Scheibe tief als der, der ihr nachjagt
    const F = ice.att().filter((m) => m.slot < 3 && (first.k === 'einwurf' ? m.id !== first.actor : m.id === first.actor));
    ice.holder = (F[0] ?? ice.att()[0]).id;
  } else ice.holder = first?.actor && ice.man(first.actor) ? first.actor : ice.att()[0]?.id ?? null;
  if (s0.puck[0] > 125.5) ice.inZone = true;

  if (atk.start === 'aufbau' || atk.start === 'mitte') ice.arrange();
  ice.separate(40);
  for (const m of men) { [m.x, m.y] = onIce([m.x, m.y]); m.tx = m.x; m.ty = m.y; }
  { const h = ice.man(ice.holder); if (h) ice.puck = [h.x + h.hx * 4 - h.hy * 1.3, h.y + h.hy * 4 + h.hx * 1.3]; }

  const d = new Director(ice, atk, voiceOf(atk));
  const frames: FilmFrame[] = [];
  const snap = () => {
    const p = new Float32Array(men.length * 4);
    men.forEach((m, k) => { const [x, y] = W(side, [m.x, m.y]); const q = side === 0 ? 1 : -1; p.set([x, y, m.hx * q, m.hy * q], k * 4); });
    frames.push({ p, puck: W(side, ice.puck), holder: men.findIndex((m) => m.id === ice.holder) });
  };
  snap();
  const every = Math.round(1 / DT / FPS), run = d.run();
  for (let n = 1; n < 60 * 45; n++) {
    if (run.next().done) break;
    ice.step();
    if (n % every === 0) snap();
  }
  return { side, players: cast.map(({ id, side: s, goalie }) => ({ id, side: s, goalie })), frames, lines: d.lines, shooter: d.shooter, goalAt: d.goalAt, seconds: (frames.length - 1) / FPS };
}
