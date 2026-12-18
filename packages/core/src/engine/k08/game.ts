/**
 * K-08: Spielablauf mit Spieluhr – Bully, Aufbau, neutrale Zone, freie Scheibe, Angriffsdrittel, Schuss,
 * Strafen, Momentum, Verlängerung 3 gegen 3, Penaltyschießen. Übernommen aus dem Prototyp `prototyp/k08/oz3.py` (Stand m10).
 * Zufall nur über `Rng`. Die Statistik (Spieler, Mannschaft, Reihen) und das Szenenprotokoll entstehen nebenbei
 * und wirken nicht auf den Ablauf.
 */
import { Rng, chancePositive, p29On } from '../../base/index.ts';
import { DUELS } from '../../config/duels.ts';
import { eff, effG, goalieHelp, levelF, parts } from './duel.ts';
import { C } from '../../config/engine.ts';
import {
  K08, K08_BO, K08_BO_FC, K08_COVER, K08_FOX_COUNTER, K08_HARD_PENS, K08_PEN_KINDS, K08_W,
} from '../../config/k08.ts';
import type { MatchInput, PlayerGameStats, Side } from '../../base/index.ts';
import { TK, drawDayForm, w, wg, type SK } from './team.ts';
import { possession, shot } from './play.ts';
import { Recorder } from './record.ts';
import { tankBreak, tankIce, tankTime, tankTimeout } from './tank.ts';
import { moodIce } from './mood.ts';
import { afterGoalAgainst, coaching, initRules, ruleTime } from './rules.ts';
import { ausgang, clutch, maxBy, rd, type Box, type Ctx } from './util.ts';
export type { Ctx } from './util.ts';

export type StateKind = 'faceoff' | 'loose' | 'breakout' | 'neutral' | 'oz';
/** Nächster Spielzustand: Art, Seite (Bully: verteidigendes Team, null = Mittelkreis), Startpunkte, Art des Eintritts */
export interface St { k: StateKind; s: Side | null; p: number; q?: 'controlled' | 'dump' | 'rush' | 'turnover' }
const st = (k: StateKind, s: Side | null, p = 0, q?: St['q']): St => ({ k, s, p, q });

/**
 * P-22 T-5 Spielstand-Effekt für eine Mannschaft mit `d` Toren Rückstand (negativ = Führung): Rückstand → Risiko (mehr in eigenen
 * Angriffsduellen, weniger in eigenen Abwehrduellen), klare Führung → Einsatz heraus (beides weniger). `trail`/`relax` = Stufen für den Ticker.
 */
export function scoreEffect(d: number): { off: number; def: number; trail: number; relax: number } {
  const trail = Math.min(K08.PUSH_MAX, Math.max(0, d));
  const relax = Math.max(0, -d - K08.LEAD_RELAX_FROM + 1);
  return { off: K08.TRAIL_OFF * trail - K08.LEAD_RELAX * relax, def: -K08.TRAIL_DEF * trail - K08.LEAD_RELAX_DEF * relax, trail, relax };
}

export class Game {
  rng: Rng;
  T: [TK, TK];
  clock = 0;
  g: [number, number] = [0, 0];
  s: [number, number] = [0, 0];
  last: string | null = null;
  lastShot: [number, number] = [0, 0];
  box: [Box[], Box[]] = [[], []];
  touch: [string[], string[]] = [[], []];
  mom = 0;
  delayed = 0;
  goalTimes: [number[], number[]] = [[], []];
  lastGoal: [number, number] = [-999, -999];
  onice: [string[], string[]] = [[], []];
  timeout: [boolean, boolean] = [false, false];
  /** P-22: Nummer der aktuellen Eis-Aufstellung (Tank) */
  iceSeq = 0;
  /** P-22: Duelle im Angriff, davon vom Zustand entschieden: [entschieden, alle] */
  stateDuels: [number, number] = [0, 0];
  pulled: [boolean, boolean] = [false, false];
  pens: [number, number] = [0, 0];
  /** P-12: steht gerade ein Psycho auf dem Eis (je Seite)? Gesetzt in `moodIce` */
  psychoOn: [boolean, boolean] = [false, false];
  ppg: [number, number] = [0, 0];
  ppo: [number, number] = [0, 0];
  shg: [number, number] = [0, 0];
  emptyNet: [number, number] = [0, 0];
  kind: 'REG' | 'OT' | 'SO' = 'REG';
  playoff: boolean;
  reb = false;
  rbOver = K08.RB_OVER;
  momZ: [number, Side | null, number] = [0, null, -999];
  /** Seite im Angriffsdrittel (für die Zeit im Angriffsdrittel) */
  zoneSide: Side | null = null;
  inOt = false;
  /** Ende des laufenden Abschnitts (`play`, Verlängerung) und Schlusssirene des Drittels (P-26 B5): danach zählt nichts mehr */
  end = K08.CLOCK;
  horn = false;
  ps = new Map<string, PlayerGameStats>();
  /** Duellschärfe */
  /** Duellschärfe: P-29 der eine Regler `DUELS.K`, sonst `K08.K` */
  readonly k = p29On() ? DUELS.K : K08.K;
  rec: Recorder;
  shootoutRes?: { attempts: { team: Side; shooterId: string; goalieId: string; scored: boolean }[]; score: [number, number] };

  constructor(readonly input: MatchInput) {
    this.rng = new Rng(input.seed);
    this.T = [new TK(0, input.home), new TK(1, input.away)];
    this.playoff = input.phase === 'playoff';
    for (const tm of this.T) {
      tm.form = this.rng.normal(0, K08.FORM_SD);
    }
    for (const tm of this.T) drawDayForm(tm, this.rng);
    for (const tm of this.T) {
      const ids = [...tm.all.map((p) => p.id), ...tm.input.plan.goalies];
      for (const id of ids) {
        if (this.ps.has(id)) continue;
        this.ps.set(id, {
          playerId: id, team: tm.side, goals: 0, assists: 0, shotsOnGoal: 0, shotAttempts: 0, shotsMissed: 0,
          shotsBlockedAgainst: 0, blocks: 0, hits: 0, giveaways: 0, takeaways: 0, faceoffsWon: 0, faceoffsLost: 0,
          pim: 0, plusMinus: 0, toi: 0, ppToi: 0, shToi: 0, xg: 0, shotsAgainst: 0, goalsAgainst: 0, saves: 0,
          xgaNominal: 0,
        });
      }
    }
    for (const tm of this.T) tm.rules = initRules(tm);
    this.rec = new Recorder(this, input.keepEvents ?? true);
  }

  shotsOnGoal(side: Side): number {
    let n = 0;
    for (const p of this.ps.values()) if (p.team === side) n += p.shotsOnGoal;
    return n;
  }

  // ------------------------------------------------------------------ Zeit, Zahlen

  /** Spieluhr weiterdrehen (Zeit dieser Szene); Momentum klingt ab, Strafen laufen */
  tick(side: Side, secs: number) {
    let dt = secs * K08.TSCALE * K08.TEMPO[this.T[side].tac.tempo];
    // Die Szene endet mit der Uhr – Zeit an der Sirene (Drittelende, Ende der Verlängerung) kappen (T-12 B5)
    const stop = this.inOt ? this.end : Math.min(this.end, (Math.floor(this.clock / K08.PERIOD_SECS) + 1) * K08.PERIOD_SECS);
    if (this.horn) dt = 0;
    else if (this.clock + dt >= stop) { dt = stop - this.clock; this.horn = true; }
    const per0 = Math.floor(this.clock / K08.PERIOD_SECS);
    this.rec.account(dt);
    tankTime(this, dt);
    ruleTime(this, dt);
    this.clock += dt;
    const m = Math.abs(this.mom);
    const tau = m < 50 ? K08.MOM_TAU_LOW : m < 80 ? K08.MOM_TAU_MID : K08.MOM_TAU_HIGH;
    this.mom *= Math.exp(-dt / tau);
    if (Math.floor(this.clock / K08.PERIOD_SECS) > per0) {
      this.mom *= K08.MOM_BREAK; // Drittelpause
      tankBreak(this);
      if (!this.inOt && per0 < 2) this.rec.periodBreak(per0 + 1);
    }
    for (const sd of [0, 1] as Side[]) {
      // nur die ersten zwei Strafen laufen, weitere warten
      for (const e of this.box[sd].slice(0, 2)) e.rem -= dt;
      const before = this.box[sd].length;
      const done = this.box[sd].filter((e) => e.rem <= 0);
      this.box[sd] = this.box[sd].filter((e) => e.rem > 0);
      for (const e of done) this.rec.penaltyEnd(sd, e.pid);
      if (before && !this.box[sd].length) this.momentum(sd, K08.MOM_KILL); // Unterzahl überstanden
    }
  }
  skaters(side: Side): number { return 5 - Math.min(2, this.box[side].length); }
  adv(side: Side): number { return this.skaters(side) - this.skaters((1 - side) as Side); }

  stat(pid: string, key: keyof PlayerGameStats, v = 1) {
    const d = this.ps.get(pid);
    if (d) (d[key] as number) += v;
  }

  momentum(side: Side, amount: number) {
    if (amount > 0 && this.adv(side) > 0) amount *= K08.MOM_PP;
    this.mom = Math.max(-100, Math.min(100, this.mom + (side === 0 ? amount : -amount)));
    this.momWatch();
  }
  /** Momentum-Wechsel in die Zonen 50/80 (für Ticker/Kommentar), mit 30 s Sperrzeit */
  momWatch() {
    if (!this.rec.keep) return;
    const m = Math.abs(this.mom);
    const z = m >= K08.MOM_ZONE_BIG ? K08.MOM_ZONE_BIG : m >= K08.MOM_ZONE_SMALL ? K08.MOM_ZONE_SMALL : 0;
    const sd: Side = this.mom > 0 ? 0 : 1;
    const [lz, ls, lt] = this.momZ;
    const cur: Side | null = z ? sd : null;
    if ((z !== lz || cur !== ls) && (z > lz || z === 0) && this.clock - lt > 30) {
      if (z) this.rec.proto('momentum', sd, { zone: z, wert: Math.round(this.mom) });
      this.momZ = [z, cur, this.clock];
    }
  }

  // ------------------------------------------------------------------ Trainer

  coachReact(i: Side, d: number) {
    const T = this.T[i];
    const per = this.clock / 1200;
    if (!K08.COACH_REACT) return;
    const want = d >= 1 && per >= (T.ctraits.has('taktikfuchs') ? 1 : 2);
    if (want && !T.adjusted) {
      T.adjusted = T.tac.forecheckIntensity; T.tac = { ...T.tac, forecheckIntensity: 'aggressive' };
      this.rec.coach(i, 'forecheck_aggressiv', 'rueckstand');
    } else if (!want && T.adjusted) {
      T.tac = { ...T.tac, forecheckIntensity: T.adjusted as typeof T.tac.forecheckIntensity }; T.adjusted = null;
      this.rec.coach(i, 'forecheck_zurueck', 'ausgleich_oder_fuehrung');
    }
    // Klare Führung: Tempo herausnehmen (T-14 2d)
    const slow = K08.LEAD_SLOW_FROM > 0 && -d >= K08.LEAD_SLOW_FROM;
    if (slow && !T.slowed) {
      T.slowed = T.tac.tempo; T.tac = { ...T.tac, tempo: 'slow' };
      this.rec.coach(i, 'tempo_langsam', 'fuehrung');
    } else if (!slow && T.slowed) {
      T.tac = { ...T.tac, tempo: T.slowed as typeof T.tac.tempo }; T.slowed = null;
      this.rec.coach(i, 'tempo_zurueck', 'fuehrung_kleiner');
    }
    if (T.ctraits.has('taktikfuchs') && Math.floor(per) > T.foxPer) {
      T.foxPer = Math.floor(per);
      const opp = this.T[1 - i];
      T.lineDz = T.lineDz.map((dz, k) => K08_FOX_COUNTER[opp.lineOz[k]] ?? dz);
      this.rec.coach(i, 'abwehrform', 'drittelpause_taktikfuchs', { neu: [...T.lineDz] });
    }
  }
  maybeTimeout(side: Side) {
    const m = side === 0 ? this.mom : -this.mom;
    const ga = this.goalTimes[1 - side];
    const quick = ga.length >= 2 && this.clock - ga[ga.length - 2] < K08.TO_WINDOW;
    if (!this.timeout[side] && m <= -K08.TO_AT && quick) {
      this.timeout[side] = true;
      this.rec.coach(side, 'auszeit', 'zwei_schnelle_gegentore', { momentum: Math.round(m) });
      this.mom *= K08.TO_RESET;
      tankTimeout(this, side);
    }
  }

  // ------------------------------------------------------------------ Strafen

  penalty(side: Side, secs: number, major: boolean, pid: string) {
    this.box[side].push({ rem: secs, major, pid });
    this.pens[side]++; this.ppo[1 - side]++;
    this.momentum((1 - side) as Side, K08.MOM_PEN);
  }
  /** Strafe für p (Seite side) nach einem verlorenen Zweikampf: Disziplin, Härte der Taktik. kind = Situation */
  penCheck(side: Side, p: SK, base: number, kind: string, attacking = false, victim?: SK): boolean {
    if (this.horn) return false; // nach der Sirene keine Strafe mehr (T-12 B5)
    if (this.box[side].some((e) => e.pid === p.id)) return false; // wer schon sitzt, ist an keiner Aktion beteiligt (B-21)
    const T = this.T[side];
    // P-12 Psycho: mehr Strafen, noch mehr, wenn auch beim Gegner ein Psycho auf dem Eis steht
    const psycho = p.traits.has('psycho');
    const disc = Math.max(K08.DISC_MIN, 1 + (140 - p.v.discipline) / 60) * (p.traits.has('hitzkopf') ? K08.HOTHEAD : 1)
      * (psycho ? K08.PSYCHO_PEN * (this.psychoOn[1 - side] ? K08.PSYCHO_DUEL : 1) : 1)
      // P-12 Provokateur: der Gegner lässt sich reizen (Hitzköpfe und Psychos besonders); er selbst fliegt gelegentlich mit
      * (victim?.traits.has('provokateur') ? K08.PROVO * (p.traits.has('hitzkopf') || psycho ? K08.PROVO_HOT : 1) : 1)
      * (p.traits.has('provokateur') ? K08.PROVO_SELF : 1)
      * (T.ctraits.has('disziplinfanatiker') ? K08.DISZ_COACH : T.atraits.has('disziplinfanatiker') ? 1 - (1 - K08.DISZ_COACH) * K08.DISZ_ASSIST : 1)
      // Disziplin des Cheftrainers (Staffwert 0–200, Bezug COACH_DISC_REF) senkt bzw. hebt die Strafwahrscheinlichkeit (T-12 B3)
      * (T.input.coach?.discipline !== undefined ? Math.exp(-K08.COACH_DISC_K * (T.input.coach.discipline - K08.COACH_DISC_REF) / 100) : 1);
    const tac = T.tac.physicality;
    const hard = K08.PEN_TACTIC[tac];
    const sh = (this.box[side].length ? K08.PEN_SH : 1) * (side === 1 ? K08.PEN_AWAY : 1);
    if (this.box[side].length >= 3 || this.rng.next() >= base * K08.PEN * disc * hard * sh) return false;
    const kinds = K08_PEN_KINDS[kind];
    const names = Object.keys(kinds);
    // Psycho: Check gegen Kopf und Nacken (immer 5 Minuten) häufiger, Bandencheck öfter als große Strafe
    const majorK = psycho ? K08.PSYCHO_MAJOR : 1;
    let art = this.rng.weighted(names, names.map((n) => kinds[n] * (tac === 'hard' && K08_HARD_PENS.has(n) ? K08.PEN_HARD_KINDS : 1) * (n === 'Check gegen Kopf und Nacken' ? majorK : 1)));
    let secs = 120, major = false;
    if (art === 'Hoher Stock' && this.rng.next() < K08.P_2P2) { secs = 240; art = 'Hoher Stock (2+2)'; }
    else if (art === 'Check gegen die Bande' && this.rng.next() < K08.P_MAJOR_BOARD * majorK) { secs = 300; major = true; art = 'Check gegen die Bande (5 Min)'; }
    else if (art === 'Check gegen Kopf und Nacken') { secs = 300; major = true; art = 'Check gegen Kopf und Nacken (5 Min)'; }
    this.penalty(side, secs, major, p.id);
    this.stat(p.id, 'pim', secs / 60);
    this.rec.penalty(side, p.id, art, secs / 60, victim?.id, attacking, kind);
    return true;
  }

  // ------------------------------------------------------------------ Reihen

  /** Reihen auf dem Eis: Wechsel nach Schichtlänge, Auswahl nach Eiszeitanteilen und Matchups des Matchplans */
  units(): [SK[], SK[]] {
    const T = this.T;
    for (const i of [0, 1] as Side[]) {
      const tm = T[i], opp = T[1 - i];
      if (this.clock >= tm.shiftEndF) {
        let li = this.rng.weighted([0, 1, 2, 3], tm.fs);
        const mu = tm.rules.matchupsOn ? (tm.input.plan.matchups ?? []).find((m) => m.unit === 'line' && m.vs === opp.curF && tm.fs[m.mine] > 0) : undefined;
        if (mu && this.rng.next() < this.muChance(i)) li = mu.mine;
        tm.curF = li;
        tm.shiftEndF = this.clock + K08.SHIFT_F * (K08.SHIFT_JITTER_MIN + K08.SHIFT_JITTER_SPAN * this.rng.next());
      }
      if (this.clock >= tm.shiftEndD) {
        let di = this.rng.weighted([0, 1, 2], tm.ds);
        const mu = tm.rules.matchupsOn ? (tm.input.plan.matchups ?? []).find((m) => m.unit === 'pair' && m.vs === opp.curF && m.mine < 3) : undefined;
        if (mu && this.rng.next() < this.muChance(i)) di = mu.mine;
        tm.curD = di;
        tm.shiftEndD = this.clock + K08.SHIFT_D * (K08.SHIFT_JITTER_MIN + K08.SHIFT_JITTER_SPAN * this.rng.next());
      }
      tm.oz = tm.lineOz[tm.curF]; tm.dz = tm.lineDz[tm.curF];
    }
    const out: [SK[], SK[]] = [[...T[0].lines[T[0].curF], ...T[0].pairs[T[0].curD]], [...T[1].lines[T[1].curF], ...T[1].pairs[T[1].curD]]];
    // Über- und Unterzahl: die Formation aus dem Matchplan bleibt eine Schicht auf dem Eis (nicht je Angriff neu)
    for (const i of [0, 1] as Side[]) {
      const tm = T[i], ad = this.adv(i);
      const kind = ad > 0 ? 'pp' : ad < 0 ? 'pk' : null;
      if (!kind) { tm.specKind = null; continue; }
      if (tm.specKind !== kind || this.clock >= tm.specEnd || !tm.specUnit) {
        tm.specUnit = kind === 'pp' ? tm.ppUnit(this.rng) : tm.pkUnit(this.rng);
        tm.specKind = kind;
        tm.specEnd = this.clock + K08.SHIFT_PP * (K08.SHIFT_JITTER_MIN + K08.SHIFT_JITTER_SPAN * this.rng.next());
      }
      out[i] = [...tm.specUnit];
    }
    const ice: [SK[], SK[]] = [[], []];
    for (const i of [0, 1] as Side[]) { const m = this.manned(i, out[i]); out[i] = m.slots; ice[i] = m.ice; }
    this.setIce(ice[0], ice[1]);
    return out;
  }
  /**
   * Besetzung nach der Lage (B-21): Wer auf der Strafbank sitzt, spielt nicht. Feldspieler = 5 − laufende Strafen (mindestens 3),
   * +1 bei gezogenem Torhüter; davon 2 Verteidiger, der Rest Stürmer (bei weniger Plätzen bleibt zuerst der Center).
   * Fehlt jemand, rückt der nächste freie Spieler aus den Reihen bzw. Paaren des Matchplans nach (aktuelle zuerst).
   * Die Szene kennt 3 Stürmer- und 2 Verteidigerplätze; sie verteilen sich auf die Spieler auf dem Eis (ein Spieler kann zwei Plätze
   * füllen). Der sechste Feldspieler steht auf dem Eis (Eiszeit, Plus/Minus, Tank), übernimmt aber keinen Platz: Die Wirkung der Zahl
   * liegt allein im Überzahl-Schub `PP_ADV`.
   */
  manned(i: Side, base: SK[]): { slots: SK[]; ice: SK[] } {
    const tm = this.T[i];
    const sitting = new Set(this.box[i].map((e) => e.pid));
    const nF = this.skaters(i) + (this.pulled[i] ? 1 : 0) - 2;
    const used = new Set<string>();
    const take = (list: SK[], k: number, acc: SK[]) => {
      for (const p of list) { if (acc.length >= k) break; if (p && !sitting.has(p.id) && !used.has(p.id)) { acc.push(p); used.add(p.id); } }
      return acc;
    };
    const fb = base.slice(0, 3), db = base.slice(3);
    const F = take([fb[1], fb[0], fb[2]], nF, []);
    const D = take(db, 2, []);
    take(tm.lines[tm.curF], nF, F); take(tm.lines.flat(), nF, F);
    take(tm.pairs[tm.curD], 2, D); take(tm.pairs.flat(), 2, D);
    // Notfall: in einer Gruppe sitzen alle – dann aus der anderen
    take(tm.lines.flat(), 2, D); take(tm.pairs.flat(), nF, F);
    const place = (slots: SK[], chosen: SK[]): SK[] => {
      const keep = slots.map((p) => (chosen.includes(p) ? p : null));
      const open = chosen.filter((p) => !keep.includes(p));
      return keep.map((p, k) => p ?? open.shift() ?? chosen[k % chosen.length]);
    };
    const sf = place(fb, F.slice(0, 3)), sd = place(db, D);
    // Reihenfolge auf dem Eis wie auf den Plätzen (Stürmer, ggf. der sechste Feldspieler, dann Verteidiger)
    return { slots: [...sf, ...sd], ice: [...new Set([...sf, ...F, ...sd])] };
  }
  setIce(a: SK[], b: SK[]) {
    const ids = (u: SK[]) => [...new Set(u.map((p) => p.id))];
    this.onice = [ids(a), ids(b)];
    moodIce(this, [a, b]);
    tankIce(this, [a, b]);
    this.rec.ice();
  }
  /** Einheiten aus Sicht des Angreifers a */
  unitsFor(a: Side): [SK[], SK[]] {
    const u = this.units();
    return a === 0 ? u : [u[1], u[0]];
  }
  phys(side: Side): number { return K08.PHYS_DUEL_TAC[this.T[side].tac.physicality]; }
  /** Chance, das gewünschte Matchup zu bekommen: Heim/Gast plus Matchup-Geschick des Trainerteams (`matchupSkill`, T-12 B3) */
  muChance(i: Side): number {
    return (i === 0 ? K08.MU_HOME : K08.MU_AWAY) + (this.T[i].input.coach?.matchupSkill ?? 0);
  }
  /** Heimvorteil aus Halle und Stimmung (Einheit der Zuschauerformel); ohne Angabe der Rückfall `C.HOME` (T-12 B17) */
  homeEdge(): number { return this.input.homeEdge ?? C.HOME; }
  duel(a: number, d: number, mod = 0): number { return this.k * (a - d) / 20 + this.rng.normal(0, 1) - mod; }

  // ------------------------------------------------------------------ Ablauf

  run() {
    this.kind = 'REG';
    this.rec.periodStart(1);
    this.play(K08.CLOCK);
    this.rec.periodEnd(3);
    if (this.g[0] === this.g[1]) {
      this.inOt = true;
      // Verlängerung nach dem Ligaformat (T-12 B7): Hauptrunde `regularOvertime`, Playoffs `playoffOvertime`
      const fmt = this.input.format;
      if (this.playoff) {
        // Playoffs: Drittel bis das erste Tor fällt (Standard 20 Minuten 5 gegen 5); ohne „bis entschieden“ nach einem Drittel Penaltyschießen
        const ot = fmt.playoffOvertime;
        this.kind = 'OT';
        this.otPeriods(ot.skaters, ot.minutes, ot.suddenDeathUntilDecided ? K08.OT_PERIODS_MAX : 1, Math.max(K08.CLOCK, this.clock));
        if (this.g[0] === this.g[1] && !ot.suddenDeathUntilDecided) this.shootout();
      } else {
        // Hauptrunde: eine Verlängerung (Standard 5 Minuten 3 gegen 3), danach Penaltyschießen; ohne Penaltyschießen weitere Abschnitte bis zum Tor
        const ot = fmt.regularOvertime;
        this.otPeriods(ot.skaters, ot.minutes, ot.shootout ? 1 : K08.OT_PERIODS_MAX, Math.max(K08.CLOCK, this.clock));
        if (this.g[0] === this.g[1] && ot.shootout) this.shootout();
      }
    }
  }

  /**
   * Abschnitte der Verlängerung, bis ein Tor fällt oder `count` Abschnitte gespielt sind. Höchstens 3 Feldspieler: 3 gegen 3
   * (`overtime3`), sonst volle Besetzung wie in der regulären Zeit (`play` mit Sudden Death); andere Besetzungen kennt die Engine nicht.
   */
  otPeriods(skaters: number, minutes: number, count: number, start: number) {
    let end = start;
    for (let per = 4; this.g[0] === this.g[1] && per < 4 + count; per++) {
      this.rec.periodStart(per, this.clock);
      if (skaters <= 3) this.overtime3(minutes);
      else { end += minutes * 60; this.play(end, true); }
      this.horn = false;
      this.rec.periodEnd(per);
    }
  }

  play(end: number, sudden = false) {
    let state: St = st('faceoff', null);
    this.end = end; this.horn = false;
    const g0 = this.g[0] + this.g[1];
    while (this.clock < end && !(sudden && this.g[0] + this.g[1] > g0)) {
      coaching(this, state.k === 'faceoff', state.k === 'oz' || state.k === 'neutral' ? state.s : null);
      for (const i of [0, 1] as Side[]) {
        // Torhüter ziehen bei Rückstand gegen Spielende (oder per Coaching-Regel)
        const d = this.g[1 - i] - this.g[i], rest = end - this.clock;
        const was = this.pulled[i];
        this.pulled[i] = (!sudden && ((d === 1 && rest < K08.PULL1) || (d >= 2 && d <= 3 && rest < K08.PULL2))) || this.T[i].rules.pull;
        if (this.pulled[i] !== was) this.rec.goaliePull(i, this.pulled[i], d);
      }
      for (const i of [0, 1] as Side[]) {
        const d = this.g[1 - i] - this.g[i];
        const ad = this.adv(i) + (this.pulled[i] ? 1 : 0) - (this.pulled[1 - i] ? 1 : 0);
        const pp = K08.PP_ADV * ad * (Math.abs(ad) === 2 ? K08.PP_2X : 1);
        const home = i === 0 ? K08.HOME_K * this.homeEdge() : 0;
        const Ti = this.T[i];
        // Moral, Aufholen, Leader, Motivator und Momentum wirken je Spieler über die Spielmoral (mood.ts), Müdigkeit über den Tank;
        // hier bleiben Überzahl, Heimvorteil und der Spielstand-Effekt (T-5)
        this.coachReact(i, d);
        this.maybeTimeout(i);
        const sc = scoreEffect(d);
        Ti.pushOff = pp + home + sc.off;
        Ti.pushDef = pp + home + sc.def;
        this.scoreStage(i, sc.trail, sc.relax);
      }
      this.rec.step(state);
      state = this.stepState(state);
      // nach der Sirene beginnt das nächste Drittel mit einem Bully an der Mittellinie
      if (this.horn) { this.horn = false; state = st('faceoff', null); }
    }
  }
  /** T-5: Wechsel der Spielstand-Stufe im Szenenprotokoll (nur keepEvents, für den Ticker); je Stufe einmal je Mannschaft */
  scoreStage(i: Side, trail: number, relax: number) {
    const T = this.T[i];
    if (trail > T.trailStage) { T.trailStage = trail; if (trail >= 2) this.rec.proto('spielstand', i, { art: 'risiko', tore: trail }); }
    if (relax > T.relaxStage) { T.relaxStage = relax; this.rec.proto('spielstand', i, { art: 'zurueck', tore: relax + K08.LEAD_RELAX_FROM - 1 }); }
  }
  stepState(s: St): St {
    switch (s.k) {
      case 'faceoff': return this.faceoff(s.s);
      case 'loose': return this.loose();
      case 'breakout': return this.breakout(s.s as Side);
      case 'neutral': return this.neutral(s.s as Side);
      case 'oz': return this.oz(s.s as Side, s.p);
    }
  }

  faceoff(zoneOf: Side | null): St {
    this.tick(0, K08.T_FACEOFF);
    const u = this.units();
    const c = [u[0][1], u[1][1]];
    const r = p29On() ? this.duel(eff(c[0], 'fo'), eff(c[1], 'fo'), -K08.HOME_FO)
      : this.duel(w(c[0], K08_W.FO), w(c[1], K08_W.FO), -K08.HOME_FO) + K08.FO_K * (c[0].v.faceoffs - c[1].v.faceoffs) / 20; // alt (vor P-29)
    const win: Side = r >= 0 ? 0 : 1;
    if (K08.AST_VIS) { this.touch[win] = [c[win].id]; this.touch[1 - win] = []; }
    this.rec.faceoff(win, c[win].id, c[1 - win].id, zoneOf);
    this.stat(c[win].id, 'faceoffsWon'); this.stat(c[1 - win].id, 'faceoffsLost');
    if (zoneOf === null) return st('neutral', win);
    return win === zoneOf ? st('breakout', win) : st('oz', win, 2, 'controlled');
  }

  loose(): St {
    this.tick(0, K08.T_LOOSE);
    const u = this.units();
    const a = this.rng.pick(u[0].slice(0, 3)), b = this.rng.pick(u[1].slice(0, 3));
    const kb = (p: SK) => (p.traits.has('kaempfer') ? K08.TB_KAEMPFER : 0);
    const r = p29On() ? this.duel(eff(a, 'loose') + kb(a), eff(b, 'loose') + kb(b), this.phys(1) - this.phys(0))
      : K08.WR_DUEL * (a.v.workRate - b.v.workRate) / 20 + this.duel(w(a, K08_W.LOOSE) + kb(a), w(b, K08_W.LOOSE) + kb(b), this.phys(1) - this.phys(0)); // alt (vor P-29)
    const lo: Side = r >= 0 ? 1 : 0;
    const winner = lo ? a : b, loser = lo ? b : a;
    if (K08.AST_VIS) { this.touch[(1 - lo) as Side] = [winner.id]; this.touch[lo] = []; }
    this.rec.proto('frei', (1 - lo) as Side, { actor: winner.id, opp: loser.id });
    if (this.penCheck(lo, loser, K08.PEN_LOOSE, 'frei', false, winner)) return st('faceoff', null);
    return st('neutral', r >= 0 ? 0 : 1);
  }

  /** Konter: schnellster Angreifer gegen den Spieler, der zurückarbeitet – verschiebt die Startpunkte */
  rush(att: Side, base: number): number {
    if (p29On()) {
      // P-29: schnellster Angreifer gegen den besten Rückwärtsspieler, beide nach ihrer Spalte; Vorsprung im Maßstab der Duelle
      const [ua, ub] = this.unitsFor(att);
      const fast = maxBy(ua.slice(0, 3), (p) => eff(p, 'rush.att'));
      const back = maxBy(ub, (p) => eff(p, 'rush.back'));
      const d = DUELS.PTS_PER_UNIT * this.k * (eff(fast, 'rush.att') - eff(back, 'rush.back')) / 20;
      if (this.rec.keep) this.rec.proto('konterduell', att, { actor: fast.id, opp: back.id, werte: { angriff: parts(fast, 'rush.att'), abwehr: parts(back, 'rush.back') } });
      return Math.max(0, base + Math.max(K08.RUSH_MIN, Math.min(K08.RUSH_MAX, d)));
    }
    if (!(K08.SK_RUSH || K08.WR_BACK)) return base;
    const [ua, ub] = this.unitsFor(att);
    const fast = ua.slice(0, 3).reduce((x, p) => (p.v.skating > x.v.skating ? p : x)); // alt (vor P-29)
    const back = ub.reduce((x, p) => (p.v.skating + p.v.workRate > x.v.skating + x.v.workRate ? p : x)); // alt (vor P-29)
    const d = K08.SK_RUSH * (fast.v.skating - back.v.skating) / 10 - K08.WR_BACK * (back.v.workRate - 140) / 10; // alt (vor P-29)
    return Math.max(0, base + Math.max(K08.RUSH_MIN, Math.min(K08.RUSH_MAX, d)));
  }

  breakout(a: Side): St {
    const b = (1 - a) as Side, A = this.T[a], B = this.T[b];
    this.tick(a, K08.T_BREAKOUT);
    const [ua, ub] = this.unitsFor(a);
    const [kind, wa] = K08_BO[A.tac.breakout];
    const P29 = p29On();
    // P-29: Träger und Gegenspieler nach ihrer Spalte (`bo.<Aufbau-Art>` gegen `bo.forecheck` bzw. `bo.boardsD`)
    const sitA = 'bo.' + A.tac.breakout, sitD = kind === 'W' ? 'bo.boardsD' : 'bo.forecheck';
    const carrier = P29 ? (kind === 'D' ? maxBy(ua.slice(3), (p) => eff(p, sitA)) : maxBy([ua[0], ua[2]], (p) => eff(p, sitA)))
      : kind === 'D' ? maxBy(ua.slice(3), (p) => w(p, wa)) : maxBy([ua[0], ua[2]], (p) => w(p, wa)); // alt (vor P-29)
    let checker: SK, wd: Record<string, number>;
    if (kind === 'W') { checker = ub[carrier.pos === 'LW' ? 3 : 4]; wd = K08_W.BOARDS_D; }
    else { checker = P29 ? maxBy(ub.slice(0, 3), (p) => eff(p, sitD)) : maxBy(ub.slice(0, 3), (p) => w(p, K08_W.FC)); wd = K08_W.FC; } // alt (vor P-29)
    const mod = K08_BO_FC[A.tac.breakout][B.tac.forecheck] + K08.FC_INT[B.tac.forecheckIntensity] + K08.TEMPO_RISK[A.tac.tempo]
      + (K08.TEMPO_FC[A.tac.tempo]?.[B.tac.forecheckIntensity] ?? 0) + (K08.BO_INT[A.tac.breakout]?.[B.tac.forecheckIntensity] ?? 0);
    const r = P29
      ? this.duel(eff(carrier, sitA) + goalieHelp(A, sitA), eff(checker, sitD), mod) + A.form + A.pushOff - B.form - B.pushDef
      : this.duel(w(carrier, wa), w(checker, wd), mod) + A.form + A.pushOff - B.form - B.pushDef // alt (vor P-29)
        - (wd === K08_W.FC ? K08.WR_DUEL * (checker.v.workRate - 140) / 20 : 0) + K08.GPP_BO * (A.g.puckPlaying - 130) / 40; // alt (vor P-29)
    this.rec.tstat(a, 'breakouts'); if (r >= 0) this.rec.tstat(a, 'breakoutsClean');
    this.rec.proto('aufbau', a, { art: A.tac.breakout, actor: carrier.id, opp: checker.id, r: rd(r), ausgang: ausgang(r),
      ...(P29 && this.rec.keep ? { werte: { angriff: parts(carrier, sitA), abwehr: parts(checker, sitD) } } : {}) });
    if (r >= 0 && this.penCheck(b, checker, 0.5, 'forecheck', false, carrier)) return st('faceoff', b);
    if (r >= K08.T_BIG && (A.tac.breakout === 'stretch' || B.tac.forecheckIntensity === 'aggressive')) {
      if (K08.AST_VIS) { this.touch[a] = [carrier.id]; this.touch[b] = []; }
      this.rec.event('breakout', a, {}, 'clean');
      this.rec.proto('konter', a, { starter: carrier.id, art: 'aufbau_ueberspielt' });
      return st('oz', a, this.rush(a, K08.RUSH_PTS), 'rush');
    }
    if (r >= 0 && this.pulled[b]) {
      // Scheibe aus der eigenen Zone – Schuss aufs leere Tor
      if (this.rng.next() < K08.EN_BO) {
        const sc = maxBy(ua.slice(0, 3), (p) => (P29 ? eff(p, 'ot.att') : w(p, K08_W.OT))); // alt (vor P-29)
        if (!this.horn) this.enShot(sc.id); // das Tor ins leere Tor ist ein Schuss aufs Tor (T-12 B6)
        this.score(a, sc.id, [carrier.id], this.onice[a], true);
        return st('faceoff', null);
      }
    }
    if (r >= 0) { this.touch[a] = [carrier.id]; this.touch[b] = []; this.rec.event('breakout', a, {}, 'clean'); return st('neutral', a); }
    if (K08.AST_VIS && r < K08.T_LOSE) { this.touch[b] = [checker.id]; this.touch[a] = []; }
    if (r >= K08.T_LOSE && K08.ICING && this.rng.next() < K08.ICING) {
      // Scheibe über alle Linien → Icing, außer der Angreifer gewinnt das Rennen
      const race = P29 ? maxBy(ub.slice(0, 3), (p) => eff(p, 'icing.att')) : maxBy(ub.slice(0, 3), (p) => p.v.skating); // alt (vor P-29)
      const dman = P29 ? maxBy(ua.slice(3), (p) => eff(p, 'icing.def')) : maxBy(ua.slice(3), (p) => p.v.skating); // alt (vor P-29)
      const gp = P29 ? 0 : K08.GPUCK * (A.g.puckPlaying - 130) / 40; // alt (vor P-29)
      // P-29: Icing-Rennen als Duell; Grundquote über die Lage `DUELS.ICING_RACE`, Puckspiel des Torhüters hilft dem Verteidiger
      const lost = P29 ? this.duel(eff(race, 'icing.att'), eff(dman, 'icing.def') + goalieHelp(A, 'icing.def'), DUELS.ICING_RACE) >= 0
        : this.rng.next() < K08.SK_ICING + K08.ICING_SKATE * (race.v.skating - dman.v.skating) - K08.ICING_GPUCK * gp; // alt (vor P-29)
      if (P29 && this.rec.keep) this.rec.proto('icingrennen', b, { actor: race.id, opp: dman.id, gewonnen: lost });
      if (lost) {
        if (K08.AST_VIS) { this.touch[b] = [race.id]; this.touch[a] = []; }
        this.rec.event('breakout', a, { giver: dman.id, taker: race.id }, 'turnover');
        return st('oz', b, 2, 'turnover');
      }
      this.rec.event('breakout', a, { player: dman.id }, 'icing');
      this.rec.proto('icing', a, { actor: dman.id });
      return st('faceoff', a);
    }
    if (r >= K08.T_LOSE) { this.rec.event('breakout', a, {}, 'chip'); return st('loose', null); }
    this.rec.event('breakout', a, { giver: carrier.id, taker: checker.id }, 'turnover');
    this.stat(carrier.id, 'giveaways'); this.stat(checker.id, 'takeaways');
    if (r >= K08.T_CLEAR) return st('oz', b, K08.BO_TURN_PTS, 'turnover');
    return st('oz', b, K08.BO_DEEP_PTS, 'turnover');
  }

  neutral(a: Side): St {
    const b = (1 - a) as Side, A = this.T[a], B = this.T[b];
    this.tick(a, K08.T_NEUTRAL);
    const [ua, ub] = this.unitsFor(a);
    const P29 = p29On();
    const carrier = P29 ? maxBy(ua.slice(0, 3), (p) => eff(p, 'nz.carry')) : maxBy(ua.slice(0, 3), (p) => w(p, K08_W.CARRY)); // alt (vor P-29)
    const trap = K08.TRAP[B.tac.forecheck] * Math.max(0, Math.min(K08.TRAP_MAX, (B.mfc - K08.TRAP_FROM) / K08.TRAP_SPAN));
    let stopper: SK, wd: Record<string, number>;
    if (trap > 0) { stopper = ub[B.tac.forecheck === 'leftWingLock' ? 0 : 1]; wd = K08_W.TRAP; }
    else { stopper = ub[K08_COVER[carrier.pos]]; wd = K08_W.GAP; }
    const sitStop = trap > 0 ? 'nz.trap' : 'nz.gap';
    // P-29 Pass-Einstieg (E2.6): bester Passgeber der Reihe gegen den Abfangenden (derselbe Stopper)
    const passer = P29 ? maxBy(ua.slice(0, 3), (p) => eff(p, 'nz.pass')) : carrier;
    let entry: string = A.tac.entry;
    if (entry === 'auto') {
      if (P29) {
        const carryAdv = eff(carrier, 'nz.carry') - eff(stopper, sitStop) - K08.ENTRY_TRAP * trap;
        const passAdv = eff(passer, 'nz.pass') - eff(stopper, 'nz.passD') - K08.ENTRY_TRAP * trap;
        entry = Math.max(carryAdv, passAdv) > K08.ENTRY_MIN ? (passAdv > carryAdv + DUELS.PASS_ENTRY_EDGE ? 'pass' : 'controlled') : 'dump';
      } else entry = w(carrier, K08_W.CARRY) - w(stopper, wd) - K08.ENTRY_TRAP * trap > K08.ENTRY_MIN ? 'controlled' : 'dump'; // alt (vor P-29)
    }
    if (entry === 'controlled' || entry === 'pass') {
      const mod = trap + K08.GAP[B.tac.gap] + K08.TEMPO_RISK[A.tac.tempo] + (K08.NZ_INT[B.tac.forecheckIntensity] ?? 0);
      // P-29: Abseits als Duell gegen das eigene Niveau des Puckführers (T-14 E2.25); Grundquote und Tempo bleiben Lage
      const offside = P29 ? K08.OFFSIDE * 2 * chancePositive(-this.k * (eff(carrier, 'nz.offside') - levelF(carrier)) / 20, 1) * K08.TEMPO[A.tac.tempo] ** K08.OFFSIDE_TEMPO_EXP
        : K08.OFFSIDE * (1 + (140 - w(carrier, K08.OFFSIDE_W)) / 60) * K08.TEMPO[A.tac.tempo] ** K08.OFFSIDE_TEMPO_EXP; // alt (vor P-29)
      if (K08.OFFSIDE && this.rng.next() < offside) {
        this.rec.event('entry', a, { player: carrier.id }, 'offside');
        this.rec.proto('abseits', a, { actor: carrier.id });
        return st('faceoff', null);
      }
      const isPass = entry === 'pass';
      if (isPass) this.touch[a] = [...this.touch[a].slice(-1), passer.id];
      const r = !P29 ? this.duel(w(carrier, K08_W.CARRY), w(stopper, wd), mod) + A.form + A.pushOff - B.form - B.pushDef // alt (vor P-29)
        : this.duel(isPass ? eff(passer, 'nz.pass') : eff(carrier, 'nz.carry'), eff(stopper, isPass ? 'nz.passD' : sitStop), mod) + A.form + A.pushOff - B.form - B.pushDef;
      if (r >= K08.T_BIG && this.penCheck(b, stopper, K08.PEN_ENTRY, 'neutral', false, carrier)) return st('faceoff', null);
      this.rec.proto('einstieg', a, { actor: isPass ? passer.id : carrier.id, opp: stopper.id, r: rd(r), ausgang: ausgang(r), falle: trap > 0,
        ...(P29 && this.rec.keep ? { art: isPass ? 'pass' : 'tragen', werte: { angriff: isPass ? parts(passer, 'nz.pass') : parts(carrier, 'nz.carry'), abwehr: parts(stopper, isPass ? 'nz.passD' : sitStop) } } : {}) });
      this.rec.tstat(a, 'entriesControlled'); if (r >= 0) this.rec.tstat(a, 'entriesControlledSuccess');
      if (K08.AST_VIS && r >= K08.T_BIG) this.touch[a] = [...this.touch[a].slice(-1), carrier.id];
      if (K08.AST_VIS && r < K08.T_LOSE) { this.touch[b] = [stopper.id]; this.touch[a] = []; }
      if (r >= K08.T_BIG) { this.rec.event('entry', a, { player: carrier.id }, 'rush'); return st('oz', a, B.tac.gap === 'tight' ? K08.RUSH_PTS : K08.ENTRY_BIG_PTS, 'rush'); }
      if (r >= 0) { this.touch[a] = [...this.touch[a].slice(-1), carrier.id]; this.rec.event('entry', a, { player: carrier.id }, 'controlled'); return st('oz', a, K08.ENTRY_PTS, 'controlled'); }
      if (r >= K08.T_LOSE) return this.dump(a, ua, ub, K08.DUMP_AFTER_ENTRY);
      this.rec.event('entry', a, { giver: carrier.id, taker: stopper.id }, 'turnover');
      this.stat(carrier.id, 'giveaways'); this.stat(stopper.id, 'takeaways');
      if (r >= K08.T_CLEAR) return st('neutral', b);
      this.rec.proto('konter', b, { starter: stopper.id, art: 'einstieg_abgefangen' });
      return st('oz', b, this.rush(b, K08.COUNTER_PTS - 1), 'rush');
    }
    return this.dump(a, ua, ub, trap > 0 ? K08.TRAP_DUMP : 0);
  }

  dump(a: Side, ua: SK[], ub: SK[], mod: number): St {
    const b = (1 - a) as Side, A = this.T[a], B = this.T[b];
    const P29 = p29On();
    const chaser = P29 ? maxBy(ua.slice(0, 3), (p) => eff(p, 'nz.chase')) : maxBy(ua.slice(0, 3), (p) => w(p, K08_W.CHASE)); // alt (vor P-29)
    const ret = chaser.pos !== 'C' ? ub[chaser.pos === 'RW' ? 3 : 4]
      : P29 ? maxBy(ub.slice(3), (p) => eff(p, 'nz.retrieve')) : maxBy(ub.slice(3), (p) => w(p, K08_W.RETRIEVE)); // alt (vor P-29)
    const gp = P29 ? 0 : K08.GPUCK * (B.g.puckPlaying - 130) / 40; // alt (vor P-29): Torhüter stoppt Einwürfe; P-29 Hilfe-Modifikator
    mod += gp - K08.FC_INT[A.tac.forecheckIntensity] * K08.FC_INT_DUMP + this.phys(b) - this.phys(a);
    const r = (P29 ? this.duel(eff(chaser, 'nz.chase'), eff(ret, 'nz.retrieve') + goalieHelp(B, 'nz.retrieve'), mod)
      : this.duel(w(chaser, K08_W.CHASE), w(ret, K08_W.RETRIEVE), mod)) + A.form + A.pushOff - B.form - B.pushDef; // alt (vor P-29)
    if (r >= 0 && this.penCheck(b, ret, K08.PEN_DUMP_DEF, 'einwurf', false, chaser)) return st('faceoff', b);
    if (r < 0 && this.penCheck(a, chaser, K08.PEN_DUMP_ATT, 'einwurf_att', true, ret)) return st('faceoff', null);
    if (r >= 0) { this.touch[a] = [chaser.id]; this.touch[b] = []; }
    else if (K08.AST_VIS) { this.touch[b] = [ret.id]; this.touch[a] = []; }
    this.rec.proto('einwurf', a, { actor: chaser.id, opp: ret.id, r: rd(r), ausgang: ausgang(r),
      ...(P29 && this.rec.keep ? { werte: { angriff: parts(chaser, 'nz.chase'), abwehr: parts(ret, 'nz.retrieve') } } : {}) });
    this.rec.tstat(a, 'dumpIns'); if (r >= 0) this.rec.tstat(a, 'dumpInsRecovered');
    this.rec.event('entry', a, { player: chaser.id, opp: ret.id }, r >= 0 ? 'dumpRecovered' : 'dumpLost');
    return r >= 0 ? st('oz', a, K08.DUMP_PTS, 'dump') : st('breakout', b);
  }

  oz(a: Side, pts: number): St {
    const b = (1 - a) as Side, A = this.T[a], B = this.T[b];
    const [ua, ub] = this.unitsFor(a); // in Über-/Unterzahl schon die Formationen aus dem Matchplan
    const reb = this.reb; this.reb = false;
    const ctx: Ctx = {
      a, b, rebound: reb || (pts === K08.KEEP_PTS && this.last === 'save'), quiet: this.clock - this.lastShot[b],
      late: this.clock > K08.CLOCK - K08.LATE_SECONDS, close: Math.abs(this.g[0] - this.g[1]) <= 1, helpers: [...this.touch[a]],
    };
    this.touch[b] = [];
    const pp = this.adv(a) > 0;
    this.zoneSide = a;
    let res: string;
    if (ctx.rebound && K08.RB_DIRECT) {
      // Abpraller: direkter Nachschuss des Spielers vor dem Tor (keine neue Angriffsszene)
      if (K08.SCENE_CLOCK) this.tick(a, K08.T_REBOUND);
      res = shot(this, A, ua, B, ub, this.rbOver, ['torraum'], ctx);
    } else {
      res = possession(this, A, ua, B, ub, pts, ctx).res;
    }
    if (res === 'penalty') {
      // verzögerte Strafe: Angriff läuft weiter, bis der Gegner die Scheibe berührt
      A.pushOff += K08.PP_ADV;
      const cx: Ctx = { ...ctx, helpers: [...ctx.helpers], shooter: undefined };
      const r2 = possession(this, A, ua, B, ub, K08.DELAYED_PTS, cx).res;
      A.pushOff -= K08.PP_ADV;
      this.zoneSide = null;
      if (r2 === 'goal' || r2 === 'save') this.s[a]++;
      if (r2 === 'goal') {
        // Tor hebt die kleine Strafe auf (zählt nicht als Überzahltor)
        const bx = this.box[b];
        let delayedPen: Box | undefined;
        if (bx.length && !bx[bx.length - 1].major) { delayedPen = bx.pop(); this.pens[b]--; this.ppo[a]--; }
        this.score(a, cx.shooter!, cx.helpers, ua.map((p) => p.id), false, true);
        if (delayedPen) this.rec.penaltyEnd(b, delayedPen.pid);
        this.delayed++;
        return st('faceoff', null);
      }
      return st('faceoff', b);
    }
    this.zoneSide = null;
    if (res === 'penalty_att') return st('faceoff', null);
    this.last = res;
    if (res === 'goal' || res === 'save' || res === 'block' || res === 'miss') this.lastShot[b] = this.clock;
    if (K08.AST_VIS) {
      if ((res === 'save' || res === 'block' || res === 'miss') && ctx.shooter) this.touch[a] = [...ctx.helpers, ctx.shooter].slice(-3);
      else if (res === 'counter' && ctx.taker) { this.touch[b] = [ctx.taker]; this.touch[a] = []; }
      else if (res === 'lost' || res === 'counter') this.touch[a] = [];
    }
    if (res === 'goal' || res === 'save') this.s[a]++;
    if (res === 'goal') {
      this.score(a, ctx.shooter!, ctx.helpers, ua.map((p) => p.id));
      this.momentum(a, K08.MOM_GOAL + (this.clock - this.lastGoal[a] < K08.MOM_GOAL2_WINDOW ? K08.MOM_GOAL2 : 0));
      this.lastGoal[a] = this.clock; this.goalTimes[a].push(this.clock);
      if (pp) {
        // Überzahltor: die kleine Strafe mit der kürzesten Restzeit endet (bei 2+2 bleiben 2 Min), große laufen weiter
        this.ppg[a]++;
        const minors = this.box[b].slice(0, 2).filter((e) => !e.major);
        if (minors.length) {
          const e = minors.reduce((x, y) => (y.rem < x.rem ? y : x));
          if (e.rem > 120) e.rem = 120;
          else { this.box[b] = this.box[b].filter((x) => x !== e); this.rec.penaltyEnd(b, e.pid); }
        }
      }
      return st('faceoff', null);
    }
    if (res === 'save') {
      const x = this.rng.next(), rc = B.g.reboundControl - 135; // alt (vor P-29)
      // P-29 (E3): Abpraller als Duell Torhüter gegen die Schusskraft des Schützen im Maßstab der Torchance `DUELS.K_G` (T-14 E2.14); Grundquote REBOUND bleibt Lage
      const shooterSk = p29On() ? ua.find((p) => p.id === ctx.shooter) : undefined;
      const rbD = shooterSk ? DUELS.K_G * (effG(B.g, 'g.rebCtrl', '', false) - eff(shooterSk, 'shot.power')) / 20 : 0;
      const rb = p29On() ? K08.REBOUND * 2 * chancePositive(-rbD, 1) : K08.REBOUND * Math.max(K08.RB_MIN, 1 - K08.RB_CTRL * rc / 100);
      const danger = p29On() ? Math.max(K08.RB_DANGER_MIN, Math.min(K08.RB_DANGER_MAX, -DUELS.PTS_PER_UNIT * rbD))
        : Math.max(K08.RB_DANGER_MIN, Math.min(K08.RB_DANGER_MAX, -K08.RB_DANGER * rc / 20));
      if (x < rb) { this.reb = true; this.rbOver = K08.RB_OVER + danger; return st('oz', a, K08.KEEP_PTS + danger, 'controlled'); }
      if (x < rb + K08.FREEZE) { this.rec.proto('festgehalten', b, { goalie: B.goalieId }); return st('faceoff', b); }
      return st('breakout', b);
    }
    if ((res === 'block' || res === 'miss' || res === 'lost') && K08.PUCK_STOP && this.rng.next() < K08.PUCK_STOP) {
      this.rec.proto('unterbrechung', a, {});
      return st('faceoff', b);
    }
    if (res === 'block' || res === 'miss') return this.rng.next() < K08.KEEP ? st('oz', a, K08.KEEP_MISS_PTS, 'controlled') : st('breakout', b);
    if (res === 'counter' && this.pulled[a] && this.rng.next() < K08.EN_CNT) {
      const sc = this.rng.pick(ub.slice(0, 3)), as = this.rng.pick(ub);
      if (!this.horn) this.enShot(sc.id); // T-12 B6
      this.score(b, sc.id, [as.id], ub.map((p) => p.id), true);
      return st('faceoff', null);
    }
    if (res === 'counter') {
      this.rec.proto('konter', b, { starter: ctx.taker, art: 'angriffsdrittel' });
      return st('oz', b, this.rush(b, K08.COUNTER_PTS), 'rush');
    }
    return st('breakout', b);
  }

  // ------------------------------------------------------------------ Tor

  /** T-12 B6: Schuss ins leere Tor ohne Torhüter-Duell (Aufbau, Konter) als Schuss aufs Tor des Schützen zählen */
  enShot(id: string) { this.stat(id, 'shotAttempts'); this.stat(id, 'shotsOnGoal'); this.stat(id, 'xg', 1); }

  /** Tor zählen: Torschütze und bis zu zwei Vorlagen (die letzten erfolgreichen Spieler vor dem Schuss) */
  score(side: Side, scorer: string, helpers: string[], onice: string[], emptyNetShot = false, delayedPenalty = false) {
    if (this.horn) return; // nach der Sirene zählt kein Tor (T-12 B5)
    this.g[side]++;
    const en = this.pulled[1 - side] || emptyNetShot;
    if (en) this.emptyNet[side]++;
    this.stat(scorer, 'goals');
    const adv = delayedPenalty ? 0 : this.adv(side);
    if (adv < 0) this.shg[side]++;
    if (this.adv(side) <= 0 || delayedPenalty) {
      // Plus/Minus: nicht für Überzahltore
      for (const pid of this.onice[side]) this.stat(pid, 'plusMinus', 1);
      for (const pid of this.onice[1 - side]) this.stat(pid, 'plusMinus', -1);
    }
    const seen: string[] = [];
    for (const h of [...helpers].reverse()) {
      if (h !== scorer && !seen.includes(h)) seen.push(h);
      if (seen.length === 2) break;
    }
    const ast: string[] = [];
    seen.forEach((h, k) => {
      if (this.rng.next() < (k === 0 ? K08.AST1 : K08.AST2)) { this.stat(h, 'assists'); ast.push(h); }
    });
    this.rec.goal(side, scorer, ast, adv > 0 ? 'PP' : adv < 0 ? 'SH' : 'EV', en);
    afterGoalAgainst(this, (1 - side) as Side, en);
  }

  // ------------------------------------------------------------------ Verlängerung 3 gegen 3

  otUnit(side: Side): SK[] {
    const T = this.T[side];
    const F = T.lines.flat(), D = T.pairs.flat();
    const P29 = p29On();
    const key = (p: SK) => (P29 ? eff(p, 'ot.att') : w(p, K08_W.OT)); // alt (vor P-29)
    const keyD = (p: SK) => (P29 ? eff(p, 'ot.def') : w(p, K08_W.OT)); // alt (vor P-29)
    if (this.rng.next() < K08.OT_TOP) {
      const fs = [...F].sort((x, y) => key(x) - key(y));
      return [...fs.slice(-2), maxBy(D, keyD)];
    }
    const f1 = this.rng.pick(F);
    const f2 = this.rng.pick(F.filter((p) => p !== f1));
    return [f1, f2, this.rng.pick(D)];
  }

  overtime3(minutes: number) {
    this.box = [[], []];
    const end = this.clock + minutes * 60;
    this.end = end; this.horn = false;
    let side: Side = this.rng.next() < 0.5 ? 0 : 1;
    while (this.clock < end) {
      const a = side, b = (1 - side) as Side, A = this.T[a], B = this.T[b];
      const ua = this.otUnit(a), ub = this.otUnit(b);
      this.onice = a === 0 ? [ua.map((p) => p.id), ub.map((p) => p.id)] : [ub.map((p) => p.id), ua.map((p) => p.id)];
      const bySide: [SK[], SK[]] = a === 0 ? [ua, ub] : [ub, ua];
      moodIce(this, bySide);
      tankIce(this, bySide);
      this.rec.ice();
      // der letzte Zug endet mit der Uhr, danach zählt kein Schuss mehr (T-12 B5)
      const dt = Math.min(K08.T_OT, end - this.clock);
      if (this.clock + dt >= end) this.horn = true;
      this.rec.accountOt(dt);
      tankTime(this, dt);
      this.clock += dt;
      const P29 = p29On();
      const otA = (p: SK) => (P29 ? eff(p, 'ot.att') : w(p, K08_W.OT)), otD = (p: SK) => (P29 ? eff(p, 'ot.def') : w(p, K08_W.OT_D)); // alt (vor P-29)
      const att = maxBy(ua, (p) => otA(p) + this.rng.normal(0, K08.OT_PICK_NOISE));
      const de = this.rng.pick(ub);
      const r = this.duel(otA(att) + K08.OT_CLUTCH * clutch(att), otD(de) + K08.OT_CLUTCH * clutch(de))
        + A.form - B.form;
      let over: number;
      if (r >= K08.T_BIG) over = K08.OT_BIG;
      else if (r >= K08.OT_SHOT_FROM) over = K08.OT_WIN;
      else if (r <= K08.T_CLEAR * K08.OT_CLEAR) { side = b; continue; }
      else { side = this.rng.next() < 0.5 ? b : a; continue; }
      const ctx: Ctx = { a, b, rebound: false, quiet: 0, late: false, close: false, helpers: [att.id] };
      this.rec.step({ k: 'oz', s: a, p: 0, q: 'rush' });
      const res = shot(this, A, [...ua, ua[0], ua[1]], B, [...ub, ub[0], ub[1]], over, ['quer'], ctx);
      if (res === 'goal' || res === 'save') this.s[a]++;
      if (res === 'goal') {
        this.kind = 'OT';
        const other = ua.filter((p) => p !== att).slice(0, 1).map((p) => p.id);
        this.score(a, ctx.shooter!, [att.id, ...other], ua.map((p) => p.id));
        return;
      }
      side = this.rng.next() < K08.OT_SWITCH ? b : a;
    }
  }

  // ------------------------------------------------------------------ Penaltyschießen

  shootout() {
    this.kind = 'SO';
    const sc: [number, number] = [0, 0];
    const attempts: { team: Side; shooterId: string; goalieId: string; scored: boolean }[] = [];
    const P29 = p29On();
    const val = (p: SK) => (P29 ? eff(p, 'so') : w(p, K08_W.SO)) + K08.OT_CLUTCH * clutch(p); // alt (vor P-29)
    // erst die Schützen aus dem Matchplan, dann die übrigen nach Stärke
    const shooters = this.T.map((T) => {
      const all = T.all.filter((p, i, arr) => arr.indexOf(p) === i);
      const by = new Map(all.map((p) => [p.id, p]));
      const first = (T.input.plan.shootout ?? []).map((id) => by.get(id)).filter((p): p is SK => !!p);
      const rest = all.filter((p) => !first.includes(p)).sort((x, y) => val(y) - val(x));
      return [...first, ...rest];
    });
    this.rec.shootoutStart();
    const attempt = (side: Side, k: number): number => {
      const list = shooters[side];
      const p = list[k % list.length];
      const G = this.T[1 - side];
      // P-29: Torhüter nach seiner Spalte `g.so` (Nervenstärke wirkt immer), Torchance im Maßstab `DUELS.K_G`
      const gv = P29 ? effG(G.g, 'g.so', '', true) : wg(G.g, K08.SO_GOALIE_W); // alt (vor P-29)
      const hit = this.rng.next() < K08.SO_BASE * Math.exp((P29 ? DUELS.K_G : K08.K_SO) * (val(p) - gv) / 20);
      sc[side] += hit ? 1 : 0;
      attempts.push({ team: side, shooterId: p.id, goalieId: G.goalieId, scored: hit });
      this.rec.shootoutAttempt(side, p.id, G.goalieId, hit, k + 1, [...sc]);
      return hit ? 1 : 0;
    };
    for (let k = 0; k < 3; k++) for (const s of [0, 1] as Side[]) attempt(s, k);
    let k = 3;
    while (sc[0] === sc[1] && k < 60) { attempt(0, k); attempt(1, k); k++; }
    if (sc[0] === sc[1]) sc[this.rng.next() < 0.5 ? 0 : 1]++;
    const win: Side = sc[0] > sc[1] ? 0 : 1;
    this.g[win]++;
    this.shootoutRes = { attempts, score: sc };
    this.rec.shootoutEnd(win, sc);
  }
}

