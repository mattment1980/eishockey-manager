import type { World, Competition, Fixture, Series, Stage } from '@ehm/schema';
import { Rng } from './rng.ts';
import { roundRobinSchedule } from './season.ts';
import { addDays, onOrAfter } from './calendar.ts';
import { beginSeasonFinances } from './economy.ts';
import { regularTableOf } from './standings.ts';
import { groupsOf, leaguesOfLevel, levels, setComp } from './leagues.ts';
import { seasonEndDebt } from './forecast.ts';

/**
 * Wettbewerb nach Ligaformat: Spielplan, Hauptrunde → Pre-Playoffs → Playoffs (mit Neusetzen)
 * sowie parallel Playdowns. Der Ablauf eines Spieltags steht in matchday.ts,
 * Tabelle und Statistiken in standings.ts. Alle Funktionen sind rein: Welt rein → neue Welt raus.
 */

/** Erster Spieltag der Saison: Freitag ab Mitte September; Spieltage freitags und sonntags */
export function seasonDateOf(season: number): (day: number) => string {
  const start = onOrAfter(`${season}-09-12`, 5);
  return (day: number) => addDays(start, Math.floor((day - 1) / 2) * 7 + ((day - 1) % 2 ? 2 : 0));
}

/**
 * Wettbewerb einer Ligastufe: Spielplan je Staffel. Haben Staffeln unterschiedlich viele Runden (z. B. Oberliga
 * Nord 12 Vereine = 44 Spieltage, Süd 14 = 52), verteilt sich die kürzere Staffel auf die Spieltage der längeren.
 * Spiel-IDs tragen das Kürzel der Liga, damit sie über alle Wettbewerbe eindeutig sind.
 */
export function createCompetition(world: World, level: number, seed: number): Competition {
  const groups = leaguesOfLevel(world, level);
  const plans = groups.map((league) => {
    const ids = world.clubs.filter((c) => c.leagueId === league.id).map((c) => c.id);
    return { league, schedule: roundRobinSchedule(ids, league.format.roundRobins, new Rng(`${seed}:spielplan:${league.id}`)) };
  });
  const rounds = plans.map((p) => Math.max(0, ...p.schedule.map((f) => f.round)));
  const maxRounds = Math.max(1, ...rounds);
  const dateOf = seasonDateOf(world.season);
  const fixtures: Fixture[] = [];
  plans.forEach((p, g) => {
    const key = p.league.id;
    for (const [i, f] of p.schedule.entries()) {
      const day = rounds[g] === maxRounds ? f.round : Math.max(1, Math.round((f.round * maxRounds) / rounds[g]));
      fixtures.push({ id: `${key}-h${f.round}-${i}`, stage: 'regular' as Stage, day, date: dateOf(day), home: f.home, away: f.away });
    }
  });
  const lastRegular = dateOf(maxRounds);
  return {
    leagueId: groups[0].id,
    groups: groups.length > 1 ? groups.map((l) => l.id) : [],
    year: world.season,
    day: 0,
    transferDeadline: addDays(lastRegular, 3 - 61),
    fixtures,
    series: [],
    finalStandings: null,
    groupStandings: null,
    stats: { regular: {}, post: {} },
    youngToi: {},
    champion: null,
    relegated: null,
    down: [],
    promoted: null,
    licenceDenied: [],
    finished: false,
  };
}

export const regularDays = (comp: Competition) => Math.max(...comp.fixtures.filter((f) => f.stage === 'regular').map((f) => f.day));

export function fixturesOfDay(comp: Competition, day: number): Fixture[] {
  return comp.fixtures.filter((f) => f.day === day);
}

export function nextFixtureOf(comp: Competition, clubId: string): Fixture | null {
  return comp.fixtures.find((f) => f.day === comp.day + 1 && (f.home === clubId || f.away === clubId)) ?? null;
}

// ---------------------------------------------------------------- Phasen & Serien

/** Siege, die für eine Serie nötig sind (best of n) */
export const needed = (bestOf: number) => Math.ceil(bestOf / 2);

function seriesDone(list: Series[]): boolean {
  return list.length > 0 && list.every((s) => s.winner);
}

function makeSeries(id: string, stage: Stage, roundName: string, roundNo: number, bestOf: number, high: string, low: string): Series {
  return { id, stage, roundName, roundNo, bestOf, high, low, winsHigh: 0, winsLow: 0, winner: null };
}

/** Paarungen 1–n, 2–(n-1), … nach Hauptrundenplatz (Neusetzen je Runde). */
function pairUp(ids: string[], order: string[]): [string, string][] {
  const sorted = [...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const out: [string, string][] = [];
  for (let i = 0; i < sorted.length / 2; i++) out.push([sorted[i], sorted[sorted.length - 1 - i]]);
  return out;
}

const ROUND_NAMES: Record<number, string> = { 16: 'Achtelfinale', 8: 'Viertelfinale', 4: 'Halbfinale', 2: 'Finale' };

/** Für alle Wettbewerbe: neue Serien anlegen und die Spiele des nächsten Spieltags erzeugen */
export function prepareNextDay(world: World): World {
  let w = world;
  for (const c of world.competitions) w = setComp(w, prepareComp(w, c));
  return w;
}

/** Legt nach Bedarf neue Serien an und erzeugt die Spiele für den nächsten Spieltag eines Wettbewerbs. */
export function prepareComp(world: World, comp0: Competition): Competition {
  // Nichts zu tun (häufigster Fall): ohne Kopie zurück – Wettbewerbe sind groß
  const next0 = comp0.day + 1;
  if (comp0.finished || comp0.fixtures.some((f) => f.day === next0)) return comp0;
  if (comp0.fixtures.some((f) => f.stage === 'regular' && !f.result)) return comp0;
  // Flache Kopie reicht: unten werden nur Felder des Wettbewerbs neu gesetzt und an diese drei Listen angehängt;
  // Spiele und Serien selbst bleiben unverändert (eine tiefe Kopie aller Spielberichte kostete in den Playoffs spürbar Zeit)
  const comp: Competition = { ...comp0, fixtures: [...comp0.fixtures], series: [...comp0.series], down: [...comp0.down] };
  const league = world.leagues.find((l) => l.id === comp.leagueId)!;
  const fmt = league.format;
  const next = comp.day + 1;
  const groups = groupsOf(comp);
  const cross = groups.length > 1;

  // Hauptrunde beendet → Abschlusstabellen festhalten, erste Serien anlegen
  if (!comp.finalStandings) {
    const tables = groups.map((g) => regularTableOf(world, comp, g).map((r) => r.clubId));
    if (cross) {
      comp.groupStandings = Object.fromEntries(groups.map((g, i) => [g, tables[i]]));
      // gemischte Setzliste über Kreuz: N1, S1, N2, S2, …
      const mixed: string[] = [];
      for (let k = 0; k < Math.max(...tables.map((t) => t.length)); k++) for (const t of tables) if (t[k]) mixed.push(t[k]);
      comp.finalStandings = mixed;
    } else comp.finalStandings = tables[0];
    // Pre-Playoffs je Staffel
    groups.forEach((g, gi) => {
      const order = tables[gi];
      const gf = world.leagues.find((l) => l.id === g)!.format;
      if (gf.prePlayoffs) {
        const [a, b] = gf.prePlayoffs;
        pairUp(order.slice(a - 1, b), order).forEach(([h, l], i) => comp.series.push(makeSeries(`${g}-pre${i + 1}`, 'prePlayoffs', cross ? `Pre-Playoffs ${shortGroup(world, g)}` : 'Pre-Playoffs', 1, gf.prePlayoffBestOf, h, l)));
      }
      if (gf.playdowns) {
        const [a, b] = gf.playdowns;
        pairUp(order.slice(a - 1, b), order).forEach(([h, l], i) => comp.series.push(makeSeries(`${g}-pd1-${i + 1}`, 'playdowns', 'Playdowns', 1, gf.playdownBestOf, h, l)));
      }
      if (gf.lastPlaceDown && order.length) comp.down.push(order[order.length - 1]);
    });
    if (!fmt.prePlayoffs) {
      const ids = groups.flatMap((g, gi) => tables[gi].slice(fmt.directPlayoffs[0] - 1, fmt.directPlayoffs[1]));
      firstPlayoffRound(world, comp, ids, tables);
    }
    if (comp.down.length && !comp.relegated) comp.relegated = comp.down[0];
  }
  const order = comp.finalStandings!;

  // Playoff-Strang
  const byRound = (stage: Stage, round: number) => comp.series.filter((s) => s.stage === stage && s.roundNo === round);
  const pre = byRound('prePlayoffs', 1);
  if (fmt.prePlayoffs && seriesDone(pre) && byRound('playoffs', 2).length === 0) {
    const tables = groups.map((g) => comp.groupStandings?.[g] ?? order);
    const ids = groups.flatMap((g, gi) => [...tables[gi].slice(fmt.directPlayoffs[0] - 1, fmt.directPlayoffs[1]), ...pre.filter((s) => s.id.startsWith(`${g}-`)).map((s) => s.winner!)]);
    firstPlayoffRound(world, comp, ids, tables);
  }
  for (let r = 2; r < 10; r++) {
    const cur = byRound('playoffs', r);
    if (!seriesDone(cur) || byRound('playoffs', r + 1).length) continue;
    const winners = cur.map((s) => s.winner!);
    if (winners.length === 1) {
      comp.champion = winners[0];
    } else {
      pairUp(winners, order).forEach(([h, l], i) => comp.series.push(makeSeries(`${comp.leagueId}-po${r + 1}-${i + 1}`, 'playoffs', ROUND_NAMES[winners.length] ?? 'Playoffs', r + 1, fmt.playoffBestOf, h, l)));
    }
  }

  // Playdown-Strang: Verlierer der ersten Runde spielen den Absteiger aus
  const pd1 = byRound('playdowns', 1);
  if (seriesDone(pd1) && byRound('playdowns', 2).length === 0) {
    const losers = pd1.map((s) => (s.winner === s.high ? s.low : s.high));
    if (losers.length === 1) { comp.relegated = losers[0]; comp.down = [...comp.down, losers[0]]; }
    else pairUp(losers, order).forEach(([h, l], i) => comp.series.push(makeSeries(`${comp.leagueId}-pd2-${i + 1}`, 'playdowns', 'Playdown-Finale', 2, fmt.playdownBestOf, h, l)));
  }
  const pd2 = byRound('playdowns', 2);
  if (seriesDone(pd2) && !pd2.some((s) => comp.down.includes(s.winner === s.high ? s.low : s.high))) {
    const s = pd2[0];
    const loser = s.winner === s.high ? s.low : s.high;
    comp.relegated = comp.relegated ?? loser;
    comp.down = [...comp.down, loser];
  }

  // Spiele für offene Serien (Abstand 2–3 Tage)
  const lastDate = comp.fixtures.filter((f) => f.day === comp.day).map((f) => f.date).sort().pop() ?? world.date;
  const gameDate = addDays(lastDate, comp.fixtures.some((f) => f.day === comp.day && f.stage === 'regular') ? 5 : next % 2 ? 2 : 3);
  for (const s of comp.series) {
    if (s.winner) continue;
    const gameNo = s.winsHigh + s.winsLow + 1;
    const highHome = gameNo % 2 === 1;
    comp.fixtures.push({
      id: `${s.id}-g${gameNo}`, stage: s.stage, day: next, date: gameDate,
      home: highHome ? s.high : s.low, away: highHome ? s.low : s.high, seriesId: s.id, gameNo,
    });
  }
  const playoffsOver = !!comp.champion;
  const pdSeries = comp.series.filter((x) => x.stage === 'playdowns');
  const hasPD = groups.some((g) => world.leagues.find((l) => l.id === g)!.format.playdowns);
  const playdownsOver = !hasPD || (pdSeries.length > 0 && pdSeries.every((x) => x.winner));
  if (!comp.fixtures.some((f) => f.day === next) && playoffsOver && playdownsOver) comp.finished = true;
  return comp;
}

const shortGroup = (world: World, leagueId: string) => {
  const l = world.leagues.find((x) => x.id === leagueId);
  return l?.region === 'north' ? 'Nord' : l?.region === 'south' ? 'Süd' : (l?.shortName ?? '');
};

/**
 * Erste Playoff-Runde. Eine Staffel: 1–8, 2–7 … (Neusetzen). Zwei Staffeln (Oberliga): Achtelfinale über Kreuz –
 * Platz k der einen Staffel gegen Platz (9−k) der anderen, Best-of `crossFirstBestOf`.
 */
function firstPlayoffRound(world: World, comp: Competition, ids: string[], tables: string[][]) {
  const fmt = world.leagues.find((l) => l.id === comp.leagueId)!.format;
  const groups = groupsOf(comp);
  if (groups.length < 2) {
    pairUp(ids, comp.finalStandings!).forEach(([h, l], i) => comp.series.push(makeSeries(`${comp.leagueId}-po2-${i + 1}`, 'playoffs', ROUND_NAMES[ids.length] ?? 'Playoffs', 2, fmt.playoffBestOf, h, l)));
    return;
  }
  // je Staffel nach Hauptrundenplatz sortiert (Pre-Playoff-Sieger hinten)
  const per = groups.map((g, gi) => ids.filter((id) => tables[gi].includes(id)).sort((a, b) => tables[gi].indexOf(a) - tables[gi].indexOf(b)));
  const n = Math.min(per[0].length, per[1].length);
  const pairs: [string, string][] = [];
  for (let k = 0; k < n; k++) {
    // Heimrecht: der jeweils besser platzierte Verein der Paarung
    pairs.push([per[0][k], per[1][n - 1 - k]]);
  }
  const fixed = pairs.map(([a, b]) => (per[0].indexOf(a) <= per[1].indexOf(b) ? [a, b] : [b, a]) as [string, string]);
  const name = fixed.length === 8 ? 'Achtelfinale' : ROUND_NAMES[fixed.length * 2] ?? 'Playoffs';
  fixed.forEach(([h, l], i) => comp.series.push(makeSeries(`${comp.leagueId}-po2-${i + 1}`, 'playoffs', name, 2, fixed.length === 8 ? fmt.crossFirstBestOf : fmt.playoffBestOf, h, l)));
}

/** Neue Saison anlegen: Spielplan, Finanzplanung, erste Spiele. */
export function beginSeason(world: World, seed: number): World {
  const competitions = levels(world).filter((lv) => leaguesOfLevel(world, lv).some((l) => l.playable) && world.clubs.some((c) => leaguesOfLevel(world, lv).some((l) => l.id === c.leagueId))).map((lv) => createCompetition(world, lv, seed));
  const w = { ...world, date: `${world.season}-08-01`, competitions };
  return prepareNextDay(beginSeasonFinances(seasonEndDebt(w, w.season)));
}

/** Anzeigename einer Spielphase (Pre-Playoffs und Playdowns behalten ihren Namen, T-17) */
export function stageName(stage: Stage): string {
  return stage === 'prePlayoffs' ? 'Pre-Playoffs' : stage === 'playdowns' ? 'Playdowns' : stage === 'regular' ? 'Hauptrunde' : 'Playoffs';
}

export function stageLabel(comp: Competition, clubId?: string): string {
  if (comp.finished) return 'Saison beendet';
  if (clubId) {
    // Staffeln haben unterschiedlich viele Spieltage: zählen über die Spiele des Vereins
    const own = comp.fixtures.filter((f) => f.stage === 'regular' && (f.home === clubId || f.away === clubId));
    const played = own.filter((f) => f.result).length;
    if (played < own.length) return `Hauptrunde · Spieltag ${played + 1} von ${own.length}`;
  }
  const next = comp.fixtures.filter((f) => f.day === comp.day + 1);
  if (next.some((f) => f.stage === 'regular')) return `Hauptrunde · Spieltag ${comp.day + 1} von ${regularDays(comp)}`;
  const names = [...new Set(next.map((f) => comp.series.find((s) => s.id === f.seriesId)?.roundName).filter(Boolean))];
  return names.join(' · ') || 'Playoffs';
}
