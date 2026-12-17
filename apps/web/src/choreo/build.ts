/**
 * Spielzüge der Zeitlupe (K-08, Matthias 07.12.2026): Die Engine liefert je Szene Art, Akteur, Gegenspieler und Ausgang;
 * die Bewegung auf der Eisfläche kommt aus dem Spielzug-Katalog (`catalog.ts`) – reine Darstellung, ohne Wirkung aufs Spiel.
 *
 * Regeln:
 *  - Die Scheibe ist immer bei einem Spieler oder unterwegs (Pass, Schuss, Abpraller); niemand holt eine Scheibe, die ein anderer führt.
 *  - Jeder Spielzug bewegt die Rollen A (Akteur), G (Gegenspieler), M (Mitspieler/Anspielstation); alle übrigen Spieler stehen in ihrer
 *    Formation und verschieben sich mit der Scheibe.
 *  - Tempolimit: Ein Spieler läuft höchstens VMAX Einheiten je Sekunde; ein Takt wird bei weiten Wegen länger statt zu springen.
 *  - Übergänge: Gewählt wird die Variante (und ihre Spiegelung oben/unten), deren Anfang am besten zur aktuellen Lage passt.
 * Koordinaten im Katalog: Angriff nach rechts (Tor bei x = 189), y = 0 obere Bande; Seite 1 wird gespiegelt.
 */
import type { Side, SlowBeat } from '@ehm/core';
import { W, BLUE, type Pt } from '../rinkShow.ts';
import { CHOREO, type Key, type Variant } from './catalog.ts';

/** Höchsttempo eines Spielers auf der Eisfläche (Einheiten je echter Sekunde, Tempo Normal); Rink 200 × 85 */
export const VMAX = 42;
/** Kleinster Abstand zweier Mitspieler in einem Bild (Einheiten; Spielerpunkt hat Radius ≈ 1,6) */
const MIN_GAP = 3;

export interface ChoreoPlayer { id: string; side: Side; group: 'F' | 'D' | 'G' }
export interface ChoreoBeat {
  text: string;
  /** Fortsetzung des vorigen Satzes (kein neuer Satz in der Liste) */
  sub: boolean;
  ms: number;
  targets: Map<string, Pt>;
  puck: [Pt, Pt];
  carrier: string | null;
  flash?: 'goal';
  /** Schuss: die Scheibe ist schneller unterwegs als bei Pass oder Abpraller */
  shot?: boolean;
  /** Pass: Empfänger (die Scheibe fliegt zu seinem aktuellen Punkt) */
  to?: string;
}

type Role = 'A' | 'G' | 'M';
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const clampPt = ([x, y]: Pt): Pt => [Math.min(196, Math.max(4, x)), Math.min(82, Math.max(3, y))];

/** Takt-Längen (ms, Tempo Normal) je Satzart – Zeitlupe gesamt etwa 10 s (Matthias 07.12.2026) */
export const CHOREO_MS: Record<string, number> = { gewinn: 1800, szene: 1900, pass: 1200, schuss: 1000, nachschuss: 1200, ausgang: 2000, tor: 3000, zusatz: 1500 };

/** Ein Spielzug-Bauer für eine Zeitlupe */
export class Choreo {
  /** aktuelle Zielpunkte aller Spieler in Sicht des Angreifers (Angriff nach rechts) */
  private pos = new Map<string, Pt>();
  private puck: Pt;
  private carrier: string | null = null;
  readonly beats: ChoreoBeat[] = [];
  private n = 0;

  constructor(private a: Side, private players: ChoreoPlayer[], start: Map<string, Pt>, puck: Pt, private seed: number) {
    for (const p of players) this.pos.set(p.id, this.local(start.get(p.id) ?? [100, 42.5]));
    this.puck = this.local(puck);
  }

  /** Weltkoordinate → Sicht des Angreifers und zurück */
  private local(p: Pt): Pt { return W(this.a, p); }
  private world(p: Pt): Pt { return W(this.a, p); }
  private rnd(k: number) { const x = Math.sin((this.seed + this.n * 31 + k) * 12.9898) * 43758.5453; return x - Math.floor(x); }

  private group(id: string) { return this.players.find((p) => p.id === id); }
  /** Mitspieler des Angreifers in der Nähe (für die Rolle M, wenn die Engine keinen nennt) */
  private mate(of: string | undefined, not: string[], prefer: 'F' | 'D' | null, near: Pt): string | undefined {
    const c = this.players.filter((p) => p.side === this.a && p.group !== 'G' && p.id !== of && !not.includes(p.id));
    const score = (p: ChoreoPlayer) => dist(this.pos.get(p.id)!, near) + (prefer && p.group !== prefer ? 40 : 0);
    return c.sort((x, y) => score(x) - score(y))[0]?.id;
  }

  /** Variante wählen: passend zum Ausgang, Anfang nah an der aktuellen Lage, mit festem Zufall unter den besten */
  private pick(key: string, outcome: string | undefined, roles: Partial<Record<Role, string>>): { v: Variant; flip: boolean } | null {
    const all = CHOREO[key];
    if (!all?.length) return null;
    const o = outcome === 'klar_gewonnen' ? 'k' : outcome === 'gewonnen' ? 'g' : undefined;
    const list = all.filter((v) => !o || !v.o || v.o === o);
    const cands: { v: Variant; flip: boolean; cost: number }[] = [];
    for (const v of list.length ? list : all) for (const flip of [false, true]) {
      let cost = 0;
      const k0 = v.k[0];
      for (const r of ['A', 'G', 'M'] as Role[]) {
        const id = roles[r], p = k0[r];
        if (id && p && this.pos.has(id)) cost += dist(this.pos.get(id)!, this.fy(p, flip));
      }
      const pk = typeof k0.p === 'string' ? k0[k0.p] : k0.p;
      if (pk) cost += 0.6 * dist(this.puck, this.fy(pk, flip));
      cands.push({ v, flip, cost });
    }
    cands.sort((x, y) => x.cost - y.cost);
    const top = cands.slice(0, Math.min(4, cands.length));
    return top[Math.floor(this.rnd(7) * top.length)];
  }
  private fy([x, y]: Pt, flip: boolean): Pt { return flip ? [x, 85 - y] : [x, y]; }

  /** Spielzug aus dem Katalog abspielen; `text` beim ersten Schlüsselbild, danach Fortsetzungen */
  play(key: string, text: string, msBase: number, roles: Partial<Record<Role, string>>, outcome?: string): boolean {
    const ch = this.pick(key, outcome, roles);
    if (!ch) return false;
    const { v, flip } = ch;
    // Rollen, die der Spielzug braucht, die Engine aber nicht nennt: Mitspieler bzw. Gegenspieler in der Nähe
    roles = { ...roles };
    const uses = (r: Role) => v.k.some((k) => k[r] || k.p === r);
    const near = (roles.A && this.pos.get(roles.A)) || this.puck;
    if (uses('M') && !roles.M) roles.M = this.mate(roles.A, [roles.G ?? ''], null, near);
    if (uses('G') && !roles.G) roles.G = this.players.filter((p) => p.side !== this.a && p.group !== 'G')
      .sort((x, y) => dist(this.pos.get(x.id)!, near) - dist(this.pos.get(y.id)!, near))[0]?.id;
    const tw = v.k.reduce((s, k) => s + (k.w ?? 1), 0);
    v.k.forEach((k, i) => this.frame(i === 0 ? text : text, i > 0, msBase * (k.w ?? 1) / tw, roles, k, flip));
    this.n++;
    return true;
  }

  /** Ein Schlüsselbild: Rollen an ihre Punkte, Scheibe beim Halter oder frei, übrige in Formation; Tempolimit */
  private frame(text: string, sub: boolean, ms: number, roles: Partial<Record<Role, string>>, k: Key, flip: boolean, flash?: 'goal') {
    const next = new Map(this.pos);
    for (const r of ['A', 'G', 'M'] as Role[]) {
      const id = roles[r], p = k[r];
      if (id && p) next.set(id, clampPt(this.fy(p, flip)));
    }
    let carrier: string | null = null, puckTo: Pt, to: string | undefined;
    if (typeof k.p === 'string') {
      const holder = roles[k.p] ?? null;
      puckTo = holder ? next.get(holder)! : this.puck;
      // Wechsel des Halters = Pass: die Scheibe fliegt zum Empfänger
      if (holder && this.carrier && holder !== this.carrier && this.beats.length) to = holder;
      else carrier = holder;
    } else puckTo = clampPt(this.fy(k.p, flip));
    this.formation(next, puckTo, new Set(Object.values(roles).filter(Boolean) as string[]));
    this.push(text, sub, ms, next, puckTo, carrier, flash, to);
  }

  /** Takt anhängen; dauert so lange, wie die Rollen für ihren Weg brauchen (Tempolimit), höchstens +50 % (Puffer 1,35 für die Kurven der Laufwege) */
  private push(text: string, sub: boolean, ms: number, next: Map<string, Pt>, puckTo: Pt, carrier: string | null, flash?: 'goal', to?: string) {
    this.settle(next, puckTo, carrier, to);
    // erstes Bild der Zeitlupe: alle stehen sofort an ihren Plätzen (die Punkte blenden dort ein)
    if (!this.beats.length) { this.pos = new Map(next); this.puck = puckTo; }
    let need = 0;
    for (const [id, p] of next) {
      const q = this.pos.get(id);
      if (q && this.group(id)?.group !== 'G') need = Math.max(need, dist(q, p) / VMAX * 1000 * 1.35);
    }
    const dur = Math.min(ms * 1.5, Math.max(ms, need));
    const targets = new Map<string, Pt>();
    for (const [id, p] of next) targets.set(id, this.world(p));
    this.beats.push({ text, sub, ms: Math.round(dur), targets, puck: [this.world(this.puck), this.world(puckTo)], carrier, flash, to });
    this.pos = next; this.puck = puckTo; this.carrier = carrier ?? to ?? null;
  }

  /**
   * Regeln für jedes Bild eines Takts (reine Darstellung):
   *  - Abseits (B-20): Liegt die Scheibe den ganzen Takt vor der blauen Linie, steht kein Angreifer ohne Scheibe dahinter.
   *  - Eigener Platz (B-17): Zwei Spieler eines Teams stehen nie auf demselben Fleck – der ohne Scheibe weicht zur Seite aus.
   */
  private settle(next: Map<string, Pt>, puckTo: Pt, carrier: string | null, to?: string) {
    const keep = new Set([carrier, to, this.carrier].filter(Boolean) as string[]);
    // im ersten Takt steht die Scheibe sofort an ihrem Platz (siehe push), sonst zählt ihr Weg im Takt
    const from = this.beats.length ? this.puck : puckTo;
    if (Math.max(from[0], puckTo[0]) < BLUE) {
      for (const p of this.players) {
        const q = next.get(p.id);
        if (p.side === this.a && p.group !== 'G' && q && !keep.has(p.id) && q[0] > BLUE - 1) next.set(p.id, [BLUE - 1, q[1]]);
      }
    }
    for (let round = 0; round < 3; round++) {
      let moved = false;
      for (let i = 0; i < this.players.length; i++) {
        for (let j = i + 1; j < this.players.length; j++) {
          const a = this.players[i], b = this.players[j];
          if (a.side !== b.side || a.group === 'G' || b.group === 'G') continue;
          const pa = next.get(a.id), pb = next.get(b.id);
          if (!pa || !pb || dist(pa, pb) >= MIN_GAP) continue;
          // wer die Scheibe hat oder bekommt, bleibt stehen
          const [mv, fix] = keep.has(b.id) && !keep.has(a.id) ? [a, pb] : [b, pa];
          const q = next.get(mv.id)!;
          const dir = q[1] >= fix[1] ? 1 : -1;
          let np = clampPt([q[0], fix[1] + dir * MIN_GAP * 1.6]);
          // an der Bande geht es nicht weiter: dann zur anderen Seite
          if (dist(np, fix) < MIN_GAP) np = clampPt([q[0], fix[1] - dir * MIN_GAP * 1.6]);
          next.set(mv.id, np);
          moved = true;
        }
      }
      if (!moved) break;
    }
  }

  /**
   * Formation aller Spieler ohne Rolle: im Angriffsdrittel Verteidiger an der blauen Linie, Stürmer vor dem Tor, im hohen Slot
   * und auf der schwachen Seite; Abwehr deckt Tor und Punkte; in der neutralen Zone Laufwege bzw. Rückwärtsbewegung.
   * Zuordnung nach kürzestem Weg (kein Platztausch quer übers Eis).
   */
  private formation(next: Map<string, Pt>, puck: Pt, busy: Set<string>) {
    const [px, py] = puck;
    const s = py - 42.5;
    const zone = px >= 118;
    const attF: Pt[] = zone ? [[179, 42.5 + s * 0.25], [160, 42.5 + s * 0.45], [166, Math.min(66, Math.max(19, 85 - py))]]
      : [[Math.min(170, px + 14), 18], [Math.min(170, px + 12), 67], [px + 3, 42.5 + s * 0.3]];
    const attD: Pt[] = zone ? [[129, 15 + s * 0.3], [129, 70 + s * 0.3]] : [[Math.max(20, px - 24), 28], [Math.max(20, px - 24), 57]];
    const defD: Pt[] = zone ? [[180, 42.5 + s * 0.45], [173, 42.5 - s * 0.12]] : [[Math.min(176, px + 34), 31], [Math.min(176, px + 34), 54]];
    const defF: Pt[] = zone ? [[146, 21 + s * 0.35], [146, 64 + s * 0.35], [166, 42.5 + s * 0.3]]
      : [[Math.min(172, px + 8), 24], [Math.min(172, px + 10), 61], [Math.min(174, px + 16), 42.5]];
    const goalie = (side: Side): Pt => (side === this.a ? [12, 42.5] : [185.5, 42.5 + s * 0.12]);
    for (const side of [this.a, (1 - this.a) as Side]) {
      const mine = this.players.filter((p) => p.side === side);
      const F = side === this.a ? [...attF] : [...defF];
      const D = side === this.a ? [...attD] : [...defD];
      // Rollen belegen den nächsten Platz ihrer Gruppe
      for (const p of mine) {
        if (!busy.has(p.id) || p.group === 'G') continue;
        const slots = p.group === 'D' ? D : F;
        const at = next.get(p.id)!;
        let bi = -1, bd = Infinity;
        slots.forEach((q, i) => { const d = dist(q, at); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) slots.splice(bi, 1);
      }
      for (const grp of ['D', 'F'] as const) {
        const free = mine.filter((p) => !busy.has(p.id) && p.group === grp);
        const slots = [...(grp === 'D' ? D : F), ...(grp === 'D' ? F : D)];
        for (const p of free) {
          const at = this.pos.get(p.id) ?? [100, 42.5];
          let bi = -1, bd = Infinity;
          slots.forEach((q, i) => { const d = dist(q, at); if (d < bd) { bd = d; bi = i; } });
          if (bi < 0) continue;
          next.set(p.id, clampPt(slots[bi]));
          slots.splice(bi, 1);
        }
      }
      for (const p of mine) if (p.group === 'G' && !busy.has(p.id)) next.set(p.id, goalie(side));
    }
  }

  // ------------------------------------------------------------------ Bausteine ohne Katalog

  /** Pass vom aktuellen Scheibenführer zu `to`, der dabei an `spot` läuft (Anspiel, Annahme) */
  pass(text: string, from: string | null, to: string, spot: Pt, ms: number, sub = false) {
    const s = this.near(spot);
    const next = new Map(this.pos);
    const busy = new Set([to, ...(from ? [from] : [])]);
    // 1. Anspielstation löst sich, Scheibe unterwegs
    next.set(to, lerp(this.pos.get(to) ?? s, s, 0.7));
    this.formation(next, s, busy);
    this.push(text, sub, ms * 0.55, next, s, null, undefined, to);
    // 2. Annahme
    const n2 = new Map(this.pos);
    n2.set(to, s);
    this.formation(n2, s, busy);
    this.push(text, true, ms * 0.45, n2, s, to);
  }
  /** wer die Scheibe gerade führt */
  get holder(): string | null { return this.carrier; }
  /** Schütze fährt an seinen Platz (ohne Pass) */
  carry(text: string, who: string, spot: Pt, ms: number) {
    const s = this.near(spot);
    const next = new Map(this.pos);
    next.set(who, s);
    this.formation(next, s, new Set([who]));
    this.push(text, false, ms, next, s, who);
  }
  /** Spiegelung oben/unten wählen, die näher an der aktuellen Scheibe liegt */
  private near(p: Pt): Pt { const f: Pt = [p[0], 85 - p[1]]; return dist(f, this.puck) < dist(p, this.puck) ? f : p; }

  /** Schuss und Ausgang aus dem Katalog `ende.<ergebnis>` (Torhüter, Blocker, Abpraller) */
  shot(textShot: string, textEnd: string, shooter: string, goalie: string | undefined, blocker: string | undefined, result: string, msShot: number, msEnd: number, shotSub = false) {
    const at = this.pos.get(shooter) ?? [165, 42.5];
    const top = at[1] < 42.5;
    const net: Pt = [189.5, 40 + this.rnd(3) * 5];
    // Blocker geht in die Schussbahn
    const next = new Map(this.pos);
    const busy = new Set([shooter, ...(goalie ? [goalie] : []), ...(blocker ? [blocker] : [])]);
    if (blocker) next.set(blocker, lerp(at, net, 0.3 + this.rnd(4) * 0.1));
    if (goalie) next.set(goalie, [185.5, 42.5 + (at[1] - 42.5) * 0.15]);
    const end: Pt = result === 'tor' ? net : result === 'gehalten' ? [185.8, 42.5 + (at[1] - 42.5) * 0.15 + (this.rnd(5) - 0.5) * 4]
      : result === 'geblockt' ? next.get(blocker ?? '') ?? lerp(at, net, 0.35) : [195 + this.rnd(6) * 2, top ? 36 + this.rnd(8) * 4 : 45 + this.rnd(8) * 4];
    this.formation(next, at, busy);
    this.push(textShot, shotSub, msShot, next, end, null);
    this.beats[this.beats.length - 1].shot = true;
    // Ausgang aus dem Katalog: Torhüter-Bewegung, Scheibe danach, Jubel/Nachsetzen
    const key = `ende.${result}`;
    const ch = CHOREO[key]?.length ? CHOREO[key][Math.floor(this.rnd(9) * CHOREO[key].length)] : null;
    const flip = !top;
    const roles: Partial<Record<Role, string>> = { A: shooter, G: goalie, M: blocker };
    if (ch) {
      const tw = ch.k.reduce((s, k) => s + (k.w ?? 1), 0);
      const my = (dy: number) => (flip ? -dy : dy);
      ch.k.forEach((k, i) => {
        // Katalog-Punkte relativ: Schütze (A) zu seinem Platz, Torhüter (G) zur Torraummitte, Blocker (M) und Scheibe zum Endpunkt
        const n2 = new Map(this.pos);
        if (k.A) n2.set(shooter, clampPt([at[0] + k.A[0], at[1] + my(k.A[1])]));
        if (goalie && k.G) n2.set(goalie, clampPt([185.5 + k.G[0], 42.5 + my(k.G[1])]));
        if (blocker && k.M) n2.set(blocker, clampPt([end[0] + k.M[0], end[1] + my(k.M[1])]));
        let carrier: string | null = null, pTo: Pt;
        if (typeof k.p === 'string') { carrier = roles[k.p] ?? null; pTo = carrier ? n2.get(carrier)! : this.puck; }
        else pTo = clampPt([end[0] + k.p[0], end[1] + my(k.p[1])]);
        if (result === 'tor') {
          // Jubel: Mitspieler fahren zum Torschützen
          for (const p of this.players) if (p.side === this.a && p.group !== 'G' && p.id !== shooter) n2.set(p.id, lerp(this.pos.get(p.id)!, n2.get(shooter)!, 0.55 + 0.1 * i));
        } else this.formation(n2, pTo, busy);
        this.push(textEnd, i > 0, msEnd * (k.w ?? 1) / tw, n2, pTo, carrier, result === 'tor' ? 'goal' : undefined);
      });
    } else {
      this.push(textEnd, false, msEnd, new Map(this.pos), end, null, result === 'tor' ? 'goal' : undefined);
    }
    // Liegt die Scheibe danach frei, holt sie der Nächste (Torhüter hinter/am Tor, sonst ein Feldspieler) – nie bleibt sie allein liegen
    if (result !== 'tor' && !this.carrier) {
      const pk = this.puck;
      const byGoalie = pk[0] > 183 && Math.abs(pk[1] - 42.5) < 16;
      const who = this.players.filter((p) => p.id !== shooter && (byGoalie ? p.id === goalie : p.group !== 'G'))
        .sort((x, y) => dist(this.pos.get(x.id)!, pk) - dist(this.pos.get(y.id)!, pk))[0]?.id;
      if (who) {
        const n3 = new Map(this.pos);
        n3.set(who, clampPt([pk[0] - (byGoalie ? 0 : 1.5), pk[1]]));
        this.formation(n3, pk, new Set([shooter, who, ...(goalie ? [goalie] : [])]));
        this.push(textEnd, true, 700, n3, pk, who);
      }
    }
  }

  /** Ruhiger Takt (Zusatzsatz): alle bleiben, Scheibe bleibt */
  hold(text: string, ms: number) { this.push(text, false, ms, new Map(this.pos), this.puck, this.carrier); }

  /** aktueller Platz eines Spielers (Sicht des Angreifers) */
  at(id: string): Pt | undefined { return this.pos.get(id); }
}

/** Ablauf einer Zeitlupe aus den Sätzen des Erzählers */
export function choreograph(slow: SlowBeat[], a: Side, players: ChoreoPlayer[], start: Map<string, Pt>, puck: Pt, seed: number,
  shot: { shooter: string; spot: Pt; result: string }): ChoreoBeat[] {
  const c = new Choreo(a, players, start, puck, seed);
  const sbs = slow;
  for (let i = 0; i < sbs.length; i++) {
    const sb = sbs[i];
    const nextActor = sbs.slice(i + 1).find((x) => x.kind === 'szene' || x.kind === 'pass')?.actor ?? shot.shooter;
    if (sb.kind === 'gewinn') {
      const key = `start.${sb.scene ?? 'frei'}`;
      if (!c.play(key, sb.text, CHOREO_MS.gewinn, { A: sb.actor, G: sb.opp ?? nearestOpp(c, players, a, sb.actor), M: nextActor !== sb.actor ? nextActor : undefined }))
        c.hold(sb.text, CHOREO_MS.gewinn);
    } else if (sb.kind === 'szene') {
      const m = nextActor !== sb.actor ? nextActor : undefined;
      if (!c.play(`szene.${sb.scene}`, sb.text, CHOREO_MS.szene, { A: sb.actor, G: sb.opp, M: m }, sb.outcome)) c.hold(sb.text, CHOREO_MS.szene);
    } else if (sb.kind === 'pass') {
      c.pass(sb.text, sb.actor ?? null, shot.shooter, W(a, shot.spot), CHOREO_MS.pass);
    } else if (sb.kind === 'nachschuss') {
      // Abpraller: der Nachsetzende fährt vor das Tor (der Schuss-Satz folgt)
      c.carry(sb.text, sb.actor ?? shot.shooter, [181, 40], CHOREO_MS.nachschuss);
    } else if (sb.kind === 'schuss') {
      const res = sbs.slice(i + 1).find((x) => x.kind === 'ausgang');
      const shooter = sb.actor ?? shot.shooter;
      // ohne Pass und ohne Abpraller fährt der Schütze selbst an seinen Platz (Teil des Schuss-Satzes)
      const prev = sbs[i - 1]?.kind;
      let lead = false;
      if (prev !== 'pass' && prev !== 'nachschuss') {
        // Führt ein Mitspieler die Scheibe, spielt er sie dem Schützen zu (Doppelpass, wenn der Schütze sie vorher abgegeben hat)
        const h = c.holder;
        if (h && h !== shooter && players.find((p) => p.id === h)?.side === a) c.pass(sb.text, h, shooter, W(a, shot.spot), 900);
        else c.carry(sb.text, shooter, W(a, shot.spot), 700);
        lead = true;
      }
      const result = res?.scene ?? shot.result;
      c.shot(sb.text, res?.text ?? '', shooter, goalieOf(players, a), result === 'geblockt' ? sb.opp : undefined,
        result, CHOREO_MS.schuss, result === 'tor' ? CHOREO_MS.tor : CHOREO_MS.ausgang, lead);
      if (res) i = sbs.indexOf(res);
    } else if (sb.kind === 'zusatz') {
      c.hold(sb.text, CHOREO_MS.zusatz);
    }
  }
  return c.beats;
}

function goalieOf(players: ChoreoPlayer[], a: Side) { return players.find((p) => p.side !== a && p.group === 'G')?.id; }
function nearestOpp(c: Choreo, players: ChoreoPlayer[], a: Side, id: string | undefined) {
  const at = id ? c.at(id) : undefined;
  if (!at) return undefined;
  return players.filter((p) => p.side !== a && p.group !== 'G').sort((x, y) => dist(c.at(x.id)!, at) - dist(c.at(y.id)!, at))[0]?.id;
}
