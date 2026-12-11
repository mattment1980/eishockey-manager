/** Zuschauerstatistik der Liga: Heim- und Auswärtszuschauer je Verein (aus den Heimspiel-Berichten) */
import { humanClub } from '../../base/managers.ts';
import type { AttendanceRow, World } from '@ehm/schema';

/** Zuschauer je Verein für Hauptrunde oder Nachsaison; Auswärtswerte stammen aus den Berichten der Gastgeber */
export function attendanceStats(world: World, bucket: 'regular' | 'post', leagueId?: string): AttendanceRow[] {
  const lid = leagueId ?? humanClub(world)?.leagueId;
  const clubs = world.clubs.filter((c) => !lid || c.leagueId === lid);
  const rows = new Map<string, AttendanceRow>(clubs.map((c) => [c.id, { clubId: c.id, hg: 0, home: 0, seats: 0, ag: 0, away: 0 }]));
  for (const c of clubs) {
    for (const g of c.stadium.games) {
      if (g.playoffs !== (bucket === 'post')) continue;
      const n = g.attendance.standing + g.attendance.seated + g.attendance.business;
      const h = rows.get(c.id)!;
      h.hg++; h.home += n; h.seats += c.arena.capacity;
      const a = rows.get(g.opponent);
      if (a) { a.ag++; a.away += n; }
    }
  }
  return [...rows.values()];
}
