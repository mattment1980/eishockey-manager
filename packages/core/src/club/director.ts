/**
 * Sportdirektor und Suchaufträge (Z-4, Konzept Projekt `sommerpause-neu.md`, Matthias 04.12.2026):
 * - Ohne Sportdirektor keine Suchaufträge (vorhandene ruhen). Er gibt den Scouts einen Schub (`directorBoost` in scouting.ts).
 * - Wöchentlich (montags, Saison und Sommer) sucht er je aktivem Auftrag passende verfügbare Spieler (Vereinslose,
 *   auslaufende Verträge) und gibt die besten (`DIRECTOR.PER_SEARCH`) an die Scouts. Stärke und Mindestwerte prüft er mit
 *   der Einschätzung der Scouts, nicht mit den echten Werten – schwache Scouts irren sich.
 * - Erreicht ein Kandidat die Kenntnisstufe `DIRECTOR.REPORT_LEVEL` und passt dann noch, meldet er sich (Meldung + Fenster,
 *   „Weiter“ hält an). Einzelspieler: nur melden; „selbst verpflichten“ kommt mit Multiplayer/Deadline Day.
 * Eingaben (Aufträge anlegen, ändern, löschen, verschieben, Meldungen gesehen) als `(world, clubId, …) => World`.
 */
import { INPUT_MSG, type Refused, isRecord, refuseInput } from '../base/index.ts';
import type { Player, Search, ScoutingState, World } from '@ehm/schema';
import { SearchSchema } from '@ehm/schema';
import { DIRECTOR } from '../config/scouting.ts';
import { TARGET } from '../config/market.ts';
import { directorOf, estimateOf, levelOf, updateScouting } from '../people/index.ts';
import type { MatchResult } from '../base/index.ts';
import { marketPlayers } from '../market/index.ts';
import { expectedSalary } from '../market/index.ts';
import { ageOn, overall } from '../base/index.ts';
import { homeNation } from '../base/index.ts';
import { groupOf, posGroup, type PosGroup } from '../base/index.ts';
import { addNews, myNews } from '../base/index.ts';
import { mondayOf } from '../base/index.ts';
import { contractedTo, rosterCount } from '../base/index.ts';

export { DIRECTOR };

const stateOf = (world: World, clubId: string): ScoutingState | undefined => world.scouting[clubId];
/** Suchauftrag des Vereins (undefined = unbekannt) */
const searchOf = (world: World, clubId: string, id: string) => stateOf(world, clubId)?.searches.find((x) => x.id === id);
const setState = (world: World, clubId: string, f: (s: ScoutingState) => ScoutingState): World => {
  const st = stateOf(world, clubId);
  return st ? { ...world, scouting: { ...world.scouting, [clubId]: f(st) } } : world;
};

/** Wert eines Attributs (Feldspieler oder Torhüter) */
const attrValue = (p: Player, key: string): number | undefined =>
  (p.goalie as Record<string, number> | undefined)?.[key] ?? (p.skater as Record<string, number>)[key];

/** Passt ein Spieler zum Suchauftrag – aus Sicht des Vereins (Stärke und Werte geschätzt, Gehalt erwartet)? */
export function matchesSearch(world: World, clubId: string, s: Search, p: Player): boolean {
  if (s.positions.length && !s.positions.includes(p.position)) return false;
  if (s.origin !== 'all') {
    const home = p.nationalities.includes(homeNation(world, clubId));
    if (s.origin === 'domestic' ? !home : home) return false;
  }
  if (ageOn(p.birthDate, world.date) > s.ageMax) return false;
  if (s.overallMin > 0 && estimateOf(world, clubId, p, 'overall', overall(p)) / 10 < s.overallMin) return false;
  for (const a of s.attrs) {
    const v = attrValue(p, a.key);
    if (v === undefined || estimateOf(world, clubId, p, a.key, v) / 10 < a.min) return false;
  }
  if (s.maxSalary > 0 && expectedSalary(world, p, clubId) > s.maxSalary) return false;
  return true;
}

/** Aktive Suchaufträge (nur mit Sportdirektor) */
export function activeSearches(world: World, clubId: string): Search[] {
  return directorOf(world, clubId) ? (stateOf(world, clubId)?.searches ?? []).filter((s) => s.active) : [];
}

/** Wöchentliche Suche: Kandidaten je Auftrag an die Scouts geben (Vereine mit Scouting-Stand, also Manager-Vereine) */
export function directorWeek(world: World): World {
  let w = world;
  for (const clubId of Object.keys(world.scouting)) {
    const st = stateOf(w, clubId)!;
    const searches = activeSearches(w, clubId);
    if (!searches.length) {
      if (Object.keys(st.queue ?? {}).length) w = setState(w, clubId, (s) => ({ ...s, queue: {} }));
      continue;
    }
    const pool = marketPlayers(w, clubId).filter((p) => !contractedTo(p, clubId) && !p.youth);
    const reported = new Set(st.reports.map((r) => r.playerId));
    const taken = new Set<string>();
    const queue: Record<string, string[]> = {};
    for (const s of searches) {
      const ok = pool.filter((p) => !reported.has(p.id) && !taken.has(p.id) && matchesSearch(w, clubId, s, p));
      const keep = (st.queue[s.id] ?? []).filter((id) => ok.some((p) => p.id === id));
      const fresh = ok.filter((p) => !keep.includes(p.id))
        .sort((a, b) => estimateOf(w, clubId, b, 'overall', overall(b)) - estimateOf(w, clubId, a, 'overall', overall(a)));
      queue[s.id] = [...keep, ...fresh.map((p) => p.id)].slice(0, DIRECTOR.PER_SEARCH);
      for (const id of queue[s.id]) taken.add(id);
    }
    w = setState(w, clubId, (x) => ({ ...x, queue }));
  }
  return w;
}

/** Fertig gescoutete Kandidaten melden (nach jeder Scouting-Runde) */
export function directorReports(world: World, date: string): World {
  let w = world;
  for (const clubId of Object.keys(world.scouting)) {
    const st = stateOf(w, clubId)!;
    if (!directorOf(w, clubId) || !Object.keys(st.queue ?? {}).length) continue;
    const byId = new Map(w.players.map((p) => [p.id, p]));
    const searches = new Map(st.searches.map((s) => [s.id, s]));
    const available = new Set(marketPlayers(w, clubId).map((p) => p.id));
    const fresh: ScoutingState['reports'] = [];
    const queue: Record<string, string[]> = {};
    for (const [sid, ids] of Object.entries(st.queue)) {
      const s = searches.get(sid);
      queue[sid] = [];
      for (const id of ids) {
        const p = byId.get(id);
        if (!p || !s || !available.has(id)) continue;
        if (levelOf(st.knowledge[id] ?? 0) < DIRECTOR.REPORT_LEVEL) { queue[sid].push(id); continue; }
        if (matchesSearch(w, clubId, s, p)) fresh.push({ playerId: id, searchId: sid, date, seen: false });
      }
    }
    w = setState(w, clubId, (x) => ({ ...x, queue, reports: [...x.reports, ...fresh].slice(-60) }));
    if (fresh.length) {
      const names = fresh.map((r) => { const p = byId.get(r.playerId)!; return `${p.firstName} ${p.lastName} (${p.position})`; });
      w = addNews(w, myNews(date, `Sportdirektor: ${fresh.length === 1 ? 'Ein Treffer' : `${fresh.length} Treffer`} aus den Suchaufträgen ist fertig gescoutet – ${names.join(', ')}.`, 'director'));
    }
  }
  return w;
}

/** Scouting-Runde mit Sportdirektor: montags erst die Suche, dann Scouting (Schub, Kandidaten zuerst), dann Meldungen */
export function scoutingRound(world: World, date: string, results: { home: string; away: string; result: MatchResult }[]): World {
  let w = mondayOf(date) === date ? directorWeek(world) : world;
  w = updateScouting(w, date, results);
  return directorReports(w, date);
}

/** Ungesehene Meldungen eines Vereins */
export const openReports = (world: World, clubId: string | null | undefined) =>
  clubId ? (stateOf(world, clubId)?.reports ?? []).filter((r) => !r.seen) : [];

// ---------------------------------------------------------------- Eingaben

/** Neuen Suchauftrag anlegen (höchstens `DIRECTOR.MAX_SEARCHES`, nur mit Sportdirektor) */
export function addSearch(world: World, clubId: string, input: Partial<Search>): { world: World; error?: string } {
  const st = stateOf(world, clubId);
  if (!st) return { world, error: 'Kein Scouting für diesen Verein.' };
  if (!directorOf(world, clubId)) return { world, error: 'Ohne Sportdirektor keine Suchaufträge (Staff-Markt).' };
  if (st.searches.length >= DIRECTOR.MAX_SEARCHES) return { world, error: `Höchstens ${DIRECTOR.MAX_SEARCHES} Suchaufträge.` };
  const n = st.searches.reduce((m, s) => Math.max(m, Number(s.id.replace(/\D/g, '')) || 0), 0) + 1;
  const search = SearchSchema.parse({ ...input, id: `such${n}` });
  return { world: setState(world, clubId, (s) => ({ ...s, searches: [...s.searches, search] })) };
}

/** Suchauftrag ändern */
export function updateSearch(world: World, clubId: string, id: string, patch: Partial<Search>): World;
export function updateSearch(world: World, clubId: string, id: string, patch: Partial<Search>): World | Refused {
  const cur = searchOf(world, clubId, id);
  if (!cur) return refuseInput(world, INPUT_MSG.unknown);
  const next = SearchSchema.safeParse({ ...cur, ...(isRecord(patch) ? patch : {}), id });
  if (!isRecord(patch) || !next.success) return refuseInput(world);
  return setState(world, clubId, (s) => ({ ...s, searches: s.searches.map((x) => (x.id === id ? next.data : x)) }));
}

/** Suchauftrag löschen (seine Kandidaten gehen aus der Liste der Scouts) */
export function removeSearch(world: World, clubId: string, id: string): World;
export function removeSearch(world: World, clubId: string, id: string): World | Refused {
  if (!searchOf(world, clubId, id)) return refuseInput(world, INPUT_MSG.unknown);
  return setState(world, clubId, (s) => {
    const queue = { ...s.queue };
    delete queue[id];
    return { ...s, searches: s.searches.filter((x) => x.id !== id), queue };
  });
}

/** Priorität ändern: nach oben (−1) oder unten (+1) */
export function moveSearch(world: World, clubId: string, id: string, dir: -1 | 1): World;
export function moveSearch(world: World, clubId: string, id: string, dir: -1 | 1): World | Refused {
  if (dir !== -1 && dir !== 1) return refuseInput(world);
  if (!searchOf(world, clubId, id)) return refuseInput(world, INPUT_MSG.unknown);
  return setState(world, clubId, (s) => {
    const i = s.searches.findIndex((x) => x.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= s.searches.length) return s;
    const list = [...s.searches];
    [list[i], list[j]] = [list[j], list[i]];
    return { ...s, searches: list };
  });
}

/** Meldungen als gesehen markieren */
export const markReportsSeen = (world: World, clubId: string): World =>
  setState(world, clubId, (s) => (s.reports.some((r) => !r.seen) ? { ...s, reports: s.reports.map((r) => ({ ...r, seen: true })) } : s));

// ---------------------------------------------------------------- Hinweis vor langen Sprüngen

const GROUP_NAME: Record<PosGroup, string> = { F: 'Sturm', D: 'Verteidigung', G: 'Tor' };

/**
 * Offene Kaderstellen der nächsten Saison ohne passenden aktiven Suchauftrag (Hinweis vor bzw. nach langen Sprüngen).
 * `forSeason` = Saison, für die geplant wird.
 */
export function uncoveredNeeds(world: World, clubId: string, forSeason: number): { group: PosGroup; label: string; missing: number }[] {
  const searches = activeSearches(world, clubId);
  const out: { group: PosGroup; label: string; missing: number }[] = [];
  for (const g of ['G', 'D', 'F'] as const) {
    const have = rosterCount(world, clubId, forSeason, (p) => groupOf(p) === g);
    const missing = TARGET[g] - have;
    if (missing <= 0) continue;
    const covered = searches.some((s) => !s.positions.length || s.positions.some((pos) => posGroup(pos) === g));
    if (!covered) out.push({ group: g, label: GROUP_NAME[g], missing });
  }
  return out;
}
