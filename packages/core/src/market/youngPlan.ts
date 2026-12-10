/**
 * K-18 4a/4d/4e: Kaderplanung der KI für junge Deutsche – Zielbestand je Verein und Wert eines Pflichtplatzes.
 * Der Wert kommt aus dem echten Unterschied in der Aufstellung, kein fester Bonus: Ohne einen echten jungen Deutschen besetzt den
 * Pflichtplatz ein Platzhalter der eigenen Akademie (Stärke nach 1i) bzw. – unter der Lizenzschwelle – niemand, dann wird mit drei
 * Reihen gespielt (Abschlag 1m). Ohne die Regel stünde dort der schwächste Spieler der vierten Reihe. Was der Verein durch einen
 * echten Spieler gegenüber dieser Alternative gewinnt, ist der Pflichtwert.
 */
import type { Club, Matchplan, Player, World } from '@ehm/schema';
import { K18, k18 } from '../config/k18.ts';
import { youngClass, type YoungSlots } from '../u23.ts';
import { belowYouthLicence, fillStrength } from '../youthStandard.ts';
import { overall } from '../ratings.ts';
import { teamStrength } from '../lineup.ts';

export interface YoungNeed {
  /** offene Plätze im Zielbestand und darunter solche, die ein U21 sein müssen */
  open: number; openU21: number;
  /** ein U24 darf noch mitzählen */
  u24Free: boolean;
  have: number;
}

/**
 * Zielbestand junger deutscher Feldspieler (4a) für die Saison `forSeason` gegen den Kader `players` (Verträge und offene Angebote).
 * `level` = Ligaebene dieser Saison (Aufsteiger planen nach der neuen Liga, 4h). Ohne Regel in der Liga: kein Bedarf.
 */
export function youngNeed(players: Player[], rule: YoungSlots | undefined, level: number, forSeason: number, nation: string): YoungNeed {
  if (!rule || !k18('AI_PLAN')) return { open: 0, openU21: 0, u24Free: false, have: 0 };
  let u21 = 0, u23 = 0, u24 = 0;
  for (const p of players) { const c = youngClass(p, forSeason, nation); if (c === 'u21') u21++; else if (c === 'u23') u23++; else if (c === 'u24') u24++; }
  const maxU24 = Math.min(rule.u24, K18.TARGET_U24[level] ?? 0);
  const have = u21 + u23 + Math.min(u24, maxU24);
  const needU21 = Math.max(rule.u21, K18.TARGET_U21[level] ?? 0);
  return { open: Math.max(0, K18.TARGET_YOUNG - have), openU21: Math.max(0, needU21 - u21), u24Free: u24 < maxU24, have };
}

/** Füllt der Spieler einen offenen Platz des Zielbestands? (Klasse der Saison `forSeason`) */
export function fillsNeed(p: Player, need: YoungNeed, forSeason: number, nation: string): boolean {
  if (need.open <= 0) return false;
  const c = youngClass(p, forSeason, nation);
  if (!c) return false;
  // sind nur noch U21-Plätze offen, zählt nur ein U21
  if (need.openU21 >= need.open) return c === 'u21';
  return c === 'u21' || c === 'u23' || (c === 'u24' && need.u24Free);
}

/** Bedarf nach einer Zusage/einem Angebot an `p` fortschreiben */
export function afterSigning(p: Player, need: YoungNeed, forSeason: number, nation: string): YoungNeed {
  const c = youngClass(p, forSeason, nation);
  if (!c || need.open <= 0) return need;
  return { open: need.open - 1, openU21: c === 'u21' ? Math.max(0, need.openU21 - 1) : need.openU21, u24Free: c === 'u24' ? false : need.u24Free, have: need.have + 1 };
}

/** Anteil der Vertragsjahre ab `forSeason`, in denen der Spieler für die Pflicht zählt (4e Altersklippe) */
export function countingShare(p: Player, years: number, forSeason: number, nation: string, rule: YoungSlots): number {
  let n = 0;
  for (let t = 0; t < years; t++) { const c = youngClass(p, forSeason + t, nation); if (c === 'u21' || c === 'u23' || (c === 'u24' && rule.u24 > 0)) n++; }
  return years > 0 ? n / years : 0;
}

/** Gewicht eines Stürmers der vierten Reihe in der Mannschaftsstärke (Anteil der Reihe ÷ 5 Feldspieler-Plätze × Feldspieler-Anteil) */
const lineWeight = (plan: Matchplan) => ((plan.forwardShares[3] || 0.14) / 5) * 0.75;

/** Stärke der vierten Sturmreihe (Mittel, intern) – die Spieler, die ohne Regel auf den Pflichtplätzen stünden */
export function fourthLineLevel(club: Club, byId: ReadonlyMap<string, Player>): number {
  const ids = club.matchplan?.forwardLines[3] ?? [];
  const v = ids.map((id) => byId.get(id)).filter((p): p is Player => !!p).map(overall);
  return v.length ? v.reduce((t, x) => t + x, 0) / v.length : 0;
}

/**
 * Alternative eines Pflichtplatzes als Einzelstärke (intern): mit Auffüllen der Platzhalter der eigenen Akademie; ohne (unter der
 * Lizenzschwelle, Schalter aus) drei Reihen – umgerechnet auf die vierte Reihe: `ref` minus dem, was drei Reihen netto kosten
 * (Abschlag 1m abzüglich des Anstiegs der Mannschaftsstärke ohne vierte Reihe), verteilt auf drei Plätze.
 */
export function slotAlternative(world: World, club: Club, level: number, ref: number, byId: Map<string, Player>): number {
  if (k18('FILL') && !belowYouthLicence(world, club)) return Math.min(ref, fillStrength(world, club).skater);
  const plan = club.matchplan;
  if (!plan || !k18('THREE_LINES_COST')) return ref;
  let gain = 0;
  try {
    const s = plan.forwardShares.slice(0, 3), sum = s.reduce((t, x) => t + x, 0) || 1;
    gain = teamStrength({ ...plan, forwardShares: [...s.map((x) => x / sum), 0] }, byId) - teamStrength(plan, byId);
  } catch { /* Aufstellung unvollständig: ohne Anstieg rechnen */ }
  const net = Math.max(0, (K18.LINE_COST[level] ?? 0) * 10 - gain);
  return ref - net / (3 * lineWeight(plan));
}

/**
 * Pflichtwert (intern, in Punkten der Einzelstärke wie `horizonValue`): was ein echter Spieler auf dem Pflichtplatz gegenüber der
 * Alternative mehr wert ist als ohne Regel – gewichtet mit dem Eiszeit-Anteil der vierten Reihe gegenüber dem Mittel der Reihen.
 */
export function slotValue(world: World, club: Club, level: number, byId: Map<string, Player>): number {
  const ref = fourthLineLevel(club, byId);
  if (!ref) return 0;
  const share = (club.matchplan?.forwardShares[3] || 0.14) / 0.25;
  return Math.max(0, ref - slotAlternative(world, club, level, ref, byId)) * share;
}
