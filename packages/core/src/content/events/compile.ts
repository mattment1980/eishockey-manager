/**
 * Übersetzt die Event-Einträge (format.ts) in die Laufzeit-Form von events.ts (TerminDef / RandomDef).
 * Hier steht die einzige Logik der Events – die Kataloge selbst sind reine Daten.
 */
import type { Player, World, HomeGameReport } from '@ehm/schema';
import { wear } from '../../eventWear.ts';
import type { EventCtx, Outcome, Effect, TerminDef, RandomDef } from '../../events.ts';
import { hasTrait } from '../../chemistry.ts';
import { overall, ageOn } from '../../ratings.ts';
import { hash01 } from '../../calendar.ts';
import { fmtNum } from '../../format.ts';
import { fixturesOfClub, leagueOfClub } from '../../leagues.ts';
import type { ActionDef, ActionCtx } from '../../stadium/actions.ts';
import type { CampEvent } from '../../camp.ts';
import type { TalkCtx, TalkTopic, TalkResult } from '../../exitTalks.ts';
import { rolePromiseFor } from '../../positions.ts';
import { realStars } from '../../youthPoach.ts';
import type { Cond, PlayerFilter, Pick, OutcomeSpec, TextSpec, TerminSpec, RandomSpec, GameCond, ActionSpec, CampEventSpec, CampPick, TalkFactor, Num, TalkCond, TalkTopicSpec, SiteEventSpec } from './format.ts';
import { HOOKS, ACTION_HOOKS } from './hooks.ts';

export const playerName = (p?: Player) => (p ? `${p.firstName} ${p.lastName}` : 'ein Spieler');
export const captainOf = (ctx: EventCtx) => ctx.roster.find((p) => p.id === ctx.club.matchplan?.captain);
const avgMorale = (ctx: EventCtx) => ctx.roster.reduce((s, p) => s + p.condition.morale, 0) / Math.max(1, ctx.roster.length);

export function check(c: Cond, ctx: EventCtx): boolean {
  if (c.roll !== undefined) {
    const b = c.below;
    const limit = typeof b === 'number' ? b : b ? (captainOf(ctx) && hasTrait(captainOf(ctx)!, b.captainTrait) ? b.yes : b.no) : 0;
    if (!(ctx.roll(c.roll) < limit)) return false;
  }
  if (c.losingStreakAtLeast !== undefined && !(ctx.losingStreak >= c.losingStreakAtLeast)) return false;
  if (c.fansBelow !== undefined && !(ctx.club.mood.fans < c.fansBelow)) return false;
  if (c.avgMoraleBelow !== undefined && !(avgMorale(ctx) < c.avgMoraleBelow)) return false;
  if (c.avgMoraleAbove !== undefined && !(avgMorale(ctx) > c.avgMoraleAbove)) return false;
  if (c.someoneMoraleBelow !== undefined && !ctx.roster.some((p) => p.condition.morale < c.someoneMoraleBelow!)) return false;
  if (c.gamesAtLeast !== undefined && !(ctx.games >= c.gamesAtLeast)) return false;
  if (c.gamesAtMost !== undefined && !(ctx.games <= c.gamesAtMost)) return false;
  if (c.homeGamesAtLeast !== undefined && !(ctx.homeGames >= c.homeGamesAtLeast)) return false;
  if (c.months && !c.months.includes(Number(ctx.date.slice(5, 7)))) return false;
  if (c.option !== undefined && ctx.option !== c.option) return false;
  if (c.subjectTrait && !(ctx.subject && c.subjectTrait.some((t) => hasTrait(ctx.subject!, t)))) return false;
  if (c.subjectPosition && !(ctx.subject && c.subjectPosition.includes(ctx.subject.position))) return false;
  if (c.hasCaptain !== undefined && !!captainOf(ctx) !== c.hasCaptain) return false;
  if (c.youthAtLeast !== undefined && !(ownYouth(ctx).length >= c.youthAtLeast)) return false;
  if (c.housing && !c.housing.includes(ctx.club.academy.housing)) return false;
  if (c.rinksAtMost !== undefined && !(ctx.club.academy.rinks <= c.rinksAtMost)) return false;
  if (c.any && !c.any.some((x) => check(x, ctx))) return false;
  if (c.not && check(c.not, ctx)) return false;
  // wearBelow wird in outcome() mit dem Abnutzungswert des Events geprüft
  return true;
}

function matches(f: PlayerFilter, p: Player, ctx: EventCtx): boolean {
  if (f.trait && !hasTrait(p, f.trait)) return false;
  if (f.professionalismBelow !== undefined && !(p.hidden.professionalism < f.professionalismBelow)) return false;
  if (f.moraleBelow !== undefined && !(p.condition.morale < f.moraleBelow)) return false;
  if (f.overallAbove !== undefined && !(overall(p) > f.overallAbove)) return false;
  if (f.overallAtLeast !== undefined && !(overall(p) >= f.overallAtLeast)) return false;
  if (f.nationality && !p.nationalities.includes(f.nationality)) return false;
  if (f.skater && p.position === 'G') return false;
  if (f.benchOrFourthLine) {
    const plan = ctx.club.matchplan;
    const dressed = new Set(plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat()] : []);
    if (!(!dressed.has(p.id) || plan?.forwardLines[3]?.includes(p.id))) return false;
  }
  if (f.olderThan !== undefined && !(p.birthDate < `${Number(ctx.date.slice(0, 4)) - f.olderThan}`)) return false;
  if (f.ageAtLeast !== undefined && !(ageOn(p.birthDate, ctx.date) >= f.ageAtLeast)) return false;
  if (f.starsAtLeast !== undefined && !(realStars(p) >= f.starsAtLeast)) return false;
  return true;
}

/** Eigener Nachwuchs U17/U20 (nicht hochgezogen) */
const ownYouth = (ctx: EventCtx) => ctx.world.players.filter((p) => p.youthClub === ctx.club.id && p.youth && p.youth.team !== 'cand' && !p.youth.upUntil && !p.contract);

export function pick(s: Pick, ctx: EventCtx, first?: Player): Player | undefined {
  if (s.preferGiven && ctx.subject) return ctx.subject;
  const all = s.youth ? ownYouth(ctx) : ctx.roster;
  let base = s.notFirst ? all.filter((p) => p.id !== first?.id) : all;
  let pool = s.traitList ? s.traitList.flatMap((t) => base.filter((p) => hasTrait(p, t)))
    : s.anyOf ? base.filter((p) => s.anyOf!.some((f) => matches(f, p, ctx))) : base;
  if (!pool.length && s.orRoster) pool = base;
  if (s.by === 'best') return [...pool].sort((a, b) => overall(b) - overall(a))[0];
  if (s.by === 'lowestMorale') return [...pool].sort((a, b) => -b.condition.morale - -a.condition.morale)[0];
  return pool.length ? pool[Math.floor(ctx.roll(s.by.random) * pool.length)] : undefined;
}

export function fill(text: string, ctx: EventCtx, extra: Record<string, string> = {}, empty = 'ein Spieler'): string {
  const nm = (p?: Player) => (p ? playerName(p) : empty);
  let t = text;
  for (const [k, v] of Object.entries(extra)) t = t.split(`{${k}}`).join(v);
  return t
    .replace(/\{subject\}/g, nm(ctx.subject))
    .replace(/\{subject2\}/g, nm(ctx.subject2))
    .replace(/\{subjectFirst\}/g, String(ctx.subject?.firstName))
    .replace(/\{captain\}/g, playerName(captainOf(ctx)))
    .replace(/\{losingStreak\}/g, String(ctx.losingStreak));
}

const textOf = (t: TextSpec, ctx: EventCtx, empty?: string) => fill(typeof t === 'string' ? t : (t.find((v) => !v.if || check(v.if, ctx)) ?? t[t.length - 1]).text, ctx, {}, empty);

interface OutOpts { k?: number; report?: HomeGameReport; empty?: string }

function outcome(id: string, list: OutcomeSpec[], ctx: EventCtx, opt: OutOpts = {}): Outcome {
  const k = opt.k ?? wear(ctx, id);
  for (const o of list) {
    let c = ctx;
    if (o.subject) {
      const p = pick(o.subject, ctx);
      if (!p) continue;
      c = { ...ctx, subject: p };
    }
    if (o.if && (!check(o.if, c) || (o.if.wearBelow !== undefined && !(k < o.if.wearBelow)))) continue;
    let share: number | undefined;
    const effects: Effect[] = o.effects.map(({ wear: w, round, ticketShare, ...e }) => {
      if (ticketShare !== undefined && 'amount' in e) { share = ticketShare; return { ...e, amount: e.amount * Math.round(opt.report!.tickets * ticketShare) } as Effect; }
      if (!w && !round) return e as Effect;
      if (e.kind === 'attendance') return { ...e, pct: w ? e.pct * k : e.pct };
      if (!('amount' in e)) return e as Effect;
      const v = w ? e.amount * k : e.amount;
      return { ...e, amount: round ? Math.round(v) : v } as Effect;
    });
    const r = opt.report;
    const extra: Record<string, string> = r ? {
      stehSitz: fmtNum(r.attendance.standing + r.attendance.seated), business: fmtNum(r.attendance.business),
      stimmung: String(Math.round(r.atmosphere)), freikarten: fmtNum(r.free), ...(share !== undefined && { spende: fmtNum(Math.round(r.tickets * share)) }),
    } : {};
    const res: Outcome = { text: fill(o.text, c, extra, opt.empty), tone: o.tone, effects };
    return o.subject ? { ...res, subject: c.subject } : res;
  }
  throw new Error(`Event ${id}: kein passendes Ergebnis – letzter Eintrag braucht kein if`);
}

export function compileTermin(s: TerminSpec): TerminDef {
  const outs = s.outcomes;
  return {
    id: s.id, category: s.category, label: s.label, pros: s.pros, cons: s.cons, image: s.image,
    ...(s.cost !== undefined && { cost: s.cost }),
    ...(s.cooldown !== undefined && { cooldown: s.cooldown }),
    ...(s.options && { options: s.options }),
    ...(s.sponsorTermin && { sponsorTermin: true }),
    ...(s.subject && { subject: (p: Player, ctx: EventCtx) => matches(s.subject!, p, ctx) }),
    ...(s.blocked && { blocked: (ctx: EventCtx) => s.blocked!.find((b) => check(b.if, ctx))?.reason ?? null }),
    resolve: 'hook' in outs ? HOOKS[outs.hook] : (ctx) => outcome(s.id, outs, ctx),
  };
}

export function compileRandom(s: RandomSpec): RandomDef {
  return {
    id: s.id, category: s.category, weight: s.weight, image: s.image,
    ...(s.cooldown !== undefined && { cooldown: s.cooldown }),
    ...(s.when && { when: (ctx: EventCtx) => check(s.when!, ctx) }),
    ...(s.subjects && {
      subjects: (ctx: EventCtx) => {
        const out: Player[] = [];
        for (const p of s.subjects!) { const x = pick(p, ctx, out[0]); if (!x) return null; out.push(x); }
        return out;
      },
    }),
    title: (ctx) => fill(s.title, ctx),
    text: (ctx) => textOf(s.text, ctx),
    options: s.options.map((o) => ({ id: o.id, label: o.label, hint: o.hint, resolve: (ctx: EventCtx) => outcome(s.id, o.outcomes, ctx) })),
    fallback: s.fallback,
  };
}

// ---------------------------------------------------------------- Spieltagsaktionen

function checkGame(c: GameCond, a: ActionCtx): boolean {
  if (c.stage && !c.stage.includes(a.fixture.stage)) return false;
  if (c.firstHomeGame && !(a.fixture.stage === 'regular' && !fixturesOfClub(a.world, a.club.id).some((f) => f.home === a.club.id && f.stage === 'regular' && f.day < a.fixture.day))) return false;
  if (c.derby && !a.club.rivals.includes(a.fixture.away)) return false;
  if (c.any && !c.any.some((x) => checkGame(x, a))) return false;
  if (c.not && checkGame(c.not, a)) return false;
  return true;
}

export function compileAction(s: ActionSpec): ActionDef {
  const { blocked, after, image, ...data } = s;
  return {
    ...data, image,
    ...(blocked && { blocked: (a: ActionCtx) => blocked.find((b) => checkGame(b.if, a))?.reason ?? null }),
    after: 'hook' in after ? ACTION_HOOKS[after.hook] : (ctx) => outcome(s.id, after, ctx, { k: ctx.k, report: ctx.report }),
  };
}

// ---------------------------------------------------------------- Trainingslager

function campPick(p: CampPick, roster: Player[], world: World, first?: Player): Player | undefined {
  if (p.by === 'youngest') return [...roster].sort((a, b) => ageOn(a.birthDate, world.date) - ageOn(b.birthDate, world.date))[0];
  if (p.by === 'topLeadership') { const lead = [...roster].sort((a, b) => b.skater.leadership - a.skater.leadership); return p.notFirst ? lead.filter((x) => x !== first)[0] : lead[0]; }
  if (p.by === 'lowestProfessionalism') return [...roster].sort((a, b) => a.hidden.professionalism - b.hidden.professionalism)[Math.floor(hash01(`${p.seasonKey}:${world.season}`) * p.amongFirst)];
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

// ---------------------------------------------------------------- Saison-Exit-Gespräche

const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
const PROMISE_TEXT: Record<string, string> = { top6F: 'einen Platz in den Top-6-Stürmern', top4D: 'einen Platz in den Top-4-Verteidigern', starter: 'die Nummer 1 im Tor' };

function factor(f: TalkFactor, c: TalkCtx): number {
  if (f === 'pro') return c.pro;
  if ('trait' in f) return c.trait(f.trait);
  return c.roll(f.roll);
}
/** Rechenreihenfolge wie im früheren Code: ((Grundwert + k1·f1) + k2·f2 …) × Diva-Faktor */
export function num(n: Num, c: TalkCtx): number {
  if (typeof n === 'number') return n;
  let v: number | undefined = n.base;
  for (const t of n.plus ?? []) {
    const of = Array.isArray(t.of) ? t.of.map((f) => factor(f, c)).reduce((a, b) => a + b) : factor(t.of, c);
    const term = t.k * of;
    v = v === undefined ? term : v + term;
  }
  const x = v ?? 0;
  return n.times === 'diva' ? x * (1 + c.trait('diva')) : x;
}

function checkTalk(t: TalkCond, c: TalkCtx): boolean {
  if (t.roll !== undefined && !(c.roll(t.roll) < num(t.below ?? 0, c))) return false;
  if (t.trait && !c.trait(t.trait)) return false;
  if (t.proAbove !== undefined && !(c.pro > t.proAbove)) return false;
  if (t.position && !t.position.includes(c.p.position)) return false;
  if (t.gpAtLeast !== undefined && !(c.s.gp >= t.gpAtLeast)) return false;
  if (t.hasSvp && !c.s.svp) return false;
  if (t.contractEnds && !(!c.p.contract || c.p.contract.untilSeason <= c.world.season)) return false;
  if (t.verdict && c.rev?.verdict !== t.verdict) return false;
  if (t.hasGrade && (c.rev?.grade ?? null) === null) return false;
  if (t.any && !t.any.some((x) => checkTalk(x, c))) return false;
  if (t.not && checkTalk(t.not, c)) return false;
  return true;
}

function fillTalk(text: string, c: TalkCtx): string {
  const vals: Record<string, () => string> = {
    name: () => c.p.firstName, age: () => String(c.age), gp: () => String(c.s.gp), points: () => String(c.s.points),
    toi: () => fmt1(c.s.toi), svp: () => fmt1((c.s.svp ?? 0) * 100), league: () => leagueOfClub(c.world, c.club.id).name,
    promise: () => PROMISE_TEXT[rolePromiseFor(c.p)],
    dev: () => { const d = c.rev ? (c.rev.after - c.rev.before) / 10 : 0; return `${d > 0.04 ? '+' : d < -0.04 ? '−' : '±'}${fmt1(Math.abs(d))}`; },
    grade: () => (c.rev?.grade != null ? c.rev.grade.toFixed(2).replace('.', ',') : '–'),
  };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (vals[k] ? vals[k]() : m));
}

export function compileTalk(s: TalkTopicSpec): TalkTopic {
  return {
    id: s.id, title: s.title, fallback: s.fallback,
    say: (c) => fillTalk(typeof s.say === 'string' ? s.say : (s.say.find((v) => !v.if || checkTalk(v.if, c)) ?? s.say[s.say.length - 1]).text, c),
    answers: s.answers.map((a) => ({
      id: a.id, label: a.label, hint: a.hint,
      ...(a.hiddenIf && { hidden: (c: TalkCtx) => checkTalk(a.hiddenIf!, c) }),
      resolve: (c: TalkCtx): TalkResult => {
        const o = a.outcomes.find((x) => !x.if || checkTalk(x.if, c));
        if (!o) throw new Error(`Gespräch ${s.id}/${a.id}: kein passendes Ergebnis`);
        const r: TalkResult = { text: fillTalk(o.text, c), tone: o.tone };
        if (o.startMorale !== undefined) r.startMorale = num(o.startMorale, c);
        if (o.drive !== undefined) r.drive = num(o.drive, c);
        if (o.effects) r.effects = o.effects.map((e) => (e.kind === 'promise' ? { kind: 'promise', type: rolePromiseFor(c.p) } : e));
        return r;
      },
    })),
  };
}

// ---------------------------------------------------------------- Baustellen-Ereignisse (Z-5)

/** Ergebnis eines Baustellen-Ereignisses: Verzug in Tagen (negativ = früher fertig), Mehrkosten als Anteil der Bausumme */
export interface SiteOutcome { text: string; tone: Outcome['tone']; delayDays: number; costShare: number; effects: Effect[] }
export interface SiteEventDef {
  id: string;
  weight: number;
  image?: string;
  minWeeks: number;
  title: string;
  text: (label: string) => string;
  options: { id: string; label: string; resolve: (ctx: EventCtx, label: string) => SiteOutcome }[];
  fallback: string;
}

export function compileSite(s: SiteEventSpec): SiteEventDef {
  const range = (v: number | [number, number] | undefined, key: string, ctx: EventCtx) =>
    v === undefined ? 0 : typeof v === 'number' ? v : v[0] + (v[1] - v[0]) * ctx.roll(key);
  const bau = (t: string, label: string) => t.replace(/\{bau\}/g, label);
  return {
    id: s.id, weight: s.weight, image: s.image, minWeeks: s.minWeeks ?? 0, title: s.title, fallback: s.fallback,
    text: (label) => bau(s.text, label),
    options: s.options.map((o) => ({
      id: o.id, label: o.label,
      resolve: (ctx, label) => {
        const r = o.outcomes.find((x) => !x.if || check(x.if, ctx)) ?? o.outcomes[o.outcomes.length - 1];
        return {
          text: bau(r.text, label), tone: r.tone,
          delayDays: Math.round(range(r.delayWeeks, `${s.id}:delay`, ctx) * 7),
          costShare: range(r.costShare, `${s.id}:cost`, ctx),
          effects: (r.effects ?? []) as Effect[],
        };
      },
    })),
  };
}
