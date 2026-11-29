import { seasonAwards, allStarTeam } from './awards.ts';
import type { World, SeasonArchive, StatLine, Competition } from '@ehm/schema';
import { groupsOf } from './leagues.ts';
import { regularTableOf, teamSeasonStats } from './standings.ts';
import { attendanceStats } from './stadium/stats.ts';

/**
 * Saisonarchiv: Beim Saisonwechsel werden Tabelle, Endplatzierung und Mannschaftsstatistik
 * der Liga sowie die Statistik jedes Spielers festgehalten (für Profile und die Liga-Ansicht).
 */

/** Abgeschlossene Saison archivieren (nur einmal je Saison): ein Eintrag je Liga (Staffel), Ehrungen beim Wettbewerb */
export function archiveSeason(world: World): World {
  let w = world;
  for (const comp of world.competitions) w = archiveComp(w, comp);
  return w;
}

function archiveComp(world: World, comp: Competition): World {
  const groups = groupsOf(comp);
  if (world.archive.some((a) => a.season === comp.year && groups.includes(a.leagueId))) return world;
  const entries: SeasonArchive[] = groups.map((lid, gi) => {
    const clubs: SeasonArchive['clubs'] = {};
    for (const c of world.clubs) if (c.leagueId === lid) clubs[c.id] = { name: c.name, shortName: c.shortName };
    return {
      season: comp.year,
      leagueId: lid,
      champion: comp.champion,
      relegated: comp.down.find((id) => clubs[id]) ?? (comp.relegated && clubs[comp.relegated] ? comp.relegated : null),
      table: regularTableOf(world, comp, lid),
      finalStandings: comp.groupStandings?.[lid] ?? comp.finalStandings ?? null,
      teams: { regular: teamSeasonStats(world, 'regular', lid), post: teamSeasonStats(world, 'post', lid) },
      clubs,
      attendance: { regular: attendanceStats(world, 'regular', lid), post: attendanceStats(world, 'post', lid) },
      awards: gi === 0 ? [...seasonAwards(world, comp), ...allStarTeam(world, comp)] : [],
    };
  });
  const leagueOfClubId = new Map(world.clubs.map((c) => [c.id, c.leagueId]));
  const reg = comp.stats.regular, post = comp.stats.post;
  const players = world.players.map((p) => {
    const r: StatLine | undefined = reg[p.id], q: StatLine | undefined = post[p.id];
    if (!r && !q) return p;
    const lid = leagueOfClubId.get((r ?? q)!.clubId) ?? comp.leagueId;
    if (p.career.some((x) => x.season === comp.year && x.leagueId === lid)) return p;
    return { ...p, career: [...p.career, { season: comp.year, leagueId: lid, regular: r ?? null, post: q ?? null }] };
  });
  return { ...world, players, archive: [...world.archive, ...entries] };
}

/** Bezeichnung einer Saison: 2026 → „2026/27“ */
export const seasonLabel = (year: number) => `${year}/${String(year + 1).slice(2)}`;
