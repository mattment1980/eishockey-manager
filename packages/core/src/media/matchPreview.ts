/**
 * Vorbericht vor einem Pflichtspiel: Tabelle, Form, direkter Vergleich, Ausfälle, Schlüsselduell, Einschätzung.
 * Reine Funktion aus der Welt vor dem Anpfiff (Anzeige im Live-Spiel); Schwellen in config/season.ts (PREVIEW).
 */
import { clubOf, playClubId, squadOf } from '../base/update.ts';
import type { Club, Fixture, Player, World } from '@ehm/schema';
import { compOf } from '../base/leagues.ts';
import { stageName } from '../competition/competition.ts';
import { regularTable, lastResults, type FormCode } from '../competition/standings.ts';
import { teamStrength } from '../lineup/lineup.ts';
import { PREVIEW } from '../config/index.ts';
import { injuryStatus } from '../base/availability.ts';

export interface MatchPreviewAbsence { playerId: string; reason: 'verletzt' | 'gesperrt' }

export interface MatchPreviewTeam {
  clubId: string;
  /** Tabellenplatz (null = noch keine Tabelle) */
  place: number | null;
  /** letzte 5 Spiele, ältestes zuerst */
  form: FormCode[];
  /** Kaderstärke der Aufstellung (Skala wie teamStrength, Anzeige /10) */
  strength: number;
  absent: MatchPreviewAbsence[];
  /** bester Scorer der Saison (Punkte vor dem Spiel) */
  topScorer: { playerId: string; goals: number; points: number } | null;
  /** Torhüter laut Aufstellung mit Saison-Fangquote (null = noch keine Schüsse) */
  goalie: { playerId: string; svPct: number | null } | null;
}

export interface MatchPreview {
  teams: [MatchPreviewTeam, MatchPreviewTeam];
  /** Saisonspiele gegeneinander, aus Sicht des Heimteams dieses Spiels */
  meetings: { score: [number, number]; decidedIn: string; homeWasHome: boolean }[];
  /** Einschätzung aus der Kaderstärke */
  role: 'home' | 'away' | 'open';
  derby: boolean;
  topGame: boolean;
  /** Schlagzeile (Kommentator-Einstieg) */
  headline: string;
  /** Testspiel in der Sommerpause (keine Tabelle, keine Form) */
  friendly?: boolean;
}

function team(world: World, fixture: Fixture, c: Club, byId: Map<string, Player>): MatchPreviewTeam {
  const comp = compOf(world, c.id)!;
  const table = fixture.stage === 'regular' ? regularTable(world, c.leagueId) : [];
  const played = table.some((r) => r.gp > 0);
  const plan = c.matchplan;
  const bucket = fixture.stage === 'regular' ? comp.stats.regular : comp.stats.post;
  const squad = squadOf(world, c.id);
  const absent: MatchPreviewAbsence[] = squad
    .filter((p) => p.suspended > 0 || injuryStatus(p, fixture.date) === 'injured')
    .map((p) => ({ playerId: p.id, reason: p.suspended > 0 ? 'gesperrt' as const : 'verletzt' as const }));
  let top: MatchPreviewTeam['topScorer'] = null;
  for (const p of squad) {
    const s = bucket[p.id];
    if (!s || p.position === 'G') continue;
    const pts = s.g + s.a;
    if (pts > 0 && (!top || pts > top.points || (pts === top.points && s.g > top.goals))) top = { playerId: p.id, goals: s.g, points: pts };
  }
  const gid = plan?.goalies[0];
  const gs = gid ? bucket[gid] : undefined;
  return {
    clubId: c.id,
    place: played ? table.findIndex((r) => r.clubId === c.id) + 1 || null : null,
    form: lastResults(comp, c.id, 5).map((r) => r.code),
    strength: plan ? teamStrength(plan, byId) : 0,
    absent,
    topScorer: top,
    goalie: gid ? { playerId: gid, svPct: gs && gs.sa > 0 ? (gs.sa - gs.ga) / gs.sa : null } : null,
  };
}

/** Ortsname wie im Kommentar („Kaufbeuren empfängt Ludwigshafen“) */
const nameOf = (c: Club) => c.city || c.name;

function headlineOf(clubs: [Club, Club], t: [MatchPreviewTeam, MatchPreviewTeam], p: Pick<MatchPreview, 'role' | 'derby' | 'topGame'>, fixture: Fixture): string {
  const [h, a] = clubs;
  if (fixture.stage !== 'regular') return `${stageName(fixture.stage)}: ${nameOf(h)} gegen ${nameOf(a)} – jetzt zählt jedes Spiel.`;
  if (p.derby) return `Derby-Zeit! ${nameOf(h)} empfängt ${nameOf(a)} – hier geht es um mehr als drei Punkte.`;
  if (p.topGame) return `Spitzenspiel: Der ${t[0].place}. empfängt den ${t[1].place}.`;
  if (t[0].place && t[1].place) {
    if (p.role === 'home') return `${nameOf(h)} (${t[0].place}.) geht als Favorit ins Spiel gegen ${nameOf(a)} (${t[1].place}.).`;
    if (p.role === 'away') return `${nameOf(a)} (${t[1].place}.) reist als Favorit zu ${nameOf(h)} (${t[0].place}.).`;
    return `Offene Partie: ${nameOf(h)} (${t[0].place}.) gegen ${nameOf(a)} (${t[1].place}.).`;
  }
  return p.role === 'open' ? `Auf dem Papier ein offenes Duell: ${nameOf(h)} gegen ${nameOf(a)}.`
    : `${nameOf(p.role === 'home' ? h : a)} geht als Favorit in die Partie.`;
}

/** Vorbericht zu einem Pflichtspiel (vor dem Anpfiff aufrufen) */
export function matchPreview(world: World, fixture: Fixture): MatchPreview {
  const clubs = [fixture.home, fixture.away].map((id) => clubOf(world, id)!) as [Club, Club];
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const teams = clubs.map((c) => team(world, fixture, c, byId)) as [MatchPreviewTeam, MatchPreviewTeam];
  const comp = compOf(world, fixture.home)!;
  const meetings = comp.fixtures
    .filter((f) => f.result && f.id !== fixture.id && ((f.home === fixture.home && f.away === fixture.away) || (f.home === fixture.away && f.away === fixture.home)))
    .sort((x, y) => x.day - y.day)
    .map((f) => {
      const same = f.home === fixture.home;
      const s = f.result!.score;
      return { score: (same ? [s[0], s[1]] : [s[1], s[0]]) as [number, number], decidedIn: f.result!.decidedIn, homeWasHome: same };
    });
  const gap = teams[0].strength - teams[1].strength;
  const role = gap >= PREVIEW.FAVORITE_GAP ? 'home' : gap <= -PREVIEW.FAVORITE_GAP ? 'away' : 'open';
  const derby = clubs[0].rivals.includes(clubs[1].id) || clubs[1].rivals.includes(clubs[0].id);
  const topGame = !!teams[0].place && !!teams[1].place && teams[0].place <= PREVIEW.TOP_GAME_PLACES && teams[1].place <= PREVIEW.TOP_GAME_PLACES;
  const base = { role, derby, topGame } as const;
  return { teams, meetings, ...base, headline: headlineOf(clubs, teams, base, fixture) };
}

/**
 * Vorbericht zu einem Testspiel in der Sommerpause (L-01): Kaderstärke, Ausfälle und Torhüter wie im Pflichtspiel,
 * ohne Tabelle, Form und direkten Vergleich. `sides` = [Heim, Gast].
 */
export function friendlyPreview(world: World, sides: [Club, Club], date: string): MatchPreview {
  const byId = new Map(world.players.map((p) => [p.id, p]));
  const teams = sides.map((c): MatchPreviewTeam => {
    const absent: MatchPreviewAbsence[] = world.players
      .filter((p) => playClubId(p) === c.id && (p.suspended > 0 || injuryStatus(p, date) === 'injured'))
      .map((p) => ({ playerId: p.id, reason: p.suspended > 0 ? 'gesperrt' as const : 'verletzt' as const }));
    const gid = c.matchplan?.goalies[0];
    return { clubId: c.id, place: null, form: [], strength: c.matchplan ? teamStrength(c.matchplan, byId) : 0, absent, topScorer: null, goalie: gid ? { playerId: gid, svPct: null } : null };
  }) as [MatchPreviewTeam, MatchPreviewTeam];
  const gap = teams[0].strength - teams[1].strength;
  const role = gap >= PREVIEW.FAVORITE_GAP ? 'home' : gap <= -PREVIEW.FAVORITE_GAP ? 'away' : 'open';
  const derby = sides[0].rivals.includes(sides[1].id) || sides[1].rivals.includes(sides[0].id);
  const [h, a] = sides;
  const headline = derby ? `Testspiel mit Derby-Charakter: ${nameOf(h)} gegen ${nameOf(a)}.`
    : role === 'open' ? `Testspiel auf Augenhöhe: ${nameOf(h)} gegen ${nameOf(a)} – wer ist weiter in der Vorbereitung?`
    : `Testspiel: ${nameOf(role === 'home' ? h : a)} ist Favorit – ein guter Gradmesser für ${nameOf(role === 'home' ? a : h)}.`;
  return { teams, meetings: [], role, derby, topGame: false, headline, friendly: true };
}
