/**
 * Helfer für unveränderliche Änderungen an der Welt (X-11, Review 3): einen Verein oder Spieler per Funktion ändern,
 * statt jedes Mal `clubs.map((c) => (c.id === id ? … : c))` auszuschreiben.
 */
import type { Club, Player, World } from '@ehm/schema';

/** Verein `clubId` mit `f` ändern (andere Vereine bleiben dieselben Objekte) */
export const updateClub = <W extends Pick<World, 'clubs'>>(world: W, clubId: string | null | undefined, f: (c: Club) => Club): W =>
  ({ ...world, clubs: world.clubs.map((c) => (c.id === clubId ? f(c) : c)) });

/** Spieler `playerId` mit `f` ändern */
export const updatePlayer = <W extends Pick<World, 'players'>>(world: W, playerId: string | null | undefined, f: (p: Player) => Player): W =>
  ({ ...world, players: world.players.map((p) => (p.id === playerId ? f(p) : p)) });
