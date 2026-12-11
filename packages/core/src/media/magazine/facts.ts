/**
 * Magazin „Eiszeit“ (L-02): Zahlen eines Zeitraums (Monat bzw. seit der letzten Ausgabe) aus Spielergebnissen,
 * Tabelle und Saisonstatistik. Nur öffentliche Werte – keine verdeckten Spielerwerte.
 */
import { clubOf, playClubId } from '../../base/update.ts';
import type { World, Competition, Fixture, Player, StatLine, Club } from '@ehm/schema';
import { standings, type StandingRow } from '../../competition/season.ts';
import { compOf } from '../../base/leagues.ts';
import { groupOf } from '../../base/positions.ts';
import { addDays } from '../../base/calendar.ts';
import { MAGAZINE_CFG as M } from '../../config/magazine.ts';

export interface TeamMonth {
  clubId: string;
  gp: number; w: number; otw: number; otl: number; l: number;
  gf: number; ga: number; xgf: number; xga: number;
  /** Punkte im Zeitraum (nach Liga-Wertung) und je Spiel */
  pts: number; ppg: number;
  place: number; placeStart: number;
  tablePts: number;
  /** Serien am Ende des Zeitraums (Siege bzw. Niederlagen in Folge, auch n. V.) */
  streak: number; losing: number;
  /** Punkte je Spiel der letzten 5 Spiele */
  form: number;
  /** Platz in der Saisonvorschau (Erwartung) */
  expect: number | null;
}

export interface PlayerMonth {
  id: string; clubId: string; pos: 'G' | 'D' | 'F';
  gp: number; g: number; a: number; pm: number; gr: number; gn: number;
  /** Notenschnitt im Zeitraum (null = keine Note) */
  avg: number | null;
  sa: number; ga: number; sv: number | null; gsax: number; so: number;
}

export interface Facts {
  comp: Competition;
  leagueId: string;
  ids: string[];
  n: number;
  from: string;
  to: string;
  games: Fixture[];
  table: StandingRow[];
  tableStart: StandingRow[];
  teams: Map<string, TeamMonth>;
  players: PlayerMonth[];
  /** Spieler-Gesamtstand jetzt (für den nächsten Schnappschuss) */
  totals: Record<string, [number, number, number, number, number, number, number, number]>;
  playoffs: boolean;
}

type Tot = [number, number, number, number, number, number, number, number];
const tot = (l: StatLine | undefined): Tot => (l ? [l.gp, l.g, l.a, l.pm, l.gr ?? 0, l.gn ?? 0, l.sa, l.ga] : [0, 0, 0, 0, 0, 0, 0, 0]);
const add = (a: Tot, b: Tot): Tot => a.map((x, i) => x + b[i]) as Tot;

/** Fixtures eines Vereins aufsteigend nach Datum */
export const clubGames = (comp: Competition, clubId: string, until?: string) =>
  comp.fixtures.filter((f) => f.result && (f.home === clubId || f.away === clubId) && (!until || f.date <= until)).sort((a, b) => a.date.localeCompare(b.date) || a.day - b.day);

export function streaksOf(comp: Competition, clubId: string, until: string): { streak: number; losing: number; form: number } {
  const g = clubGames(comp, clubId, until);
  let streak = 0, losing = 0;
  for (let i = g.length - 1; i >= 0; i--) {
    const side = g[i].home === clubId ? 0 : 1;
    const won = g[i].result!.score[side] > g[i].result!.score[1 - side];
    if (won && losing === 0) streak++;
    else if (!won && streak === 0) losing++;
    else break;
  }
  const last5 = g.slice(-5);
  const pts = last5.reduce((t, f) => t + pointsFor(f, clubId), 0);
  return { streak, losing, form: last5.length ? pts / last5.length : 0 };
}

/** Punkte eines Vereins aus einem Spiel (3-2-1-0) */
export function pointsFor(f: Fixture, clubId: string): number {
  const r = f.result!;
  const side = f.home === clubId ? 0 : 1;
  const won = r.score[side] > r.score[1 - side];
  return won ? (r.decidedIn === 'REG' ? 3 : 2) : r.decidedIn === 'REG' ? 0 : 1;
}

function tableAt(world: World, comp: Competition, ids: string[], leagueId: string, before: string): StandingRow[] {
  const league = world.leagues.find((l) => l.id === leagueId)!;
  const set = new Set(ids);
  const games = comp.fixtures.filter((f) => f.stage === 'regular' && f.result && set.has(f.home) && f.date <= before)
    .map((f) => ({ home: f.home, away: f.away, score: f.result!.score, decidedIn: f.result!.decidedIn }));
  return standings(ids, games, league.format.points);
}

/**
 * Zahlen des Zeitraums [from, to] für die Liga (Staffel) des Vereins.
 * snap = Saisonwerte je Spieler bei der letzten Ausgabe (leer = Saisonbeginn).
 */
export function monthFacts(world: World, clubId: string, from: string, to: string, snap: Record<string, Tot>, expect: Record<string, number>): Facts | null {
  const comp = compOf(world, clubId);
  const club = clubOf(world, clubId);
  if (!comp || !club) return null;
  const leagueId = club.leagueId;
  const ids = world.clubs.filter((c) => c.leagueId === leagueId).map((c) => c.id);
  const set = new Set(ids);
  const games = comp.fixtures.filter((f) => f.result && f.date >= from && f.date <= to && (set.has(f.home) || set.has(f.away)));
  const table = tableAt(world, comp, ids, leagueId, to);
  const tableStart = tableAt(world, comp, ids, leagueId, addDays(from, -1));
  const startedBefore = comp.fixtures.some((f) => f.result && f.stage === 'regular' && f.date < from);
  const teams = new Map<string, TeamMonth>();
  for (const id of ids) {
    const mine = games.filter((f) => f.home === id || f.away === id);
    const t: TeamMonth = {
      clubId: id, gp: mine.length, w: 0, otw: 0, otl: 0, l: 0, gf: 0, ga: 0, xgf: 0, xga: 0, pts: 0, ppg: 0,
      place: table.findIndex((r) => r.clubId === id) + 1,
      placeStart: startedBefore ? tableStart.findIndex((r) => r.clubId === id) + 1 : 0,
      tablePts: table.find((r) => r.clubId === id)?.pts ?? 0,
      ...streaksOf(comp, id, to),
      expect: expect[id] ?? null,
    };
    for (const f of mine) {
      const r = f.result!;
      const s = f.home === id ? 0 : 1;
      t.gf += r.score[s]; t.ga += r.score[1 - s];
      if (r.team) { t.xgf += r.team[s].xg; t.xga += r.team[1 - s].xg; }
      const p = pointsFor(f, id);
      t.pts += p;
      if (p === 3) t.w++; else if (p === 2) t.otw++; else if (p === 1) t.otl++; else t.l++;
    }
    t.ppg = t.gp ? t.pts / t.gp : 0;
    teams.set(id, t);
  }
  // Spieler: Saisonstand jetzt minus Schnappschuss
  const totals: Record<string, Tot> = {};
  for (const [id, l] of Object.entries(comp.stats.regular)) if (set.has(l.clubId)) totals[id] = tot(l);
  for (const [id, l] of Object.entries(comp.stats.post)) if (set.has(l.clubId)) totals[id] = add(totals[id] ?? tot(undefined), tot(l));
  const byId = new Map(world.players.map((p) => [p.id, p]));
  // Torhüter: gehaltene Tore über Erwartung und Zu-null-Spiele aus den Spielen des Zeitraums
  const gsax = new Map<string, number>(), so = new Map<string, number>();
  for (const f of games) {
    const r = f.result!;
    for (const g of r.gk ?? []) {
      const opp = (1 - g.s) as 0 | 1;
      const xg = r.team && r.shots[opp] ? (r.team[opp].xg * g.sa) / r.shots[opp] : 0;
      gsax.set(g.p, (gsax.get(g.p) ?? 0) + xg - g.ga);
      if (g.ga === 0 && g.sa >= 10 && (r.gk ?? []).filter((x) => x.s === g.s).length === 1) so.set(g.p, (so.get(g.p) ?? 0) + 1);
    }
  }
  const players: PlayerMonth[] = [];
  for (const [id, now] of Object.entries(totals)) {
    const p = byId.get(id);
    const before = snap[id] ?? tot(undefined);
    const d = now.map((x, i) => x - before[i]) as Tot;
    if (!p || d[0] <= 0) continue;
    const [gp, g, a, pm, gr, gn, sa, ga] = d;
    players.push({
      id, clubId: playClubId(p) ?? comp.stats.regular[id]?.clubId ?? '', pos: groupOf(p),
      gp, g, a, pm, gr, gn, avg: gn ? gr / gn / 2 : null, sa, ga, sv: sa ? (sa - ga) / sa : null,
      gsax: Math.round((gsax.get(id) ?? 0) * 10) / 10, so: so.get(id) ?? 0,
    });
  }
  return { comp, leagueId, ids, n: ids.length, from, to, games, table, tableStart, teams, players, totals, playoffs: games.some((f) => f.stage !== 'regular') };
}

/** Nächste Spiele eines Vereins nach einem Datum */
export function nextGames(world: World, club: Club, after: string, count = 3): { opp: Club; home: boolean; derby: boolean; date: string }[] {
  const comp = compOf(world, club.id);
  if (!comp) return [];
  return comp.fixtures.filter((f) => !f.result && f.date > after && (f.home === club.id || f.away === club.id))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, count)
    .map((f) => {
      const oppId = f.home === club.id ? f.away : f.home;
      return { opp: clubOf(world, oppId)!, home: f.home === club.id, derby: club.rivals.includes(oppId), date: f.date };
    }).filter((x) => x.opp);
}

/** Notenschnitt je Spieler eines Vereins aus den gespeicherten Einzelnoten eines Zeitraums */
export function gradesBetween(comp: Competition, clubId: string, from: string, to: string): Map<string, { sum: number; n: number }> {
  const out = new Map<string, { sum: number; n: number }>();
  for (const f of comp.fixtures) {
    if (!f.result?.grades || f.date < from || f.date > to || (f.home !== clubId && f.away !== clubId)) continue;
    const side = f.home === clubId ? 0 : 1;
    for (const [id, g] of Object.entries(f.result.grades[side])) {
      const x = out.get(id) ?? { sum: 0, n: 0 };
      x.sum += g; x.n++;
      out.set(id, x);
    }
  }
  return out;
}

/** Erwartete Punkte je Spiel aus dem Platz der Saisonvorschau */
export const expectedPpg = (rank: number | null, n: number) =>
  rank == null || n < 2 ? M.EXPECT_MID : M.EXPECT_MID + ((n + 1 - 2 * rank) / (n - 1)) * M.EXPECT_SPREAD;

export const shortName = (p: Player) => `${p.firstName} ${p.lastName}`;
