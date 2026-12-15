import type { Club, Player, World } from '@ehm/schema';
import { addDays, amplified, clamp, conditioningBase, injuryStatus, isDefensePos, mondayOf, playClubId, roomAmp } from '../base/index.ts';
import { staffLevel } from '../people/index.ts';
import { LOAD } from '../config/load.ts';
import { TRAIN } from '../config/training.ts';

/**
 * Kondition (P-25, Konzept `docs/p25-fitness-belastung.md`): das Höchstniveau eines Spielers über Wochen.
 * Sie läuft täglich zu einem Ziel aus Grundniveau (Ausdauer) und dem, was tatsächlich trainiert und gespielt wurde: die Einheiten
 * der laufenden Woche und die Einsätze der letzten 7 Tage. Der Athletiktrainer bestimmt nur das Tempo, nicht das Niveau.
 * Dazu die Faktoren, mit denen die Kondition (statt der Ausdauer) Verbrauch und Erholung der Frische bestimmt.
 */

/** Linear zwischen zwei Werten über das Band der Kondition, außerhalb begrenzt */
const overBand = (k: number, [a, b]: [number, number]): number => {
  const [lo, hi] = LOAD.K_BAND;
  return a + (b - a) * clamp((k - lo) / (hi - lo), 0, 1);
};

/** Faktor der Kondition auf die Erholung der Frische (hohe Kondition erholt schneller) */
export const recoverByConditioning = (k: number): number => overBand(k, LOAD.RECOVER_K);

/** Faktor der Kondition auf den Verbrauch der Frische in Spiel und Training (hohe Kondition verbraucht weniger) */
export const drainByConditioning = (k: number): number => overBand(k, LOAD.DRAIN_K);

/** Wert zwischen den Enden einer Spanne nach Staff-Wert 1–20 (linear) */
const byLevel = ([at1, at20]: [number, number], level: number): number => at1 + ((at20 - at1) * (clamp(level, 1, 20) - 1)) / 19;

/** Physio: Faktor auf die Erholung der Frische (unbesetzt am schlechtesten; der Medizinbereich verstärkt) */
export function physioRecovery(world: World, club: Club | undefined): number {
  if (!club) return 1;
  const level = staffLevel(world, club.id, 'physio');
  return amplified(LOAD.PHYSIO.NONE, level ? byLevel([LOAD.PHYSIO.MIN, LOAD.PHYSIO.MAX], level) : LOAD.PHYSIO.NONE, roomAmp(club, 'medical'));
}

/** Tempo der Kondition je Tag für einen Verein: Aufbau und Abbau nach Athletiktrainer (ohne Trainer wie der schlechteste; der Kraftraum verstärkt) */
export function conditioningPace(world: World, club: Club | undefined): { up: number; down: number } {
  if (!club) return { up: LOAD.COND_UP_FREE, down: LOAD.COND_DOWN_FREE };
  const level = staffLevel(world, club.id, 'athleticsCoach'), gym = roomAmp(club, 'gym');
  return {
    up: amplified(LOAD.COND_UP[0], level ? byLevel(LOAD.COND_UP, level) : LOAD.COND_UP[0], gym),
    down: Math.max(0, amplified(LOAD.COND_DOWN[0], level ? byLevel(LOAD.COND_DOWN, level) : LOAD.COND_DOWN[0], gym)),
  };
}

/** Anteil eines vollen Spiels nach Eiszeit (Minuten) und Position, höchstens 1 */
export function gameShare(p: Pick<Player, 'position'>, minutes: number): number {
  const full = p.position === 'G' ? LOAD.GAME_FULL_G : isDefensePos(p.position) ? LOAD.GAME_FULL_D : LOAD.GAME_FULL_F;
  return clamp(minutes / full, 0, 1);
}

/** Anteil der Woche ab `monday`, den ein Verein im Höhentraining verbringt (0–1) */
function altitudeShare(club: Club, monday: string): number {
  const spans: { start: string; days: number }[] = [];
  const summer = club.summer?.camp;
  if (summer?.choice === 'alps' && summer.start) spans.push({ start: summer.start, days: summer.days });
  for (const c of club.shortCamps ?? []) if (c.kind === 'alps') spans.push({ start: c.start, days: c.days });
  if (!spans.length) return 0;
  let n = 0;
  for (let i = 0; i < 7; i++) { const day = addDays(monday, i); if (spans.some((s) => day >= s.start && day <= addDays(s.start, s.days - 1))) n++; }
  return n / 7;
}

/** Bezugstage eines Datums, einmal je Schritt berechnet: Montag der Woche und der Tag vor dem 7-Tage-Fenster */
interface Days { date: string; monday: string; from: string }
const daysOf = (date: string): Days => ({ date, monday: mondayOf(date), from: addDays(date, -7) });

/** Einsatz eintragen, Einträge älter als 7 Tage fallen weg */
export function withGame(p: Player, date: string, minutes: number): Player['condition'] {
  const from = addDays(date, -7);
  const gameLoad = [...(p.condition.gameLoad ?? []).filter((g) => g.d > from), { d: date, s: Math.round(gameShare(p, minutes) * 100) / 100 }];
  return { ...p.condition, gameLoad };
}

/**
 * Trainingspunkte eines Spielers am Tag `date`: Einheiten der laufenden Woche seines Vereins (Athletik zählt mehr) und Einsätze
 * der letzten 7 Tage. Ohne trainierte Woche (Urlaub, vereinslos) nur die Einsätze.
 */
export const loadPoints = (club: Club | undefined, p: Player, date: string): number => pointsAt(club, p, daysOf(date));

function pointsAt(club: Club | undefined, p: Player, d: Days): number {
  const wk = club?.training.week;
  let pts = 0;
  if (wk && wk.start === d.monday) {
    // Höhentraining (Sommerlager oder Kurz-Trainingslager): Einheiten zählen mehr, anteilig nach den Lagertagen der Woche
    const altitude = 1 + (TRAIN.CAMP_HARD - 1) * altitudeShare(club!, d.monday);
    for (const u of wk.units) pts += LOAD.POINTS[u.intensity] * (u.focus === 'athletics' ? LOAD.ATHLETICS : 1) * altitude;
  }
  const games = p.condition.gameLoad;
  if (games) for (const g of games) if (g.d > d.from && g.d <= d.date) pts += g.s * LOAD.GAME_POINTS;
  return pts;
}

/**
 * Ziel der Kondition eines Spielers am Tag `date`: Grundniveau + Punkte (Einheiten, Einsätze, Einzeltraining „Kondition“),
 * höchstens + TARGET_CAP und höchstens 100. Verletzt (ohne Aufbau): unter dem Grundniveau; im Aufbau: Niveau „Halten“. Urlaub: Grundniveau plus privates Training nach Professionalität.
 */
export const conditioningTarget = (club: Club | undefined, p: Player, date: string, vacation = false): number => targetAt(club, p, daysOf(date), vacation);

function targetAt(club: Club | undefined, p: Player, d: Days, vacation: boolean): number {
  const base = conditioningBase(p);
  if (p.injury) {
    const st = injuryStatus(p, d.date);
    // im Aufbau: Niveau „Halten“; verletzt oder angeschlagen ohne Einsatz: kein Training
    if (st !== 'fit' && p.injury.rehab) return Math.min(100, base + LOAD.REHAB_ABOVE);
    if (st === 'injured' || (st === 'knock' && !p.injury.play)) return Math.max(LOAD.COND_MIN, base - LOAD.INJURED_BELOW);
  }
  if (vacation) return Math.min(100, base + (LOAD.VACATION_MAX * p.psyche.professionalism) / 200);
  const wk = club?.training.week;
  const individual = wk && wk.start === d.monday && wk.individual.some((x) => x.playerId === p.id && x.focus === 'conditioning') ? LOAD.INDIVIDUAL : 0;
  // im Höhentraining liegt der Deckel höher (anteilig nach Lagertagen): das Lager kauft eine Reserve
  const cap = LOAD.TARGET_CAP + (club ? LOAD.ALTITUDE_CAP * altitudeShare(club, d.monday) : 0);
  return Math.min(100, base + Math.min(cap, pointsAt(club, p, d) + individual));
}

/**
 * Tagesschritt der Kondition für alle Spieler: `days` Tage zum Ziel des Tages `date` (Sommer: mehrere Tage auf einmal).
 * `vacation`: Urlaub, es zählt nur das private Training.
 */
export function stepConditioning(world: World, date: string, days = 1, vacation = false): World {
  if (days <= 0) return world;
  const clubs = new Map(world.clubs.map((c) => [c.id, c]));
  const d = daysOf(date);
  const pace = new Map<string, { up: number; down: number }>();
  const paceOf = (club: Club | undefined) => {
    const key = club?.id ?? '';
    let v = pace.get(key);
    if (!v) { v = conditioningPace(world, club); pace.set(key, v); }
    return v;
  };
  return {
    ...world,
    players: world.players.map((p) => {
      const club = clubs.get(playClubId(p) ?? '');
      const k = p.condition.conditioning, target = targetAt(club, p, d, vacation);
      if (k === target) return p;
      const { up, down } = paceOf(club);
      const next = target + (k - target) * Math.pow(1 - (target > k ? up : down), days);
      return { ...p, condition: { ...p.condition, conditioning: Math.round(clamp(next, LOAD.COND_MIN, 100) * 100) / 100 } };
    }),
  };
}

/** Kondition eines Spielers für die Anzeige: Wert, Ziel, Richtung und ob er unter seinem Grundniveau liegt („nicht austrainiert“) */
export function conditioningView(club: Club | undefined, p: Player, date: string): { value: number; target: number; trend: -1 | 0 | 1; untrained: boolean } {
  const value = p.condition.conditioning, target = conditioningTarget(club, p, date);
  return { value, target, trend: target > value + 0.5 ? 1 : target < value - 0.5 ? -1 : 0, untrained: value < conditioningBase(p) };
}

/**
 * Spieler mit deutlichem Rückstand in der Kondition: mehr als `BEHIND_GAP` unter dem Schnitt der übergebenen (aufgestellten) Spieler,
 * größter Rückstand zuerst. `at` liest die Kondition (Vorgabe: heute).
 */
export function conditionBehind(players: Player[], at: (p: Player) => number = (p) => p.condition.conditioning): Player[] {
  const mean = players.length ? players.reduce((s, p) => s + at(p), 0) / players.length : 0;
  return players.filter((p) => at(p) < mean - LOAD.BEHIND_GAP).sort((a, b) => at(a) - at(b));
}
