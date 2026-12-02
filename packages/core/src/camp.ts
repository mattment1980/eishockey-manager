import type { World, Player } from '@ehm/schema';
import { hash01 } from './calendar.ts';
import { applyEffects, eventCtx, type Effect, type EventCtx } from './events.ts';
import { pairKey, CHEM_START } from './chemistry.ts';
import { trainFamiliarity, learningRate } from './familiarity.ts';
import { makeInjury, withInjury } from './injuries.ts';
import { bookExpense } from './economy.ts';
import { ageOn, overall } from './ratings.ts';
import { addNews } from './news.ts';
import { CAMP_SPEC } from './content/events/camp.ts';
import { compileCampEvent } from './content/events/compile.ts';
import { updateClub } from './update.ts';

/**
 * Trainingslager (Sommerpause): Der Manager bucht beim Trainingsauftakt ein Camp und die Dauer.
 * Beim Eintritt in die Phase Trainingslager wirkt es für den eigenen Verein zusätzlich zum allgemeinen
 * Trainingslager aller Vereine: Chemie, Taktik, Fitness, Moral, Kosten, Verletzungsrisiko.
 * Dazu zwei Camp-Ereignisse mit Antwortkarten (Ergebnis als Meldung). Offene beantwortet der Co-Trainer.
 */

export interface CampDef { id: string; label: string; text: string; costPerWeek: number; chem: number; fam: number; fitness: number; morale: number; injury: number }

export const CAMPS: CampDef[] = [
  { id: 'home', label: 'Zu Hause', text: 'Günstig, Fans schauen beim Training zu – aber wenig Tapetenwechsel.', costPerWeek: 0, chem: 0.05, fam: 0.08, fitness: 0, morale: 0.5, injury: 0 },
  { id: 'alps', label: 'Höhentraining in den Alpen', text: 'Ausdauer und Fitness wie nirgends sonst – teuer und anstrengend, höheres Verletzungsrisiko.', costPerWeek: 22000, chem: 0.08, fam: 0.12, fitness: 4, morale: -0.5, injury: 0.35 },
  { id: 'nordic', label: 'Turnier in Skandinavien', text: 'Starke Gegner, viel Taktik – das System sitzt danach.', costPerWeek: 16000, chem: 0.1, fam: 0.3, fitness: 1, morale: 0.5, injury: 0.15 },
  { id: 'team', label: 'Teambuilding-Camp', text: 'Rafting, Hütte, gemeinsames Kochen – die Mannschaft wächst zusammen, trainiert wird weniger.', costPerWeek: 11000, chem: 0.3, fam: 0.04, fitness: -1, morale: 3, injury: 0 },
];
export const campDef = (id: string | null | undefined) => CAMPS.find((c) => c.id === id) ?? CAMPS[0];
export const campCost = (id: string, weeks: number) => Math.round(campDef(id).costPerWeek * (weeks === 2 ? 1.8 : 1));

const upd = (world: World, f: (c: NonNullable<World['offseason']>['camp']) => NonNullable<World['offseason']>['camp']): World =>
  world.offseason ? { ...world, offseason: { ...world.offseason, camp: f(world.offseason.camp) } } : world;

export const bookCamp = (world: World, id: string, weeks: number): World => (world.offseason?.camp.events.length ? world : upd(world, (c) => ({ ...c, choice: campDef(id).id, weeks: weeks === 2 ? 2 : 1 })));

// ---------------------------------------------------------------- Ereignisse

export interface CampResult { text: string; tone: 'good' | 'mixed' | 'bad' | 'neutral'; effects: Effect[] }
export interface CampAnswer { id: string; label: string; hint: string; resolve: (c: EventCtx) => CampResult }
export interface CampEvent { id: string; title: string; image?: string; text: (c: EventCtx) => string; pick: (roster: Player[], world: World) => [Player | undefined, Player | undefined]; answers: CampAnswer[]; fallback: string }

/** Einträge als reine Daten in content/events/camp.ts (Format: content/events/format.ts, CampEventSpec) */
export const CAMP_EVENTS: CampEvent[] = CAMP_SPEC.map(compileCampEvent);

const campCtx = (world: World, clubId: string, ev: CampEvent, subject: string | null) => {
  const roster = world.players.filter((p) => p.contract?.clubId === clubId);
  const s = subject ? roster.find((p) => p.id === subject) : undefined;
  const [, s2] = ev.pick(roster, world);
  return eventCtx(world, clubId, world.date, { subject: s, subject2: ev.id === 'streit' ? s2 : undefined, roll: (k) => hash01(`camp:${world.season}:${clubId}:${ev.id}:${k}`) });
};

/** Beim Eintritt ins Trainingslager: Camp wirkt für den eigenen Verein, zwei Ereignisse werden gezogen */
export function startCamp(world: World, clubId: string): World {
  const camp = world.offseason?.camp;
  if (!camp) return world;
  const def = campDef(camp.choice);
  const k = camp.weeks === 2 ? 1.5 : 1;
  const club = world.clubs.find((c) => c.id === clubId)!;
  let w = world;
  // Chemie der aktuellen Reihen, Taktik, Fitness, Moral
  const chemistry = { ...w.chemistry };
  if (club.matchplan) for (const unit of [...club.matchplan.forwardLines, ...club.matchplan.defensePairs]) {
    for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
      const key = pairKey(unit[i], unit[j]);
      const c0 = chemistry[key] ?? CHEM_START;
      chemistry[key] = Math.round(Math.min(100, c0 + Math.max(0, 90 - c0) * def.chem * k) * 10) / 10;
    }
  }
  w = { ...w, chemistry };
  if (club.matchplan) w = updateClub(w, clubId, (c) => ({ ...c, familiarity: trainFamiliarity(w, c, c.matchplan!, Math.min(0.6, learningRate(w, c.id) * 4 * def.fam * k), 0) }));
  w = { ...w, players: w.players.map((p) => (p.contract?.clubId === clubId ? { ...p, condition: { ...p.condition, fitness: Math.max(60, Math.min(100, p.condition.fitness + def.fitness)), morale: Math.round(Math.max(5, Math.min(100, p.condition.morale + def.morale * k)) * 10) / 10 } } : p)) };
  // Fitness-Gewinn im Höhentraining: Ausdauer wächst leicht
  if (def.id === 'alps') w = { ...w, players: w.players.map((p) => (p.contract?.clubId === clubId && p.skater.stamina < 200 && hash01(`alpen:${w.season}:${p.id}`) < 0.5 * k ? { ...p, skater: { ...p.skater, stamina: p.skater.stamina + 1 } } : p)) };
  // Verletzungsrisiko
  if (def.injury > 0 && hash01(`campverletzt:${w.season}:${clubId}`) < def.injury * k) {
    const roster = w.players.filter((p) => p.contract?.clubId === clubId && !p.injury).sort((a, b) => overall(b) - overall(a));
    const p = roster[Math.floor(hash01(`campwer:${w.season}:${clubId}`) * Math.min(18, roster.length))];
    if (p) {
      const inj = makeInjury(w, p, w.date, 'training', `camp:${w.season}`);
      w = addNews({ ...w, players: w.players.map((x) => (x.id === p.id ? withInjury(x, inj) : x)) }, { date: w.date, kind: 'info', mine: true, topic: 'injury', text: `Trainingslager: ${p.firstName} ${p.lastName} verletzt sich.` });
    }
  }
  const cost = campCost(def.id, camp.weeks);
  if (cost) w = bookExpense(w, clubId, 'travel', cost);
  // zwei Ereignisse ziehen
  const order = [...CAMP_EVENTS].sort((a, b) => hash01(`campev:${w.season}:${clubId}:${a.id}`) - hash01(`campev:${w.season}:${clubId}:${b.id}`)).slice(0, 2);
  const roster = w.players.filter((p) => p.contract?.clubId === clubId);
  const events = order.map((ev) => ({ id: ev.id, subject: ev.pick(roster, w)[0]?.id ?? null, result: null }));
  return upd(w, (c) => ({ ...c, choice: def.id, events }));
}

export function campEventView(world: World, clubId: string, id: string) {
  const ev = CAMP_EVENTS.find((e) => e.id === id);
  const st = world.offseason?.camp.events.find((e) => e.id === id);
  if (!ev || !st) return null;
  const ctx = campCtx(world, clubId, ev, st.subject);
  return { ev, ctx, state: st };
}

export function answerCampEvent(world: World, clubId: string, id: string, answerId: string): World {
  const v = campEventView(world, clubId, id);
  if (!v || v.state.result) return world;
  const ans = v.ev.answers.find((a) => a.id === answerId) ?? v.ev.answers.find((a) => a.id === v.ev.fallback)!;
  const res = ans.resolve(v.ctx);
  const w = applyEffects(world, clubId, res.effects, v.ctx);
  return upd(w, (c) => ({ ...c, events: c.events.map((e) => (e.id === id ? { ...e, result: { answer: ans.id, outcome: res.text, tone: res.tone } } : e)) }));
}

export function campDefaults(world: World, clubId: string): World {
  let w = world;
  for (const e of world.offseason?.camp.events ?? []) if (!e.result) w = answerCampEvent(w, clubId, e.id, CAMP_EVENTS.find((x) => x.id === e.id)!.fallback);
  return w;
}

