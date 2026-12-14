/**
 * P-12 a8 Bindung an den Verein (R15): langsamer Wert je Spieler zum aktuellen Verein, ein Gedächtnis statt Momentwert der Moral.
 * Ziel aus Heimat (Ausbildungsverein), Zugehörigkeit, Freunden und Feinden im Kader, Beziehung zum Cheftrainer, Ehrgeiz gegen sportliche Lage, Unruhe,
 * gebrochenen Versprechen, Fanliebling.
 * Wechselt der Verein, beginnen Bindung und Zugehörigkeit neu (und der Status Fanliebling geht verloren). Wirkung im Markt mit b6.
 */
import type { Competition, Fixture, Player, TraitId, World } from '@ehm/schema';
import { REL } from '../config/relations.ts';
import { BOND } from '../config/market.ts';
import { PLAN } from '../config/economy.ts';
import { ageOn, clamp, clubOf, compOf, daysBetween, hash01, p12On, playClubId, squadOf, staffOfClub, type MatchResult } from '../base/index.ts';
import { regularTableOf } from '../competition/index.ts';
import { calmOf, hasTrait, relationOf, touchiness } from '../team/index.ts';

const hi = (x: number) => Math.max(0, (x - 100) / 100);

/** Jahre im Verein (Zugehörigkeit; bei Eigengewächsen ab der Jugend) */
export const yearsAtClub = (world: World, p: Player) => (p.bond ? Math.max(0, daysBetween(p.bond.since, world.date) / 365) : 0);

/** Zwischenspeicher: Tabellenplätze je Wettbewerb (Wettbewerbe sind unveränderlich; die Bindung fragt jeden Spieler ab) */
const placeCache = new WeakMap<Competition, Map<string, { place: number; gp: number }>>();

/** K-2: Plätze hinter dem Zielplatz des Saisonziels (0 = im Soll), erst ab BOND.AMBITION_FROM Hauptrundenspielen */
function placesBehindGoal(world: World, clubId: string): number {
  const club = clubOf(world, clubId), comp = compOf(world, clubId);
  if (!club?.seasonGoal || !comp) return 0;
  let m = placeCache.get(comp);
  if (!m) {
    m = new Map();
    for (const lid of new Set(world.clubs.map((c) => c.leagueId))) regularTableOf(world, comp, lid).forEach((r, i) => m!.set(r.clubId, { place: i + 1, gp: r.gp }));
    placeCache.set(comp, m);
  }
  const row = m.get(clubId);
  if (!row || row.gp < BOND.AMBITION_FROM) return 0;
  return Math.max(0, row.place - PLAN.GOAL_PLACE[club.seasonGoal]);
}

/** Ziel der Bindung eines Spielers zu seinem Verein (0–100) */
export function bondTarget(world: World, p: Player, clubId: string): number {
  let v = BOND.BASE;
  if (p.youthClub === clubId) v += BOND.HOME;
  v += Math.min(BOND.TENURE_MAX, yearsAtClub(world, p) * BOND.TENURE_PER_YEAR);
  let friends = 0, enemies = 0;
  for (const q of squadOf(world, clubId)) {
    if (q.id === p.id) continue;
    const r = relationOf(world, p, q, clubId);
    if (r >= REL.FRIEND) friends++; else if (r <= REL.DISLIKE) enemies++;
  }
  v += Math.min(BOND.FRIENDS_MAX, friends * BOND.FRIEND);
  v -= Math.min(BOND.ENEMIES_MAX, enemies * BOND.ENEMY);
  v -= Math.min(BOND.AMBITION_MAX, placesBehindGoal(world, clubId) * BOND.AMBITION * hi(p.psyche.ambition));
  const calm = calmOf(world, clubId);
  if (calm < 0) {
    const trait = (Object.entries(BOND.CALM_TRAITS) as [TraitId, number][]).find(([t]) => hasTrait(p, t))?.[1] ?? 1;
    v += calm * BOND.CALM * (1 + touchiness(p.psyche)) * trait;
  }
  const head = staffOfClub(world, clubId).find((s) => s.role === 'headCoach');
  if (head) v += relationOf(world, p, head, clubId) * BOND.COACH;
  v -= (p.contract?.promises.filter((x) => x.status === 'broken').length ?? 0) * BOND.BROKEN;
  if (p.fanFavorite) v += BOND.FAN_FAVORITE;
  return clamp(v, 0, 100);
}

/** Beginn der Zugehörigkeit beim Eintritt: Eigengewächse zählen ab der Jugend (R9), sonst heute */
function joinDate(world: World, p: Player, clubId: string): string {
  return p.youthClub === clubId ? `${Number(p.birthDate.slice(0, 4)) + 15}-08-01` : world.date;
}

/** Bindung beim Weltaufbau: Zugehörigkeit nach Alter gewürfelt (fester Zufall je Spieler), Wert gleich dem Ziel. Nur mit P-12 */
export function initBonds(world: World): World {
  if (!p12On()) return world;
  const year = Number(world.date.slice(0, 4));
  const players = world.players.map((p) => {
    const clubId = playClubId(p);
    if (!clubId) return p;
    const age = ageOn(p.birthDate, world.date);
    const years = p.youthClub === clubId ? Math.max(0, age - 15) : Math.floor(hash01(`bindung:${world.seed}:${p.id}`) * Math.max(1, Math.min(7, age - 18)));
    const q: Player = { ...p, bond: { clubId, since: `${year - years}${world.date.slice(4)}`, value: 0 } };
    return { ...q, bond: { ...q.bond!, value: Math.round(bondTarget(world, q, clubId)) } };
  });
  return { ...world, players };
}

/** Bindung nach einem Spieltag: Vereinswechsel erkennen (neu beginnen), sonst langsam Richtung Ziel (Tempo nach Charakter). Nur mit P-12 */
export function updateBonds(world: World, games: { fixture: Fixture; result: MatchResult }[]): World {
  if (!p12On() || !games.length) return world;
  const clubs = new Set(games.flatMap((g) => [g.fixture.home, g.fixture.away]));
  const players = world.players.map((p) => {
    const clubId = playClubId(p);
    if (!clubId || !clubs.has(clubId)) return p;
    if (!p.bond || p.bond.clubId !== clubId) {
      return { ...p, fanFavorite: false, bond: { clubId, since: joinDate(world, p, clubId), value: BOND.START + (p.youthClub === clubId ? BOND.HOME : 0) } };
    }
    const tempo = Math.max(0.3, 1 + hi(p.psyche.agreeableness) - hi(p.psyche.ego));
    const target = bondTarget(world, p, clubId);
    const value = p.bond.value + (target - p.bond.value) * BOND.RATE * tempo * (target < p.bond.value ? BOND.FALL : 1);
    return { ...p, bond: { ...p.bond, value: Math.round(value * 10) / 10 } };
  });
  return { ...world, players };
}

/** P-12 b3a: Wechselwunsch – Bindung an den aktuellen Verein unter `BOND.WISH` (abgeleitet aus der Bindung, kein eigener Wert) */
export function wantsOut(p: Player, clubId: string): boolean {
  return !!p.bond && p.bond.clubId === clubId && p.bond.value < BOND.WISH;
}

/** Bindung als Wort (P-12 12c, keine Zahlen) */
export const BOND_LABEL = (v: number) => (v >= 75 ? 'fest verwurzelt' : v >= 55 ? 'verbunden' : v >= 35 ? 'neutral' : v >= BOND.WISH ? 'distanziert' : 'will weg');
