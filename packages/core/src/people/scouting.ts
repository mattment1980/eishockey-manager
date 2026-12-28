import { knowledgeSd, estimate } from '../base/index.ts';
import { INPUT_MSG, type Refused, refuseInput } from '../base/index.ts';
import type { World, Player, ScoutingState, SkaterAttribute, GoalieAttribute, Staff } from '@ehm/schema';
import { SKATER_ATTRIBUTES, GOALIE_ATTRIBUTES } from '@ehm/schema';
import { daysBetween, hash01 } from '../base/index.ts';
import { overall, toDisplay, talentStars } from '../base/index.ts';
import type { MatchResult } from '../base/index.ts';
import { S, DIRECTOR, SIGHT } from '../config/scouting.ts';
import { LOYAL } from '../config/k22.ts';
import { staffOfClub, clubOf, contractedTo, k22Market, playsFor, stance } from '../base/index.ts';

/**
 * Scouting: Kenntnis je Spieler aus Sicht eines Vereins (0–400 Punkte → Stufe 1–4).
 * Quellen: Liga-Vertrautheit, Spiele gegeneinander, Scouts (nach Region, Beobachtungsliste zuerst).
 */

/** Einsatzgebiete der Scouts; „Jugend“ = Jugendscout (S-01, wirkt auf das Talent der Akademie, scoutet keine Profis) */
export const REGIONS = ['DE', 'Skandinavien', 'Nordamerika', 'Osteuropa', 'Jugend'] as const;
export type Region = (typeof REGIONS)[number];
export const REGION_LABEL: Record<Region, string> = {
  DE: 'Deutschland & Österreich', Skandinavien: 'Skandinavien', Nordamerika: 'Nordamerika', Osteuropa: 'Mittel- & Osteuropa', Jugend: 'Jugend (eigene Akademie)',
};

export function regionOf(p: Player): Region {
  const n = p.nationalities[0];
  if (n === 'DE' || n === 'AT') return 'DE';
  if (n === 'SE' || n === 'FI' || n === 'NO' || n === 'DK') return 'Skandinavien';
  if (n === 'CA' || n === 'US') return 'Nordamerika';
  return 'Osteuropa';
}

export { S };

export const levelOf = (points: number) => Math.max(1, Math.min(4, 1 + Math.floor(points / 100)));

export function scoutsOf(world: World, clubId: string): Staff[] {
  return world.staff.filter((s) => s.role === 'scout' && contractedTo(s, clubId));
}

/** Sportdirektor eines Vereins (Z-4), null = keiner */
export function directorOf(world: World, clubId: string | null | undefined): Staff | null {
  return clubId ? staffOfClub(world, clubId).find((s) => s.role === 'sportsDirector') ?? null : null;
}

/** Schub des Sportdirektors auf die Scouting-Punkte (0 = keiner) */
export function directorBoost(world: World, clubId: string): number {
  const d = directorOf(world, clubId);
  return d ? DIRECTOR.BOOST_MIN + (DIRECTOR.BOOST_MAX - DIRECTOR.BOOST_MIN) * Math.min(1, d.ratings.scouting / 200) : 0;
}

export function initScouting(world: World, clubId: string): World {
  const club = clubOf(world, clubId)!;
  const knowledge: Record<string, number> = {};
  for (const p of world.players) {
    const cid = p.contract?.clubId;
    if (cid === clubId) knowledge[p.id] = S.OWN;
    else if (cid && clubOf(world, cid)?.leagueId === club.leagueId) knowledge[p.id] = S.LEAGUE_START;
    else knowledge[p.id] = regionOf(p) === 'DE' ? S.DOMESTIC_FREE : S.FOREIGN_FREE;
  }
  const state: ScoutingState = { knowledge, watch: [], leagues: [], bank: {}, lastUpdate: world.date, searches: [], queue: {}, reports: [] };
  return { ...world, scouting: { ...world.scouting, [clubId]: state } };
}

/** Fortschritt nach einem Spieltag: gespielte Gegner und Scout-Arbeit seit dem letzten Stand. */
export function updateScouting(world: World, newDate: string, results: { home: string; away: string; result: MatchResult }[]): World {
  const scouting = { ...world.scouting };
  for (const [clubId, st0] of Object.entries(world.scouting)) {
    const st: ScoutingState = { ...st0, knowledge: { ...st0.knowledge }, watch: [...st0.watch], leagues: [...(st0.leagues ?? [])], bank: { ...st0.bank }, lastUpdate: newDate };
    const add = (id: string, pts: number) => { st.knowledge[id] = Math.min(400, (st.knowledge[id] ?? 0) + pts); };
    // eigene Spieler immer vollständig bekannt – auch aufgenommene Förderspieler, solange sie hier spielen (K-18 E1, Matthias 10.12.)
    for (const p of world.players) if (contractedTo(p, clubId) || playsFor(p, clubId)) st.knowledge[p.id] = S.OWN;
    // Spiele gegen den Verein
    for (const r of results) {
      if (r.home !== clubId && r.away !== clubId) continue;
      const oppSide = r.home === clubId ? 1 : 0;
      for (const ps of r.result.playerStats) if (ps.team === oppSide && ps.toi > 0 && !ps.playerId.startsWith('nw:')) add(ps.playerId, S.PER_GAME_FACED);
    }
    // Scouts
    const days = Math.max(0, daysBetween(st0.lastUpdate, newDate));
    // Liga-Scouting: Spieler der gewählten Ligen (spielen hier, also unabhängig von Herkunft und Einsatzregion)
    const leagueOf = new Map(world.clubs.map((c) => [c.id, c.leagueId]));
    const inLeague = (p: Player) => !!p.contract && st.leagues.includes(leagueOf.get(p.contract.clubId) ?? '');
    // Sportdirektor (Z-4): Schub für alle Scouts, seine Kandidaten werden direkt nach der Beobachtungsliste besucht
    const boost = 1 + directorBoost(world, clubId);
    const queued = new Set(Object.values(st.queue ?? {}).flat());
    for (const scout of scoutsOf(world, clubId)) {
      if (scout.region === 'Jugend') continue; // Jugendscouts arbeiten für die Akademie (S-01)
      const region = (scout.region ?? 'DE') as Region;
      let bank = (st.bank[scout.id] ?? 0) + (days / 7) * (S.WEEKLY_BASE + S.WEEKLY_PER_RATING * scout.ratings.scouting) * boost;
      const pool = world.players.filter((p) => !contractedTo(p, clubId) && regionOf(p) === region && (st.knowledge[p.id] ?? 0) < 400);
      const watched = pool.filter((p) => st.watch.includes(p.id));
      const fromDirector = queued.size ? world.players.filter((p) => queued.has(p.id) && !st.watch.includes(p.id) && !contractedTo(p, clubId) && (st.knowledge[p.id] ?? 0) < 400) : [];
      const leaguePlayers = st.leagues.length
        ? world.players.filter((p) => inLeague(p) && p.contract!.clubId !== clubId && !st.watch.includes(p.id) && !queued.has(p.id) && (st.knowledge[p.id] ?? 0) < 400)
          .sort((a, b) => (st.knowledge[a.id] ?? 0) - (st.knowledge[b.id] ?? 0) || overall(b) - overall(a))
        : [];
      const rest = pool.filter((p) => !st.watch.includes(p.id) && !queued.has(p.id) && !inLeague(p)).sort((a, b) => (st.knowledge[a.id] ?? 0) - (st.knowledge[b.id] ?? 0) || overall(b) - overall(a));
      // Beobachtete Spieler außerhalb der Region: Scouts reisen hin (weniger ergiebig), aber vor der Routine-Arbeit
      const away = world.players.filter((p) => st.watch.includes(p.id) && !contractedTo(p, clubId) && regionOf(p) !== region && (st.knowledge[p.id] ?? 0) < 400);
      const visits: [Player, number][] = [
        ...watched.map((p): [Player, number] => [p, 1]),
        ...away.map((p): [Player, number] => [p, S.AWAY_FACTOR]),
        ...fromDirector.map((p): [Player, number] => [p, regionOf(p) === region ? 1 : S.AWAY_FACTOR]),
        ...leaguePlayers.map((p): [Player, number] => [p, 1]),
        ...rest.map((p): [Player, number] => [p, 1]),
      ];
      for (const [p, factor] of visits) {
        if (bank < S.PER_VISIT) break;
        add(p.id, S.PER_VISIT * factor);
        bank -= S.PER_VISIT;
      }
      st.bank[scout.id] = Math.min(bank, 600);
    }
    scouting[clubId] = st;
  }
  return { ...world, scouting };
}

/** Liga zur Beobachtung hinzufügen/entfernen (Scouts arbeiten deren Spieler nach der Beobachtungsliste ab) */
export function toggleScoutLeague(world: World, clubId: string, leagueId: string): World;
export function toggleScoutLeague(world: World, clubId: string, leagueId: string): World | Refused {
  const st = world.scouting[clubId];
  if (!st) return world;
  if (!st.leagues.includes(leagueId) && !world.leagues.some((l) => l.id === leagueId)) return refuseInput(world, INPUT_MSG.unknown);
  const leagues = st.leagues.includes(leagueId) ? st.leagues.filter((x) => x !== leagueId) : [...st.leagues, leagueId];
  return { ...world, scouting: { ...world.scouting, [clubId]: { ...st, leagues } } };
}

// ---------------------------------------------------------------- Ansicht je Kenntnisstufe

export const CATEGORY = ['sehr schwach', 'schwach', 'solide', 'stark', 'sehr stark'] as const;
export function categoryOf(display: number): (typeof CATEGORY)[number] {
  return display <= 6 ? 'sehr schwach' : display <= 9 ? 'schwach' : display <= 12 ? 'solide' : display <= 15 ? 'stark' : 'sehr stark';
}

export type AttrView = { exact: number } | { range: [number, number] } | { category: string } | { hidden: true };

export interface PlayerView {
  level: number;
  points: number;
  overall: AttrView;
  /** Attribute (Feldspieler oder Torhüter) */
  attrs: Record<string, AttrView>;
  traitsVisible: number;
  potential: string;
  /** Talent (Entwicklungsobergrenze) in Sternen – exakt oder als Spanne, je nach Kenntnis */
  talent: { stars: number } | { range: [number, number] } | { hidden: true };
  strengths: string[];
}

/** Systematischer Schätzfehler eines Vereins bei einem Spieler (interne Punkte), abhängig von der Scout-Qualität. */
function estimateError(world: World, viewerId: string, player: Player, key: string): number {
  const best = Math.max(60, ...scoutsOf(world, viewerId).map((s) => s.ratings.scouting), directorOf(world, viewerId)?.ratings.scouting ?? 0);
  const sigma = 14 * (1 - best / 220);
  const u = hash01(`${viewerId}:${player.id}:${key}`) + hash01(`${player.id}:${key}:${viewerId}`) + hash01(`${key}:${viewerId}:${player.id}`) - 1.5;
  return u * 2 * sigma;
}

/** Eigener Spieler (Vertrag oder Förderspieler, der hier spielt – K-18 E1) oder eigener Nachwuchs (U17/U20, Kandidaten, temporär hochgezogen – S-28): genau bekannt */
export const knownOwn = (player: Player, viewerId: string) => contractedTo(player, viewerId) || playsFor(player, viewerId) || player.youthClub === viewerId;

/** Schätzung eines Werts (intern) aus Sicht eines Vereins: genau bei Stufe 4 bzw. eigenen Spielern, sonst mit Schätzfehler */
export function estimateOf(world: World, viewerId: string, player: Player, key: string, value: number): number {
  const points = world.scouting[viewerId]?.knowledge[player.id] ?? 0;
  if (knownOwn(player, viewerId) || levelOf(points) >= 4) return value;
  return value + estimateError(world, viewerId, player, key);
}

function viewValue(world: World, viewerId: string, player: Player, key: string, value: number, level: number): AttrView {
  if (level >= 4) return { exact: toDisplay(value) };
  const est = toDisplay(value + estimateError(world, viewerId, player, key));
  if (level === 3) return { range: [Math.max(1, est - 2), Math.min(20, est + 2)] };
  if (level === 2) return { category: categoryOf(est) };
  return { hidden: true };
}

const POTENTIAL_TEXT = (gap: number, age: number) =>
  age >= 28 ? 'ausentwickelt' : gap >= 30 ? 'großes Potenzial' : gap >= 15 ? 'Potenzial nach oben' : gap >= 6 ? 'etwas Luft nach oben' : 'nah an seinem Limit';

export function playerView(world: World, viewerId: string, player: Player, age: number): PlayerView {
  const own = knownOwn(player, viewerId);
  const points = own ? 400 : world.scouting[viewerId]?.knowledge[player.id] ?? 0;
  const level = own ? 4 : levelOf(points);
  const attrs: Record<string, AttrView> = {};
  let strengths: string[] = [];
  if (player.position === 'G' && player.goalie) {
    for (const k of GOALIE_ATTRIBUTES) attrs[k] = viewValue(world, viewerId, player, k, player.goalie[k as GoalieAttribute], level);
    strengths = [...GOALIE_ATTRIBUTES].sort((a, b) => player.goalie![b] - player.goalie![a]).slice(0, 2);
  } else {
    for (const k of SKATER_ATTRIBUTES) attrs[k] = viewValue(world, viewerId, player, k, player.skater[k as SkaterAttribute], level);
    strengths = [...SKATER_ATTRIBUTES].filter((k) => k !== 'discipline' && k !== 'leadership').sort((a, b) => player.skater[b] - player.skater[a]).slice(0, 2);
  }
  const ov = overall(player);
  const ovView: AttrView = level >= 4 ? { exact: toDisplay(ov) } : level === 1
    ? { category: categoryOf(toDisplay(ov + estimateError(world, viewerId, player, 'overall'))) }
    : viewValue(world, viewerId, player, 'overall', ov, level);
  const gap = player.hidden.potential - ov + (level < 4 ? estimateError(world, viewerId, player, 'potential') : 0);
  return {
    level,
    points,
    overall: ovView,
    attrs,
    traitsVisible: level >= 4 ? player.traits.length : level === 3 ? Math.min(player.traits.length, 2) : level === 2 ? Math.min(player.traits.length, 1) : 0,
    potential: level >= 2 ? POTENTIAL_TEXT(gap, age) : 'unbekannt',
    talent: talentView(world, viewerId, player, level),
    strengths,
  };
}

function talentView(world: World, viewerId: string, player: Player, level: number): PlayerView['talent'] {
  if (level >= 4) return { stars: talentStars(player.hidden.potential) };
  if (level === 1) return { hidden: true };
  const est = talentStars(player.hidden.potential + estimateError(world, viewerId, player, 'talent') * 1.5);
  const w = level === 3 ? 0.5 : 1;
  return { range: [Math.max(0.5, est - w), Math.min(5, est + w)] };
}

export function formatView(v: AttrView): string {
  if ('exact' in v) return String(v.exact);
  if ('range' in v) return `${v.range[0]}–${v.range[1]}`;
  if ('category' in v) return v.category;
  return '?';
}

/**
 * Wahrgenommene Stärke eines fremden Spielers aus Sicht eines KI-Vereins (Z-4, Matthias 04.12.2026):
 * echte Stärke × (1 + Fehler), Fehler bis ± Kenntnis-Streuung × 1,7 (je Verein, Spieler und Saison fest, um 0 gehäuft);
 * Scouts und Sportdirektor verkleinern ihn (P-09 E16). Davon zieht der Verein je nach Risikofreude einen Teil als Vorsicht ab (A-112). Eigene Spieler kennt der Verein genau.
 */
export function aiPerceived(world: World, clubId: string, p: Player): number {
  const ov = overall(p);
  if (contractedTo(p, clubId) || playsFor(p, clubId)) return ov;
  // P-09 E16: zuständig sind Scouts und Sportdirektor (der Bessere zählt); ohne beide die Grundgenauigkeit
  const blur = knowledgeSd(world, clubId, 'player') * 1.7;
  const k = `${world.seed}:ki-blick:${world.season}:${clubId}:${p.id}`;
  const u = (hash01(`${k}:a`) + hash01(`${k}:b`) + hash01(`${k}:c`)) / 1.5 - 1; // −1 … 1, um 0 gehäuft
  // Vorsicht (A-112): Der Verein weiß, dass er unter vielen eher die Überschätzten herausgreift
  const club = k22Market() ? clubOf(world, clubId) : undefined;
  return ov * (1 + (u - (club ? LOYAL.CAUTION[stance(club).risk] : 0)) * blur);
}

/** P-09 E13/E16: Potenzial, wie ein Verein es sieht – eigene Spieler und Talente exakt, fremde unscharf nach Scouts und Sportdirektor */
export function seenPotential(world: World, clubId: string, p: Player): number {
  if (contractedTo(p, clubId) || playsFor(p, clubId) || p.youthClub === clubId) return p.hidden.potential;
  return estimate(world, clubId, 'player', `pot:${p.id}`, p.hidden.potential);
}

/** P-12 a8 (R9): Stufe 1–5, wie gut ein Verein den Charakter eines Spielers kennt – eigene Spieler nach Zugehörigkeit (Psychologe beschleunigt), mindestens die Scouting-Stufe */
export function characterStage(world: World, p: Player, clubId: string): number {
  const scout = levelOf(world.scouting[clubId]?.knowledge[p.id] ?? 0);
  if (!p.bond || p.bond.clubId !== clubId) return scout;
  const psych = staffOfClub(world, clubId).some((s) => s.role === 'psychologist');
  const tenure = 1 + Math.floor(daysBetween(p.bond.since, world.date) / 30.4 / (psych ? SIGHT.STEP_MONTHS_PSY : SIGHT.STEP_MONTHS));
  return Math.min(5, Math.max(scout, tenure));
}
