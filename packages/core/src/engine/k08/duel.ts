/**
 * P-29 Wertelogik: der eine Rechenweg vom Spielwert zum Duell (Tabelle `config/duels.ts`, Entscheidungen `docs/engine-wertelogik.md`).
 * Effektiver Wert = Σ Gewicht × Primärwert + Σ m × (Modifikator − MOD_REF). Spielwerte liest die Engine bei eingeschaltetem
 * `P29` nur hier; die eigenen Aufgaben Ausdauer (Tank) und Disziplin (Strafen) bleiben an ihrem Ort.
 */
import { DUELS, DUEL_TABLE, GOALIE_HELP, GOALIE_TABLE, type DuelSide } from '../../config/duels.ts';
import type { GV, SK, TK } from './team.ts';

function entry(table: Record<string, DuelSide>, sit: string): DuelSide {
  const e = table[sit];
  if (!e) throw new Error(`Duell-Tabelle: Situation ${sit} fehlt`);
  return e;
}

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
  for (const k of entry(DUEL_TABLE, sit).mods) s += mOf(sit, k) * (p.v[k] - DUELS.MOD_REF);
  return s;
}

/** Effektiver Wert eines Feldspielers in einer Situation */
export function eff(p: SK, sit: string): number {
  return primary(p, sit) + modPart(p, sit);
}

/** Hilfe des eigenen Torhüters durch sein Puckspiel (nur in den Situationen aus `GOALIE_HELP`), Punkte */
export function goalieHelp(T: TK, sit: string): number {
  return GOALIE_HELP.includes(sit) ? mOf(sit, 'puckPlaying', true) * (T.g.puckPlaying - DUELS.MOD_REF) : 0;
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
  for (const k of mods) if (k !== 'composure' || nerve) s += mOf(sit, k, true) * (g[k] - DUELS.MOD_REF);
  return s;
}

/** Mismatch (E7): Eingespieltheit der Reihe (Lage-Wert, 0–100) mit Modifikator Spielintelligenz */
export function effMism(p: SK, familiarity: number): number {
  return familiarity + modPart(p, 'mism');
}
