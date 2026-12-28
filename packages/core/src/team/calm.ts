/**
 * Lagebild „Ruhe im Verein“ (P-12 b2, R18). Stellschrauben `config/calm.ts`.
 */
import type { Club, ClubProfile, Player, World } from '@ehm/schema';
import { CALM, CALM_LOG, DAMPER } from '../config/calm.ts';
import { clamp, clubOf, clubsKey, hash01, hasPatron, losingStreak, winStreak } from '../base/index.ts';
import { cabinMood } from './cabin.ts';

/** Umfeldfaktor eines Vereins: Wert des Vereinstyps plus fester Zufall aus der Kennung (zieht keine Zufallszahl, Weltaufbau bleibt gleich) */
export function rollEnvironment(profile: ClubProfile, clubId: string): number {
  return Math.round((CALM.ENV[profile] + (hash01(`${clubId}:umfeld`) * 2 - 1) * CALM.ENV_SPREAD) * 100) / 100;
}

/** Führungslage (R18), −100 … +100: Vorstandsvertrauen, Fanstimmung, Finanzen (Eskalationsstufe), Mäzen-Stimmung (nur mit Mäzen) */
export function leadershipMood(club: Club): number {
  const part = (v: number, mid: number) => clamp((v - mid) * CALM.SCALE, -100, 100);
  const parts: [number, number][] = [
    [CALM.W.board, part(club.boardConfidence, CALM.MID.board)],
    [CALM.W.fans, part(club.mood.fans, CALM.MID.fans)],
    [CALM.W.finance, CALM.FINANCE[club.lead?.stage ?? 0] ?? 0],
  ];
  if (hasPatron(club)) parts.push([CALM.W.backer, part(club.backer.mood, CALM.MID.backer)]);
  const tot = parts.reduce((s, [w]) => s + w, 0);
  return tot ? parts.reduce((s, [w, v]) => s + w * v, 0) / tot : 0;
}

/** Druck von außen auf die persönliche Mitte der Moral (R18): nur Führungslage × Umfeld, die Kabine steckt schon in den Beziehungen */
export function outsidePressure(club: Club): number {
  return leadershipMood(club) * club.environment;
}

/** Druck von außen je beteiligtem Verein eines Spieltags (für die Moral nach den Spielen; nur mit P-12 aufrufen) */
export function outsidePressures(world: World, fixtures: { home: string; away: string }[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const f of fixtures) for (const id of [f.home, f.away]) {
    const c = clubOf(world, id);
    if (c && !out.has(id)) out.set(id, outsidePressure(c));
  }
  return out;
}

/** Zwischenspeicher nach den Teilen der Welt, aus denen die Ruhe entsteht (Spieler, Beziehungen, Vereine – unveränderlich; dazu Datum und Verein als Schlüssel, das Alter zählt in der Beziehung) –
 *  der Markt fragt die Ruhe je Angebot ab, die Welt wechselt dabei oft nur an anderer Stelle */
const calmCache = new WeakMap<Player[], WeakMap<object, WeakMap<Club[], Map<string, number>>>>();

function calmMemo(world: World): Map<string, number> {
  let a = calmCache.get(world.players);
  if (!a) calmCache.set(world.players, (a = new WeakMap()));
  let b = a.get(world.relations);
  if (!b) a.set(world.relations, (b = new WeakMap()));
  const clubs = clubsKey(world);
  let m = b.get(clubs);
  if (!m) b.set(clubs, (m = new Map()));
  return m;
}

/** Lagebild „Ruhe im Verein“ (R18), −100 … +100: (Kabinenstimmung + Führungslage) × Umfeldfaktor */
export function calmOf(world: World, clubId: string): number {
  const m = calmMemo(world);
  const key = `${world.date}:${clubId}`;
  const hit = m.get(key);
  if (hit !== undefined) return hit;
  const club = clubOf(world, clubId);
  const v = club ? clamp((cabinMood(world, clubId) + leadershipMood(club)) * club.environment, -100, 100) : 0;
  m.set(key, v);
  return v;
}

/** Stärke des Dämpfers (E3.47) bei einer Ruhe `depth` Punkte vom Mittelpunkt: 1 bis DAMPER.FROM, linear bis DAMPER.MAX bei DAMPER.FULL */
const damperAt = (depth: number): number => 1 + (DAMPER.MAX - 1) * clamp((depth - DAMPER.FROM) / (DAMPER.FULL - DAMPER.FROM), 0, 1);

/**
 * Dämpfer an den Rändern je beteiligtem Verein eines Spieltags (E3.47): Faktor auf die Wirkung des Ergebnisses auf Fans und Kabine.
 * Euphorie: ab der 2. Niederlage in Folge (Serie wie überall, `losingStreak`); Krise: ab dem 2. Sieg in Folge, auch n. V./P. Sonst fehlt der Verein (= 1).
 * Aufruf nach dem Eintragen der Ergebnisse und vor ihren Wirkungen.
 */
export function damperOf(world: World, fixtures: { home: string; away: string }[]): Map<string, number> {
  const out = new Map<string, number>();
  if (DAMPER.MAX === 1) return out;
  for (const f of fixtures) for (const id of [f.home, f.away]) {
    if (out.has(id)) continue;
    const calm = calmOf(world, id);
    const turned = calm > 0 ? losingStreak(world, id) : winStreak(world, id);
    if (turned >= DAMPER.FROM_GAME) out.set(id, damperAt(Math.abs(calm)));
  }
  return out;
}

/** Wort zur Ruhe bzw. Kabinen- und Führungslage (−100 … +100), Anzeige ohne Zahlen (12c) */
export const CALM_LABEL = (v: number) => (v >= 50 ? 'harmonisch' : v >= 15 ? 'ruhig' : v >= -15 ? 'ausgeglichen' : v >= -45 ? 'angespannt' : v >= -75 ? 'unruhig' : 'brodelt');

/** Wochenwert der Ruhe an den Verlauf hängen (P-12 12c, nur Anzeige) */
export function logCalm(world: World, clubId: string): World {
  const v = Math.round(calmOf(world, clubId));
  return { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, events: { ...c.events, calmLog: [...c.events.calmLog, v].slice(-CALM_LOG.LOG_WEEKS) } } : c)) };
}

/** Trend der Ruhe: 1 steigt, −1 fällt, 0 stabil (Vergleich mit dem Wert vor `CALM_LOG.TREND_WEEKS` Wochen) */
export function calmTrend(club: Club, now: number): -1 | 0 | 1 {
  const log = club.events.calmLog;
  const before = log[log.length - CALM_LOG.TREND_WEEKS];
  if (before === undefined) return 0;
  return now - before >= CALM_LOG.TREND_STEP ? 1 : before - now >= CALM_LOG.TREND_STEP ? -1 : 0;
}
