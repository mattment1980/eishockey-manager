/**
 * Helfer für unveränderliche Änderungen an der Welt (X-11, Review 3): einen Verein oder Spieler per Funktion ändern,
 * statt jedes Mal `clubs.map((c) => (c.id === id ? … : c))` auszuschreiben.
 */
import type { Club, Player, Staff, World } from '@ehm/schema';

/** Verein `clubId` mit `f` ändern (andere Vereine bleiben dieselben Objekte) */
export const updateClub = <W extends Pick<World, 'clubs'>>(world: W, clubId: string | null | undefined, f: (c: Club) => Club): W =>
  ({ ...world, clubs: world.clubs.map((c) => (c.id === clubId ? f(c) : c)) });

/** Spieler `playerId` mit `f` ändern */
export const updatePlayer = <W extends Pick<World, 'players'>>(world: W, playerId: string | null | undefined, f: (p: Player) => Player): W =>
  ({ ...world, players: world.players.map((p) => (p.id === playerId ? f(p) : p)) });

/**
 * Große Tabelle (z. B. Reihenchemie) mit wenigen Änderungen fortschreiben: liefert eine neue Tabelle, in der die Werte aus
 * `delta` ersetzt bzw. hinten angehängt sind – gleiche Schlüsselreihenfolge wie beim direkten Zuweisen in eine Kopie.
 * Direktes Zuweisen in eine Kopie der Tabelle ist bei tausenden Schlüsseln sehr langsam (gemessen: rund 1,3 s je Saison im Training).
 */
export function mergeTable(base: Record<string, number>, delta: Map<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of Object.keys(base)) { const v = delta.get(k); out[k] = v === undefined ? base[k] : v; }
  for (const [k, v] of delta) if (!Object.prototype.hasOwnProperty.call(base, k)) out[k] = v;
  return out;
}

/**
 * Nachschlagetabellen je Liste (Zwischenspeicher an der Liste selbst – `world.players` und `world.staff` werden nie an Ort
 * und Stelle geändert, jede Änderung erzeugt eine neue Liste). Ersetzt wiederholtes Durchsuchen der ganzen Liste.
 */
const playerIndexCache = new WeakMap<Player[], Map<string, Player>>();
/** Spieler nach Kennung */
export function playerIndex(world: Pick<World, 'players'>): Map<string, Player> {
  let m = playerIndexCache.get(world.players);
  if (!m) { m = new Map(world.players.map((p) => [p.id, p])); playerIndexCache.set(world.players, m); }
  return m;
}

const staffIndexCache = new WeakMap<Staff[], Map<string, Staff[]>>();
const NO_STAFF: Staff[] = [];
/** Staff eines Vereins unter Vertrag, in der Reihenfolge von `world.staff` */
export function staffOfClub(world: Pick<World, 'staff'>, clubId: string): Staff[] {
  let m = staffIndexCache.get(world.staff);
  if (!m) {
    m = new Map();
    for (const s of world.staff) { const id = s.contract?.clubId; if (!id) continue; const l = m.get(id); if (l) l.push(s); else m.set(id, [s]); }
    staffIndexCache.set(world.staff, m);
  }
  return m.get(clubId) ?? NO_STAFF;
}
