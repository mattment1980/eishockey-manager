/** Bewertungen: Leistungsfaktor je Spieler, Charakter-Effekte, Duelle, Zufallshilfen (Methoden der Spiel-Simulation, siehe match.ts) */
import type { Player, SkaterAttribute } from '@ehm/schema';
import { sigmoid, clamp } from '../rng.ts';
import { weightedSkater, formMoraleMod, capMod } from '../ratings.ts';
import { C } from './constants.ts';
import type { Side } from './types.ts';
import { sideInput, type OnIce } from './state.ts';
import { FAM_DEFAULT } from '../config/training.ts';
import type { Tactics } from '@ehm/schema';
import type { MatchSim } from './match.ts';

export function mult(this: MatchSim, side: Side, id: string): number {
  const tm = this.teams[side];
  const p = tm.byId.get(id)!;
  const f = tm.fresh.get(id) ?? 100;
  const fat = C.FATIGUE_FLOOR + (1 - C.FATIGUE_FLOOR) * (f / 100);
  const mod = capMod(formMoraleMod(p.condition) + this.characterMod(side, id) + tm.famMod);
  return fat * (tm.fitF.get(id) ?? 1) * (tm.posF.get(id) ?? 1) * (1 + mod);
}

/** Situative Trait-Boni und Reihenchemie (Anteil, z. B. 0.03 = +3 %) */
export function characterMod(this: MatchSim, side: Side, id: string): number {
  const tm = this.teams[side];
  const t = tm.traits.get(id)!;
  let m = 0;
  const chem = tm.unitChem.get(id);
  if (chem !== undefined) m += ((chem - 50) / 50) * C.CHEM_EFFECT;
  const diff = this.score[side] - this.score[1 - side];
  const late = this.period >= 3;
  const playoff = this.input.phase === 'playoff';
  const big = playoff || this.period > 3;
  if (t.bigGame && big) m += 0.05 * t.bigGame;
  if (t.nervenbuendel && big) m -= 0.05 * t.nervenbuendel;
  if (t.kaempfer && diff < 0) m += 0.04 * t.kaempfer;
  if (t.schoenwetter) m += diff > 0 ? 0.03 * t.schoenwetter : diff < 0 ? -0.04 * t.schoenwetter : 0;
  if (t.heimstark && side === 0) m += 0.03 * t.heimstark;
  if (t.freigeist) m += 0.015 * t.freigeist;
  const lead = tm.unitLeader.get(id) ?? 0;
  if (lead > 0 && diff < 0 && (late || playoff)) {
    m += 0.03 * lead;
    if (!tm.leaderAnnounced) {
      tm.leaderAnnounced = true;
      const unit = [...tm.plan.forwardLines, ...tm.plan.defensePairs].find((u) => u.includes(id)) ?? [id];
      const leader = unit.reduce((b, x) => ((tm.traits.get(x)?.leader ?? 0) > (tm.traits.get(b)?.leader ?? 0) ? x : b), unit[0]);
      this.tick('coach', `${this.name(side, leader)} treibt seine Reihe an – Leader-Bonus für ${tm.shortName} aktiv.`, side);
    }
  }
  return m;
}

export function group(this: MatchSim, side: Side, ids: string[], w: Partial<Record<SkaterAttribute, number>>): number {
  if (!ids.length) return 60;
  let s = 0;
  for (const id of ids) s += weightedSkater(this.teams[side].byId.get(id)!, w) * this.mult(side, id);
  return s / ids.length;
}

/**
 * Spielstandseffekt: Wer zurückliegt, macht ab dem 2. Drittel mehr Druck,
 * wer führt, verwaltet eher (Faktor auf die Schussrate von `a`).
 */
export function scoreEffect(this: MatchSim, a: Side): number {
  if (this.period < 2 || this.period > 3) return 1;
  const diff = this.score[a] - this.score[1 - a];
  if (diff === 0) return 1;
  // Kantersieg (M-07): ab 4 Toren Vorsprung nimmt der Führende Tempo raus, der Rückstand resigniert
  if (Math.abs(diff) > 3) {
    if (diff > 0) return 1 - C.BLOWOUT_LEAD;
    // Führungsspieler halten die Mannschaft zusammen: weniger Resignation, je mehr Führung auf dem Eis (gegen den Schnitt beider Teams)
    const b = (1 - a) as Side;
    const lead = this.group(a, this.all(this.onIce(a)), { leadership: 1 }) - (this.group(a, this.all(this.onIce(a)), { leadership: 1 }) + this.group(b, this.all(this.onIce(b)), { leadership: 1 })) / 2;
    return 1 - C.BLOWOUT_TRAIL * clamp(1 - C.LEAD_RESIST * (lead / 20), 0, 1.5);
  }
  const late = this.period === 3 ? 1 : 0.5;
  return diff < 0 ? 1 + C.SCORE_EFFECT_TRAIL * late : 1 - C.SCORE_EFFECT_LEAD * late;
}

/** Personelle Überlegenheit von `a` (z. B. +1 bei 5-gegen-4) */
export function adv(this: MatchSim, a: Side): number {
  return this.skaters(a) - this.skaters((1 - a) as Side);
}

export function all(this: MatchSim, o: OnIce): string[] {
  return [...o.F, ...o.D];
}

/** Duell-Logit: Vorteil von `att` gegenüber `def` inkl. Heimvorteil */
export function duel(this: MatchSim, attSide: Side, att: number, def: number, base: number, mod = 0): number {
  const home = attSide === 0 ? this.home : -this.home;
  const form = C.DAY_FORM_POSSESSION * (this.dayForm[attSide] - this.dayForm[1 - attSide]);
  return sigmoid(C.K_DUEL * ((att - def) / 20) + base + mod + home + form);
}

/** Beherrschung (0–100) der aktuell gespielten Einstellung `key` einer Seite (Eingespieltheit „key:wert“) */
export function mastery(this: MatchSim, side: Side, key: keyof Tactics): number {
  const rec = sideInput(this.input, side).familiarity;
  if (!rec) return C.MASTERY_NO_DATA;
  return rec[`${key}:${this.teams[side].tactics[key]}`] ?? FAM_DEFAULT;
}

/** Anteil, mit dem eine taktische Wahl wirkt: unter MASTERY_LOW halb, bis MASTERY_FULL voll, darüber bis +MASTERY_TOP */
export function masteryScale(this: MatchSim, side: Side, key: keyof Tactics): number {
  const m = this.mastery(side, key);
  if (m >= C.MASTERY_BONUS) return 1 + C.MASTERY_TOP * Math.min(1, (m - C.MASTERY_BONUS) / (100 - C.MASTERY_BONUS));
  if (m >= C.MASTERY_FULL) return 1;
  if (m <= C.MASTERY_LOW) return 0.5;
  return 0.5 + 0.5 * ((m - C.MASTERY_LOW) / (C.MASTERY_FULL - C.MASTERY_LOW));
}

/** Logit-Abzug in einer Phase, wenn eine Einstellung kaum beherrscht wird (0 ab MASTERY_FULL, MASTERY_PEN bei 35) */
export function masteryPen(this: MatchSim, side: Side, key: keyof Tactics): number {
  const m = this.mastery(side, key);
  return m >= C.MASTERY_FULL ? 0 : C.MASTERY_PEN * Math.min(1.5, (C.MASTERY_FULL - m) / (C.MASTERY_FULL - 35));
}

/** Zuschlag für ein perfekt eingespieltes Abwehrsystem (0 unter MASTERY_BONUS, MASTERY_EDGE bei 100) */
export function masteryEdge(this: MatchSim, side: Side, key: 'forecheck' | 'gap' | 'defensiveZone'): number {
  if (!C.MASTERY_EDGE) return 0;
  const m = this.mastery(side, key);
  return m <= C.MASTERY_BONUS ? 0 : C.MASTERY_EDGE * Math.min(1, (m - C.MASTERY_BONUS) / (100 - C.MASTERY_BONUS));
}

/**
 * Vorteil der Abwehr von b gegen den Angriff von a im Angriffsdrittel (−1…+1), zentriert auf das Spiel:
 * (Abwehr b − Schnitt der Abwehren) − (Angriff a − Schnitt der Angriffe). Gleich starke Mannschaften → 0.
 */
export function defEdge(this: MatchSim, a: Side, dzB: number, cycA: number): number {
  const b = (1 - a) as Side;
  const oa = this.onIce(a), ob = this.onIce(b);
  const dzA = this.group(a, this.all(oa), C.DZ_W[this.teams[a].tactics.defensiveZone]);
  const cycB = this.group(b, this.all(ob), C.OZ_W[this.teams[b].tactics.offensiveZone]);
  const d = (dzB - (dzA + dzB) / 2) - (cycA - (cycA + cycB) / 2);
  return 2 * sigmoid(C.K_DEF * (d / 20)) - 1;
}

/** Paarungswert `v` (+ = gut für die Seite `forSide`): positive Anteile skaliert mit deren Beherrschung von `keyFor`,
 *  negative mit der Beherrschung des Gegners von `keyAgainst` */
export function matchup(this: MatchSim, v: number, forSide: Side, keyFor: keyof Tactics, keyAgainst: keyof Tactics): number {
  if (v === 0) return 0;
  return v > 0 ? v * this.masteryScale(forSide, keyFor) : v * this.masteryScale((1 - forSide) as Side, keyAgainst);
}

// --- K-07 Einzelduelle: wer trägt die Situation, wer verteidigt sie ---

/** Wert eines einzelnen Spielers für ein Duell (Fähigkeitsmischung × Form, Fitness, Moral …) */
export function single(this: MatchSim, side: Side, id: string, w: Partial<Record<SkaterAttribute, number>>): number {
  return weightedSkater(this.teams[side].byId.get(id)!, w) * this.mult(side, id);
}

/** Einzelduell-Wert: Spieler selbst plus kleiner Zuschlag der Mitspieler (C.SUPPORT), damit Reihen-Qualität nicht verschwindet */
export function oneOnOne(this: MatchSim, side: Side, id: string, mates: string[], w: Partial<Record<SkaterAttribute, number>>): number {
  const own = this.single(side, id, w);
  const rest = mates.filter((m) => m !== id);
  return rest.length ? (1 - C.SUPPORT) * own + C.SUPPORT * this.group(side, rest, w) : own;
}

/** Wer trägt die Situation: gewichtet nach den Schlüsselfähigkeiten (Exponent C.PICK_EXP – Gute öfter, aber nicht immer) */
export function carrier(this: MatchSim, side: Side, ids: string[], w: Partial<Record<SkaterAttribute, number>>): string {
  if (ids.length === 1) return ids[0];
  return this.pickWeighted(side, ids, (p) => 100 * Math.pow(weightedSkater(p, w) / 100, C.PICK_EXP));
}

/**
 * Zuständiger Gegenspieler (Zuordnung nach Reihenplatz: Stürmer 0 LW, 1 C, 2 RW; Verteidiger 0 LD, 1 RD).
 * `zone`: Flügel gegen den Verteidiger auf seiner Seite, Center gegen Center; `man`: Flügel gegen Flügel (gespiegelt), Center gegen Center;
 * Verteidiger mit Scheibe gegen den Flügel auf seiner Seite (Point-Deckung bzw. Forechecker).
 */
export function coverOf(this: MatchSim, att: Side, id: string, mode: 'zone' | 'man'): string {
  const oa = this.onIce(att), ob = this.onIce((1 - att) as Side);
  const fi = oa.F.indexOf(id);
  const pickF = (i: number) => ob.F.length ? ob.F[Math.min(i, ob.F.length - 1)] : ob.D[0];
  const pickD = (i: number) => ob.D.length ? ob.D[Math.min(i, ob.D.length - 1)] : ob.F[0];
  if (fi >= 0) {
    const wing = oa.F.length >= 3 ? (fi === 0 ? 'L' : fi === 2 ? 'R' : 'C') : (fi === 0 ? 'L' : 'R');
    if (wing === 'C') return ob.F.length >= 3 ? ob.F[1] : pickD(0);
    if (mode === 'man') return pickF(wing === 'L' ? 2 : 0);
    return pickD(wing === 'L' ? 1 : 0);
  }
  const di = oa.D.indexOf(id);
  return pickF(di === 0 ? 2 : 0);
}

export function pickWeighted(this: MatchSim, side: Side, ids: string[], fn: (p: Player) => number): string {
  const tm = this.teams[side];
  return this.rng.weighted(ids, ids.map((id) => Math.max(1, fn(tm.byId.get(id)!))));
}

export function dt(this: MatchSim, range: readonly number[]): number {
  return this.rng.float(range[0], range[1]);
}
