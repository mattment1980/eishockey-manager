/**
 * B-13 (B1): Kann ein Verein nach der Hauptrunde noch Heimspiele bekommen (Pre-Playoffs, Playoffs, Playdowns)?
 * Blattdatei: liest nur den Wettbewerb, keine Abhängigkeit zu großen Modulen (Hochrechnung in `budget.ts`).
 */
import type { Series, World } from '@ehm/schema';
import { compOf } from '../base/index.ts';

const STAGE_ORDER: Record<string, number> = { prePlayoffs: 1, playoffs: 2, playdowns: 1 };
const inSeries = (s: Series, clubId: string) => s.high === clubId || s.low === clubId;

/**
 * true, sobald für den Verein nach der Hauptrunde nichts mehr kommt: Playoffs verpasst (keine Serie und nicht direkt gesetzt),
 * ausgeschieden, Meister bzw. in den Playdowns gerettet, oder der Wettbewerb ist beendet. Vor dem Ende der Hauptrunde immer false
 * (dann gilt die Erwartung aus dem Saisonziel).
 */
export function postseasonOver(world: World, clubId: string): boolean {
  const comp = compOf(world, clubId);
  if (!comp || !comp.finalStandings) return false;
  if (comp.finished) return true;
  const mine = comp.series.filter((s) => inSeries(s, clubId));
  if (mine.some((s) => s.winner === null)) return false;
  const exists = (stage: string, round: number) => comp.series.some((s) => s.stage === stage && s.roundNo === round);
  const open = (stage: string, round: number) => comp.series.some((s) => s.stage === stage && s.roundNo === round && s.winner === null);
  if (!mine.length) {
    // direkt für die Playoffs gesetzt und wartet, bis die Pre-Playoffs gespielt sind
    const club = world.clubs.find((c) => c.id === clubId);
    const fmt = world.leagues.find((l) => l.id === club?.leagueId)?.format;
    const table = comp.groupStandings?.[club?.leagueId ?? ''] ?? comp.finalStandings;
    const rank = table.indexOf(clubId) + 1;
    const direct = !!fmt && rank >= fmt.directPlayoffs[0] && rank <= fmt.directPlayoffs[1];
    return !(direct && open('prePlayoffs', 1) && !exists('playoffs', 2));
  }
  const last = [...mine].sort((a, b) => (STAGE_ORDER[a.stage] ?? 0) - (STAGE_ORDER[b.stage] ?? 0) || a.roundNo - b.roundNo).at(-1)!;
  const won = last.winner === clubId;
  // Pre-Playoffs gewonnen, die erste Playoff-Runde entsteht erst, wenn alle Pre-Playoff-Serien entschieden sind
  if (won && last.stage === 'prePlayoffs') return exists('playoffs', 2);
  // Playdowns Runde 1 verloren: Playdown-Finale folgt, wenn alle Serien der Runde entschieden sind
  if (!won && last.stage === 'playdowns' && last.roundNo === 1) return !open('playdowns', 1);
  return true;
}

/**
 * Erreichte Runden nach der Hauptrunde (eine Regel für Auszahlung der Prämien in `economy.ts` und Hochrechnung in `budget.ts`).
 * `playoffs`: in den Playoffs nach den Pre-Playoffs (erste Runde: Viertelfinale bzw. Achtelfinale über Kreuz), Playdowns zählen nicht (A-59)
 */
export function postseasonReached(world: World, clubId: string): { playoffs: boolean; final: boolean; champion: boolean } {
  const comp = compOf(world, clubId);
  const mine = comp?.series.filter((s) => inSeries(s, clubId)) ?? [];
  return { playoffs: mine.some((s) => s.stage === 'playoffs'), final: mine.some((s) => s.roundName === 'Finale'), champion: comp?.champion === clubId };
}
