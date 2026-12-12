/**
 * P-22 Tank: Fitness im Spiel je Spieler (Konzept 5.1, Stellschrauben `TANK` in config/playerState.ts).
 * Auf dem Eis leert sich der Tank (abhängig von der Ausdauer), ein Teil des Verbrauchs bleibt bis Spielende, der Rest erholt sich
 * auf der Bank, in der Drittelpause und in der Auszeit. Torhüter: Verbrauch je Schuss aufs Tor. Hängt an der Zeitbuchung (`tick`).
 * Der Tankstand lebt nur im Spiel, nichts davon geht in den Spielstand. P-22 aus: kein Tank.
 */
import { MOOD, TANK } from '../../config/playerState.ts';
import { p22On, type Side } from '../../base/index.ts';
import type { Game } from './game.ts';
import { refreshGoalie, refreshSkater, type SK, type TK } from './team.ts';

/** Tankstand eines Feldspielers (Fitness im Spiel) */
export const tankOf = (p: SK): number => p.fit0 - p.perm - p.temp;

/**
 * Tank eines Spielers über `dt` Sekunden: auf dem Eis Verbrauch (Teil bleibt, Teil erholbar), sonst Erholung des erholbaren Teils.
 * `drain`: Verbrauchsfaktor der Ausdauer (`drainFactor`); `keep` = exp(−dt / BENCH_TAU), einmal je Zeitschritt gerechnet.
 */
export function tankStep(p: { drain: number; perm: number; temp: number }, dt: number, onIce: boolean, keep = Math.exp(-dt / TANK.BENCH_TAU)): void {
  if (onIce) {
    const d = (TANK.DRAIN_PER_MIN / 60) * dt * p.drain;
    p.perm += d * TANK.PERM_SHARE;
    p.temp += d * (1 - TANK.PERM_SHARE);
  } else p.temp *= keep;
}

/** Zeit verbuchen: Spieler auf dem Eis verbrauchen, alle anderen erholen den erholbaren Teil */
export function tankTime(g: Game, dt: number): void {
  if (!p22On()) return;
  const keep = Math.exp(-dt / TANK.BENCH_TAU);
  for (const tm of g.T) for (const p of tm.skList) {
    const on = p.onAt === g.iceSeq;
    tankStep(p, dt, on, keep);
    // T-2: Werte auf dem Eis sofort aus dem neuen Tankstand (Schwelle REFRESH_STEP begrenzt die Rechenzeit)
    if (on) refreshSkater(p);
  }
}

/** Neue Eis-Aufstellung: Spieler markieren (für `tankTime`) und ihre Werte aus Tankstand und Spielmoral neu berechnen (auch Torhüter) */
export function tankIce(g: Game, units: SK[][]): void {
  if (!p22On()) return;
  const seq = ++g.iceSeq;
  for (const u of units) for (const p of u) { p.onAt = seq; refreshSkater(p); }
  for (const tm of g.T) if (Math.abs(tm.gGm - tm.gMAt) >= MOOD.REFRESH_STEP) refreshGoalie(tm);
}

/** Drittelpause: der erholbare Teil schrumpft bei allen auf BREAK_KEEP */
export function tankBreak(g: Game): void {
  if (!p22On()) return;
  for (const tm of g.T) for (const p of tm.sk.values()) p.temp *= TANK.BREAK_KEEP;
}

/** Auszeit: der erholbare Teil der Spieler auf dem Eis schrumpft auf TIMEOUT_KEEP */
export function tankTimeout(g: Game, side: Side): void {
  if (!p22On()) return;
  for (const id of g.onice[side]) { const p = g.T[side].sk.get(id); if (p) { p.temp *= TANK.TIMEOUT_KEEP; refreshSkater(p); } }
}

/** Torhüter: Verbrauch je Schuss aufs Tor */
export function tankShot(tm: TK): void {
  if (!p22On()) return;
  tm.gPerm += TANK.G_PER_SHOT;
  refreshGoalie(tm);
}

/** Verlust im Spiel je Feldspieler am Spielende (bleibend + erholbar, eine Nachkommastelle); für das Verletzungsrisiko (T-2), nicht für den Spielstand */
export function tankLoss(g: Game): Record<string, number> {
  const out: Record<string, number> = {};
  for (const tm of g.T) for (const p of tm.sk.values()) out[p.id] = Math.round((p.perm + p.temp) * 10) / 10;
  return out;
}

/** Tankstand aller Spieler am Spielende (Kennung → Fitness, eine Nachkommastelle); nur für Labor und Tests, nicht für den Spielstand */
export function tankEnd(g: Game): Record<string, number> {
  const out: Record<string, number> = {};
  for (const tm of g.T) {
    for (const p of tm.sk.values()) out[p.id] = Math.round(tankOf(p) * 10) / 10;
    out[tm.goalieId] = Math.round((tm.gCond.fitness - tm.gPerm) * 10) / 10;
  }
  return out;
}
