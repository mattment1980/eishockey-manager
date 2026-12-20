import { clubOf, p12On } from '../base/index.ts';
import { INPUT_MSG, type Refused, isDay, refuseInput } from '../base/index.ts';
import { outsidePressures } from '../team/index.ts';
import type { World, Fixture, Matchplan, TestGame } from '@ehm/schema';
import { humanComp } from '../base/index.ts';
import { simulateMatch } from '../engine/index.ts';
import { matchInputFor } from './matchday.ts';
import { updateAfterGames } from '../lineup/index.ts';
import { updateCondition } from '../training/index.ts';
import { updateFamiliarity } from '../lineup/index.ts';
import { gameInjuries } from '../training/index.ts';
import { addDays, formatDate, hash01 } from '../base/index.ts';
import { teamStrength } from '../lineup/index.ts';
import { bookExpense } from '../base/index.ts';
import { averagePrice } from '../arena/index.ts';
import { addNews } from '../base/index.ts';
import { fmtNum } from '../base/index.ts';
import { TEST } from '../config/season.ts';
import { summerOf, setSummer } from '../base/index.ts';
import { inCamp, campWindow } from '../training/index.ts';

/**
 * Testspiele in der Vorbereitung (Sommerpause ab dem Saisonwechsel).
 * Der Manager plant 4–6 Spiele (Datum, Gegner aus der Liga, Heim/Auswärts) und spielt sie live oder sofort.
 * Wirkung wie ein echtes Spiel, aber ohne Statistik: Reihenchemie, Taktik-Eingespieltheit, Fitness/Form,
 * Moral, Verletzungsrisiko; Heimspiele bringen etwas Eintritt, Ergebnisse bewegen die Fanstimmung leicht.
 * Ungespielte Spiele simuliert der Ablauf der Sommerpause, wenn ihr Datum überschritten wird.
 */

export { TEST };

/** Mögliche Termine: Freitage und Sonntage ab dem 7. August bis zum Ende des Testspielfensters (05.09., spätestens 3 Tage vor dem ersten Spieltag) */
export function testSlots(world: World): string[] {
  const comp = humanComp(world);
  if (!comp) return [];
  const first = comp.fixtures.find((f) => f.day === 1)?.date ?? `${world.season}-09-15`;
  const out: string[] = [];
  const end = [addDays(first, -3), campWindow(world.season).to].sort()[0];
  for (let d = `${world.season}-08-07`; d <= end; d = addDays(d, 1)) {
    const wd = new Date(`${d}T12:00:00Z`).getUTCDay();
    if (wd === 5 || wd === 0) out.push(d);
  }
  return out;
}

/** Testspiele eines Vereins (Z-2b: am Verein, bleiben bis zum Saisonstart) */
export const testsOf = (world: World, clubId: string) => summerOf(world, clubId).tests;
const tests = testsOf;
const setTests = (world: World, clubId: string, list: TestGame[]): World => setSummer(world, clubId, (s) => ({ ...s, tests: [...list].sort((a, b) => (a.date < b.date ? -1 : 1)) }));

/** Grund, warum ein Testspiel nicht angesetzt werden kann (null = möglich) */
export function testBlocked(world: World, clubId: string, date: string): string | null {
  const list = tests(world, clubId);
  if (list.length >= TEST.MAX) return `höchstens ${TEST.MAX} Testspiele`;
  if (list.some((t) => t.date === date)) return 'an diesem Tag ist schon ein Spiel';
  if (list.some((t) => Math.abs((Date.parse(t.date) - Date.parse(date)) / 86400000) < 2)) return 'mindestens ein Tag Pause zwischen zwei Spielen';
  if (date < world.date) return 'liegt in der Vergangenheit';
  if (inCamp(world, clubId, date)) return 'die Mannschaft ist im Trainingslager';
  return null;
}

export function scheduleTest(world: World, clubId: string, date: string, opponent: string, home: boolean): World;
export function scheduleTest(world: World, clubId: string, date: string, opponent: string, home: boolean): World | Refused {
  if (!isDay(date)) return refuseInput(world, INPUT_MSG.date);
  if (typeof home !== 'boolean') return refuseInput(world);
  if (opponent === clubId || !clubOf(world, opponent)) return refuseInput(world, INPUT_MSG.unknown);
  if (testBlocked(world, clubId, date)) return world;
  return setTests(world, clubId, [...tests(world, clubId), { id: `t${date.replace(/-/g, '')}`, date, opponent, home, result: null, attendance: 0 }]);
}

export const removeTest = (world: World, clubId: string, id: string): World => setTests(world, clubId, tests(world, clubId).filter((t) => t.id !== id || !!t.result));

/** Der Co-Trainer plant 4 Spiele: zwei leichtere, ein gleich starker, ein starker Gegner, abwechselnd Heim/Auswärts */
export function coachPlanTests(world: World, clubId: string): World {
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const me = clubOf(world, clubId)!;
  const str = (id: string) => { const c = clubOf(world, id)!; return c.matchplan ? teamStrength(c.matchplan, byId) : 0; };
  const others = world.clubs.filter((c) => c.id !== clubId && c.leagueId === me.leagueId && c.matchplan).map((c) => c.id).sort((a, b) => str(a) - str(b));
  if (!others.length) return world;
  const used = new Set(tests(world, clubId).map((t) => t.opponent));
  const pickFrom = (ids: string[]) => ids.find((id) => !used.has(id)) ?? ids[0];
  const n = others.length;
  const wish = [pickFrom(others.slice(0, Math.ceil(n / 3))), pickFrom(others.slice(Math.floor(n / 3), Math.ceil((2 * n) / 3))), pickFrom(others.slice(0, Math.ceil(n / 2)).reverse()), pickFrom([...others].reverse())];
  let w = world;
  let k = 0;
  for (const date of testSlots(world)) {
    if (tests(w, clubId).length >= TEST.MIN || k >= wish.length) break;
    if (testBlocked(w, clubId, date)) continue;
    const opp = wish[k];
    used.add(opp);
    w = scheduleTest(w, clubId, date, opp, tests(w, clubId).length % 2 === 0);
    k++;
  }
  return w;
}

/** Spielpaarung als Pseudo-Spiel (ohne Statistik) */
export function testFixture(world: World, clubId: string, t: TestGame): Fixture {
  return { id: `test-${world.season}-${t.id}`, stage: 'regular', day: 0, home: t.home ? clubId : t.opponent, away: t.home ? t.opponent : clubId, date: t.date };
}

export function testInput(world: World, clubId: string, t: TestGame) {
  const f = testFixture(world, clubId, t);
  return { ...matchInputFor(world, f), homeEdge: TEST.HOME_EDGE };
}

/**
 * Testspiel austragen. Das Ergebnis rechnet immer `core` selbst – gleiche Eingabe und gleicher Startwert ergeben dasselbe Spiel wie
 * das Live-Spiel der Oberfläche; ein Ergebnis von außen wird nicht angenommen (A-58)
 */
export function playTest(world: World, clubId: string, testId: string): World {
  const t = tests(world, clubId).find((x) => x.id === testId);
  if (!t || t.result) return world;
  const fixture = testFixture(world, clubId, t);
  const input = testInput(world, clubId, t);
  const result = simulateMatch({ ...input, keepEvents: false });
  const games = [{ fixture, result, plans: [input.home.plan, input.away.plan] as [Matchplan, Matchplan], temps: [...input.home.players, ...input.away.players] }];
  let w = updateAfterGames(world, games, p12On() ? outsidePressures(world, [fixture]) : undefined); // P-12: Druck von außen (R18)
  w = updateCondition(w, games);
  w = updateFamiliarity(w, [fixture]);
  w = gameInjuries(w, games, t.date);
  const mySide = t.home ? 0 : 1;
  const won = result.score[mySide] > result.score[1 - mySide];
  const club = clubOf(w, clubId)!;
  const attendance = t.home ? Math.round(club.arena.capacity * (TEST.FILL + (club.mood.fans - 50) / 400 + (hash01(`test:${fixture.id}`) - 0.5) * 0.1)) : 0;
  if (attendance) w = bookExpense(w, clubId, 'tickets', -Math.round(attendance * averagePrice(club) * TEST.PRICE), 'test');
  const opp = clubOf(w, t.opponent)!;
  const score = `${result.score[mySide]}:${result.score[1 - mySide]}${result.decidedIn === 'OT' ? ' n.V.' : result.decidedIn === 'SO' ? ' n.P.' : ''}`;
  w = {
    ...w,
    clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, mood: { ...c.mood, fans: Math.round(Math.max(0, Math.min(100, c.mood.fans + (won ? 1 : -0.5))) * 10) / 10 } } : c)),
  };
  w = addNews(w, { date: t.date, kind: 'info', mine: true, topic: 'summer', text: `Testspiel ${t.home ? 'gegen' : 'bei'} ${opp.name}: ${score}${attendance ? ` (${fmtNum(attendance)} Zuschauer)` : ''}`.replace(/\.?$/, '.') });
  return setTests(w, clubId, tests(w, clubId).map((x) => (x.id === testId ? { ...x, result: { score: [result.score[mySide], result.score[1 - mySide]] as [number, number], decidedIn: result.decidedIn }, attendance } : x)));
}

/** Alle ungespielten Testspiele vor einem Datum simulieren (Ablauf der Sommerpause) */
export function playDueTests(world: World, clubId: string, before: string): World {
  let w = world;
  for (const t of tests(world, clubId)) if (!t.result && t.date < before) w = playTest(w, clubId, t.id);
  return w;
}

export const testLabel = (t: TestGame) => formatDate(t.date, true);
