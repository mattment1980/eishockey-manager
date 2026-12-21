/**
 * Beziehungen (P-12 a5, R6, R7): Basiswert aus Grundeigenschaften und festen Gemeinsamkeiten, Abweichung aus Erlebnissen.
 * Gespeichert wird nur die Abweichung je Paar (`world.relations`, Schlüssel `pairKey`); sie verblasst zum Basiswert.
 * Stellschrauben `config/relations.ts`. Schalter aus (P12): keine Erlebnisse, die Reihenchemie nutzt weiter `COMPAT`.
 */
import type { Fixture, Player, Psyche, PsycheKey, Staff, World } from '@ehm/schema';
import { COACH_CHANGE } from '../config/market.ts';
import { REL, REL_MATRIX } from '../config/relations.ts';
import { MORALE } from '../config/chemistry.ts';
import { ageOn, clamp, clubOf, overall, slotRating, daysBetween, hash01, homeNation, losingStreak, p12On, playClubId, squadOf, staffOfClub, type MatchResult } from '../base/index.ts';
import { hasTrait, pairKey } from './pairs.ts';

type Person = Player | Staff;
const d = (x: number) => (x - 100) / 100;
const hi = (x: number) => Math.max(0, d(x));
const lo = (x: number) => Math.max(0, -d(x));

/** Zwischenspeicher je Paar von Charakteren (Psyche-Objekte sind unveränderlich; die Kabine fragt jedes Paar oft ab) */
const psycheCache = new WeakMap<Psyche, WeakMap<Psyche, number>>();

/** Basiswert allein aus den Grundeigenschaften beider (Charaktermatrix), −100 … +100 */
export function psycheRelation(A: Psyche, B: Psyche): number {
  let m = psycheCache.get(A);
  if (!m) psycheCache.set(A, (m = new WeakMap()));
  const hit = m.get(B);
  if (hit !== undefined) return hit;
  const v = psycheRelationRaw(A, B);
  m.set(B, v);
  return v;
}

function psycheRelationRaw(A: Psyche, B: Psyche): number {
  const M = REL_MATRIX;
  let v = M.BASE;
  for (const [k, w] of Object.entries(M.GENERAL) as [PsycheKey, number][]) v += w * (w < 0 ? hi(A[k]) + hi(B[k]) : d(A[k]) + d(B[k]));
  for (const [k, w] of Object.entries(M.SIMILAR) as [PsycheKey, number][]) v -= w * Math.abs(d(A[k]) - d(B[k]));
  for (const [k, w] of Object.entries(M.BOTH_HIGH) as [PsycheKey, number][]) v += w * hi(A[k]) * hi(B[k]);
  for (const c of M.CROSS) {
    const f = (x: Psyche, k: PsycheKey, high: boolean) => (high ? hi(x[k]) : lo(x[k]));
    v += c.w * (f(A, c.a, c.aHigh) * f(B, c.b, c.bHigh) + f(B, c.a, c.aHigh) * f(A, c.b, c.bHigh));
  }
  return clamp(v, -100, 100);
}

/** Basiswert eines Paares im Verein: Charakter plus feste Gemeinsamkeiten (Landsleute fern der Heimat, Alter, Ausbildungsverein) */
export function baseRelation(world: World, a: Person, b: Person, clubId: string): number {
  const home = homeNation(world, clubId);
  let v = psycheRelation(a.psyche, b.psyche);
  if (a.nationalities.some((n) => n !== home && b.nationalities.includes(n))) v += REL.COUNTRYMEN;
  if (Math.abs(ageOn(a.birthDate, world.date) - ageOn(b.birthDate, world.date)) <= REL.AGE_GAP) v += REL.SAME_AGE;
  const ya = 'youthClub' in a ? a.youthClub : null, yb = 'youthClub' in b ? b.youthClub : null;
  if (ya && ya === yb) v += REL.SAME_YOUTH;
  return clamp(v, -100, 100);
}

/** Beziehung zweier Personen im Verein (Basiswert + Erlebnisse), −100 … +100 */
export function relationOf(world: World, a: Person, b: Person, clubId: string): number {
  return clamp(baseRelation(world, a, b, clubId) + (world.relations[pairKey(a.id, b.id)] ?? 0), -100, 100);
}

/** Wort zur Beziehung (keine Zahlen in der Oberfläche) */
export function relationLabel(v: number): string {
  return v >= REL.CLOSE ? 'enge Freundschaft' : v >= REL.FRIEND ? 'versteht sich gut' : v > REL.DISLIKE ? 'kollegial' : v > REL.ENEMY ? 'Abneigung' : 'Feindschaft';
}

/** K-1 Reizbarkeit einer Person nach Niederlagen und in Unruhe (wenig Gelassenheit, Verträglichkeit, Selbstbeherrschung; viel Ego) */
export function touchiness(p: Psyche): number {
  let v = 0;
  for (const [k, w] of Object.entries(REL.LOSS_TOUCHY) as [PsycheKey, number][]) v += Math.abs(w) * (w < 0 ? lo(p[k]) : hi(p[k]));
  return v;
}

/** K-1e Zermürbung einer Pleitenserie: × (1 + STEP × (Serie − LOSS_STREAK + 1)) ab der LOSS_STREAK. Pleite, ohne Deckel (auch Vorstand, K-3) */
export function streakWear(streak: number): number {
  return 1 + REL.LOSS_STREAK_STEP * Math.max(0, streak - REL.LOSS_STREAK + 1);
}

/** Ehrgeiz und Ego einer Person im Rollengerangel (nur der Teil über der Mitte, Gewichte `REL.ROLE_TOUCHY`) */
function roleTouchiness(p: Psyche): number {
  let v = 0;
  for (const [k, w] of Object.entries(REL.ROLE_TOUCHY) as [PsycheKey, number][]) v += w * hi(p[k]);
  return v;
}

/**
 * Unklare Rollen (T-14 S3 P4): benachbarte Paare auf gleicher Position in der Aufstellung, deren Stärke auf dem Platz weniger als
 * `REL.ROLE_CLEAR` Anzeigepunkte auseinanderliegt, mit der Reibung je Spiel (≥ 0). Unklarheit von Rollen erzeugt Konflikte.
 */
export function unclearRoles(plan: { forwardLines: string[][]; defensePairs: string[][]; goalies: string[] }, byId: Map<string, Player>): [string, string, number][] {
  const out: [string, string, number][] = [];
  const pair = (a: string | undefined, b: string | undefined, rate: (p: Player) => number) => {
    const pa = a ? byId.get(a) : undefined, pb = b ? byId.get(b) : undefined;
    if (!pa || !pb) return;
    const gap = Math.abs(rate(pa) - rate(pb)) / 10;
    if (gap >= REL.ROLE_CLEAR) return;
    out.push([pa.id, pb.id, REL.ROLE * (1 - gap / REL.ROLE_CLEAR) * (1 + roleTouchiness(pa.psyche) + roleTouchiness(pb.psyche))]);
  };
  // Reihenfolge der Plätze wie `F_SLOTS`/`D_SLOTS` in `lineup` (LW, C, RW; LD, RD)
  const F = ['LW', 'C', 'RW'] as const, D = ['LD', 'RD'] as const;
  for (let i = 0; i + 1 < plan.forwardLines.length; i++) F.forEach((s, k) => pair(plan.forwardLines[i][k], plan.forwardLines[i + 1][k], (p) => slotRating(p, s)));
  for (let i = 0; i + 1 < plan.defensePairs.length; i++) D.forEach((s, k) => pair(plan.defensePairs[i][k], plan.defensePairs[i + 1][k], (p) => slotRating(p, s)));
  pair(plan.goalies[0], plan.goalies[1], overall);
  return out;
}

const group = (p: Player) => (p.position === 'G' ? 'G' : p.position === 'LD' || p.position === 'RD' ? 'D' : 'F');

/**
 * Beziehungen nach einem Spieltag (R7, Vorgaben a4b): Treiber je Verein, dann Verblassen zum Basiswert und Aufräumen.
 * Nur mit P-12; ohne Schalter bleibt die Welt unverändert. `strength`: Mannschaftsstärke der Aufstellung je Verein (vom Spieltag, K-1b).
 * `swing`: Dämpfer an den Rändern je Verein (E3.47), Faktor auf Sieg bzw. Reibung.
 */
export function updateRelations(world: World, games: { fixture: Fixture; result: MatchResult }[], strength?: Map<string, number>, swing?: Map<string, number>): World {
  if (!p12On() || !games.length) return world;
  const rel: Record<string, number> = { ...world.relations };
  const add = (a: string, b: string, x: number) => { if (a !== b && x) { const k = pairKey(a, b); rel[k] = (rel[k] ?? 0) + x; } };
  const together = new Set<string>();
  const playing = new Set<string>();
  for (const { fixture, result } of games) {
    for (const side of [0, 1] as const) {
      const clubId = side === 0 ? fixture.home : fixture.away;
      const club = clubOf(world, clubId);
      const plan = club?.matchplan;
      if (!plan) continue;
      playing.add(clubId);
      const roster = squadOf(world, clubId);
      const won = result.score[side] > result.score[1 - side];
      const staff = staffOfClub(world, clubId);
      const head = staff.find((s) => s.role === 'headCoach');
      const softener = staff.some((s) => s.traits.some((t) => t.id === 'spielerversteher' && t.strength >= 50)) ? REL.COACH_SOFT : 1;
      const foerderer = staff.filter((s) => (s.role === 'headCoach' || s.role === 'assistantCoach') && s.traits.some((t) => t.id === 'ausbilder' && t.strength >= 50));
      const units = [...plan.forwardLines, ...plan.defensePairs];
      const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
      const stats = new Map(result.playerStats.filter((s) => s.team === side).map((s) => [s.playerId, s]));
      const young = (p: Player) => ageOn(p.birthDate, world.date) <= REL.YOUNG_UNTIL;
      // Sieg und Niederlage mannschaftsweit (K-1c): jedes Paar im Spielberichtsbogen; Niederlage reibt nach Charakter und Erwartung (K-1, K-1b);
      // Reihenpartner × UNIT, dazu gemeinsame Eiszeit
      const lost = result.score[side] < result.score[1 - side];
      const oppId = side === 0 ? fixture.away : fixture.home;
      const gap = (strength?.get(clubId) ?? 0) - (strength?.get(oppId) ?? 0);
      const sw = swing?.get(clubId) ?? 1;
      const lossW = lost ? sw * REL.LOSS * streakWear(losingStreak(world, clubId)) * 2 ** (gap / REL.LOSS_DOUBLE) : 0;
      const touchy = new Map(lost ? roster.map((p) => [p.id, touchiness(p.psyche)] as const) : []);
      const outcome = (a: string, b: string) => (won ? REL.WIN * sw : lost ? -lossW * (1 + (touchy.get(a) ?? 0) + (touchy.get(b) ?? 0)) : 0);
      const unitPairs = new Set<string>();
      for (const unit of units) for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
        const k = pairKey(unit[i], unit[j]);
        if (unitPairs.has(k)) continue;
        unitPairs.add(k);
        add(unit[i], unit[j], REL.SHARED + REL.UNIT * outcome(unit[i], unit[j]));
        together.add(k);
      }
      const sheet = [...dressed];
      if (won || lost) for (let i = 0; i < sheet.length; i++) for (let j = i + 1; j < sheet.length; j++) {
        if (!unitPairs.has(pairKey(sheet[i], sheet[j]))) add(sheet[i], sheet[j], outcome(sheet[i], sheet[j]));
      }
      for (const p of roster) {
        // Mentor ↔ junge Spieler, Seele der Mannschaft ↔ alle
        if (hasTrait(p, 'mentor')) for (const q of roster) if (q.id !== p.id && young(q)) add(p.id, q.id, REL.MENTOR);
        if (hasTrait(p, 'seeleDerMannschaft')) for (const q of roster) add(p.id, q.id, REL.SOUL);
        // Intrigant: vergiftet zufällige Paare anderer, seine Mitspieler auf dem Eis rücken vom Trainer ab
        if (hasTrait(p, 'intrigant')) {
          const others = roster.filter((q) => q.id !== p.id);
          for (let n = 0; n < REL.INTRIG_PAIRS && others.length >= 2; n++) {
            const r = (s: string) => Math.floor(hash01(`intrigant:${fixture.id}:${p.id}:${n}:${s}`) * others.length);
            const x = others[r('a')], y = others[(r('a') + 1 + r('b') % (others.length - 1)) % others.length];
            add(x.id, y.id, -REL.INTRIG);
          }
          if (head) for (const unit of units) if (unit.includes(p.id)) for (const id of unit) if (id !== p.id) add(id, head.id, -REL.INTRIG_COACH);
        }
        // Spieler ↔ Cheftrainer: Eiszeit gegen Erwartung
        if (head && p.contract) {
          const role = p.contract.role;
          const st = stats.get(p.id);
          if (!dressed.has(p.id) && !p.injury && (role === 'star' || role === 'top')) add(p.id, head.id, -REL.COACH_SCRATCH * softener);
          else if (st && p.position !== 'G') {
            const short = MORALE.EXPECTED_TOI[role] - MORALE.TOI_GRACE - st.toi / 60;
            add(p.id, head.id, short > 0 ? -Math.min(REL.COACH_TOI_MAX, short * REL.COACH_TOI) * softener : REL.COACH_PLAY);
          }
          if (young(p) && dressed.has(p.id)) for (const f of foerderer) add(p.id, f.id, REL.FOERDERER);
        }
      }
      // Konkurrenz: aufgestellt gegen gesund draußen, gleiche Positionsgruppe
      const fit = roster.filter((p) => !p.injury);
      for (const a of fit) if (dressed.has(a.id)) for (const b of fit) if (!dressed.has(b.id) && group(a) === group(b)) add(a.id, b.id, -REL.RIVAL);
      if (REL.ROLE_ON) for (const [a, b, x] of unclearRoles(plan, new Map(roster.map((p) => [p.id, p])))) add(a, b, -x);
    }
  }
  // Verblassen zum Basiswert (zusammen Spielende langsamer), Aufräumen nach Wechseln
  const clubIdOf = new Map<string, string | null>([...world.players.map((p) => [p.id, playClubId(p) ?? null] as const), ...world.staff.map((s) => [s.id, s.contract?.clubId ?? null] as const)]);
  for (const k of Object.keys(rel)) {
    const [a, b] = k.split('|');
    const ca = clubIdOf.get(a), cb = clubIdOf.get(b);
    if (!ca || ca !== cb) { delete rel[k]; continue; }
    if (!playing.has(ca)) continue;
    rel[k] *= 1 - REL.DECAY * (together.has(k) ? REL.HOLD : 1);
    if (Math.abs(rel[k]) < REL.FORGET) delete rel[k];
    else rel[k] = Math.round(rel[k] * 100) / 100;
  }
  // a8 Bester Freund (R17): Uhr für enge Freundschaften im Kader; nach BEST_DAYS werden beide (wenn frei) beste Freunde
  const w2: World = { ...world, relations: rel };
  const since: Record<string, string> = {};
  for (const [k, v] of Object.entries(world.closeSince)) { const [a, b] = k.split('|'); if (clubIdOf.get(a) && clubIdOf.get(a) === clubIdOf.get(b)) since[k] = v; }
  const best = new Map<string, string>();
  const byId = new Map(world.players.map((p) => [p.id, p]));
  for (const clubId of playing) {
    const sq = squadOf(world, clubId);
    for (let i = 0; i < sq.length; i++) for (let j = i + 1; j < sq.length; j++) {
      const k = pairKey(sq[i].id, sq[j].id);
      const v = relationOf(w2, sq[i], sq[j], clubId);
      if (v >= REL.CLOSE) { if (!since[k]) since[k] = world.date; }
      else if (v < REL.CLOSE - REL.BEST_BUFFER) delete since[k];
      if (since[k] && daysBetween(since[k], world.date) >= REL.BEST_DAYS) {
        const a = byId.get(sq[i].id)!, b = byId.get(sq[j].id)!;
        if (!a.bestFriend && !b.bestFriend && !best.has(a.id) && !best.has(b.id)) { best.set(a.id, b.id); best.set(b.id, a.id); }
      }
    }
  }
  const players = best.size ? world.players.map((p) => (best.has(p.id) ? { ...p, bestFriend: best.get(p.id)! } : p)) : world.players;
  return { ...world, players, relations: rel, closeSince: since };
}

/** K-1d Sommerpause: normale Erlebnisse nehmen auf REL.SUMMER_KEEP ab, Feindschaften und enge Freundschaften bleiben. Nur mit P-12 */
export function summerRelations(world: World): World {
  if (!p12On()) return world;
  const people = new Map<string, { p: Person; club: string | null }>([
    ...world.players.map((p) => [p.id, { p, club: playClubId(p) ?? null }] as const),
    ...world.staff.map((s) => [s.id, { p: s as Person, club: s.contract?.clubId ?? null }] as const),
  ]);
  const rel: Record<string, number> = {};
  for (const [k, dev] of Object.entries(world.relations)) {
    const [a, b] = k.split('|').map((id) => people.get(id));
    const club = a?.club && a.club === b?.club ? a.club : null;
    const v = club ? relationOf(world, a!.p, b!.p, club) : 0;
    const keep = club && (v <= REL.ENEMY || v >= REL.CLOSE) ? 1 : REL.SUMMER_KEEP;
    const x = Math.round(dev * keep * 100) / 100;
    if (Math.abs(x) >= REL.FORGET) rel[k] = x;
  }
  return { ...world, relations: rel };
}

/** P-12 a8 (R9): Sieht der Verein über seinen Cheftrainer die Beziehung zweier eigener Spieler? */
export function seesRelation(world: World, clubId: string, a: Player, b: Player): boolean {
  const staff = staffOfClub(world, clubId);
  const head = staff.find((s) => s.role === 'headCoach');
  if (!head) return false;
  const help = (staff.some((s) => s.role === 'psychologist') ? 1 : 0)
    + (staff.some((s) => s.traits.some((t) => t.id === 'menschenkenner' && t.strength >= 50)) ? 1 : 0)
    + (head.traits.some((t) => t.id === 'feuerwehrmann' && t.strength >= 50) ? 1 : 0);
  // b5b: ein neuer Cheftrainer sieht die Kabine in den ersten Wochen schlechter
  const since = clubOf(world, clubId)?.events.coaching.since;
  const fresh = since && daysBetween(since, world.date) < COACH_CHANGE.SEE_WEEKS * 7 ? COACH_CHANGE.SEE_PENALTY : 0;
  return Math.max(relationOf(world, a, head, clubId), relationOf(world, b, head, clubId)) >= REL.SEE_FROM - help * REL.SEE_HELP + fresh;
}
