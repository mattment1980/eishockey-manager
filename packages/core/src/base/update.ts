/**
 * Helfer für unveränderliche Änderungen an der Welt (X-11, Review 3): einen Verein oder Spieler per Funktion ändern,
 * statt jedes Mal `clubs.map((c) => (c.id === id ? … : c))` auszuschreiben.
 */
import type { Club, Player, Staff, World } from '@ehm/schema';

/** Verein `clubId` mit `f` ändern (andere Vereine bleiben dieselben Objekte) */
export const updateClub = <W extends Pick<World, 'clubs'>>(world: W, clubId: string | null | undefined, f: (c: Club) => Club): W =>
  ({ ...world, clubs: world.clubs.map((c) => (c.id === clubId ? f(c) : c)) });

const planOnly = new WeakMap<Club[], Club[]>();
/**
 * Nur den Finanz- und Kaderplan eines Vereins ändern (K-22). In der wöchentlichen Marktrunde tut das jeder KI-Verein nacheinander; Werte, die nicht am Plan
 * hängen (Stärkerang, Ruhe, Abstiegsgefahr), behalten über `clubsKey` ihren Zwischenspeicher, statt für jeden Verein neu gerechnet zu werden
 */
export function updatePlan<W extends Pick<World, 'clubs'>>(world: W, clubId: string, f: (plan: NonNullable<Club['plan']>) => NonNullable<Club['plan']>): W {
  const next = updateClub(world, clubId, (c) => (c.plan ? { ...c, plan: f(c.plan) } : c));
  planOnly.set(next.clubs, clubsKey(world));
  return next;
}
/** Schlüssel für Zwischenspeicher, die von den Vereinen, aber nicht von ihrem Plan abhängen: die Vereinsliste vor den letzten reinen Planänderungen */
export const clubsKey = (world: Pick<World, 'clubs'>): Club[] => planOnly.get(world.clubs) ?? world.clubs;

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

const clubIndexCache = new WeakMap<Club[], Map<string, Club>>();
/** Verein nach Kennung (wie `world.clubs.find((c) => c.id === id)`, aber ohne die Liste jedes Mal zu durchsuchen) */
export function clubOf(world: Pick<World, 'clubs'>, id: string | null | undefined): Club | undefined {
  if (!id) return undefined;
  let m = clubIndexCache.get(world.clubs);
  if (!m) { m = new Map(); for (const c of world.clubs) if (!m.has(c.id)) m.set(c.id, c); clubIndexCache.set(world.clubs, m); }
  return m.get(id);
}

const rosterCache = new WeakMap<Player[], Map<string, Player[]>>();
/**
 * Vertragskader eines Vereins (Stammverein, auch abgegebene Förderspieler – für den Einsatz `squadOf`): Spieler mit laufendem Vertrag, in der Reihenfolge von `world.players`
 * (wie `world.players.filter((p) => p.contract?.clubId === clubId)`, aber die ganze Liste wird nur einmal je Stand durchsucht).
 * Jeder Aufruf liefert eine eigene Kopie – sortieren und verändern ist erlaubt.
 */
export function rosterOf(world: Pick<World, 'players'>, clubId: string | null | undefined): Player[] {
  if (!clubId) return [];
  let m = rosterCache.get(world.players);
  if (!m) {
    m = new Map();
    for (const p of world.players) { const id = p.contract?.clubId; if (!id) continue; const l = m.get(id); if (l) l.push(p); else m.set(id, [p]); }
    rosterCache.set(world.players, m);
  }
  return m.get(clubId)?.slice() ?? [];
}

/**
 * Vertragsverein eines Spielers oder Staff (E1, Architektur-Review 5): Gehalt, Vertrag, Markt, Kadergrenze, Sommer, Buchungen.
 * In `core` und `data` nie `x.contract?.clubId === …` direkt vergleichen (Wächter `tests/struktur/einsatzverein.test.ts`), sondern über diese
 * Helfer – der Name sagt, welcher Verein gemeint ist: `contractedTo`/`contractClubId`/`contractSquadOf` (Vertrag) oder
 * `playsFor`/`playClubId`/`squadOf` (Einsatz).
 */
export const contractClubId = (x: { contract: { clubId: string } | null }): string | undefined => x.contract?.clubId;
/** Steht bei `clubId` unter Vertrag (Spieler oder Staff) */
export function contractedTo<T extends { contract: { clubId: string } | null }>(x: T | undefined | null, clubId: string | null | undefined): x is T & { contract: NonNullable<T['contract']> } {
  return !!x && !!x.contract && x.contract.clubId === clubId;
}

/**
 * Einsatzverein eines Spielers (K-18 Stufe 2, B18): der Verein, für den er gerade aufläuft und bei dem er trainiert – mit
 * Förderlizenz der Partner, sonst der Vertragsverein. **Jede Stelle wählt bewusst:** `p.contract.clubId` / `rosterOf` = Vertragsverein
 * (Gehalt, Vertrag, Markt, Kadergrenze, Sommer), `playClubId` / `squadOf` = Einsatzverein (Aufstellung, Spieltag, Training, Zustand,
 * Verletzung, Chemie, Erzählung). Übersicht je Datei: `tests/struktur/einsatzverein.test.ts`.
 */
export const playClubId = (p: Pick<Player, 'contract' | 'loan'>): string | undefined => (p.contract ? p.loan?.clubId ?? p.contract.clubId : undefined);

/** Spielt gerade für `clubId` (Einsatzverein: Aufstellung, Spieltag, Training, Zustand, Moral, Chemie, Eiszeit, Statistik, Behandlung) */
export const playsFor = (p: Pick<Player, 'contract' | 'loan'> | undefined | null, clubId: string | null | undefined): boolean => !!p && playClubId(p) === clubId;

const squadCache = new WeakMap<Player[], Map<string, Player[]>>();
/**
 * Einsatzkader eines Vereins: alle Spieler, die gerade für ihn auflaufen (eigene ohne abgegebene Förderspieler, dazu aufgenommene
 * Förderspieler), in der Reihenfolge von `world.players`. Ohne Förderlizenzen gleich `rosterOf`. Eigene Kopie je Aufruf.
 */
export function squadOf(world: Pick<World, 'players'>, clubId: string | null | undefined): Player[] {
  if (!clubId) return [];
  let m = squadCache.get(world.players);
  if (!m) {
    m = new Map();
    for (const p of world.players) { const id = playClubId(p); if (!id) continue; const l = m.get(id); if (l) l.push(p); else m.set(id, [p]); }
    squadCache.set(world.players, m);
  }
  return m.get(clubId)?.slice() ?? [];
}

/** Vertragskader eines Vereins (gleich `rosterOf`; in `core`/`data` unter diesem Namen, damit jede Stelle sagt, welchen Kader sie meint) */
export const contractSquadOf = rosterOf;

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
