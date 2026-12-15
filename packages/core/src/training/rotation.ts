import type { Club, LoadLevel, Matchplan, Player, Position, Rotation, World } from '@ehm/schema';
import { LOAD_LEVELS } from '@ehm/schema';
import { clamp, coachGrid, compOf, estimatedRating, freshOf, isAvailable, isHuman, mondayOf, p25On, playClubId, squadOf, updateClub } from '../base/index.ts';
import { D_SLOTS, F_SLOTS, coverCheck, sanitizePlan, slotPick } from '../lineup/index.ts';
import { LOAD } from '../config/load.ts';
import { coverPlan } from './injuries.ts';

/**
 * Rotation und Schonen (P-25, Konzept F7, F24, F35): Die Teamregel benennt müde Spieler als Kandidaten (Frische unter der Schwelle).
 * Der Co-Trainer schont einen Kandidaten nur, wenn der Ersatz bzw. der Tauschpartner nach seiner Schätzung fast gleich stark ist –
 * ein schwaches Trainerteam schätzt gröber und liegt öfter falsch. Stufen je Spieler (dosiert, Pause, geschützt) übersteuern die Regel.
 * Alles gilt nur für das eine Spiel: Die gespeicherte Aufstellung bleibt stehen, die Engine sieht nur eine andere Aufstellung.
 */

export interface RotationMove {
  playerId: string;
  /** Pause: spielt nicht; dosiert: eine Reihe tiefer, keine Über- und Unterzahl */
  kind: 'rest' | 'dosed';
  /** vom Manager gesetzte Stufe oder Regel des Co-Trainers */
  by: 'manager' | 'coach';
  /** Ersatz (Pause) bzw. Tauschpartner (dosiert); fehlt bei „dosiert“ in der untersten Reihe */
  with?: string;
}

/** Rotationsregel eines Vereins: gespeichert oder Vorgabe. Der Co-Trainer rotiert von selbst, bis der Manager es abstellt (F19, Matthias 15.12.2026). */
export function rotationOf(club: Club): Rotation {
  return club.rotation ?? { ...LOAD.ROTATION, auto: true };
}

/** Platz eines Feldspielers in der Aufstellung */
function placeOf(plan: Matchplan, id: string): { unit: 'line' | 'pair'; i: number; k: number; slot: Position } | null {
  for (let i = 0; i < plan.forwardLines.length; i++) { const k = plan.forwardLines[i].indexOf(id); if (k >= 0) return { unit: 'line', i, k, slot: F_SLOTS[k] }; }
  for (let i = 0; i < plan.defensePairs.length; i++) { const k = plan.defensePairs[i].indexOf(id); if (k >= 0) return { unit: 'pair', i, k, slot: D_SLOTS[k] }; }
  return null;
}

/**
 * Aufstellung eines Vereins für ein Spiel: Ausfälle ersetzt (`coverPlan`), dazu Pausen und dosierte Einsätze nach Stufen und Teamregel.
 * `plan` ist die Aufstellung vor dem Ersatz der Ausfälle. Gibt die Aufstellung für dieses Spiel und die Eingriffe zurück.
 */
export function rotatePlan(world: World, club: Club, plan: Matchplan, roster: Player[], date: string): { plan: Matchplan; moves: RotationMove[] } {
  const check = coverCheck(world, club.id, roster), grid = coachGrid(world, club.id);
  const cover = (rest?: ReadonlySet<string>) => coverPlan(plan, roster, date, check, grid, rest);
  const levels = club.loadLevels ?? {};
  const rule = rotationOf(club);
  // KI in den Playoffs: die ersten beiden Sturmreihen, die ersten beiden Verteidigerpaare und der Torhüter sind geschützt (F18)
  const keep = !isHuman(club) && compOf(world, club.id)?.finalStandings
    ? new Set([...plan.forwardLines.slice(0, 2).flat(), ...plan.defensePairs.slice(0, 2).flat(), ...plan.goalies])
    : null;
  const levelOf = (id: string): LoadLevel => levels[id] ?? (keep?.has(id) ? 'protected' : 'full');
  const byId = new Map(roster.map((p) => [p.id, p]));
  const gap = LOAD.ROTATION_GAP * 10;
  const moves: RotationMove[] = [];
  const skaters = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((id) => byId.get(id)).filter((p): p is Player => !!p && isAvailable(p, date));
  // Maßstab der Regel: Frische heute; mit Leistungsdiagnostik auch die niedrigste erwartete Frische vor einem Spiel im Blickfeld
  const wk = club.training.week;
  const outlook = wk?.outlook && wk.start === mondayOf(date) ? wk.outlook : undefined;
  const tired = (p: Player) => Math.min(freshOf(p.condition), outlook?.[p.id] ?? 100);
  const tiredFirst = [...skaters].sort((a, b) => tired(a) - tired(b));

  // Pause: gesetzte Stufe immer, Kandidaten der Regel nur bei fast gleich starkem Ersatz
  const rest = new Set<string>(skaters.filter((p) => levelOf(p.id) === 'rest').map((p) => p.id));
  if (rule.auto) {
    for (const p of tiredFirst) {
      if (levelOf(p.id) !== 'full' || tired(p) >= rule.rest) continue;
      const slot = placeOf(plan, p.id)!.slot;
      const sub = byId.get(cover(new Set([...rest, p.id])).swaps.find((s) => s.out === p.id)?.in ?? '');
      if (sub && slotPick(sub, slot, grid) >= slotPick(p, slot, grid) - gap) rest.add(p.id);
    }
  }
  const covered = cover(rest.size ? rest : undefined);
  let next = covered.plan;
  for (const s of covered.swaps) if (rest.has(s.out)) moves.push({ playerId: s.out, kind: 'rest', by: levelOf(s.out) === 'rest' ? 'manager' : 'coach', with: s.in });

  // Torhüter: Pause = der Ersatztorhüter beginnt
  const [g1, g2] = next.goalies.map((id) => byId.get(id));
  if (g1 && g2 && isAvailable(g1, date) && isAvailable(g2, date)) {
    const forced = levelOf(g1.id) === 'rest';
    const byRule = rule.auto && levelOf(g1.id) === 'full' && tired(g1) < rule.rest && estimatedRating(g2, grid) >= estimatedRating(g1, grid) - gap;
    if (forced || byRule) {
      next = { ...next, goalies: [g2.id, g1.id] };
      moves.push({ playerId: g1.id, kind: 'rest', by: forced ? 'manager' : 'coach', with: g2.id });
    }
  }

  // Dosiert: eine Reihe tiefer und keine Über- und Unterzahl; Kandidaten der Regel nur bei fast gleich starkem Tauschpartner
  const noSpecial = new Set<string>();
  const moved = new Set<string>();
  for (const p of tiredFirst) {
    const level = levelOf(p.id);
    const forced = level === 'dosed';
    if (!forced && !(rule.auto && level === 'full' && tired(p) < rule.dose)) continue;
    if (moved.has(p.id)) continue;
    const at = placeOf(next, p.id);
    if (!at) continue;
    const units: string[][] = at.unit === 'line' ? next.forwardLines : next.defensePairs;
    const partner = at.i + 1 < units.length ? byId.get(units[at.i + 1][at.k]) : undefined;
    const swap = !!partner && !moved.has(partner.id) && (forced || slotPick(partner, at.slot, grid) >= slotPick(p, at.slot, grid) - gap);
    if (!swap && !forced) continue;
    if (swap) {
      const changed = units.map((u, i) => (i === at.i ? u.map((x, k) => (k === at.k ? partner!.id : x)) : i === at.i + 1 ? u.map((x, k) => (k === at.k ? p.id : x)) : u));
      next = at.unit === 'line' ? { ...next, forwardLines: changed as Matchplan['forwardLines'] } : { ...next, defensePairs: changed as Matchplan['defensePairs'] };
      moved.add(partner!.id);
    }
    moved.add(p.id);
    noSpecial.add(p.id);
    moves.push({ playerId: p.id, kind: 'dosed', by: forced ? 'manager' : 'coach', ...(swap ? { with: partner!.id } : {}) });
  }
  return { plan: noSpecial.size ? sanitizePlan(next, byId, noSpecial) : next, moves };
}

/** Eingriffe des Co-Trainers in einem Spiel an der laufenden Trainingswoche merken – Stoff für die Sammelmeldung der nächsten Woche */
export function noteRotation(world: World, clubId: string, moves: RotationMove[]): World {
  const mine = moves.filter((m) => m.by === 'coach').map((m) => ({ playerId: m.playerId, kind: m.kind }));
  if (!mine.length) return world;
  return updateClub(world, clubId, (c) => (c.training.week ? { ...c, training: { ...c.training, week: { ...c.training.week, rotated: [...(c.training.week.rotated ?? []), ...mine] } } } : c));
}

/** Nach dem Spiel: „Pause“ gilt für ein Spiel und fällt danach auf „voll“ zurück */
export function clearRest(world: World, clubIds: ReadonlySet<string>): World {
  if (!world.clubs.some((c) => clubIds.has(c.id) && c.loadLevels && Object.values(c.loadLevels).includes('rest'))) return world;
  return {
    ...world,
    clubs: world.clubs.map((c) => (clubIds.has(c.id) && c.loadLevels
      ? { ...c, loadLevels: Object.fromEntries(Object.entries(c.loadLevels).filter(([, v]) => v !== 'rest')) }
      : c)),
  };
}

/** Eingabe: Rotationsregel des Vereins (Schwellen in % Frische; `auto`: der Co-Trainer rotiert von selbst) */
export function setRotationRule(world: World, clubId: string, rule: Partial<Rotation>): { world: World; error?: string } {
  if (!p25On()) return { world, error: 'Die Rotation ist noch nicht verfügbar.' };
  const club = world.clubs.find((c) => c.id === clubId);
  if (!club) return { world, error: 'Verein nicht gefunden.' };
  const cur = rotationOf(club);
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), LOAD.ROTATION_MIN, LOAD.ROTATION_MAX) : fallback);
  const dose = num(rule.dose, cur.dose);
  const next: Rotation = { dose, rest: Math.min(dose, num(rule.rest, cur.rest)), auto: typeof rule.auto === 'boolean' ? rule.auto : cur.auto };
  return { world: updateClub(world, clubId, (c) => ({ ...c, rotation: next })) };
}

/** Eingabe: Belastungsstufe eines eigenen Spielers („voll“ entfernt den Eintrag) */
export function setLoadLevel(world: World, clubId: string, playerId: string, level: LoadLevel): { world: World; error?: string } {
  if (!p25On()) return { world, error: 'Die Belastungsstufen sind noch nicht verfügbar.' };
  if (!LOAD_LEVELS.includes(level)) return { world, error: 'Unbekannte Belastungsstufe.' };
  if (!squadOf(world, clubId).some((p) => p.id === playerId && playClubId(p) === clubId)) return { world, error: 'Der Spieler gehört nicht zu deinem Kader.' };
  return {
    world: updateClub(world, clubId, (c) => {
      const { [playerId]: _old, ...rest } = c.loadLevels ?? {};
      return { ...c, loadLevels: level === 'full' ? rest : { ...rest, [playerId]: level } };
    }),
  };
}
