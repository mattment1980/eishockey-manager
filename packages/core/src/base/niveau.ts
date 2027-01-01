/** Niveau der Ligen (T-14 Schicht 7): Schnitt und Beginn des obersten Viertels, einmal je Saison festgelegt, damit Grenzen nicht mitten in der Saison springen */
import type { Player, World } from '@ehm/schema';
import { LEAGUE_TOP, TALENTS_ON } from '../config/talents.ts';
import { overall } from './ratings.ts';

/** Ist die Regel des Pakets eingeschaltet? */
export const talentsOn = (k: keyof typeof TALENTS_ON): boolean => TALENTS_ON[k];

/** Stärken intern (10 = 1,0 Anzeige); `top` = ab hier gehört ein Spieler zum besten Viertel */
export interface Niveau { season: number; avg: number; top: number }

const cache = new WeakMap<Player[], Map<number, Niveau | null>>();

/** Niveau einer Ligaebene aus den Spielern unter Vertrag (beide Staffeln zusammen, ohne Jugend); null = niemand */
function measure(world: World, level: number): Niveau | null {
  let m = cache.get(world.players);
  if (!m) { m = new Map(); cache.set(world.players, m); }
  const old = m.get(level);
  if (old !== undefined) return old;
  const leagues = new Set(world.leagues.filter((l) => l.level === level).map((l) => l.id));
  const clubs = new Set(world.clubs.filter((c) => c.matchplan && leagues.has(c.leagueId)).map((c) => c.id));
  const xs = world.players.filter((p) => p.contract && !p.youth && clubs.has(p.contract.clubId)).map(overall).sort((a, b) => a - b);
  const n = xs.length ? { season: world.season, avg: xs.reduce((t, x) => t + x, 0) / xs.length, top: xs[Math.min(xs.length - 1, Math.floor(xs.length * (1 - LEAGUE_TOP.SHARE)))] } : null;
  m.set(level, n);
  return n;
}

/** Niveau einer Ligaebene: festgelegt am 1. August, ohne Eintrag (älterer Spielstand) aus dem heutigen Stand */
export const niveauOf = (world: World, level: number): Niveau | null =>
  world.leagues.find((l) => l.level === level)?.niveau ?? measure(world, level);

/** Niveau aller Ligen für die laufende Saison festlegen */
export function setNiveau(world: World): World {
  if (!Object.values(TALENTS_ON).some(Boolean)) return world;
  return { ...world, leagues: world.leagues.map((l) => { const n = l.playable ? measure(world, l.level) : null; return n ? { ...l, niveau: n } : l; }) };
}
