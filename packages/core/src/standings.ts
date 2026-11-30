import type { World, Competition, Fixture, League, Stage } from '@ehm/schema';
import { standings } from './season.ts';
import type { StandingRow } from './season.ts';
import { humanClub } from './managers.ts';
import { compOfLeague } from './leagues.ts';
import { pointPenalty } from './economy.ts';

/** Tabelle, Form der letzten Spiele und Mannschaftsstatistik */

export function leagueOf(world: World, comp: Competition): League {
  const l = world.leagues.find((x) => x.id === comp.leagueId);
  if (!l) throw new Error(`Liga ${comp.leagueId} fehlt`);
  return l;
}

// ---------------------------------------------------------------- Tabelle

/** Tabelle einer Liga (Staffel) in einem Wettbewerb */
export function regularTableOf(world: World, comp: Competition, leagueId: string): StandingRow[] {
  const league = world.leagues.find((l) => l.id === leagueId) ?? leagueOf(world, comp);
  const ids = world.clubs.filter((c) => c.leagueId === leagueId).map((c) => c.id);
  const set = new Set(ids);
  const games = comp.fixtures
    .filter((f) => f.stage === 'regular' && f.result && set.has(f.home))
    .map((f) => ({ home: f.home, away: f.away, score: f.result!.score, decidedIn: f.result!.decidedIn }));
  const rows = standings(ids, games, league.format.points);
  // Punktabzug (Lizenzauflage wegen Schulden, economy.ts seasonEndDebt)
  const pen = ids.map((id) => [id, pointPenalty(world.clubs.find((c) => c.id === id), comp.year)] as const).filter(([, p]) => p > 0);
  if (!pen.length) return rows;
  for (const [id, p] of pen) { const r = rows.find((x) => x.clubId === id)!; r.pts -= p; r.penalty = p; }
  return rows.sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
}

/**
 * Hauptrunden-Tabelle einer Liga (Staffel); ohne Angabe die Liga des Managers.
 * Leer, wenn die Liga in dieser Saison keinen Wettbewerb hat.
 */
export function regularTable(world: World, leagueId?: string): StandingRow[] {
  const lid = leagueId ?? (humanClub(world)?.leagueId ?? world.competitions[0]?.leagueId);
  if (!lid) return [];
  const comp = compOfLeague(world, lid);
  return comp ? regularTableOf(world, comp, lid) : [];
}

// ---------------------------------------------------------------- Form & Teamstatistik

export type FormCode = 'S' | 'SnV' | 'NnV' | 'N';

/** Ergebnisse der letzten `n` Spiele eines Vereins (ältestes zuerst) */
export function lastResults(comp: Competition, clubId: string, n = 5, stage?: Stage): { code: FormCode; fixture: Fixture }[] {
  const games = comp.fixtures
    .filter((f) => f.result && (f.home === clubId || f.away === clubId) && (!stage || f.stage === stage))
    .sort((a, b) => a.day - b.day);
  return games.slice(-n).map((f) => {
    const side = f.home === clubId ? 0 : 1;
    const won = f.result!.score[side] > f.result!.score[1 - side];
    const ot = f.result!.decidedIn !== 'REG';
    return { code: won ? (ot ? 'SnV' : 'S') : ot ? 'NnV' : 'N', fixture: f };
  });
}

export interface TeamSeasonStats {
  clubId: string;
  gp: number;
  gf: number;
  ga: number;
  sog: number;
  sogA: number;
  att: number;
  attA: number;
  xg: number;
  xgA: number;
  pp: number;
  ppg: number;
  /** Unterzahlsituationen = Überzahlspiele des Gegners */
  pk: number;
  ppgA: number;
  shg: number;
  shgA: number;
  pim: number;
  fow: number;
  fol: number;
  hits: number;
  blocks: number;
  /** Spiele mit Detailstatistik (ältere Spielstände haben sie nicht für alle Spiele) */
  detailed: number;
}

/** Mannschaftsstatistik für Hauptrunde oder Nachsaison */
export function teamSeasonStats(world: World, bucket: 'regular' | 'post', leagueId?: string): TeamSeasonStats[] {
  const lid = leagueId ?? (humanClub(world)?.leagueId ?? world.competitions[0]?.leagueId);
  const comp = lid ? compOfLeague(world, lid) : null;
  if (!comp) return [];
  const ids = world.clubs.filter((c) => c.leagueId === lid).map((c) => c.id);
  const rows = new Map<string, TeamSeasonStats>(ids.map((id) => [id, {
    clubId: id, gp: 0, gf: 0, ga: 0, sog: 0, sogA: 0, att: 0, attA: 0, xg: 0, xgA: 0, pp: 0, ppg: 0, pk: 0, ppgA: 0,
    shg: 0, shgA: 0, pim: 0, fow: 0, fol: 0, hits: 0, blocks: 0, detailed: 0,
  }]));
  for (const f of comp.fixtures) {
    if (!f.result || (bucket === 'regular') !== (f.stage === 'regular')) continue;
    const r = f.result;
    ([0, 1] as const).forEach((side) => {
      const row = rows.get(side === 0 ? f.home : f.away);
      if (!row) return;
      const o = 1 - side;
      row.gp++;
      row.gf += r.score[side]; row.ga += r.score[o];
      // Penaltyschießen: Siegtreffer zählt nicht als Tor in der Statistik
      if (r.decidedIn === 'SO') { if (r.score[side] > r.score[o]) row.gf--; else row.ga--; }
      row.sog += r.shots[side]; row.sogA += r.shots[o];
      if (r.team) {
        const m = r.team[side], t = r.team[o];
        row.detailed++;
        row.att += m.att; row.attA += t.att; row.xg += m.xg; row.xgA += t.xg;
        row.pp += m.pp; row.ppg += m.ppg; row.pk += t.pp; row.ppgA += t.ppg;
        row.shg += m.shg; row.shgA += t.shg; row.pim += m.pim; row.fow += m.fow; row.fol += t.fow;
        row.hits += m.hits; row.blocks += m.blocks;
      }
    });
  }
  return [...rows.values()];
}
