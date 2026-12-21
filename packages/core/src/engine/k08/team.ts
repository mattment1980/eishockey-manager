/**
 * K-08: Mannschaft für ein Spiel – Spieler mit Werten (Form und Fitness eingerechnet), Reihen, Taktik, Special Teams.
 * Übernommen aus dem Prototyp (`oz2.Team`, `oz3._init3`).
 */
import type { Player, Tactics } from '@ehm/schema';
import type { Rng } from '../../base/index.ts';
import { blankState, fitnessDemand, goalieShift, positionFit, stateFactor, stateOf, tempoOf, toDisplay1 } from '../../base/index.ts';
import { eff } from './duel.ts';
import { teamStrength } from '../../lineup/index.ts';
import { K08, K08_ATTR } from '../../config/k08.ts';
import { MOOD, STATE, TANK } from '../../config/playerState.ts';
import type { MatchInput, Side, TeamInput } from '../../base/index.ts';
import type { RuleTeam } from './rules.ts';
import { moodInit } from './mood.ts';

export type Pos = 'LW' | 'C' | 'RW' | 'LD' | 'RD';
/**
 * Feldspieler im Spiel: Werte `v` (0–200) = Fähigkeiten `raw` × Zustand × Positionsfaktor `pf`, Schnitt der 15 Spielwerte `m` (für EDGE).
 * P-22 Tank: `fit0` Fitness vor dem Spiel, `perm` bleibender und `temp` erholbarer Verbrauch; Tankstand = fit0 − perm − temp.
 */
export interface SK {
  id: string; pos: Pos; hand: string; v: Record<string, number>; m: number; traits: Set<string>; formv: number; moralev: number;
  /** Nervenstärke aus den Grundeigenschaften (P-12, 1–200): wie stark ihn ein Psycho des Gegners einschüchtert */
  composure: number;
  raw: Record<string, number>; pf: number; fit0: number; perm: number; temp: number;
  /** zuletzt angewandter Zustandsfaktor (NaN = noch keiner), Tankstand dabei, Verbrauchsfaktor der Ausdauer */
  f: number; fitAt: number; drain: number;
  /** P-22 Spielmoral (aktuell) und Spielmoral bei der letzten Berechnung der Werte */
  gm: number; mAt: number;
  /** P-22 Spielmoral: feste Verschiebung der Schwellen (Charakterzüge, Motivator) und ob er Mitspieler stützt (Leader, Kapitän); gesetzt in `moodInit` */
  shift: number; lead: boolean;
  /** P-22: Zustandsfaktor ohne Position (1 = neutral), für die Frage, ob der Zustand ein Duell entschieden hat */
  sf: number;
  /** Nummer der Eis-Aufstellung, in der der Spieler zuletzt auf dem Eis stand (`Game.iceSeq`) */
  onAt: number;
  /** Anspruch des Spiels an die Fitness (E3.38, Fitnesspunkte über dem festen Bezug) */
  dem: number;
  /** E3.39: Zuschlag des Zustands in Punkten auf jeden Spielwert (0, wenn der Zustand als Faktor wirkt) */
  add: number;
}
export type GV = Record<string, number>;

/** Zustand eines Spielers über den gemeinsamen Helfer (fehlt er ganz: Fitness top, Form und Moral 50) */
const conditionOf = (p: Player) => (p.condition ? stateOf(p.condition) : blankState());

/** Verbrauchsfaktor aus der Ausdauer (P-22 Tank): exp(−STAMINA_K × (Ausdauer − 135) / 20) */
export const drainFactor = (stamina: number): number => Math.exp(-TANK.STAMINA_K * (stamina - 135) / 20);

/**
 * Anspruch eines Spiels an die Fitness (E3.38): aus dem Tempo der aufgestellten Feldspieler beider Mannschaften; 0, wenn aus
 * (dann bleibt die Eingabe unverändert)
 */
export function gameDemand(input: Pick<MatchInput, 'home' | 'away'>): number {
  const dressed = (t: TeamInput) => {
    const by = new Map(t.players.map((p) => [p.id, p]));
    return [...t.plan.forwardLines.flat(), ...t.plan.defensePairs.flat()].map((id) => by.get(id)).filter((p): p is Player => !!p);
  };
  return fitnessDemand(tempoOf([...dressed(input.home), ...dressed(input.away)]));
}

/** Tankstand eines Feldspielers (Fitness im Spiel), nie unter 0 (T-12 B9) */
export const tankOf = (p: SK): number => Math.max(0, p.fit0 - p.perm - p.temp);
/** Tankstand des Torhüters: Fitness vor dem Spiel − Verbrauch je Schuss, Untergrenze 0 wie bei Feldspielern (O-71) */
export const goalieTankOf = (tm: TK): number => Math.max(0, tm.gCond.fitness - tm.gPerm);

/** Spielwerte eines Feldspielers aus Rohwerten und Zustand neu berechnen (P-22: Tankstand als Fitness) */
export function refreshSkater(sk: SK): void {
  const fit = tankOf(sk);
  if (sk.f === sk.f && Math.abs(fit - sk.fitAt) < TANK.REFRESH_STEP && Math.abs(sk.gm - sk.mAt) < MOOD.REFRESH_STEP) return;
  sk.fitAt = fit; sk.mAt = sk.gm;
  sk.sf = stateFactor({ fitness: fit, form: sk.formv, morale: sk.gm, demand: sk.dem });
  // E3.39: Zustand in Punkten (STATE.ABS_REF > 0) – gleicher Zuschlag auf jeden Spielwert; sonst Faktor (bisher)
  const abs = STATE.ABS_REF > 0;
  const f = abs ? sk.pf : sk.sf * sk.pf, add = abs ? (sk.sf - 1) * STATE.ABS_REF : 0;
  if (f === sk.f && add === sk.add) return;
  if (sk.v === sk.raw) sk.v = { ...sk.raw };
  const v = sk.v;
  let m = 0;
  for (const a of K08_ATTR) { v[a] = sk.raw[a] * f + add; m += v[a]; }
  sk.f = f; sk.add = add; sk.m = m / K08_ATTR.length;
}

/**
 * Torhüter: Werte = reine Fähigkeiten. P-22 (T-1): Bereitschaft (Tank nach Schüssen, Spielmoral) und Form verschieben seine
 * Tagesform `gform` (Zufall `gNoise` + Verschiebung `goalieShift`), die im Exponenten der Torchance wirkt.
 */
export function refreshGoalie(tm: TK): void {
  tm.gMAt = tm.gGm;
  tm.gShift = goalieShift({ fitness: goalieTankOf(tm), form: tm.gCond.form, morale: tm.gGm, demand: tm.input.demand ?? 0 });
  tm.gform = tm.gNoise + tm.gShift;
}

/** Zufall der Tagesform des Torhüters einmal ziehen (Spielbeginn, Torhüterwechsel) */
export function drawDayForm(tm: TK, rng: Rng): void {
  tm.gNoise = rng.normal(0, STATE.G_DAYFORM_SD);
  tm.gform = tm.gNoise + tm.gShift;
}

export class TK {
  name: string; shortName: string;
  lines: SK[][]; pairs: SK[][];
  all: SK[];
  g!: GV; goalieId: string; backupId: string;
  /** P-22: Feldspieler nach Kennung; Torhüter-Rohwerte, Zustand und Verbrauch (Tank je Schuss) */
  sk: Map<string, SK>; skList!: SK[];
  gRaw!: GV; gCond!: { fitness: number; form: number; morale: number }; gPerm = 0;
  /** Torhüter: Charakterzüge, Spielmoral (aktuell) und Faktor der letzten Berechnung */
  gTraits!: Set<string>; gGm = 50; gMAt = 50; gMoodShift = 0;
  /** P-22 (T-1): Zufall und Verschiebung der Tagesform des Torhüters; `gform` = gNoise + gShift */
  gNoise = 0; gShift = 0;
  fs: number[]; ds: number[];
  oz: string; dz: string;
  mo: number; md: number; mfc: number;
  strength: number;
  tac: Tactics;
  /** Mannschaftsdruck in eigenen Angriffs- bzw. Abwehrduellen (Überzahl, Heimvorteil, Spielstand; P-22 T-5 getrennt) */
  pushOff = 0; pushDef = 0; form = 0; gform = 0;
  /** P-22 T-5: zuletzt erreichte Stufe „Risiko“ (Tore Rückstand) und „Zurückschalten“ (Tore über der Grenze) – für den Ticker */
  trailStage = 0; relaxStage = 0;
  ctraits: Set<string>;
  /** Züge der Co-Trainer (P-12: Disziplinfanatiker wirkt als Co halb) */
  atraits: Set<string>;
  chem: { lines: number[]; pairs: number[] };
  curF = 0; curD = 0; shiftEndF = -1; shiftEndD = -1;
  adjusted: string | null = null; slowed: string | null = null; foxPer = 0;
  special: { ppFormation: string; pkFormation: string };
  ppu: SK[][] | null; pku: SK[][] | null;
  lineOz: string[]; lineDz: string[];
  checking: number; dpair: number;
  stamina: number;
  byId: Map<string, Player>;
  catches = 'L';
  rules!: RuleTeam;
  leaderAnnounced = false;
  /** P-22: große Zustands-Momente, die schon im Szenenprotokoll stehen (trotz, einbruch, muede) */
  stateSaid = new Set<string>();
  /** Über-/Unterzahl-Formation auf dem Eis und Ende ihrer Schicht */
  specKind: 'pp' | 'pk' | null = null; specUnit: SK[] | null = null; specEnd = -1;

  constructor(readonly side: Side, readonly input: TeamInput) {
    const plan = input.plan;
    // Plan außerhalb des Formats: klare Meldung statt Absturz mitten im Spiel (T-12 B8; Eingaben prüft `matchplanError`)
    if (plan.forwardLines.length !== 4 || plan.forwardLines.some((l) => l.length !== 3) || plan.defensePairs.length !== 3 || plan.defensePairs.some((l) => l.length !== 2)
      || plan.forwardShares.length !== 4 || plan.defenseShares.length !== 3) {
      throw new Error(`Aufstellung von ${input.name} passt nicht zum Format (4 Sturmreihen zu 3, 3 Verteidigerpaare zu 2, Eiszeitanteile je Reihe)`);
    }
    this.name = input.name; this.shortName = input.shortName;
    const by = new Map(input.players.map((p) => [p.id, p]));
    this.byId = by;
    const made = new Map<string, SK>();
    const mk = (id: string, pos: Pos): SK => {
      const have = made.get(id);
      if (have) return have;
      const p = by.get(id);
      if (!p) throw new Error(`Spieler ${id} nicht im Kader von ${input.name}`);
      const c = conditionOf(p);
      // Fähigkeiten und fremde Position; der Zustand kommt in `refreshSkater` dazu
      const raw: Record<string, number> = { ...p.skater };
      const sk: SK = {
        id, pos, hand: p.shoots, v: raw, m: 0,
        traits: new Set(p.traits.filter((t) => t.strength >= 50).map((t) => t.id)), composure: p.psyche.composure,
        formv: c.form, moralev: c.morale, raw, pf: positionFit(p, pos), fit0: c.fitness, perm: 0, temp: 0, f: NaN, fitAt: c.fitness, gm: c.morale, mAt: c.morale, shift: 0, lead: false, sf: 1, onAt: -1, drain: drainFactor(p.skater.stamina), dem: input.demand ?? 0, add: 0,
      };
      refreshSkater(sk);
      made.set(id, sk);
      return sk;
    };
    this.sk = made;
    this.lines = plan.forwardLines.map((l) => l.map((id, k) => mk(id, (['LW', 'C', 'RW'] as const)[k])));
    this.pairs = plan.defensePairs.map((l) => l.map((id, k) => mk(id, (['LD', 'RD'] as const)[k])));
    this.all = [...this.lines.flat(), ...this.pairs.flat()];
    this.goalieId = plan.goalies[0]; this.backupId = plan.goalies[1];
    const gp = by.get(this.goalieId);
    if (!gp?.goalie) throw new Error(`Torhüter ${this.goalieId} fehlt im Kader von ${input.name}`);
    this.setGoalie(gp);
    this.fs = [...plan.forwardShares]; this.ds = [...plan.defenseShares];
    this.tac = { ...plan.tactics };
    this.oz = this.tac.offensiveZone; this.dz = this.tac.defensiveZone;
    const fam = input.familiarity ?? {};
    this.mo = fam['offensiveZone:' + this.oz] ?? K08.FAM_DEFAULT;
    this.md = fam['defensiveZone:' + this.dz] ?? K08.FAM_DEFAULT;
    this.mfc = fam['forecheck:' + this.tac.forecheck] ?? K08.FAM_DEFAULT;
    this.strength = input.strength ?? toDisplay1(teamStrength(plan, by));
    this.ctraits = new Set(input.coach?.traits ?? []);
    this.atraits = new Set(input.coach?.assistantTraits ?? []);
    this.chem = input.chemistry ?? { lines: [50, 50, 50, 50], pairs: [50, 50, 50] };
    if (this.ctraits.has('taktikfuchs')) { this.mo += K08.FOX_MASTERY; this.md += K08.FOX_MASTERY; this.mfc += K08.FOX_MASTERY; }
    this.special = { ...plan.specialTeams };
    this.ppu = plan.powerPlay?.length ? plan.powerPlay.map((u) => [mk(u.forwards[0], 'LW'), mk(u.forwards[1], 'C'), mk(u.forwards[2], 'RW'), mk(u.defense[0], 'LD'), mk(u.defense[1], 'RD')]) : null;
    // Unterzahl: 2 Stürmer + 2 Verteidiger; der erste Stürmer füllt den Platz rechts (wie im Prototyp)
    this.pku = plan.penaltyKill?.length ? plan.penaltyKill.map((u) => [mk(u.forwards[0], 'LW'), mk(u.forwards[1], 'C'), mk(u.forwards[0], 'RW'), mk(u.defense[0], 'LD'), mk(u.defense[1], 'RD')]) : null;
    // Checking-Reihe: stärkste Abwehr gegenüber dem eigenen Angriff, aus der Duell-Tabelle (Mittel der Drittel-Szenen, P-29)
    const defv = (l: SK[]) => l.reduce((s, p) => s + (sceneMean(p, 'dz.') - sceneMean(p, 'oz.')), 0);
    this.checking = [1, 2, 3].reduce((b, i) => (defv(this.lines[i]) > defv(this.lines[b]) ? i : b), 1);
    this.dpair = this.pairs.reduce((b, l, i) => (this.pairVal(l) > this.pairVal(this.pairs[b]) ? i : b), 0);
    // Taktik je Reihe (Matchplan), sonst Mannschaftstaktik
    const lt = plan.lineTactics;
    this.lineOz = [0, 1, 2, 3].map((i) => lt?.[i]?.offensiveZone ?? this.oz);
    this.lineDz = [0, 1, 2, 3].map((i) => lt?.[i]?.defensiveZone ?? this.dz);
    this.stamina = this.all.reduce((s, p) => s + p.v.stamina, 0) / this.all.length;
    this.skList = [...made.values()];
    moodInit(this);
  }

  private pairVal(l: SK[]) { return l.reduce((s, p) => s + sceneMean(p, 'dz.'), 0); }

  /** Torhüter ins Tor (Start oder Wechsel): Fähigkeiten, Zustand vor dem Spiel, voller Tank (P-22) */
  setGoalie(p: Player) {
    this.gRaw = { ...p.goalie! }; this.g = { ...this.gRaw }; this.gCond = conditionOf(p); this.gPerm = 0;
    this.gTraits = new Set(p.traits.filter((t) => t.strength >= 50).map((t) => t.id)); this.gGm = this.gCond.morale;
    if (this.skList) moodInit(this);
    refreshGoalie(this);
  }

  unit(rng: Rng): SK[] {
    return [...rng.weighted(this.lines, this.fs), ...rng.weighted(this.pairs, this.ds)];
  }
  ppUnit(rng: Rng): SK[] { return this.ppu ? rng.weighted(this.ppu, K08.PP_UNITS) : this.unit(rng); }
  pkUnit(rng: Rng): SK[] { return this.pku ? rng.weighted(this.pku, K08.PK_UNITS) : this.unit(rng); }
}

/** Rolle in der Einheit: meist der beste Rollenspieler, sonst ein anderer passender (Fehlbesetzung bei schwacher Eingespieltheit) */
export function pickRole(rng: Rng, A: TK, unit: SK[], role: string, sit: string): SK {
  const pool = role === 'verteidiger' ? unit.slice(3) : unit.slice(0, 3);
  // Der Beste nach seiner Spalte der Szene; Fehlbesetzung nur nach Eingespieltheit (P-29 E7)
  const val = (p: SK) => eff(p, sit);
  let best = pool[0];
  for (const p of pool) if (val(p) > val(best)) best = p;
  const iq = K08.MISFIT_IQ_REF;
  const misfit = K08.MISFIT * (1 - (A.mo - K08.MISFIT_FAM_REF) / K08.MISFIT_FAM_SPAN) * (1 - (iq - K08.MISFIT_IQ_REF) / K08.MISFIT_IQ_SPAN);
  if (rng.next() < misfit || rng.next() > K08.ROLE_TOP) {
    const others = pool.filter((p) => p !== best);
    return rng.pick(others.length ? others : pool);
  }
  return best;
}

/** Mittel des effektiven Werts über die sechs Drittel-Szenen einer Seite (`oz.` Angriff, `dz.` Abwehr) – P-29 Wahl der Checking-Reihe */
const SCENES = ['ecke', 'kreisen', 'linie', 'slotpass', 'quer', 'torraum'];
function sceneMean(p: SK, side: 'oz.' | 'dz.'): number {
  return SCENES.reduce((s, sc) => s + eff(p, side + sc), 0) / SCENES.length;
}
