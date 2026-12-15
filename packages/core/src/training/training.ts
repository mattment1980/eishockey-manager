import { COND } from '../config/condition.ts';
import { r1, staffOfClub } from '../base/index.ts';
import { freshOf, p25On, withFresh } from '../base/index.ts';
import { drainByConditioning } from './conditioning.ts';
import { phaseIntensities, weekPhase } from './loadPlan.ts';
import type { LoadPhase } from '@ehm/schema';
import { fixturesOfClub } from '../base/index.ts';
import type { World, Club, Player, Fixture, Training, TrainingUnit, TrainingFocus, TrainingIntensity, IndividualFocus, AutoPick } from '@ehm/schema';
import { overall, toDisplay, ageOn } from '../base/index.ts';
import { addDays, daysBetween, hash01 } from '../base/index.ts';
import { CHEM_START } from '../lineup/index.ts';
import { pairKey, hasTrait } from '../team/index.ts';
import { TRAIN_TRAITS } from '../config/training.ts';
import { mergeTable, clubOf, squadOf } from '../base/index.ts';
import { trainingInjuries } from './injuries.ts';
import { familiarityKeys, familiarityValue, learningRate, trainFamiliarity, teamFamiliarity } from '../lineup/index.ts';
import { isDefenseman } from '../base/index.ts';
import { gameDatesInWeek, unitsDropped } from '../base/index.ts';
import { clamp } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { TRAIN, INTENSITY, DEV_SHARE, COACH_INTENSITIES } from '../config/training.ts';

/**
 * Training (Meilenstein 8, Konzept „training“):
 * - Jede Woche drei Einheiten mit Schwerpunkt und eigener Intensität (hart, mittel, locker, Regeneration).
 * - Harte Einheiten bringen mehr Entwicklung und Eingespieltheit, kosten aber Frische und – gehäuft – Moral.
 *   Lockere Einheiten und Regeneration geben Frische und Moral zurück.
 * - Legt der Manager nichts fest, plant der Co-Trainer die Woche (nach Spielplan, Frische und Baustellen).
 * - Einzeltraining für bis zu 3 Spieler; freie Plätze besetzt der Co-Trainer nach einer wählbaren Regel.
 * Die Woche läuft montags an; ausgewertet wird sie vor dem ersten Spiel der Woche.
 */

export const INTENSITIES: TrainingIntensity[] = ['hard', 'medium', 'light', 'recovery'];

export const FOCUS: Record<TrainingFocus, { label: string; short: string; text: string }> = {
  athletics: { label: 'Athletik & Eislaufen', short: 'Athletik', text: 'Eislaufen, Beweglichkeit, Kraft, Ausdauer' },
  offense: { label: 'Angriff & Abschluss', short: 'Angriff', text: 'Scheibenführung, Passspiel, Schuss, Bullys' },
  defense: { label: 'Defensive & Zweikampf', short: 'Defensive', text: 'Stellungsspiel, Stockcheck, Körperspiel, Schüsse blocken' },
  mental: { label: 'Spielverständnis (Video)', short: 'Video', text: 'Spielintelligenz, Antizipation, Nervenstärke, Einsatz' },
  tactics: { label: 'Taktik & System', short: 'Taktik', text: 'Eingespieltheit der gewählten Teamtaktik' },
  specialTeams: { label: 'Über- & Unterzahl', short: 'Special Teams', text: 'Eingespieltheit der PP- und PK-Formation' },
  lines: { label: 'Reihen-Zusammenspiel', short: 'Reihen', text: 'Chemie der aktuellen Reihen und Verteidigerpaare' },
  goalies: { label: 'Torhütertraining', short: 'Torhüter', text: 'Stellungsspiel, Fanghand, Schienen, Rebounds – nur für Torhüter' },
};
export const TRAINING_FOCUS_ORDER: TrainingFocus[] = ['athletics', 'offense', 'defense', 'mental', 'tactics', 'specialTeams', 'lines', 'goalies'];

export const AUTO_PICK: Record<AutoPick, { label: string; text: string }> = {
  rotate: { label: 'Reihum', text: 'Der Co-Trainer nimmt sich nach und nach jeden Spieler vor.' },
  formweak: { label: 'Formschwache', text: 'Spieler im Formtief bekommen Extraschichten.' },
  talent: { label: 'Talente', text: 'Spieler mit viel Talent und Luft nach oben.' },
  young: { label: 'Junge Spieler', text: 'Die jüngsten Spieler im Kader.' },
};

export { TRAIN };

/** Welche Attribute ein Schwerpunkt fördert */
export const FOCUS_ATTRS: Record<IndividualFocus | 'tactics' | 'specialTeams' | 'lines', { skater: string[]; goalie: string[] }> = {
  athletics: { skater: ['skating', 'agility', 'strength', 'stamina'], goalie: ['reflexes', 'agility'] },
  offense: { skater: ['puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs'], goalie: [] },
  defense: { skater: ['defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking'], goalie: [] },
  mental: { skater: ['hockeyIQ', 'anticipation', 'composure', 'workRate'], goalie: ['concentration', 'composure'] },
  goalies: { skater: [], goalie: ['positioning', 'lowShots', 'glove', 'blocker', 'reboundControl', 'puckPlaying'] },
  conditioning: { skater: [], goalie: [] },
  tactics: { skater: ['hockeyIQ', 'defPositioning', 'passing'], goalie: ['positioning'] },
  specialTeams: { skater: ['passing', 'shotAccuracy', 'shotBlocking', 'stickChecking'], goalie: ['positioning'] },
  lines: { skater: ['passing', 'anticipation'], goalie: [] },
};




export { gamesInWeek, mondayOf, gameDatesInWeek, weekDays, trainingDays, terminCostsUnit, unitsDropped } from '../base/index.ts';
import { gamesInWeek, mondayOf } from '../base/index.ts';

const STEP_DOWN: Record<TrainingIntensity, TrainingIntensity> = { hard: 'medium', medium: 'light', light: 'recovery', recovery: 'recovery' };

/** Wochenplan des Co-Trainers: Intensität nach Spielplan und Frische, Schwerpunkte nach Baustellen und im Wechsel */
export function coachPlan(world: World, club: Club, start: string): TrainingUnit[] {
  const games = gamesInWeek(world, club.id, start);
  const roster = squadOf(world, club.id);
  let ints: TrainingIntensity[];
  if (p25On()) {
    // Intensität nach der Belastungsphase der Woche (Saisonplan, bei müder Mannschaft eine Phase sanfter)
    ints = phaseIntensities(weekPhase(world, club, start).phase, games);
  } else {
    const fit = roster.length ? roster.reduce((s, p) => s + freshOf(p.condition), 0) / roster.length : 100;
    ints = COACH_INTENSITIES[Math.min(3, games)];
    if (fit < TRAIN.COACH_FIT_BELOW) ints = ints.map((i) => STEP_DOWN[i]);
  }
  // Baustellen
  const needs: TrainingFocus[] = [];
  const plan = club.matchplan;
  if (plan) {
    if (teamFamiliarity(club.familiarity, plan.tactics) < TRAIN.COACH_TACTICS_BELOW) needs.push('tactics');
    const st = (familiarityValue(club.familiarity, `pp:${plan.specialTeams.ppFormation}`) + familiarityValue(club.familiarity, `pk:${plan.specialTeams.pkFormation}`)) / 2;
    if (st < TRAIN.COACH_SPECIAL_BELOW) needs.push('specialTeams');
    const byId = new Map(roster.map((p) => [p.id, p]));
    const units = [...plan.forwardLines, ...plan.defensePairs];
    let chem = 0, n = 0;
    for (const u of units) for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) { if (byId.has(u[i]) && byId.has(u[j])) { chem += world.chemistry[pairKey(u[i], u[j])] ?? CHEM_START; n++; } }
    if (n && chem / n < TRAIN.COACH_CHEM_BELOW) needs.push('lines');
  }
  const rotation: TrainingFocus[] = ['offense', 'defense', 'athletics', 'mental', 'offense', 'defense', 'specialTeams', 'athletics'];
  const week = Math.floor(daysBetween('2000-01-03', start) / 7);
  const foci: TrainingFocus[] = [];
  for (const f of needs) if (foci.length < TRAIN.COACH_NEEDS_MAX && !foci.includes(f)) foci.push(f);
  for (let i = 0; foci.length < 3 && i < 16; i++) { const f = rotation[(week + i) % rotation.length]; if (!foci.includes(f)) foci.push(f); }
  return foci.map((focus, i) => ({ focus, intensity: ints[i] }));
}

/** Schwächster passender Bereich eines Spielers (für das Einzeltraining des Co-Trainers) */
export function weakestFocus(p: Player): IndividualFocus {
  if (p.position === 'G') return 'goalies';
  const opts: IndividualFocus[] = isDefenseman(p) ? ['defense', 'athletics', 'mental', 'offense'] : ['offense', 'athletics', 'mental', 'defense'];
  const avg = (f: IndividualFocus) => { const ks = FOCUS_ATTRS[f].skater; return ks.reduce((s, k) => s + p.skater[k as keyof Player['skater']], 0) / ks.length; };
  // Gewichtung: der Kernbereich der Position zählt etwas weniger stark (wird ohnehin trainiert)
  return opts.slice(0, 3).reduce((best, f) => (avg(f) < avg(best) ? f : best), opts[0]);
}

/** Einzeltraining der Woche: feste Plätze des Managers plus Auswahl des Co-Trainers */
export function individualFor(world: World, club: Club, start: string): { playerId: string; focus: IndividualFocus; auto: boolean }[] {
  const roster = squadOf(world, club.id);
  const ids = new Set(roster.map((p) => p.id));
  const fixed = club.training.individual.filter((x) => ids.has(x.playerId)).map((x) => ({ ...x, auto: false }));
  const taken = new Set(fixed.map((x) => x.playerId));
  const free = roster.filter((p) => !taken.has(p.id));
  const date = start;
  let order: Player[];
  switch (club.training.autoPick) {
    case 'formweak': order = [...free].sort((a, b) => a.condition.form - b.condition.form); break;
    case 'talent': order = [...free].filter((p) => p.hidden.potential - overall(p) > TRAIN.AUTO_TALENT_GAP).sort((a, b) => b.hidden.potential - a.hidden.potential); break;
    case 'young': order = [...free].sort((a, b) => ageOn(a.birthDate, date) - ageOn(b.birthDate, date) || b.hidden.potential - a.hidden.potential); break;
    default: {
      // reihum: wer zuletzt dran war, kommt später wieder
      const last = new Set(club.training.week?.individual.map((x) => x.playerId) ?? []);
      order = [...free].sort((a, b) => Number(last.has(a.id)) - Number(last.has(b.id)) || hash01(`${start}:${a.id}`) - hash01(`${start}:${b.id}`));
    }
  }
  const auto = order.slice(0, Math.max(0, 3 - fixed.length)).map((p) => ({ playerId: p.id, focus: weakestFocus(p), auto: true }));
  return [...fixed, ...auto];
}

/** Erholungstempo zwischen den Spielen nach der Belastung der Woche (1 = neutral) */
export function recoveryFactor(training: Training | undefined): number {
  const wk = training?.week;
  if (!wk) return 1;
  const regen = wk.units.filter((u) => u.intensity === 'recovery').length;
  return clamp(1 + (TRAIN.RECOVERY_NEUTRAL_LOAD - wk.load) * TRAIN.RECOVERY_PER_LOAD + regen * TRAIN.RECOVERY_PER_REGEN, TRAIN.RECOVERY_MIN, TRAIN.RECOVERY_MAX);
}

/** Plan, der in einer Woche tatsächlich trainiert wird */
export function weekPlan(world: World, club: Club, start: string): { units: TrainingUnit[]; byCoach: boolean; phase?: LoadPhase; braked?: { from: LoadPhase; to: LoadPhase } } {
  // Termine (Events) ersetzen je eine Trainingseinheit – die letzten fallen weg; an trainingsfreien Tagen (Vortag eines Spiels) nicht
  const drop = unitsDropped(club.events.plan, start, gameDatesInWeek(world, club.id, start));
  if (isHuman(club) && club.training.plan) return { units: club.training.plan.slice(0, 3 - drop), byCoach: false };
  // Belastungsphase der Woche und Bremse des Co-Trainers (nur wenn er die Woche plant)
  const load = p25On() ? weekPhase(world, club, start) : {};
  return { units: coachPlan(world, club, start).slice(0, 3 - drop), byCoach: true, ...load };
}

/** Wirkung einer Woche auf einen Spieler (Frische, Moral) – auch für die Vorschau */
export function weekEffect(p: Player, units: TrainingUnit[], games: number, individual: boolean, boost = 1): { fitness: number; morale: number } {
  // Kosten harter Einheiten: nach der Kondition (hohe Kondition verbraucht weniger), Schalter aus nach der Ausdauer
  const fatigue = p25On() ? drainByConditioning(p.condition.conditioning) : TRAIN.FATIGUE_BASE - toDisplay(p.skater.stamina) / TRAIN.FATIGUE_STAMINA_DIV;
  let fitness = 0, morale = 0;
  for (const u of units) {
    const it = INTENSITY[u.intensity];
    fitness += it.fitness < 0 ? it.fitness * boost * fatigue : it.fitness;
    morale += it.morale;
  }
  const hard = units.filter((u) => u.intensity === 'hard').length * (boost > 1 ? TRAIN.CAMP_HARD : 1);
  const tolerance = (TRAIN.TOL_BASE - p.psyche.professionalism / 200 * TRAIN.TOL_SPAN) // Profis stecken harte Wochen besser weg
    * (hasTrait(p, 'trainingsweltmeister') ? TRAIN_TRAITS.trainingsweltmeister.TOLERANCE : 1); // P-12
  if (hard >= 3) morale += TRAIN.HARD3 * tolerance; else if (hard >= 2) morale += TRAIN.HARD2 * tolerance;
  if (games >= TRAIN.CRAMMED_GAMES && hard >= 1) { fitness -= TRAIN.CRAMMED_FITNESS; morale -= TRAIN.CRAMMED_MORALE; }
  if (individual) { morale += TRAIN.INDIV_MORALE; fitness -= TRAIN.INDIV_FITNESS; }
  return { fitness: r1(fitness), morale: r1(morale) };
}

/**
 * Eine Trainingswoche für einen Verein auswerten.
 * `boost` > 1 im Trainingslager (mehr Einheiten am Tag).
 */
function trainClubWeek(world: World, club: Club, start: string, boost: number, chemistry: { get: (key: string) => number | undefined; set: (key: string, value: number) => void }): { club: Club; players: Map<string, Player> } {
  const { units, byCoach, phase, braked } = weekPlan(world, club, start);
  const games = gamesInWeek(world, club.id, start);
  const individual = individualFor(world, club, start);
  const indiv = new Map(individual.map((x) => [x.playerId, x.focus]));
  const load = units.reduce((s, u) => s + INTENSITY[u.intensity].load, 0);
  const before = rosterAverages(squadOf(world, club.id));
  // P-12 Schleifer im Trainerteam: mehr Wirkung, mehr Belastung, Reibung mit wenig professionellen Spielern
  const grind = staffOfClub(world, club.id).some((s) => s.traits.some((t) => t.id === 'schleifer' && t.strength >= 50)) ? TRAIN_TRAITS.schleifer : null;
  const hardUnits = units.filter((u) => u.intensity === 'hard').length;
  // Spieler: Frische und Moral
  const players = new Map<string, Player>();
  for (const p of squadOf(world, club.id)) {
    const e0 = weekEffect(p, units, games, indiv.has(p.id), boost);
    const e = grind ? {
      fitness: e0.fitness < 0 ? e0.fitness * grind.FITNESS : e0.fitness,
      morale: e0.morale - (hardUnits >= 2 ? grind.MORALE * Math.max(0, 100 - p.psyche.professionalism) / 100 : 0),
    } : e0;
    players.set(p.id, { ...p, condition: withFresh({ ...p.condition, morale: r1(clamp(p.condition.morale + e.morale, 0, 100)) }, r1(clamp(freshOf(p.condition) + e.fitness, COND.FITNESS_MIN, 100))) });
  }
  // Entwicklungs-Log
  const log = { ...club.training.log };
  for (const u of units) log[`team:${u.focus}`] = r1((log[`team:${u.focus}`] ?? 0) + INTENSITY[u.intensity].dev * boost * (grind ? grind.DEV : 1));
  // Einzeltraining „Kondition“ zählt nicht für die Entwicklung (es ersetzt sie in dieser Woche)
  for (const x of individual) if (x.focus !== 'conditioning') log[`${x.playerId}:${x.focus}`] = (log[`${x.playerId}:${x.focus}`] ?? 0) + 1;
  // Eingespieltheit und Reihenchemie
  let familiarity = club.familiarity;
  const plan = club.matchplan;
  if (plan) {
    const rate = learningRate(world, club.id) * TRAIN.FAM * boost;
    const k = (f: TrainingFocus) => units.filter((u) => u.focus === f).reduce((s, u) => s + INTENSITY[u.intensity].fam, 0);
    const kt = k('tactics'), ks = k('specialTeams'), kl = k('lines');
    if (kt > 0) familiarity = trainFamiliarity(world, { ...club, familiarity }, plan, rate * kt, 0);
    if (ks > 0) {
      familiarity = { ...familiarity };
      for (const key of familiarityKeys(plan.tactics, plan).filter((x) => x.startsWith('pp:') || x.startsWith('pk:'))) {
        const v = familiarityValue(familiarity, key);
        familiarity[key] = r1(Math.min(100, v + (100 - v) * rate * ks * TRAIN.FAM_SPECIAL));
      }
    }
    if (kl > 0) {
      for (const unit of [...plan.forwardLines, ...plan.defensePairs]) {
        for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
          const key = pairKey(unit[i], unit[j]);
          const c0 = chemistry.get(key) ?? CHEM_START;
          chemistry.set(key, r1(Math.min(100, c0 + Math.max(0, TRAIN.CHEM_CAP - c0) * TRAIN.CHEM * kl * boost)));
        }
      }
    }
  }
  const training: Training = {
    ...club.training,
    // Einmal-Plan: nach der Woche übernimmt wieder der Co-Trainer
    plan: club.training.plan && !club.training.keep ? null : club.training.plan,
    week: { start, units, byCoach, individual, games, load, before, ...(phase ? { phase } : {}), ...(braked ? { braked } : {}) },
    log,
    weeks: club.training.weeks + boost,
  };
  return { club: { ...club, familiarity, training }, players };
}

/** Eine Woche für alle Vereine einer Liga mit Matchplan */
export function trainWeek(world: World, start: string, boost: number | ((clubId: string) => number) = 1): World {
  const boostOf = (id: string) => (typeof boost === 'function' ? boost(id) : boost);
  // Änderungen der Chemie für alle Vereine sammeln und am Ende einmal einarbeiten (die Tabelle ist groß)
  const delta = new Map<string, number>();
  const table = { get: (key: string) => delta.get(key) ?? world.chemistry[key], set: (key: string, value: number) => { delta.set(key, value); } };
  const changed = new Map<string, Player>();
  const loads = new Map<string, number>();
  const clubs = world.clubs.map((c) => {
    if (!c.matchplan || c.training.week?.start === start) return c;
    const r = trainClubWeek(world, c, start, boostOf(c.id), table);
    for (const [id, p] of r.players) changed.set(id, p);
    loads.set(c.id, r.club.training.week!.load);
    return r.club;
  });
  const w = { ...world, clubs, chemistry: mergeTable(world.chemistry, delta), players: changed.size ? world.players.map((p) => changed.get(p.id) ?? p) : world.players };
  // Überlastung: harte Wochen erhöhen das Verletzungsrisiko
  return loads.size ? trainingInjuries(w, start, loads, typeof boost === 'function' ? 1 : boost) : w;
}

/** Alle Trainingswochen bis einschließlich der Woche von `upto` (höchstens 4 nachholen) */
export function runTraining(world: World, upto: string, boost: number | ((clubId: string) => number) = 1): World {
  const target = mondayOf(upto);
  const last = world.clubs.reduce<string | null>((m, c) => (c.training.week && (!m || c.training.week.start > m) ? c.training.week.start : m), null);
  let start = last && last < target ? addDays(last, 7) : target;
  if (daysBetween(start, target) > 21) start = addDays(target, -21);
  let w = world;
  for (let d = start; d <= target; d = addDays(d, 7)) w = trainWeek(w, d, boost);
  return w;
}

/**
 * Trainingswirkung auf die Entwicklung eines Spielers (für den nächsten Entwicklungsschritt):
 * Tempo-Faktor aus dem Umfang und Gewichte je Attribut aus den Schwerpunkten und dem Einzeltraining.
 */
export function trainingDev(club: Club | undefined, p: Player): { factor: number; weights: Record<string, number>; indivShare: number } {
  const t = club?.training;
  if (!t || t.weeks <= 0) return { factor: 1, weights: {}, indivShare: 0 };
  const g = p.position === 'G' ? 1 : 0;
  let vol = 0;
  const byFocus: Partial<Record<TrainingFocus, number>> = {};
  for (const [key, v] of Object.entries(t.log)) {
    if (!key.startsWith('team:')) continue;
    const f = key.slice(5) as TrainingFocus;
    const share = (DEV_SHARE[f]?.[g] ?? 0) * v;
    vol += share;
    byFocus[f] = (byFocus[f] ?? 0) + share;
  }
  const perWeek = vol / t.weeks;
  // Torhüter arbeiten ohnehin viel mit dem Torwarttrainer: Teamtraining wirkt nur zur Hälfte
  let factor = clamp(TRAIN.DEV_BASE + TRAIN.DEV_SPAN * (perWeek / TRAIN.DEV_REF), TRAIN.DEV_MIN, TRAIN.DEV_MAX);
  if (g) factor = TRAIN.GOALIE_TEAM + factor * (1 - TRAIN.GOALIE_TEAM);
  const weights: Record<string, number> = {};
  const add = (f: keyof typeof FOCUS_ATTRS, w: number) => { for (const k of FOCUS_ATTRS[f][g ? 'goalie' : 'skater']) weights[k] = (weights[k] ?? 1) + w; };
  if (vol > 0) for (const [f, v] of Object.entries(byFocus)) add(f as TrainingFocus, (v! / vol) * TRAIN.FOCUS_WEIGHT);
  // Einzeltraining
  let indivWeeks = 0;
  for (const [key, v] of Object.entries(t.log)) {
    if (!key.startsWith(`${p.id}:`)) continue;
    indivWeeks += v;
    add(key.slice(p.id.length + 1) as IndividualFocus, (v / t.weeks) * TRAIN.INDIV_WEIGHT);
  }
  const indivShare = Math.min(1, indivWeeks / t.weeks);
  factor *= 1 + TRAIN.INDIV_BOOST * indivShare;
  return { factor: Math.round(factor * 1000) / 1000, weights, indivShare };
}

/** Log nach einem Entwicklungsschritt leeren */
export function clearTrainingLog(world: World): World {
  return { ...world, clubs: world.clubs.map((c) => (c.training.weeks ? { ...c, training: { ...c.training, log: {}, weeks: 0 } } : c)) };
}

export const intensityLabel = (i: TrainingIntensity) => INTENSITY[i].label;
export const loadLabel = (load: number) => (load >= 8 ? 'sehr hoch' : load >= 6 ? 'hoch' : load >= 4 ? 'mittel' : load >= 2 ? 'niedrig' : 'Erholungswoche');

/** Nächste noch nicht trainierte Woche eines Vereins (Montag) – für die Planung */
export function nextTrainingWeek(world: World, club: Club): string {
  const next = fixturesOfClub(world, club.id).find((f) => !f.result)?.date ?? nextMatchDate(world) ?? world.date;
  let start = mondayOf(next < world.date ? world.date : next);
  const done = club.training.week?.start;
  if (done && done >= start) start = addDays(done, 7);
  return start;
}

/** Kaderschnitt von Frische (Schalter aus: Fitness), Moral und Form */
export function rosterAverages(ps: Player[]): { fitness: number; morale: number; form: number } {
  const n = Math.max(1, ps.length);
  const avg = (f: (p: Player) => number) => r1(ps.reduce((s, p) => s + f(p), 0) / n);
  return { fitness: avg((p) => freshOf(p.condition)), morale: avg((p) => p.condition.morale), form: avg((p) => p.condition.form) };
}

/** Datum des nächsten Spieltags (irgendein Spiel irgendeiner Liga) */
export function nextMatchDate(world: World): string | null {
  const dates = world.competitions.filter((c) => !c.finished).flatMap((c) => c.fixtures.filter((f) => f.day === c.day + 1 && !f.result).map((f) => f.date));
  return dates.length ? dates.sort()[0] : null;
}

export interface WeekStatus {
  /** Montag der anstehenden Woche */
  start: string;
  /** eigene Spiele dieser Woche (gespielt und offen) */
  fixtures: Fixture[];
  /** Training der Woche ist gelaufen */
  started: boolean;
  /** Die Woche muss gestartet werden, bevor der nächste Spieltag gespielt wird (eigenes Spiel in dieser Woche) */
  needsStart: boolean;
}

/** Stand des Wochenablaufs für einen Verein: Woche starten → Spieltage der Woche → nächste Woche */
export function weekStatus(world: World, clubId: string): WeekStatus | null {
  const date = nextMatchDate(world);
  const club = clubOf(world, clubId);
  if (!date || !club) return null;
  const start = mondayOf(date);
  const end = addDays(start, 7);
  const fixtures = fixturesOfClub(world, clubId).filter((f) => f.date >= start && f.date < end);
  const started = (club.training.week?.start ?? '') >= start;
  return { start, fixtures, started, needsStart: !started && fixtures.some((f) => !f.result) };
}
