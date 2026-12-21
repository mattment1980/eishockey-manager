/**
 * Übersetzt die Event-Einträge (Format `eventFormat.ts`) in die Laufzeit-Form von events.ts: gemeinsamer Kern (Bedingungen, Spieler-Auswahl,
 * Texte, Ergebnisse) und Termine/Zufallsereignisse. Eigene Übersetzer haben Spieltagsaktionen (`arena/stadium/actions.ts`), Baustelle
 * (`arena/venue/site.ts`), Trainingslager (`camp.ts`) und Exit-Gespräche (`exitTalks.ts`). Die Kataloge in `content/events/` sind reine Daten.
 */
import type { Player, HomeGameReport } from '@ehm/schema';
import { wear } from './eventWear.ts';
import type { EventCtx, Outcome, Effect, TerminDef, RandomDef } from './events.ts';
import { hasTrait, relationOf, friendCounts, cabinCamps, expectedIce } from '../team/index.ts';
import { MORALE } from '../config/chemistry.ts';
import { overall, ageOn, addDays, daysBetween, fixturesOfClub, homeNation, isImport, mondayOf, staffOfClub, posGroup } from '../base/index.ts';
import { regularTable } from '../competition/index.ts';
import { PLAN } from '../config/economy.ts';
import { GRADES_T14, LAGE, gradesOn } from '../config/events.ts';
import { fmtNum, fmtK } from '../base/index.ts';
import { bonusMax } from './teamBonus.ts';
import { realStars } from '../academy/index.ts';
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
  if (c.fansAbove !== undefined && !(ctx.club.mood.fans > c.fansAbove)) return false;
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
  if (!checkP12(c, ctx)) return false;
  if (c.any && !c.any.some((x) => check(x, ctx))) return false;
  if (c.not && check(c.not, ctx)) return false;
  // wearBelow wird in outcome() mit dem Abnutzungswert des Events geprüft
  return true;
}

const headCoach = (ctx: EventCtx) => staffOfClub(ctx.world, ctx.club.id).find((s) => s.role === 'headCoach');

/** P-12 b3a: Bedingungen an Lage, Beziehungen, Charakter, Gedächtnis und Zusagen */
function checkP12(c: Cond, ctx: EventCtx): boolean {
  const L = ctx.lage;
  const below = (v: number | undefined, x: number | undefined) => x === undefined || (v !== undefined && v < x);
  const above = (v: number | undefined, x: number | undefined) => x === undefined || (v !== undefined && v > x);
  if (!below(L?.cabin, c.cabinBelow) || !above(L?.cabin, c.cabinAbove) || !below(L?.lead, c.leadBelow) || !above(L?.lead, c.leadAbove)) return false;
  if (!above(L?.env, c.envAbove)) return false;
  const club = ctx.club;
  if (!below(club.boardConfidence, c.boardBelow) || !above(club.boardConfidence, c.boardAbove)) return false;
  if (!below(club.backer.mood, c.backerBelow) || !above(club.backer.mood, c.backerAbove) || !below(club.mood.sponsors, c.sponsorsBelow)) return false;
  if (c.hasPatron !== undefined && (club.profile === 'patron' && !club.backer.gone) !== c.hasPatron) return false;
  if (c.winStreakAtLeast !== undefined && !((ctx.winStreak ?? 0) >= c.winStreakAtLeast)) return false;
  const { subject: s1, subject2: s2 } = ctx;
  if (c.pairBelow !== undefined || c.pairAbove !== undefined) {
    if (!s1 || !s2) return false;
    const v = relationOf(ctx.world, s1, s2, club.id);
    if (!below(v, c.pairBelow) || !above(v, c.pairAbove)) return false;
  }
  if (c.coachRelationAtLeast !== undefined) {
    const coach = headCoach(ctx);
    if (!coach || !s1) return false;
    if ([s1, s2].some((p) => p && relationOf(ctx.world, p, coach, club.id) < c.coachRelationAtLeast!)) return false;
  }
  if (c.captainRelationAtLeast !== undefined) {
    const cap = captainOf(ctx);
    if (!cap || !s1) return false;
    if ([s1, s2].some((p) => p && p.id !== cap.id && relationOf(ctx.world, p, cap, club.id) < c.captainRelationAtLeast!)) return false;
  }
  if (c.subjectPsycheAbove && !(s1 && s1.psyche[c.subjectPsycheAbove.key] > c.subjectPsycheAbove.value)) return false;
  if (c.subjectPsycheBelow && !(s1 && s1.psyche[c.subjectPsycheBelow.key] < c.subjectPsycheBelow.value)) return false;
  if (c.subjectFriendsAtLeast !== undefined && !(s1 && (friendCounts(ctx.pairs ? ctx.pairs() : []).get(s1.id) ?? 0) >= c.subjectFriendsAtLeast)) return false;
  if (c.staffTrait && !staffOfClub(ctx.world, club.id).some((s) => (s.role === 'headCoach' || s.role === 'assistantCoach') && s.traits.some((t) => t.id === c.staffTrait && t.strength >= 50))) return false;
  if (c.hasStaff && !staffOfClub(ctx.world, club.id).some((s) => s.role === c.hasStaff)) return false;
  if (c.rule && !club.events.rules.some((r) => r.id === c.rule && r.season === ctx.world.season)) return false;
  if (c.recentAnswer) {
    const r = c.recentAnswer;
    if (!club.events.done.some((d) => d.id === r.id && d.option === r.option && daysBetween(d.date, ctx.date) < r.weeks * 7)) return false;
  }
  if (c.chance) {
    const ch = c.chance;
    const coach = headCoach(ctx);
    let p = ch.base + (ch.coachRel && coach && s1 ? (ch.coachRel * relationOf(ctx.world, s1, coach, club.id)) / 100 : 0);
    if (s1) for (const [k, v] of Object.entries(ch.psyche ?? {})) p += (v! * (s1.psyche[k as keyof typeof s1.psyche] - 100)) / 100;
    if (!(ctx.roll(ch.key) < p)) return false;
  }
  if (c.placeAtMost !== undefined || c.behindGoal) {
    const table = regularTable(ctx.world, club.leagueId);
    const place = table.findIndex((r) => r.clubId === club.id) + 1;
    if (!place) return false;
    if (c.placeAtMost !== undefined && place > c.placeAtMost) return false;
    if (c.behindGoal && !(club.seasonGoal && place > PLAN.GOAL_PLACE[club.seasonGoal] + 1)) return false;
  }
  if (c.stageAtLeast !== undefined && !((club.lead?.stage ?? 0) >= c.stageAtLeast)) return false;
  if (c.derbyWeek) {
    const start = mondayOf(ctx.date), end = addDays(start, 6), rivals = new Set(club.rivals);
    if (!fixturesOfClub(ctx.world, club.id).some((f) => !f.result && f.date >= start && f.date <= end && rivals.has(f.home === club.id ? f.away : f.home))) return false;
  }
  if (c.recentEvent && !club.events.done.some((d) => c.recentEvent!.ids.includes(d.id) && daysBetween(d.date, ctx.date) < c.recentEvent!.weeks * 7)) return false;
  if (c.recentLeak !== undefined && !club.events.log.some((l) => l.leaked && daysBetween(l.date, ctx.date) < c.recentLeak! * 7)) return false;
  if (c.pledge && ctx.pledgeState !== c.pledge) return false;
  return true;
}

function matches(f: PlayerFilter, p: Player, ctx: EventCtx): boolean {
  if (f.trait && !hasTrait(p, f.trait)) return false;
  if (f.professionalismBelow !== undefined && !(p.psyche.professionalism < f.professionalismBelow)) return false;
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
  if (f.iceShort && !(p.iceAvg !== null && p.iceAvg < expectedIce(p) - MORALE.TOI_GRACE)) return false;
  if (f.formAbove !== undefined && !(p.condition.form > f.formAbove)) return false;
  if (f.bondBelow !== undefined && !(p.bond && p.bond.value < f.bondBelow)) return false;
  if (f.fanFavorite && !p.fanFavorite) return false;
  if (f.homegrown && p.youthClub !== ctx.club.id) return false;
  return true;
}

/** Eigener Nachwuchs U17/U20 (nicht hochgezogen) */
const ownYouth = (ctx: EventCtx) => ctx.world.players.filter((p) => p.youthClub === ctx.club.id && p.youth && p.youth.team !== 'cand' && !p.youth.upUntil && !p.contract);

/** P-12 b3a: Gewicht eines Kandidaten nach den Merkmalen der Auswahl; 0 = passt nicht (Matthias 13.12.2026: nur Passende, gewichtet nach Ausprägung) */
function weightOf(s: Pick, p: Player, ctx: EventCtx, first: Player | undefined, friends: () => Map<string, number>): number {
  let w = 1;
  if (s.psyche) {
    const d = (p.psyche[s.psyche.key] - 100) * (s.psyche.high ? 1 : -1);
    if (d <= 0) return 0;
    w *= d;
  }
  const relGate = (v: number, r: { below?: number; above?: number }) => {
    if (r.below !== undefined && r.above !== undefined) return v < r.below && v > r.above ? 1 + v - r.above : 0;
    if (r.below !== undefined) return v < r.below ? r.below - v : 0;
    if (r.above !== undefined) return v > r.above ? v - r.above : 0;
    return 1;
  };
  if (s.relationToFirst) {
    if (!first) return 0;
    const g = relGate(relationOf(ctx.world, p, first, ctx.club.id), s.relationToFirst);
    if (!g) return 0;
    w *= g;
  }
  if (s.hasRel) {
    const r = s.hasRel;
    const n = (ctx.pairs ? ctx.pairs() : []).filter((x) => (x.a.id === p.id || x.b.id === p.id) && (r.below === undefined || x.value < r.below) && (r.above === undefined || x.value > r.above)).length;
    if (!n) return 0;
    w *= n;
  }
  if (s.relationToCoach) {
    const coach = headCoach(ctx);
    if (!coach) return 0;
    const g = relGate(relationOf(ctx.world, p, coach, ctx.club.id), s.relationToCoach);
    if (!g) return 0;
    w *= g;
  }
  if (s.friendsAtMost !== undefined && (friends().get(p.id) ?? 0) > s.friendsAtMost) return 0;
  if (s.friendsAtLeast !== undefined && (friends().get(p.id) ?? 0) < s.friendsAtLeast) return 0;
  if (s.ageAtMost !== undefined && ageOn(p.birthDate, ctx.date) > s.ageAtMost) return 0;
  if (s.newInClub && !(p.bond && daysBetween(p.bond.since, ctx.date) < 365)) return 0;
  if (s.isImport && !isImport(p, homeNation(ctx.world, ctx.club.id))) return 0;
  if (s.samePosAsFirst && first && posGroup(p.position) === posGroup(first.position)) w *= 2;
  if (s.double?.some((t) => hasTrait(p, t))) w *= 2;
  return w;
}

export function pick(s: Pick, ctx: EventCtx, first?: Player): Player | undefined {
  if (s.preferGiven && ctx.subject) return ctx.subject;
  if (s.fromRecent) {
    const d = [...ctx.club.events.done].reverse().find((x) => s.fromRecent!.ids.includes(x.id) && daysBetween(x.date, ctx.date) < s.fromRecent!.weeks * 7);
    const p = d?.subjects?.[0] ? ctx.roster.find((x) => x.id === d.subjects![0]) : undefined;
    return p;
  }
  if (s.captainFirst) {
    const cap = captainOf(ctx);
    if (cap) return cap;
  }
  if (s.camp !== undefined) {
    const camps = cabinCamps(ctx.world, ctx.club.id, ctx.pairs?.());
    return camps ? ctx.roster.find((p) => p.id === camps[s.camp!].leader) : undefined;
  }
  const all = s.youth ? ownYouth(ctx) : ctx.roster;
  let base = s.notFirst ? all.filter((p) => p.id !== first?.id) : all;
  let pool = s.traitList ? s.traitList.flatMap((t) => base.filter((p) => hasTrait(p, t)))
    : s.anyOf ? base.filter((p) => s.anyOf!.some((f) => matches(f, p, ctx))) : base;
  if (!pool.length && s.orRoster) pool = base;
  if (s.by === 'best') return [...pool].sort((a, b) => overall(b) - overall(a))[0];
  if (s.by === 'lowestMorale') return [...pool].sort((a, b) => -b.condition.morale - -a.condition.morale)[0];
  if ('weighted' in s.by) {
    let fr: Map<string, number> | undefined;
    const friends = () => (fr ??= friendCounts(ctx.pairs ? ctx.pairs() : []));
    const ws = pool.map((p) => weightOf(s, p, ctx, first, friends));
    const total = ws.reduce((a, b) => a + b, 0);
    if (!total) return undefined;
    let r = ctx.roll(s.by.weighted) * total;
    for (let i = 0; i < pool.length; i++) if ((r -= ws[i]) <= 0 && ws[i] > 0) return pool[i];
    for (let i = pool.length - 1; i >= 0; i--) if (ws[i] > 0) return pool[i];
    return undefined;
  }
  return pool.length ? pool[Math.floor(ctx.roll(s.by.random) * pool.length)] : undefined;
}

export function fill(text: string, ctx: EventCtx, extra: Record<string, string> = {}, empty = 'ein Spieler'): string {
  const nm = (p?: Player) => (p ? playerName(p) : empty);
  let t = text;
  for (const [k, v] of Object.entries(extra)) t = t.split(`{${k}}`).join(v);
  return t
    .replace(/\{subject\}/g, nm(ctx.subject))
    .replace(/\{subject2\}/g, nm(ctx.subject2))
    .replace(/\{subject3\}/g, nm(ctx.subject3))
    .replace(/\{praemie\}/g, () => fmtK(bonusMax(ctx.club, ctx.subject)))
    .replace(/\{coach\}/g, (() => { const c = headCoach(ctx); return c ? `${c.firstName} ${c.lastName}` : 'der Trainer'; })())
    .replace(/\{subjectFirst\}/g, String(ctx.subject?.firstName))
    .replace(/\{captain\}/g, playerName(captainOf(ctx)))
    .replace(/\{losingStreak\}/g, String(ctx.losingStreak));
}

/** Text wählen: fester Text, erste passende Variante oder (P-12 b3a) Zufallswahl unter den passenden Varianten */
export function textOf(t: TextSpec, ctx: EventCtx, empty?: string, key = 'text'): string {
  if (typeof t === 'string') return fill(t, ctx, {}, empty);
  if ('pick' in t) {
    const ok = t.pick.map((v) => (typeof v === 'string' ? { text: v } : v)).filter((v) => !v.if || check(v.if, ctx));
    const list = ok.length ? ok : [{ text: typeof t.pick[0] === 'string' ? t.pick[0] : t.pick[0].text }];
    return fill(list[Math.floor(ctx.roll(key) * list.length)].text, ctx, {}, empty);
  }
  return fill((t.find((v) => !v.if || check(v.if, ctx)) ?? t[t.length - 1]).text, ctx, {}, empty);
}

interface OutOpts { k?: number; report?: HomeGameReport; empty?: string; scale?: number }

/** Psychologische Wirkungen, die mit der Schärfe der Anlässe (`LAGE.STRENGTH`) skalieren */
const PSYCH_KINDS = new Set<Effect['kind']>(['morale', 'relation', 'bond', 'fans', 'board', 'backer']);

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
    const sc = opt.scale ?? 1;
    const effects: Effect[] = o.effects.map(({ wear: w, round, ticketShare, ...e }) => {
      if (ticketShare !== undefined && 'amount' in e) { share = ticketShare; return { ...e, amount: e.amount * Math.round(opt.report!.tickets * ticketShare) } as Effect; }
      const s = sc !== 1 && PSYCH_KINDS.has(e.kind) && 'amount' in e ? sc : 1;
      if (!w && !round && s === 1) return e as Effect;
      if (e.kind === 'attendance') return { ...e, pct: w ? e.pct * k : e.pct };
      if (!('amount' in e)) return e as Effect;
      const v = (w ? e.amount * k : e.amount) * s;
      return { ...e, amount: round ? Math.round(v) : v } as Effect;
    });
    const r = opt.report;
    const extra: Record<string, string> = r ? {
      stehSitz: fmtNum(r.attendance.standing + r.attendance.seated), business: fmtNum(r.attendance.business),
      stimmung: String(Math.round(r.atmosphere)), freikarten: fmtNum(r.free), ...(share !== undefined && { spende: fmtNum(Math.round(r.tickets * share)) }),
    } : {};
    const res: Outcome = { text: typeof o.text === 'string' ? fill(o.text, c, extra, opt.empty) : textOf(o.text, c, opt.empty, `${id}:ausgang`), tone: o.tone, effects };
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
    ...(s.only && { only: s.only }),
    ...(s.subject && { subject: (p: Player, ctx: EventCtx) => matches(s.subject!, p, ctx) }),
    ...(s.blocked && { blocked: (ctx: EventCtx) => s.blocked!.find((b) => check(b.if, ctx))?.reason ?? null }),
    resolve: 'hook' in outs ? HOOKS[outs.hook] : (ctx) => outcome(s.id, outs, ctx),
  };
}

export function compileRandom(s: RandomSpec): RandomDef {
  // Schärfe bei der Anwendung lesen, nicht beim Übersetzen (Stellschrauben)
  const opt = () => ({ scale: s.grade && gradesOn() ? GRADES_T14.SCALE[s.grade] : LAGE.STRENGTH });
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
    options: s.options.map((o) => ({ id: o.id, label: o.label, hint: o.hint, resolve: (ctx: EventCtx) => outcome(s.id, (gradesOn() && o.graded) || o.outcomes, ctx, opt()), ...(o.lean && { lean: o.lean }) })),
    fallback: s.fallback,
    ...(s.alwaysAsk && { alwaysAsk: true }),
    ...(s.aiRule && { aiRule: s.aiRule }),
    source: s.source ?? (s.category === 'team' ? 'cabin' : s.category === 'fans' ? 'lead' : 'neutral'),
    direction: s.direction ?? 'open',
    display: s.display ?? (s.options.length ? 'popup' : 'note'),
    ...(s.grade && { grade: s.grade }),
    priority: s.priority ?? 1,
    public: !!s.public || s.category !== 'team',
    leak: s.leak ?? 0,
    ...(s.trigger && { trigger: s.trigger }),
    ...(s.only && { only: s.only }),
    ...(s.outcomes && { silent: (ctx: EventCtx) => outcome(s.id, s.outcomes!, ctx, opt()) }),
  };
}

