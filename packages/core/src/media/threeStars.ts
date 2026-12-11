/**
 * Three Stars: die drei besten Spieler eines Spiels (Anzeige nach dem Spiel, Live und Sofort).
 * Reine Funktion aus dem Spielergebnis; Gewichte in config/season.ts (STARS).
 */
import type { MatchResult, PlayerGameStats, Side } from '../base/engineTypes.ts';
import { STARS } from '../config/index.ts';

export interface Star {
  playerId: string;
  team: Side;
  score: number;
  /** Kurzbegründung, z. B. „2 Tore, darunter das Siegtor“ */
  reason: string;
}

/** Torschütze des Siegtors (null bei Penaltyschießen oder ohne Tor-Ereignisse) */
export function winningGoalScorer(res: MatchResult): string | null {
  if (res.decidedIn === 'SO' || res.score[0] === res.score[1]) return null;
  const winner: Side = res.score[0] > res.score[1] ? 0 : 1;
  const needed = res.score[1 - winner] + 1;
  let n = 0;
  for (const e of res.events) {
    if (e.type !== 'goal' || e.team !== winner) continue;
    n++;
    if (n === needed) return e.players?.scorer ?? e.players?.shooter ?? null;
  }
  return null;
}

const isGoalie = (s: PlayerGameStats) => s.shotsAgainst > 0;

function goalieScore(s: PlayerGameStats, won: boolean): number {
  let v = s.saves * STARS.SAVE;
  if (s.shotsAgainst >= STARS.MIN_SHOTS) v += (s.saves / s.shotsAgainst - STARS.SV_BASE) * STARS.SV_FACTOR;
  if (won && s.goalsAgainst === 0 && s.shotsAgainst >= STARS.MIN_SHOTS) v += STARS.SHUTOUT;
  if (won) v += STARS.GOALIE_WIN;
  return v;
}

function skaterScore(s: PlayerGameStats, winner: boolean): number {
  return s.goals * STARS.GOAL + s.assists * STARS.ASSIST + (winner ? STARS.WINNER : 0) + s.plusMinus * STARS.PLUS_MINUS
    + s.shotsOnGoal * STARS.SHOT_ON_GOAL + s.blocks * STARS.BLOCK + s.hits * STARS.HIT + s.takeaways * STARS.TAKEAWAY;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function reasonOf(s: PlayerGameStats, winner: boolean, won: boolean): string {
  if (isGoalie(s)) {
    const sv = Math.round((s.saves / s.shotsAgainst) * 1000) / 10;
    const so = won && s.goalsAgainst === 0 ? ', Shutout' : '';
    return `${plural(s.saves, 'Parade', 'Paraden')} (${String(sv).replace('.', ',')} %)${so}`;
  }
  const parts: string[] = [];
  if (s.goals) parts.push(plural(s.goals, 'Tor', 'Tore') + (winner ? (s.goals > 1 ? ', darunter das Siegtor' : ' – das Siegtor') : ''));
  if (s.assists) parts.push(plural(s.assists, 'Vorlage', 'Vorlagen'));
  if (!parts.length) {
    if (s.blocks >= 2) parts.push(plural(s.blocks, 'geblockter Schuss', 'geblockte Schüsse'));
    if (s.hits >= 3) parts.push(plural(s.hits, 'Check', 'Checks'));
    if (s.shotsOnGoal >= 3) parts.push(plural(s.shotsOnGoal, 'Schuss aufs Tor', 'Schüsse aufs Tor'));
  }
  if (s.plusMinus >= 2) parts.push(`+${s.plusMinus}`);
  return parts.join(', ') || 'starke Defensivarbeit';
}

/** Die drei Sterne des Spiels, bester zuerst. Bei Gleichstand: Sieger vor Verlierer, dann mehr Eiszeit. */
export function threeStars(res: MatchResult): Star[] {
  const gwg = winningGoalScorer(res);
  const winSide: Side | null = res.score[0] === res.score[1] ? null : res.score[0] > res.score[1] ? 0 : 1;
  return res.playerStats
    .filter((s) => (s.toi > 0 || s.shotsAgainst > 0) && !s.playerId.startsWith('nw:')) // keine Nachwuchs-Platzhalter (S-16)
    .map((s) => {
      const won = s.team === winSide;
      const winner = s.playerId === gwg;
      return { s, won, score: isGoalie(s) ? goalieScore(s, won) : skaterScore(s, winner), reason: reasonOf(s, winner, won) };
    })
    .sort((a, b) => b.score - a.score || Number(b.won) - Number(a.won) || b.s.toi - a.s.toi || a.s.playerId.localeCompare(b.s.playerId))
    .slice(0, 3)
    .map(({ s, score, reason }) => ({ playerId: s.playerId, team: s.team, score: Math.round(score * 10) / 10, reason }));
}
