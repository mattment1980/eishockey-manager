import type { World, Player, ClubSummer, ShortCamp } from '@ehm/schema';
import { INPUT_MSG, type Refused, isDay, isInt, isNum, refuseInput } from '../base/index.ts';
import { summerOf, setSummer } from '../base/index.ts';
import { hash01, addDays, daysBetween, fixturesOfClub, isHuman, myNews } from '../base/index.ts';
import { COND } from '../config/condition.ts';
import { LOAD, SHORT_CAMP_VALUES } from '../config/load.ts';
import { freshOf, withFresh } from '../base/index.ts';
import { applyEffects, eventCtx, type Effect, type EventCtx } from '../effects/index.ts';
import { CHEM_START } from '../lineup/index.ts';
import { pairKey } from '../team/index.ts';
import { trainFamiliarity, learningRate } from '../lineup/index.ts';
import { makeInjury, withInjury } from './injuries.ts';
import { ageOn, overall } from '../base/index.ts';
import { addNews } from '../base/index.ts';
import { CAMP_SPEC } from '../content/events/camp.ts';
import { CAMP, CAMP_VALUES, type CampValues } from '../config/camp.ts';
import { updateClub, clubOf, squadOf, playsFor } from '../base/index.ts';
import { bookExpense, moneyScale } from '../base/index.ts';
import type { Club } from '@ehm/schema';
import type { CampEventSpec, CampPick } from '../effects/index.ts';
import { textOf, outcome } from '../effects/index.ts';

// ---------------------------------------------------------------- Trainingslager

function campPick(p: CampPick, roster: Player[], world: World, first?: Player): Player | undefined {
  if (p.by === 'youngest') return [...roster].sort((a, b) => ageOn(a.birthDate, world.date) - ageOn(b.birthDate, world.date))[0];
  if (p.by === 'topLeadership') { const lead = [...roster].sort((a, b) => b.skater.leadership - a.skater.leadership); return p.notFirst ? lead.filter((x) => x !== first)[0] : lead[0]; }
  if (p.by === 'lowestProfessionalism') return [...roster].sort((a, b) => a.psyche.professionalism - b.psyche.professionalism)[Math.floor(hash01(`${p.seasonKey}:${world.season}`) * p.amongFirst)];
  return undefined;
}

export function compileCampEvent(s: CampEventSpec): CampEvent {
  return {
    id: s.id, title: s.title, fallback: s.fallback, image: s.image,
    text: (c) => textOf(s.text, c, ''),
    pick: (roster, world) => {
      const a = s.subjects?.[0] ? campPick(s.subjects[0], roster, world) : undefined;
      const b = s.subjects?.[1] ? campPick(s.subjects[1], roster, world, a) : undefined;
      return [a, b];
    },
    answers: s.answers.map((o) => ({ id: o.id, label: o.label, hint: o.hint, resolve: (c: EventCtx) => { const r = outcome(`camp:${s.id}`, o.outcomes, c, { k: 1, empty: '' }); return { text: r.text, tone: r.tone as 'good', effects: r.effects }; } })),
  };
}

/**
 * Trainingslager (Sommerpause): Der Manager bucht beim Trainingsauftakt ein Camp und die Dauer.
 * Beim Eintritt in die Phase Trainingslager wirkt es für den eigenen Verein zusätzlich zum allgemeinen
 * Trainingslager aller Vereine: Chemie, Taktik, Fitness, Moral, Kosten, Verletzungsrisiko.
 * Dazu zwei Camp-Ereignisse mit Antwortkarten (Ergebnis als Meldung). Offene beantwortet der Co-Trainer.
 */

export interface CampDef extends CampValues { id: string; label: string; text: string }

/** Lager-Arten des Sommers: Name und Text; die Werte stehen in `config/camp.ts` und kommen über `campDef` dazu */
export const CAMPS: { id: keyof typeof CAMP_VALUES; label: string; text: string }[] = [
  { id: 'home', label: 'Zu Hause', text: 'Günstig, Fans schauen beim Training zu – aber wenig Tapetenwechsel.' },
  { id: 'alps', label: 'Höhentraining in den Alpen', text: 'Ausdauer und Fitness wie nirgends sonst – teuer und anstrengend, höheres Verletzungsrisiko.' },
  { id: 'nordic', label: 'Turnier in Skandinavien', text: 'Starke Gegner, viel Taktik – das System sitzt danach.' },
  { id: 'team', label: 'Teambuilding-Camp', text: 'Rafting, Hütte, gemeinsames Kochen – die Mannschaft wächst zusammen, trainiert wird weniger.' },
];
/** Lager mit seinen Werten (unbekannte Kennung: „Zu Hause“) */
export const campDef = (id: string | null | undefined): CampDef => { const c = CAMPS.find((x) => x.id === id) ?? CAMPS[0]; return { ...c, ...CAMP_VALUES[c.id] }; };
/** Kosten nach Tagen (Z-2b): Wochenpreis anteilig, ab der zweiten Woche 10 % günstiger */
/** Kosten des Trainingslagers; K-13 1d (B-09): × Größe des Vereins (moneyScale), ohne Verein fester Betrag */
export const campCost = (id: string, days: number, club?: Club) => Math.round(campDef(id).costPerWeek * (days / 7) * (days > 7 ? CAMP.LONG_DISCOUNT : 1) * (club ? moneyScale(club) : 1) / CAMP.COST_STEP) * CAMP.COST_STEP;
/** Sommerlager, das ein Verein nach seinem Saisonziel einplant (K-22 L60): lang und nur ab `AI_NORDIC_GOALS`, in einer Sparstufe keins; sonst 0 € */
export const plannedCampCost = (club: Club, goal: Club['seasonGoal']): number =>
  (CAMP.AI_ON && !(club.lead?.stage ?? 0) && CAMP.AI_NORDIC_GOALS.includes(goal ?? 'survival') ? campCost('nordic', CAMP.AI_DAYS_LONG, club) : 0);
/** Stärke der Camp-Wirkung nach Dauer: 7 Tage = 1, 14 Tage = 1,5 (wie früher zwei Wochen) */
export const campStrength = (days: number) => CAMP.STRENGTH_BASE + (CAMP.STRENGTH_PER_WEEK * Math.max(1, Math.min(CAMP.MAX_DAYS, days))) / 7;
/** Trainingslager: frühester Start und spätestes Ende (Konzept Z-2: ab 08.08., Ende bis 05.09.) */
export const campWindow = (season: number) => ({ from: `${season}-08-08`, to: `${season}-09-05` });

const upd = (world: World, clubId: string, f: (c: ClubSummer['camp']) => ClubSummer['camp']): World =>
  world.offseason ? setSummer(world, clubId, (s) => ({ ...s, camp: f(s.camp) })) : world;

/** Grund, warum ein Camp-Zeitraum nicht geht (null = möglich) */
export function campBlocked(world: World, clubId: string, start: string, days: number): string | null {
  const win = campWindow(world.season);
  const d = Math.max(1, Math.min(CAMP.MAX_DAYS, Math.round(days)));
  if (summerOf(world, clubId).camp.events.length) return 'das Trainingslager läuft schon';
  if (start < win.from) return `frühestens ab ${win.from.slice(8, 10)}.${win.from.slice(5, 7)}.`;
  if (start <= world.date) return 'liegt in der Vergangenheit';
  const to = addDays(start, d - 1);
  if (to > win.to) return `muss bis ${win.to.slice(8, 10)}.${win.to.slice(5, 7)}. enden`;
  if (summerOf(world, clubId).tests.some((t) => !t.result && t.date >= start && t.date <= to)) return 'in diesem Zeitraum ist ein Testspiel angesetzt';
  return null;
}

/** Trainingslager buchen: Camp, erster Tag, Dauer (1–14 Tage, innerhalb des Fensters); nach dem Start nicht mehr änderbar */
export function bookCamp(world: World, clubId: string, id: string, start: string, days: number): World;
export function bookCamp(world: World, clubId: string, id: string, start: string, days: number): World | Refused {
  if (!CAMPS.some((x) => x.id === id)) return refuseInput(world);
  if (!isDay(start)) return refuseInput(world, INPUT_MSG.date);
  if (!isNum(days, 1, CAMP.MAX_DAYS)) return refuseInput(world, INPUT_MSG.number);
  const d = Math.max(1, Math.min(CAMP.MAX_DAYS, Math.round(days)));
  if (campBlocked(world, clubId, start, d)) return world;
  return upd(world, clubId, (c) => ({ ...c, choice: campDef(id).id, start, days: d, weeks: d > 7 ? 2 : 1 }));
}

/** Ohne eigene Buchung: Trainingslager zu Hause im nächsten freien Zeitraum (7 Tage, notfalls kürzer) */
export function campAutoBook(world: World, clubId: string): World {
  const c = summerOf(world, clubId).camp;
  if (c.start || c.events.length) return world;
  const win = campWindow(world.season);
  for (let d = world.date >= win.from ? addDays(world.date, 1) : win.from; d <= win.to; d = addDays(d, 1)) {
    for (let n = 7; n >= 3; n--) if (!campBlocked(world, clubId, d, n)) return bookCamp(world, clubId, c.choice ?? 'home', d, n);
  }
  return world;
}

/** Camp-Tage in der Woche ab `monday` (für den Trainingsfaktor) */
export function campDaysInWeek(world: World, clubId: string, monday: string): number {
  const c = summerOf(world, clubId).camp;
  if (!c.choice || !c.start) return 0;
  const end = addDays(c.start, c.days - 1);
  let n = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(monday, i); if (d >= c.start && d <= end) n++; }
  return n;
}

/** Liegt der Tag im Trainingslager? (keine Testspiele) */
export function inCamp(world: World, clubId: string, date: string): boolean {
  const c = summerOf(world, clubId).camp;
  return !!c.choice && !!c.start && date >= c.start && date <= addDays(c.start, c.days - 1);
}

// ---------------------------------------------------------------- Ereignisse

export interface CampResult { text: string; tone: 'good' | 'mixed' | 'bad' | 'neutral'; effects: Effect[] }
export interface CampAnswer { id: string; label: string; hint: string; resolve: (c: EventCtx) => CampResult }
export interface CampEvent { id: string; title: string; image?: string; text: (c: EventCtx) => string; pick: (roster: Player[], world: World) => [Player | undefined, Player | undefined]; answers: CampAnswer[]; fallback: string }

/** Einträge als reine Daten in content/events/camp.ts (Format: eventFormat.ts, CampEventSpec) */
export const CAMP_EVENTS: CampEvent[] = CAMP_SPEC.map(compileCampEvent);

const campCtx = (world: World, clubId: string, ev: CampEvent, subject: string | null) => {
  const roster = squadOf(world, clubId);
  const s = subject ? roster.find((p) => p.id === subject) : undefined;
  const [, s2] = ev.pick(roster, world);
  return eventCtx(world, clubId, world.date, { subject: s, subject2: ev.id === 'streit' ? s2 : undefined, roll: (k) => hash01(`camp:${world.season}:${clubId}:${ev.id}:${k}`) });
};

/**
 * Wirkung eines Lagers auf die Mannschaft: Chemie der aktuellen Reihen, Eingespieltheit der Taktik, Moral (jeweils × Stärke `k`) und
 * Fitness bzw. Frische um `fitness` Punkte, nicht unter `floor`.
 */
function campEffects(world: World, clubId: string, def: Pick<CampValues, 'chem' | 'fam' | 'morale'>, k: number, fitness: number, floor: number): World {
  const club = clubOf(world, clubId)!;
  let w = world;
  const chemistry = { ...w.chemistry };
  if (club.matchplan) for (const unit of [...club.matchplan.forwardLines, ...club.matchplan.defensePairs]) {
    for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
      const key = pairKey(unit[i], unit[j]);
      const c0 = chemistry[key] ?? CHEM_START;
      chemistry[key] = Math.round(Math.min(100, c0 + Math.max(0, CAMP.CHEM_CAP - c0) * def.chem * k) * 10) / 10;
    }
  }
  w = { ...w, chemistry };
  if (club.matchplan) w = updateClub(w, clubId, (c) => ({ ...c, familiarity: trainFamiliarity(w, c, c.matchplan!, Math.min(CAMP.FAM_MAX, learningRate(w, c.id) * CAMP.FAM_RATE * def.fam * k), 0) }));
  w = { ...w, players: w.players.map((p) => (playsFor(p, clubId) ? { ...p, condition: withFresh({ ...p.condition, morale: Math.round(Math.max(CAMP.MORALE_MIN, Math.min(100, p.condition.morale + def.morale * k)) * 10) / 10 }, Math.max(floor, Math.min(100, freshOf(p.condition) + fitness))) } : p)) };
  return w;
}

/** Beim Eintritt ins Trainingslager: Camp wirkt für den eigenen Verein, zwei Ereignisse werden gezogen */
export function startCamp(world: World, clubId: string): World {
  if (!world.offseason) return world;
  const camp = summerOf(world, clubId).camp;
  const def = campDef(camp.choice);
  let w = campImpact(world, clubId, def.id, camp.days, true);
  // zwei Ereignisse ziehen
  const order = [...CAMP_EVENTS].sort((a, b) => hash01(`campev:${w.season}:${clubId}:${a.id}`) - hash01(`campev:${w.season}:${clubId}:${b.id}`)).slice(0, 2);
  const roster = squadOf(w, clubId);
  const events = order.map((ev) => ({ id: ev.id, subject: ev.pick(roster, w)[0]?.id ?? null, result: null }));
  return upd(w, clubId, (c) => ({ ...c, choice: def.id, events }));
}

/**
 * Wirkung eines Sommerlagers für einen Verein (eine Quelle für Manager und KI, T-14 S3 P4): Chemie, Eingespieltheit, Fitness, Moral nach Art
 * und Dauer, Ausdauer im Höhentraining, Verletzungsrisiko, Kosten. `news`: Meldung bei Verletzung (nur Manager-Verein).
 */
export function campImpact(world: World, clubId: string, id: string, days: number, news: boolean): World {
  const def = campDef(id);
  const k = campStrength(days);
  let w = world;
  // Chemie der aktuellen Reihen, Taktik, Fitness, Moral
  w = campEffects(w, clubId, def, k, def.fitness, CAMP.FITNESS_MIN);
  // Fitness-Gewinn im Höhentraining: Ausdauer wächst leicht
  if (def.id === 'alps') w = { ...w, players: w.players.map((p) => (playsFor(p, clubId) && p.skater.stamina < 200 && hash01(`alpen:${w.season}:${p.id}`) < CAMP.ALPS_STAMINA * k ? { ...p, skater: { ...p.skater, stamina: p.skater.stamina + 1 } } : p)) };
  // Verletzungsrisiko
  if (def.injury > 0 && hash01(`campverletzt:${w.season}:${clubId}`) < def.injury * k) {
    const roster = w.players.filter((p) => playsFor(p, clubId) && !p.injury).sort((a, b) => overall(b) - overall(a));
    const p = roster[Math.floor(hash01(`campwer:${w.season}:${clubId}`) * Math.min(CAMP.INJURY_AMONG, roster.length))];
    if (p) {
      const inj = makeInjury(w, p, w.date, 'training', `camp:${w.season}`);
      w = { ...w, players: w.players.map((x) => (x.id === p.id ? withInjury(x, inj) : x)) };
      if (news) w = addNews(w, { date: w.date, kind: 'info', mine: true, topic: 'injury', text: `Trainingslager: ${p.firstName} ${p.lastName} verletzt sich.` });
    }
  }
  const cost = campCost(def.id, days, clubOf(w, clubId));
  if (cost) w = bookExpense(w, clubId, 'travel', cost, 'camp');
  return w;
}

export function campEventView(world: World, clubId: string, id: string) {
  const ev = CAMP_EVENTS.find((e) => e.id === id);
  const st = summerOf(world, clubId).camp.events.find((e) => e.id === id);
  if (!ev || !st) return null;
  const ctx = campCtx(world, clubId, ev, st.subject);
  return { ev, ctx, state: st };
}

export function answerCampEvent(world: World, clubId: string, id: string, answerId: string): World;
export function answerCampEvent(world: World, clubId: string, id: string, answerId: string): World | Refused {
  const v = campEventView(world, clubId, id);
  if (!v || v.state.result) return world;
  if (!v.ev.answers.some((a) => a.id === answerId)) return refuseInput(world);
  const ans = v.ev.answers.find((a) => a.id === answerId) ?? v.ev.answers.find((a) => a.id === v.ev.fallback)!;
  const res = ans.resolve(v.ctx);
  const w = applyEffects(world, clubId, res.effects, v.ctx);
  return upd(w, clubId, (c) => ({ ...c, events: c.events.map((e) => (e.id === id ? { ...e, result: { answer: ans.id, outcome: res.text, tone: res.tone } } : e)) }));
}

export function campDefaults(world: World, clubId: string): World {
  let w = world;
  for (const e of summerOf(world, clubId).camp.events) if (!e.result) w = answerCampEvent(w, clubId, e.id, CAMP_EVENTS.find((x) => x.id === e.id)!.fallback);
  return w;
}


// ---------------------------------------------------------------- Kurz-Trainingslager in der Saison (P-25)

export const SHORT_CAMPS: { id: ShortCamp['kind']; label: string; text: string }[] = [
  { id: 'alps', label: 'Höhentraining', text: 'Harte Tage in der Höhe – das Training zählt mehr für die Kondition, kostet aber Frische.' },
  { id: 'team', label: 'Teambuilding', text: 'Ein paar Tage raus aus dem Alltag – die Mannschaft wächst zusammen.' },
  { id: 'regen', label: 'Regeneration', text: 'Therme, Physio, Ruhe – die Mannschaft tankt Frische.' },
];

/** Stärke eines Kurz-Trainingslagers: wie das Sommerlager nach Dauer, als Anteil der Woche */
export const shortCampStrength = (days: number) => (campStrength(days) * days) / 7;
/** Preis eines Kurz-Trainingslagers: je Tag, nach der Größe des Vereins wie beim Sommerlager (A-90) */
export const shortCampCost = (days: number, club: Club) => Math.round((LOAD.SHORT_CAMP.COST_PER_DAY * days * moneyScale(club)) / CAMP.COST_STEP) * CAMP.COST_STEP;

/** Grund, warum ein Kurz-Trainingslager in diesem Zeitraum nicht geht (null = möglich): nur in einer Pause, höchstens zwei je Saison */
export function shortCampBlocked(world: World, clubId: string, start: string, days: number): string | null {
  const S = LOAD.SHORT_CAMP;
  if (!Number.isInteger(days) || days < S.MIN_DAYS || days > S.MAX_DAYS) return `${S.MIN_DAYS} bis ${S.MAX_DAYS} Tage`;
  if (start <= world.date) return 'liegt in der Vergangenheit';
  const club = clubOf(world, clubId);
  if (!club) return 'kein Verein';
  const mine = (club.shortCamps ?? []).filter((c) => c.season === world.season);
  if (mine.length >= S.PER_SEASON) return `höchstens ${S.PER_SEASON} je Saison`;
  const end = addDays(start, days - 1);
  if (mine.some((c) => !(addDays(c.start, c.days - 1) < start || c.start > end))) return 'in diesem Zeitraum ist schon ein Lager gebucht';
  const dates = fixturesOfClub(world, clubId).map((f) => f.date);
  const before = dates.filter((d) => d < start).sort().at(-1), after = dates.filter((d) => d >= start).sort()[0];
  if (!before || !after) return 'nur zwischen zwei Spielen der laufenden Saison';
  if (after <= end) return 'in diesem Zeitraum ist ein Spiel angesetzt';
  if (daysBetween(before, after) - 1 < S.FREE_DAYS) return `nur bei mindestens ${S.FREE_DAYS} spielfreien Tagen am Stück`;
  return null;
}

/** Nächste Pause, in die ein Kurz-Trainingslager passt (in den kommenden `within` Tagen): erster Tag und längste mögliche Dauer; sonst null */
export function nextShortCampSlot(world: World, clubId: string, within = 70): { start: string; maxDays: number } | null {
  const S = LOAD.SHORT_CAMP;
  for (let i = 1; i <= within; i++) {
    const start = addDays(world.date, i);
    if (shortCampBlocked(world, clubId, start, S.MIN_DAYS)) continue;
    let maxDays = S.MIN_DAYS;
    while (maxDays < S.MAX_DAYS && !shortCampBlocked(world, clubId, start, maxDays + 1)) maxDays++;
    return { start, maxDays };
  }
  return null;
}

/** Eingabe: Kurz-Trainingslager buchen (Art, erster Tag, Dauer); bezahlt und wirksam wird es am ersten Tag */
export function bookShortCamp(world: World, clubId: string, kind: ShortCamp['kind'], start: string, days: number): { world: World; error?: string } {
  if (!SHORT_CAMPS.some((c) => c.id === kind)) return { world, error: 'Unbekanntes Lager.' };
  if (!isDay(start)) return refuseInput(world, INPUT_MSG.date);
  if (!isInt(days, 1)) return refuseInput(world, INPUT_MSG.number);
  const why = shortCampBlocked(world, clubId, start, days);
  if (why) return { world, error: `Kurz-Trainingslager nicht möglich: ${why}.` };
  return { world: updateClub(world, clubId, (c) => ({ ...c, shortCamps: [...(c.shortCamps ?? []), { season: world.season, kind, start, days }] })) };
}

/** Eingabe: gebuchtes, noch nicht begonnenes Kurz-Trainingslager absagen */
export function cancelShortCamp(world: World, clubId: string, start: string): World {
  return updateClub(world, clubId, (c) => ({ ...c, shortCamps: (c.shortCamps ?? []).filter((x) => x.done || x.start !== start) }));
}

/** Tagesbeginn: Kurz-Trainingslager, die heute beginnen, wirken (Chemie, Eingespieltheit, Frische, Moral, Verletzungsrisiko) und werden bezahlt */
export function shortCampDay(world: World, date: string): World {
  let w = world;
  for (const c0 of world.clubs) {
    const camp = c0.shortCamps?.find((x) => x.start === date && !x.done);
    if (!camp) continue;
    const def = SHORT_CAMP_VALUES[camp.kind], k = shortCampStrength(camp.days);
    w = campEffects(w, c0.id, def, k, def.fitness * k, COND.FITNESS_MIN);
    if (def.injury > 0 && hash01(`kurzlager:${date}:${c0.id}`) < def.injury * k) {
      const roster = w.players.filter((p) => playsFor(p, c0.id) && !p.injury).sort((a, b) => overall(b) - overall(a));
      const p = roster[Math.floor(hash01(`kurzlagerwer:${date}:${c0.id}`) * Math.min(CAMP.INJURY_AMONG, roster.length))];
      if (p) {
        const inj = makeInjury(w, p, date, 'training', `kurzlager:${date}`);
        w = { ...w, players: w.players.map((x) => (x.id === p.id ? withInjury(x, inj) : x)) };
        if (isHuman(c0)) w = addNews(w, myNews(date, `Kurz-Trainingslager: ${p.firstName} ${p.lastName} verletzt sich.`, 'injury'));
      }
    }
    w = bookExpense(w, c0.id, 'travel', shortCampCost(camp.days, c0), 'camp');
    w = updateClub(w, c0.id, (c) => ({ ...c, shortCamps: (c.shortCamps ?? []).map((x) => (x === camp || (x.start === camp.start && x.season === camp.season) ? { ...x, done: true } : x)) }));
  }
  return w;
}
