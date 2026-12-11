/**
 * Hintergrundwissen des Kommentators zu einem Spiel: Vereine, Tabelle, Form, Spieler mit Saisonzahlen.
 * Alles wird vor dem Anpfiff aus der Welt gelesen; der Kommentar selbst braucht danach nur noch das Spielergebnis.
 */
import { clubOf, playClubId, contractedTo } from '../../base/update.ts';
import { compOf, finalPlaceOf } from '../../base/leagues.ts';
import type { Club, Fixture, Player, World } from '@ehm/schema';
import { regularTable, lastResults } from '../../competition/standings.ts';
import { ageOn } from '../../base/ratings.ts';
import { captainOf } from '../../lineup/chemistry.ts';

export interface CommentaryPlayer {
  first: string;
  last: string;
  pos: string;
  age: number;
  captain: boolean;
  /** im eigenen Nachwuchs ausgebildet */
  homegrown: boolean;
  /** Saisonwerte vor dem Spiel (Hauptrunde bzw. Nachsaison, je nach Spiel) */
  gp: number;
  goals: number;
  points: number;
  /** aktive Eigenschaften (Ausprägung ab 50) – für Sätze in der Zeitlupe */
  traits?: string[];
}

export interface CommentaryTeam {
  name: string;
  short: string;
  city: string;
  /** Spitzname mit Artikel, z. B. „die Wölfe“ */
  nick: string;
  arena: string;
  /** Tabellenplatz (null = keine Tabelle, z. B. Testspiel oder noch kein Spiel) */
  place: number | null;
  /** Siege in Folge (negativ = Niederlagen in Folge) */
  streak: number;
  /** Nachname des Cheftrainers ({TR}) */
  coach?: string;
}

export type CommentaryStage = 'regular' | 'prePlayoffs' | 'playoffs' | 'playdowns' | 'friendly';

export interface CommentaryContext {
  /** Startwert für den Kommentar-Zufall */
  seed: string;
  teams: [CommentaryTeam, CommentaryTeam];
  players: Record<string, CommentaryPlayer>;
  derby: boolean;
  stage: CommentaryStage;
  /** Serie: Runde, Spielnummer und Stand vor dem Spiel aus Sicht des Heimteams */
  series?: { round: string; game: number; wins: [number, number]; bestOf: number };
  tableSize: number;
}

const coachName = (world: World, clubId: string) => world.staff.find((s) => contractedTo(s, clubId) && s.role === 'headCoach')?.lastName ?? '';
const nick = (c: Club) => (c.nickname ? `die ${c.nickname}` : c.name);

/** Kontext für ein Pflichtspiel (Liga oder Serie) */
export function commentaryContext(world: World, fixture: Fixture): CommentaryContext {
  const comp = compOf(world, fixture.home)!;
  const clubs = [fixture.home, fixture.away].map((id) => clubOf(world, id)!) as [Club, Club];
  const table = fixture.stage === 'regular' ? regularTable(world, clubs[0].leagueId) : [];
  const played = table.some((r) => r.gp > 0);
  const place = (id: string) => (played ? table.findIndex((r) => r.clubId === id) + 1 || null : comp.finalStandings ? finalPlaceOf(world, id) : null);
  const streak = (id: string) => {
    const res = lastResults(comp, id, 10).map((r) => r.code);
    let n = 0;
    for (let i = res.length - 1; i >= 0; i--) {
      const won = res[i] === 'S' || res[i] === 'SnV';
      if (n === 0) n = won ? 1 : -1;
      else if (won === n > 0) n += n > 0 ? 1 : -1;
      else break;
    }
    return n;
  };
  const bucket = fixture.stage === 'regular' ? 'regular' : 'post';
  const players: Record<string, CommentaryPlayer> = {};
  clubs.forEach((c) => {
    const cap = captainOf(world, c)?.id;
    for (const p of world.players) {
      if (playClubId(p) !== c.id) continue;
      const s = comp.stats[bucket][p.id];
      players[p.id] = {
        first: p.firstName, last: p.lastName, pos: p.position, age: ageOn(p.birthDate, fixture.date),
        captain: p.id === cap, homegrown: p.youthClub === c.id,
        gp: s?.gp ?? 0, goals: s?.g ?? 0, points: (s?.g ?? 0) + (s?.a ?? 0),
        traits: p.traits.filter((t) => t.strength >= 50).map((t) => t.id),
      };
    }
  });
  const ser = fixture.seriesId ? comp.series.find((s) => s.id === fixture.seriesId) : undefined;
  const series = ser && fixture.gameNo ? {
    round: ser.roundName, game: fixture.gameNo, bestOf: ser.bestOf,
    wins: (ser.high === fixture.home ? [ser.winsHigh, ser.winsLow] : [ser.winsLow, ser.winsHigh]) as [number, number],
  } : undefined;
  return {
    seed: `${fixture.id}:${comp.year}`,
    teams: clubs.map((c) => ({ name: c.name, short: c.shortName, city: c.city, nick: nick(c), arena: c.arena.name, place: place(c.id), streak: streak(c.id), coach: coachName(world, c.id) })) as [CommentaryTeam, CommentaryTeam],
    players,
    derby: clubs[0].rivals.includes(clubs[1].id) || clubs[1].rivals.includes(clubs[0].id),
    stage: fixture.stage,
    series,
    tableSize: world.clubs.filter((c) => c.leagueId === clubs[0].leagueId).length,
  };
}

/** Kontext für ein Testspiel (ohne Tabelle und Saisonzahlen) */
export function friendlyContext(world: World, sides: [Club, Club], id: string, date: string): CommentaryContext {
  const players: Record<string, CommentaryPlayer> = {};
  for (const c of sides) {
    const cap = captainOf(world, c)?.id;
    for (const p of world.players) {
      if (playClubId(p) !== c.id) continue;
      players[p.id] = { first: p.firstName, last: p.lastName, pos: p.position, age: ageOn(p.birthDate, date), captain: p.id === cap, homegrown: p.youthClub === c.id, gp: 0, goals: 0, points: 0, traits: p.traits.filter((t) => t.strength >= 50).map((t) => t.id) };
    }
  }
  return {
    seed: `test:${id}`,
    teams: sides.map((c) => ({ name: c.name, short: c.shortName, city: c.city, nick: nick(c), arena: c.arena.name, place: null, streak: 0, coach: coachName(world, c.id) })) as [CommentaryTeam, CommentaryTeam],
    players,
    derby: sides[0].rivals.includes(sides[1].id),
    stage: 'friendly',
    tableSize: 0,
  };
}

/** Nachwuchs-Platzhalter eines Spiels (S-16) in den Kontext aufnehmen – der Erzähler kennt sonst nur Spieler mit Vertrag */
export function withTempPlayers(ctx: CommentaryContext, input: { home: { players: Player[] }; away: { players: Player[] } }): CommentaryContext {
  const players = { ...ctx.players };
  for (const p of [...input.home.players, ...input.away.players]) {
    if (!p.id.startsWith('nw:')) continue;
    players[p.id] = { first: p.firstName, last: p.lastName, pos: p.position, age: 18, captain: false, homegrown: true, gp: 0, goals: 0, points: 0 };
  }
  return { ...ctx, players };
}
