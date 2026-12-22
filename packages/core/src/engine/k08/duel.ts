/**
 * P-29 Wertelogik: der eine Rechenweg vom Spielwert zum Duell (Tabelle `config/duels.ts`, Entscheidungen `docs/engine-wertelogik.md`).
 * Effektiver Wert = Σ Gewicht × Primärwert + Σ m × (Modifikator − eigenes Niveau) (T-14 E2.24). Spielwerte liest die Engine
 * nur hier; die eigenen Aufgaben Ausdauer (Tank) und Disziplin (Strafen) bleiben an ihrem Ort.
 */
import { DUELS, DUEL_TABLE, GOALIE_HELP, GOALIE_TABLE, type DuelSide } from '../../config/duels.ts';
import type { GV, SK, TK } from './team.ts';

function entry(table: Record<string, DuelSide>, sit: string): DuelSide {
  const e = table[sit];
  if (!e) throw new Error(`Duell-Tabelle: Situation ${sit} fehlt`);
  return e;
}

/** Eigenes Niveau = Nullpunkt der Modifikatoren: Durchschnitt der Primärwerte des Spielers (`DUELS.LEVEL_F` / `LEVEL_G`), je Rohwert-Objekt einmal gerechnet */
const LEVEL = new WeakMap<object, number>();
function levelOf(v: Record<string, number>, keys: readonly string[]): number {
  let l = LEVEL.get(v);
  if (l === undefined) { l = keys.reduce((s, k) => s + v[k], 0) / keys.length; LEVEL.set(v, l); }
  return l;
}
// Feldspieler: `v` = Rohwerte × Faktor `f` + Zuschlag `add` (wird im Spiel neu gesetzt) → Niveau aus den unveränderten Rohwerten × f + add
export const levelF = (p: SK): number => (p.v === p.raw ? levelOf(p.raw, DUELS.LEVEL_F) : levelOf(p.raw, DUELS.LEVEL_F) * p.f + p.add);
const levelG = (g: GV): number => levelOf(g as unknown as Record<string, number>, DUELS.LEVEL_G);

/** Stärke m eines Modifikators in einer Situation: Abweichung aus `M_SIT`, sonst Grundwert */
export function mOf(sit: string, mod: string, goalie = false): number {
  return DUELS.M_SIT[sit]?.[mod] ?? (goalie ? DUELS.M_G : DUELS.M)[mod] ?? 0;
}

/** Primärteil eines Feldspielers in einer Situation */
export function primary(p: SK, sit: string): number {
  const { w } = entry(DUEL_TABLE, sit);
  let s = 0;
  for (const k in w) s += w[k] * p.v[k];
  return s;
}

/** Beitrag der Modifikatoren eines Feldspielers in einer Situation (Punkte) */
export function modPart(p: SK, sit: string): number {
  let s = 0;
  for (const k of entry(DUEL_TABLE, sit).mods) s += mOf(sit, k) * (p.v[k] - levelF(p));
  return s;
}

/** Effektiver Wert eines Feldspielers in einer Situation */
export function eff(p: SK, sit: string): number {
  return primary(p, sit) + modPart(p, sit);
}

/** Szenenprotokoll: effektiver Wert und Beitrag jedes Modifikators (Punkte, gerundet) – nur mit `rec.keep` aufrufen */
export interface DuelParts { eff: number; mods: Record<string, number> }
export function parts(p: SK, sit: string, share = 1): DuelParts {
  const mods: Record<string, number> = {};
  for (const k of entry(DUEL_TABLE, sit).mods) mods[k] = Math.round(share * mOf(sit, k) * (p.v[k] - levelF(p)) * 10) / 10;
  return { eff: Math.round(share * eff(p, sit) * 10) / 10, mods };
}
/** Szenenprotokoll für den Deckenden einer Drittel-Szene (Szene und Abwehrform gemischt) */
export function partsCover(p: SK, scene: string, dz: string): DuelParts {
  const a = parts(p, 'dz.' + scene, 1 - DUELS.DZ_MIX), b = parts(p, 'form.' + dz, DUELS.DZ_MIX);
  const mods = { ...a.mods };
  for (const k in b.mods) mods[k] = Math.round(((mods[k] ?? 0) + b.mods[k]) * 10) / 10;
  return { eff: Math.round((a.eff + b.eff) * 10) / 10, mods };
}

/** Hilfe des eigenen Torhüters durch sein Puckspiel (nur in den Situationen aus `GOALIE_HELP`), Punkte */
export function goalieHelp(T: TK, sit: string): number {
  return GOALIE_HELP.includes(sit) ? mOf(sit, 'puckPlaying', true) * (T.g.puckPlaying - levelG(T.g)) : 0;
}

/** Deckender in einer Drittel-Szene: Szene und Abwehrform gemischt (E2.4) */
export function effCover(p: SK, scene: string, dz: string): number {
  return (1 - DUELS.DZ_MIX) * eff(p, 'dz.' + scene) + DUELS.DZ_MIX * eff(p, 'form.' + dz);
}

/**
 * Effektiver Wert des Torhüters. `side` = Fanghand, Stockhand oder Tiefe Schüsse (wohin geschossen wird);
 * `nerve` = knappe Schlussphase, nur dann wirkt die Nervenstärke (E3).
 */
export function effG(g: GV, sit: string, side: string, nerve: boolean): number {
  const { w, mods } = entry(GOALIE_TABLE, sit);
  let s = 0;
  for (const k in w) s += w[k] * g[k === 'side' ? side : k];
  for (const k of mods) if (k !== 'composure' || nerve) s += mOf(sit, k, true) * (g[k] - levelG(g));
  return s;
}

/** Mismatch (E7): Eingespieltheit der Reihe (Lage-Wert, 0–100) mit Modifikator Spielintelligenz */
export function effMism(p: SK, familiarity: number): number {
  return familiarity + modPart(p, 'mism');
}

/** Zielen: wie viel stärker der Torhüter mit der Stockhand hält als mit der Fanghand (> 0: Schütze zielt eher auf die Fanghand) */
export function sideGap(g: GV): number {
  return g.blocker - g.glove;
}

/** Kommentar: worin der Angreifer dem Gegenspieler am deutlichsten überlegen ist (Mismatch-Grund im Szenenprotokoll) */
const MM_GRUPPEN: Record<string, [string, string]> = { tempo: ['skating', 'agility'], kraft: ['strength', 'bodyChecking'], technik: ['puckHandling', 'passing'], uebersicht: ['hockeyIQ', 'anticipation'] };
export function mmGrund(a: SK, d: SK): string {
  let best = 'tempo', bv = -Infinity;
  for (const g in MM_GRUPPEN) {
    const v = MM_GRUPPEN[g].reduce((s, x) => s + a.v[x] - d.v[x], 0);
    if (v > bv) { bv = v; best = g; }
  }
  return best;
}
