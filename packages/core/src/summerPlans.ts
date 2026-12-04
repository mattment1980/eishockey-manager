import type { World, Player, Position, News } from '@ehm/schema';
import { summerOf, setSummer } from './summerState.ts';
import { overall, ageOn, toDisplay } from './ratings.ts';
import { hash01 } from './calendar.ts';
import { groupOf, isDefensePos, isForwardPos, type PosGroup } from './positions.ts';
import { addNews } from './news.ts';
import { humanClubIds } from './managers.ts';

/**
 * Sommerpläne (Sommerpause, Phase „Kaderplanung“): Jeder Spieler bekommt für den Sommer einen Schwerpunkt –
 * für eine ganze Gruppe (Stürmer, Verteidiger, Torhüter) oder einzeln. Der Schwerpunkt verschiebt im großen
 * Sommerschritt, *welche* Attribute wachsen (Gewichte, normiert – die Gesamtentwicklung bleibt etwa gleich).
 * „Regeneration“ wächst etwas weniger, dämpft dafür den Abbau älterer Spieler.
 *
 * Positionsumschulung: Ein Spieler lernt über Monate eine neue Position. Der Fortschritt steigt jeden
 * Monat (im Sommer kräftig); bei 100 % wechselt die Position, dazu ein kleiner Schub in den Werten der
 * neuen Rolle. Während der Umschulung bleibt er auf seiner alten Position gemeldet.
 */

export interface SummerPlan {
  id: string;
  name: string;
  text: string;
  /** Attribute mit Schwerpunkt (wachsen stärker) */
  attrs: string[];
  goalie?: boolean;
  /** Faktor auf das Wachstum / den Abbau */
  growth: number;
  decline: number;
}

export const PLANS: SummerPlan[] = [
  { id: 'balanced', name: 'Ausgewogen', text: 'Normales Sommerprogramm ohne Schwerpunkt.', attrs: [], growth: 1, decline: 1 },
  { id: 'kraft', name: 'Kraft', text: 'Kraftraum: Zweikämpfe, Checks, Schusshärte.', attrs: ['strength', 'bodyChecking', 'shotPower'], growth: 1, decline: 1 },
  { id: 'speed', name: 'Schnelligkeit', text: 'Sprints und Koordination: Eislaufen und Wendigkeit.', attrs: ['skating', 'agility'], growth: 1, decline: 1 },
  { id: 'technik', name: 'Technik', text: 'Skills-Coach: Scheibe, Pass, Abschluss, Bullys.', attrs: ['puckHandling', 'passing', 'shotAccuracy', 'faceoffs'], growth: 1, decline: 1 },
  { id: 'defense', name: 'Defensivarbeit', text: 'Stellungsspiel, Stockarbeit und Schüsse blocken.', attrs: ['defPositioning', 'stickChecking', 'shotBlocking'], growth: 1, decline: 1 },
  { id: 'kopf', name: 'Spielverständnis', text: 'Videostudium und Mentaltraining: Übersicht, Antizipation, Ruhe.', attrs: ['hockeyIQ', 'anticipation', 'composure'], growth: 1, decline: 1 },
  { id: 'ausdauer', name: 'Ausdauer', text: 'Grundlagenausdauer und Einsatzbereitschaft.', attrs: ['stamina', 'workRate'], growth: 1, decline: 1 },
  { id: 'erholung', name: 'Regeneration', text: 'Körper schonen: weniger Zuwachs, aber deutlich weniger Abbau – für ältere Spieler.', attrs: [], growth: 0.8, decline: 0.6 },
  { id: 'g_reflex', name: 'Reflexe', text: 'Torwarttrainer: Reflexe, Fanghand, Stockhand, Beweglichkeit.', attrs: ['reflexes', 'glove', 'blocker', 'agility'], goalie: true, growth: 1, decline: 1 },
  { id: 'g_technik', name: 'Torwarttechnik', text: 'Stellungsspiel, flache Schüsse, Abpraller, Scheibenspiel.', attrs: ['positioning', 'lowShots', 'reboundControl', 'puckPlaying'], goalie: true, growth: 1, decline: 1 },
  { id: 'g_kopf', name: 'Konzentration', text: 'Mentaltraining für Torhüter: Konzentration und Ruhe.', attrs: ['concentration', 'composure'], goalie: true, growth: 1, decline: 1 },
];

/** Gewicht der Schwerpunkt-Attribute (vor der Normierung) */
const FOCUS_WEIGHT = 2.4;

export type PlanGroup = PosGroup;
export const PLAN_GROUPS: { id: PlanGroup; name: string }[] = [
  { id: 'F', name: 'Stürmer' }, { id: 'D', name: 'Verteidiger' }, { id: 'G', name: 'Torhüter' },
];

/** Pläne, die für einen Spieler in Frage kommen */
export const plansFor = (p: Player | PlanGroup): SummerPlan[] => {
  const g = typeof p === 'string' ? p : groupOf(p);
  return PLANS.filter((x) => x.id === 'balanced' || x.id === 'erholung' || (g === 'G' ? x.goalie : !x.goalie));
};

export const planById = (id: string | undefined): SummerPlan => PLANS.find((x) => x.id === id) ?? PLANS[0];

/** Gewählter Plan eines Spielers (fehlt = ausgewogen) */
export function planOf(world: World, p: Player): SummerPlan {
  const id = p.contract ? summerOf(world, p.contract.clubId).plans[p.id] : undefined;
  const plan = planById(id);
  return plansFor(p).includes(plan) ? plan : PLANS[0];
}

/** Wachstumsgewichte je Attribut für den Sommerschritt */
export function planWeights(plan: SummerPlan): Record<string, number> {
  const w: Record<string, number> = {};
  for (const k of plan.attrs) w[k] = FOCUS_WEIGHT;
  return w;
}

const setPlans = (world: World, clubId: string, plans: Record<string, string>): World =>
  world.offseason ? setSummer(world, clubId, (s) => ({ ...s, plans })) : world;
const plansOf = (world: World, clubId: string | undefined) => ({ ...summerOf(world, clubId).plans });

export function setPlan(world: World, playerId: string, planId: string): World {
  const clubId = world.players.find((p) => p.id === playerId)?.contract?.clubId;
  if (!clubId) return world;
  const plans = plansOf(world, clubId);
  if (planId === 'balanced') delete plans[playerId]; else plans[playerId] = planId;
  return setPlans(world, clubId, plans);
}

/** Plan für eine ganze Gruppe des Vereins setzen (überschreibt Einzelpläne der Gruppe) */
export function setGroupPlan(world: World, clubId: string, group: PlanGroup, planId: string): World {
  const plans = plansOf(world, clubId);
  for (const p of world.players) {
    if (p.contract?.clubId !== clubId || groupOf(p) !== group) continue;
    if (planId === 'balanced') delete plans[p.id]; else plans[p.id] = planId;
  }
  return setPlans(world, clubId, plans);
}

/** Vorschlag des Co-Trainers: Ältere regenerieren, sonst die schwächste Gruppe der eigenen Rolle stärken */
export function suggestPlan(world: World, p: Player): SummerPlan {
  const age = ageOn(p.birthDate, world.date);
  const g = groupOf(p);
  if (age >= (g === 'G' ? 34 : 32)) return planById('erholung');
  const cands = plansFor(p).filter((x) => x.attrs.length);
  const vals = (x: SummerPlan) => {
    const src = (x.goalie ? p.goalie : p.skater) as Record<string, number> | undefined;
    if (!src) return 999;
    return x.attrs.reduce((a, k) => a + (src[k] ?? 100), 0) / x.attrs.length;
  };
  // Nur Pläne, die zur Rolle passen: Verteidiger keine Technik-Offensive, Stürmer keine reine Defensivarbeit
  const fits = cands.filter((x) => (g === 'D' ? x.id !== 'technik' : g === 'F' ? x.id !== 'defense' : true));
  return [...fits].sort((a, b) => vals(a) - vals(b))[0] ?? PLANS[0];
}

/** Co-Trainer setzt für alle Spieler ohne Plan seinen Vorschlag */
export function coachPlans(world: World, clubId: string): World {
  const plans = plansOf(world, clubId);
  for (const p of world.players) if (p.contract?.clubId === clubId && !plans[p.id]) {
    const s = suggestPlan(world, p);
    if (s.id !== 'balanced') plans[p.id] = s.id;
  }
  return setPlans(world, clubId, plans);
}

// ---------------------------------------------------------------- Positionsumschulung

const isD = isDefensePos;
const isF = isForwardPos;

/** Erlaubte Umschulungen und Grundtempo je Monat (Seitenwechsel schnell, Sturm ↔ Abwehr langsam) */
export function retrainOptions(p: Player): { to: Position; pace: number; label: string }[] {
  if (p.position === 'G') return [];
  const out: { to: Position; pace: number; label: string }[] = [];
  const all: Position[] = ['C', 'LW', 'RW', 'LD', 'RD'];
  for (const to of all) {
    if (to === p.position) continue;
    let pace = 0, label = '';
    if ((p.position === 'LW' && to === 'RW') || (p.position === 'RW' && to === 'LW') || (isD(p.position) && isD(to))) { pace = 0.34; label = 'Seitenwechsel'; }
    else if (isF(p.position) && isF(to)) { pace = 0.16; label = to === 'C' ? 'Flügel → Center' : 'Center → Flügel'; }
    else if (p.position !== 'C' && to !== 'C' && ((p.position === 'LW' && to === 'LD') || (p.position === 'RW' && to === 'RD') || (p.position === 'LD' && to === 'LW') || (p.position === 'RD' && to === 'RW'))) {
      pace = 0.09; label = isD(to) ? 'Sturm → Abwehr' : 'Abwehr → Sturm';
    }
    if (pace) out.push({ to, pace, label });
  }
  return out;
}

/** Tempo je Monat für einen Spieler: Spielverständnis und Alter */
export function retrainPace(world: World, p: Player, to: Position): number {
  const opt = retrainOptions(p).find((o) => o.to === to);
  if (!opt) return 0;
  const age = ageOn(p.birthDate, world.date);
  const iq = 0.75 + (p.skater.hockeyIQ / 200) * 0.5;
  const ageF = age <= 23 ? 1.15 : age >= 30 ? 0.8 : 1;
  return opt.pace * iq * ageF;
}

/** Gesamtstärke auf einer anderen Position, mit dem Schub nach abgeschlossener Umschulung */
export function overallAt(p: Player, pos: Position, withBoost = true): number {
  const q = withBoost ? applyRetrainBoost(p, pos) : p;
  return overall({ ...q, position: pos });
}

function applyRetrainBoost(p: Player, to: Position): Player {
  const s = { ...p.skater } as Record<string, number>;
  const add = (k: string, v: number) => { s[k] = Math.max(1, Math.min(200, Math.round(s[k] + v))); };
  if (to === 'C' && p.position !== 'C') { add('faceoffs', 12); add('passing', 3); }
  if (isD(to) && isF(p.position)) { add('defPositioning', 8); add('shotBlocking', 8); add('stickChecking', 4); }
  if (isF(to) && isD(p.position)) { add('shotAccuracy', 6); add('puckHandling', 4); }
  return { ...p, skater: s as Player['skater'] };
}

export function startRetrain(world: World, playerId: string, to: Position): { world: World; error?: string } {
  const p = world.players.find((x) => x.id === playerId);
  if (!p) return { world, error: 'Spieler nicht gefunden.' };
  if (!retrainOptions(p).some((o) => o.to === to)) return { world, error: 'Diese Umschulung ist nicht möglich.' };
  return { world: { ...world, players: world.players.map((x) => (x.id === playerId ? { ...x, retrain: { to, progress: 0, since: world.date } } : x)) } };
}

export function cancelRetrain(world: World, playerId: string): World {
  return { ...world, players: world.players.map((x) => (x.id === playerId ? { ...x, retrain: null } : x)) };
}

/** Monate einer laufenden Umschulung (geschätzt) bis zum Abschluss */
export function retrainMonthsLeft(world: World, p: Player): number | null {
  if (!p.retrain) return null;
  const pace = retrainPace(world, p, p.retrain.to);
  return pace > 0 ? Math.ceil((1 - p.retrain.progress) / pace) : null;
}

/**
 * Fortschritt aller Umschulungen um `months` Monate; abgeschlossene wechseln die Position.
 * Gibt Nachrichten für die Vereine der Spieler zurück.
 */
export function progressRetrain(world: World, months: number, date: string): { world: World; news: News[] } {
  const news: News[] = [];
  const human = humanClubIds(world);
  const players = world.players.map((p) => {
    if (!p.retrain) return p;
    const pace = retrainPace(world, p, p.retrain.to);
    if (!pace) return { ...p, retrain: null };
    const noise = 0.85 + hash01(`umschulung:${p.id}:${date}`) * 0.3;
    const progress = Math.min(1, p.retrain.progress + pace * months * noise);
    if (progress < 1) return { ...p, retrain: { ...p.retrain, progress } };
    const to = p.retrain.to;
    const done = { ...applyRetrainBoost(p, to), position: to, retrain: null };
    if (p.contract && human.has(p.contract.clubId)) {
      news.push({ date, text: `Umschulung abgeschlossen: ${p.firstName} ${p.lastName} spielt jetzt als ${to} (Stärke dort ${toDisplay(overall(done))}).`, kind: 'info', mine: true, topic: 'summer' });
    }
    return done;
  });
  return { world: { ...world, players }, news };
}

/** Umschulung fortschreiben und Nachrichten direkt in den Markt-Ticker legen */
export function advanceRetrain(world: World, months: number, date: string): World {
  if (!months || !world.players.some((p) => p.retrain)) return world;
  const { world: w, news } = progressRetrain(world, months, date);
  return addNews(w, news);
}
