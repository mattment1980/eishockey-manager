/**
 * Übersetzt die Event-Einträge (Format `eventFormat.ts`) in die Laufzeit-Form von events.ts: gemeinsamer Kern (Bedingungen, Spieler-Auswahl,
 * Texte, Ergebnisse) und Termine/Zufallsereignisse. Eigene Übersetzer haben Spieltagsaktionen (`stadium/actions.ts`), Baustelle
 * (`venue/site.ts`), Trainingslager (`camp.ts`) und Exit-Gespräche (`exitTalks.ts`). Die Kataloge in `content/events/` sind reine Daten.
 */
import type { Player, HomeGameReport } from '@ehm/schema';
import { wear } from './eventWear.ts';
import type { EventCtx, Outcome, Effect, TerminDef, RandomDef } from './events.ts';
import { hasTrait } from '../lineup/chemistry.ts';
import { overall, ageOn } from '../base/ratings.ts';
import { fmtNum } from '../base/format.ts';
import { realStars } from '../academy/youthPoach.ts';
import type { Cond, PlayerFilter, Pick, OutcomeSpec, TextSpec, TerminSpec, RandomSpec } from './eventFormat.ts';
import { HOOKS } from './eventHooks.ts';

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

export const textOf = (t: TextSpec, ctx: EventCtx, empty?: string) => fill(typeof t === 'string' ? t : (t.find((v) => !v.if || check(v.if, ctx)) ?? t[t.length - 1]).text, ctx, {}, empty);

interface OutOpts { k?: number; report?: HomeGameReport; empty?: string }

export function outcome(id: string, list: OutcomeSpec[], ctx: EventCtx, opt: OutOpts = {}): Outcome {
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

