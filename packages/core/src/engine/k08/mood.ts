/**
 * P-22 Spielmoral: Moral im Spiel je Spieler (Konzept 5.2, Stellschrauben `MOOD` in config/playerState.ts), ohne eigenen Speicher.
 * Spielmoral = Ausgangsmoral + Rückenwind − Lawine + Reaktion auf Gegenwind; die Reaktion hängt an der Ausgangsmoral (verschoben durch
 * Charakterzüge, Leader und Kapitän unter den Mitspielern auf dem Eis, Motivator-Trainer). Das Gedächtnis trägt das Momentum, das
 * schon abklingt (Drittelpause, Auszeit). Die Spielmoral endet mit dem Spiel. P-22 aus: keine Spielmoral.
 */
import { MOOD } from '../../config/playerState.ts';
import { COMMENTARY } from '../../config/commentary.ts';
import type { Side } from '../../base/index.ts';
import type { Game } from './game.ts';
import type { SK, TK } from './team.ts';

/** Lage einer Mannschaft: Rückenwind und Gegenwind (je 0–1), Tore Rückstand ab der Lawinengrenze (0 = keine Lawine) */
export interface MoodSituation { tail: number; head: number; blowout: number }

/** Lage aus Sicht von `side`: eigenes Momentum, Rückstand, Unterzahl, Stärke des Gegners (nominell) */
export function moodSituation(g: Game, side: Side): MoodSituation {
  const own = side === 0 ? g.mom : -g.mom;
  const d = g.g[1 - side] - g.g[side];
  const adv = g.adv(side);
  const gap = g.T[1 - side].strength - g.T[side].strength;
  const head = Math.max(
    Math.max(0, -own) / 100,
    d >= 1 && d < MOOD.BLOWOUT_FROM ? Math.min(d, MOOD.HEAD_DEFICIT_FULL) / MOOD.HEAD_DEFICIT_FULL : 0,
    adv < 0 ? -adv * MOOD.HEAD_PK_PER_MAN : 0,
    gap > 0 ? Math.min(gap, MOOD.HEAD_GAP_FULL) / MOOD.HEAD_GAP_FULL : 0,
  );
  return { tail: Math.max(0, own) / 100, head, blowout: Math.max(0, d - MOOD.BLOWOUT_FROM + 1) };
}

/** Spielmoral aus Ausgangsmoral, Verschiebung der Schwellen (Moralpunkte) und Lage */
export function gameMorale(m0: number, shift: number, s: MoodSituation): number {
  const mid = (MOOD.HIGH + MOOD.LOW) / 2, half = (MOOD.HIGH - MOOD.LOW) / 2;
  const k = (m0 + shift - mid) / half;
  return m0 + MOOD.TAILWIND * s.tail + s.head * k * (k >= 0 ? MOOD.REACT_UP : MOOD.REACT_DOWN) - MOOD.BLOWOUT_PER_GOAL * s.blowout;
}

/** Verschiebung durch eigene Charakterzüge: Summe der Einträge in `MOOD.TRAIT_SHIFT` */
export function traitShift(traits: ReadonlySet<string>): number {
  let s = 0;
  const table = MOOD.TRAIT_SHIFT as Record<string, number | undefined>;
  for (const t of traits) s += table[t] ?? 0;
  return s;
}

/**
 * Große Momente für den Ticker (nur Szenenprotokoll, je Mannschaft und Art höchstens einmal je Spiel; Schwellen in COMMENTARY):
 * „Jetzt erst recht“ nach Rückstand, Einbruch nach weiterem Gegentor, müde Beine im Schlussdrittel (Verlust im Spiel und niedriger Tankstand).
 */
function bigMoments(g: Game, side: Side, unit: SK[]): void {
  if (!unit.length) return;
  const tm = g.T[side], d = g.g[1 - side] - g.g[side];
  let mood = 0, tired = 0, tank = 0;
  for (const p of unit) { mood += p.gm - p.moralev; tired += p.perm + p.temp; tank += p.fit0 - p.perm - p.temp - p.dem; }
  mood /= unit.length; tired /= unit.length; tank /= unit.length;
  const say = (art: string, f: Record<string, unknown> = {}) => {
    if (tm.stateSaid.has(art)) return;
    tm.stateSaid.add(art);
    g.rec.proto('zustand', side, { art, rueckstand: d, ...f });
  };
  if (d >= COMMENTARY.STATE_TROTZ_DEFICIT && mood >= COMMENTARY.STATE_MOOD_PTS) say('trotz');
  if (d >= COMMENTARY.STATE_COLLAPSE_DEFICIT && mood <= -COMMENTARY.STATE_MOOD_PTS) say('einbruch');
  if (!g.inOt && g.clock >= 2400 && tired >= COMMENTARY.STATE_TIRED_PTS && tank <= COMMENTARY.STATE_TIRED_MAX) say('muede');
}

/** Feste Teile je Spieler und Torhüter einer Mannschaft setzen (zu Spielbeginn und nach einem Torhüterwechsel) */
export function moodInit(tm: TK): void {
  const motiv = tm.ctraits.has('motivator') ? MOOD.SHIFT_MOTIVATOR : 0;
  for (const p of tm.skList) { p.shift = traitShift(p.traits) + motiv; p.lead = p.traits.has('leader') || p.id === tm.input.captainId; }
  tm.gMoodShift = traitShift(tm.gTraits) + motiv;
}

/**
 * Neue Eis-Aufstellung (Einheiten je Seite, Index = Seite): Spielmoral der Spieler auf dem Eis und des Torhüters setzen.
 * Ansage im Ticker, wenn ein Leader oder der Kapitän bei Rückstand die Reihe stützt (einmal je Spiel).
 */
export function moodIce(g: Game, units: [SK[], SK[]]): void {
  for (const side of [0, 1] as Side[]) {
    const tm = g.T[side], s = moodSituation(g, side);
    const unit = units[side];
    let support = 0;
    for (const p of unit) if (p.lead) support++;
    for (const p of unit) p.gm = gameMorale(p.moralev, p.shift + MOOD.SHIFT_LEADER * (support - (p.lead ? 1 : 0)), s);
    // P-12 Psycho des Gegners auf dem Eis schüchtert ein – je weniger Nervenstärke, desto mehr (0 bei 200, doppelt bei 0);
    // stehen auf beiden Seiten Psychos, lässt sich keiner einschüchtern
    const oppPsycho = units[1 - side].some((p) => p.traits.has('psycho')), ownPsycho = unit.some((p) => p.traits.has('psycho'));
    g.psychoOn[side] = ownPsycho;
    if (oppPsycho && !ownPsycho) for (const p of unit) p.gm -= MOOD.PSYCHO_INTIMIDATE * Math.max(0, Math.min(2, (200 - p.composure) / 100));
    tm.gGm = gameMorale(tm.gCond.morale, tm.gMoodShift, s);
    if (g.rec.keep) bigMoments(g, side, unit);
    if (support && !tm.leaderAnnounced && g.g[1 - side] > g.g[side]) {
      tm.leaderAnnounced = true;
      const who = unit.find((p) => p.id === tm.input.captainId) ?? unit.find((p) => p.traits.has('leader'));
      if (who) g.rec.tick('coach', `${g.rec.name(side, who.id)} treibt seine Mannschaft an.`, side);
    }
  }
}
