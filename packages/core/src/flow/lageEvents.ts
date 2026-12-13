/**
 * P-12 b3a Taktgeber (R26, Konzept `docs/p12-bauanleitung.md` b3a, Matthias 13.12.2026): Anlässe aus der Lage.
 * Je Quelle (Kabine, Führung) getrennte Raten für gute und schlechte Anlässe, verschoben durch den Lagewert × Umfeld; neutrale in fester Rate.
 * Gedrosselt nur die Fragen an den Manager (ein Popup offen, Abstand `LAGE.POPUP_GAP`); was die Drossel aufhält, passiert trotzdem –
 * der Co-Trainer wählt nach seinem Charakter (Neigung je Antwort), KI-Vereine nach dem Charakter des Cheftrainers.
 * Kabinen-Anlässe sieht der Manager nur, wenn sein Trainer davon weiß (`seesRelation`); sie können durchsickern.
 * Lagewerte kommen als Zahlen aus `club` (Führungslage) und `lineup` (Kabinenstimmung) – Option B. Stellschrauben `LAGE` (config/events.ts).
 */
import type { Player, Staff, World } from '@ehm/schema';
import { LAGE } from '../config/events.ts';
import { clubOf, daysBetween, isHuman, staffOfClub, updateClub } from '../base/index.ts';
import { cabinMood, hasTrait, seesRelation } from '../lineup/index.ts';
import { leadershipMood, releasePlayer } from '../club/index.ts';
import {
  type EventCtx, type Outcome, type RandomDef, RANDOM_EVENTS, applyEffects, eventCtx, logEvent, winStreak,
} from '../effects/index.ts';

type Lage = NonNullable<EventCtx['lage']>;
type Draw = { def: RandomDef; subs: Player[] };

/** Lagewerte eines Vereins für den Event-Kontext */
export function lageOf(world: World, clubId: string): Lage {
  const club = clubOf(world, clubId)!;
  return { cabin: cabinMood(world, clubId), lead: leadershipMood(club), env: club.environment };
}

/** Kontext mit Lage (P-12) */
export function lageCtx(world: World, clubId: string, date: string, extra: Partial<EventCtx> = {}): EventCtx {
  return eventCtx(world, clubId, date, { lage: lageOf(world, clubId), winStreak: winStreak(world, clubId), ...extra });
}

const WEEK = 7 / 30.44;

/** erwartete Anlässe je Woche für Quelle und Richtung */
function perWeek(source: 'cabin' | 'lead', dir: 'good' | 'bad', lage: Lage): number {
  const v = (source === 'cabin' ? lage.cabin : lage.lead) * lage.env;
  return LAGE.RATE[source] * 2 ** ((dir === 'bad' ? -v : v) / LAGE.DOUBLE) * WEEK;
}

const withSubs = (ctx: EventCtx, subs: Player[]): EventCtx => ({ ...ctx, subject: subs[0], subject2: subs[1], subject3: subs[2] });

/** Kandidaten eines Topfs (Quelle, Richtung) mit ihren Beteiligten */
function pool(ctx: EventCtx, source: RandomDef['source'], dir: 'good' | 'bad' | null, taken: Set<string>): Draw[] {
  const out: Draw[] = [];
  for (const def of RANDOM_EVENTS) {
    if (def.trigger || def.source !== source || taken.has(def.id)) continue;
    if (dir && def.direction !== dir && def.direction !== 'open') continue;
    if (def.cooldown && ctx.recent(def.id, def.cooldown) > 0) continue;
    if (def.when && !def.when(ctx)) continue;
    const subs = def.subjects ? def.subjects(ctx) : [];
    if (subs === null) continue;
    out.push({ def, subs });
  }
  return out;
}

/** Anlässe dieser Woche ziehen */
function drawWeek(ctx: EventCtx, lage: Lage): Draw[] {
  const draws: Draw[] = [];
  const taken = new Set<string>();
  const slots: [RandomDef['source'], 'good' | 'bad' | null, number][] = [
    ['cabin', 'bad', perWeek('cabin', 'bad', lage)], ['cabin', 'good', perWeek('cabin', 'good', lage)],
    ['lead', 'bad', perWeek('lead', 'bad', lage)], ['lead', 'good', perWeek('lead', 'good', lage)],
    ['neutral', null, LAGE.NEUTRAL * WEEK],
  ];
  for (const [source, dir, lambda] of slots) {
    const n = Math.floor(lambda) + (ctx.roll(`anlass:${source}:${dir}`) < lambda % 1 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const cand = pool(ctx, source, dir, taken);
      const total = cand.reduce((s, c) => s + c.def.weight, 0);
      if (!total) break;
      let r = ctx.roll(`anlass:${source}:${dir}:${i}`) * total;
      const d = cand.find((c) => (r -= c.def.weight) <= 0) ?? cand[cand.length - 1];
      draws.push(d);
      taken.add(d.def.id);
    }
  }
  return draws;
}

/** Wer entscheidet ohne Manager: KI-Verein der Cheftrainer, beim Manager der Co-Trainer (sonst Cheftrainer) */
function decider(world: World, clubId: string, human: boolean): Staff | undefined {
  const staff = staffOfClub(world, clubId);
  return (human ? staff.find((s) => s.role === 'assistantCoach') : undefined) ?? staff.find((s) => s.role === 'headCoach');
}

/** Antwort nach Charakter wählen (gewichtet, nicht starr); ohne Entscheider die Standardantwort */
export function leanChoice(def: RandomDef, who: Staff | undefined, roll: number): RandomDef['options'][number] {
  const fb = def.options.find((o) => o.id === def.fallback) ?? def.options[0];
  if (!who) return fb;
  const ws = def.options.map((o) => Math.exp(LAGE.LEAN_K * Object.entries(o.lean ?? {}).reduce((s, [k, v]) => s + v! * (who.psyche[k as keyof Staff['psyche']] - 100) / 100, 0)));
  const total = ws.reduce((a, b) => a + b, 0);
  let r = roll * total;
  for (let i = 0; i < ws.length; i++) if ((r -= ws[i]) <= 0) return def.options[i];
  return def.options[def.options.length - 1];
}

/** Sieht der Manager diesen Anlass? Öffentliche immer, Kabinen-Anlässe nur mit Wissen des Trainers */
function visible(world: World, clubId: string, def: RandomDef, subs: Player[]): boolean {
  if (def.public || !subs.length) return true;
  return seesRelation(world, clubId, subs[0], subs[1] ?? subs[0]);
}

/** Durchsickern eines Kabinen-Anlasses (nur Einträge mit Grundchance oder erzwungen) */
function leaks(ctx: EventCtx, def: RandomDef, out: Outcome): boolean {
  if (out.effects.some((e) => e.kind === 'leak')) return true;
  if (def.public || !def.leak) return false;
  const loud = ctx.roster.filter((p) => hasTrait(p, 'lautsprecher') || hasTrait(p, 'intrigant')).length;
  const chance = def.leak + loud * LAGE.LEAK_LOUD + LAGE.LEAK_CABIN_BAD * Math.max(0, -(ctx.lage?.cabin ?? 0)) / 100;
  return ctx.roll(`leck:${def.id}`) < chance;
}

/**
 * Ergebnis eines Anlasses anwenden und protokollieren (gezogen, aufgeschoben oder als Popup entschieden):
 * Wirkungen, Vertragsauflösung (`release`), Durchsickern, Meldung nach Sichtbarkeit.
 */
export function applyAnlass(world: World, clubId: string, def: RandomDef, ctx: EventCtx, out: Outcome, how: { option?: string; label?: string; byCoach?: Staff; popup?: boolean }): World {
  const c = out.subject ? { ...ctx, subject: out.subject } : ctx;
  let w = applyEffects(world, clubId, out.effects, c);
  for (const e of out.effects) if (e.kind === 'release' && c.subject) w = releasePlayer(w, clubId, c.subject.id, e.share);
  const subs = [c.subject, c.subject2, c.subject3].filter((p): p is Player => !!p);
  const leaked = leaks(c, def, out);
  if (leaked) w = updateClub(w, clubId, (x) => ({ ...x, mood: { ...x.mood, fans: Math.max(0, x.mood.fans + LAGE.LEAK_FANS) }, boardConfidence: Math.max(0, x.boardConfidence + LAGE.LEAK_BOARD) }));
  const human = isHuman(clubOf(w, clubId)!);
  const seen = how.popup || leaked || visible(world, clubId, def, subs);
  const who = how.byCoach ? `Co-Trainer ${how.byCoach.firstName} ${how.byCoach.lastName} entscheidet: ${how.label} – ` : how.label && !how.popup ? `Der Co-Trainer entscheidet: ${how.label} – ` : how.label ? `${how.label} – ` : '';
  const text = `${who}${out.text}${leaked && !def.public ? ' Die Geschichte ist nach außen gedrungen.' : ''}`;
  return logEvent(w, clubId, { date: ctx.date, defId: def.id, title: def.title(c), text, tone: out.tone }, def.id, {
    ...(how.option && { option: how.option }), subjects: subs.map((p) => p.id), ...(how.popup && { popup: true }), ...(human && !seen && { quiet: true }),
  });
}

/** Wochenanlässe eines Vereins (P-12): ziehen, Popup für den Manager oder sofort entscheiden */
export function rollLage(world: World, clubId: string, date: string): World {
  let w = world;
  const club = clubOf(w, clubId)!;
  const human = isHuman(club);
  const base = lageCtx(w, clubId, date);
  const draws = drawWeek(base, base.lage!);
  // Popup: der sichtbare Anlass mit Handlung und höchstem Vorrang, wenn die Drossel es erlaubt
  const lastPopup = [...club.events.done].reverse().find((d) => d.popup)?.date;
  const free = human && !club.events.pending && (!lastPopup || daysBetween(lastPopup, date) >= LAGE.POPUP_GAP);
  const asked = free ? draws.filter((d) => d.def.options.length && !d.def.silent && visible(w, clubId, d.def, d.subs)).sort((a, b) => b.def.priority - a.def.priority)[0] : undefined;
  for (const d of draws) {
    if (d === asked) {
      w = updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, pending: { defId: d.def.id, date, subjects: d.subs.map((p) => p.id) } } }));
      continue;
    }
    const ctx = withSubs(lageCtx(w, clubId, date), d.subs);
    if (d.def.silent) { w = applyAnlass(w, clubId, d.def, ctx, d.def.silent(ctx), {}); continue; }
    const coach = decider(w, clubId, human);
    const opt = leanChoice(d.def, coach, ctx.roll(`wahl:${d.def.id}`));
    const out = opt.resolve({ ...ctx, pendingOption: { defId: d.def.id, option: opt.id } });
    w = applyAnlass(w, clubId, d.def, ctx, out, { option: opt.id, label: opt.label, ...(human && coach && { byCoach: coach }) });
  }
  return w;
}
