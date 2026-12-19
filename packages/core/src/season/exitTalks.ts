import { clubOf, contractedTo, staffOfClub } from '../base/index.ts';
import { EVENT_TRAITS } from '../config/events.ts';
import type { World, Player, Club, ExitTalk, PromiseType, TestDay } from '@ehm/schema';
import { setSummer, summerClubOfTalk, summerOf } from '../base/index.ts';
import { compOf, humanComp } from '../base/index.ts';
import { hash01 } from '../base/index.ts';
import { hasTrait } from '../team/index.ts';
import { MORALE } from '../config/chemistry.ts';
import { ageOn, overall } from '../base/index.ts';
import { aboveLeagueCap, summerDrive } from '../training/index.ts';
import { rolePerf } from '../training/index.ts';
import { leagueOfClub } from '../base/index.ts';
import { expectedSalary, marketSalary } from '../market/index.ts';
import { bookExpense } from '../base/index.ts';
import { regularDays } from '../competition/index.ts';
import { GESPRAECHE_SPEC, RUECKBLICK_SPEC } from '../content/events/gespraeche.ts';
import { rolePromiseFor } from '../base/index.ts';
import type { TalkFactor, Num, TalkCond, TalkTopicSpec } from '../effects/index.ts';

// ---------------------------------------------------------------- Saison-Exit-Gespräche

const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');

const PROMISE_TEXT: Record<string, string> = { top6F: 'einen Platz in den Top-6-Stürmern', top4D: 'einen Platz in den Top-4-Verteidigern', starter: 'die Nummer 1 im Tor' };

function factor(f: TalkFactor, c: TalkCtx): number {
  if (f === 'pro') return c.pro;
  if (f === 'kenner') return c.kenner;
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

/**
 * Saison-Exit-Gespräche (Sommerpause, Phase Kaderplanung).
 *
 * Z-3: Jedes Gespräch hat zwei Teile. Zuerst der **Rückblick** auf die Saisonbewertung (Auf-/Abwertung der Eishockey-Werte,
 * Notenschnitt; Themen in `RUECKBLICK_SPEC`), dann das **Anliegen** des Spielers (Bilanz, Thema). Der Manager wählt je Teil eine
 * von 2–4 Antworten; das Ergebnis ist teils zufällig (Charakter, Professionalität) und kommt als Meldung zurück.
 * Wirkung: Moral zum Saisonstart (`startMorale` + `reviewMorale`), Sommer-Motivation (`drive` × `reviewDrive`, verstärkt durch die
 * Moral, siehe `summerDrive` in development.ts – wirkt im Leistungstest am 01.08.) und – je nach Antwort – Gehalt, Prämie,
 * Versprechen, Vertragsauflösung oder Kosten.
 * Offene Gespräche führt der Co-Trainer (Standardantwort je Thema).
 * Neues Thema oder neue Antwort = neuer Eintrag in content/events/gespraeche.ts.
 */

export interface TalkStats {
  gp: number;
  points: number;
  goals: number;
  /** Eiszeit je Spiel in Minuten */
  toi: number;
  /** Anteil der Spiele der Mannschaft */
  share: number;
  /** Fangquote (Torhüter) */
  svp: number | null;
  /** Leistung gegenüber der Erwartung an die Rolle (1 = wie erwartet) */
  perf: number;
}

export interface TalkCtx {
  world: World;
  club: Club;
  p: Player;
  s: TalkStats;
  age: number;
  /** Professionalität 0–1 */
  pro: number;
  roll: (key: string) => number;
  trait: (id: Parameters<typeof hasTrait>[1]) => number;
  /** P-12: Menschenkenner im Trainerteam (Wert `EVENT_TRAITS.menschenkenner.TALK`, sonst 0) */
  kenner: number;
  /** Saisonbewertung des Spielers (Z-3), null = keine */
  rev: TestDay['lines'][number] | null;
}

export type TalkEffect =
  | { kind: 'raise'; pct: number }
  | { kind: 'bonus'; perPoint: number }
  | { kind: 'promise'; type: PromiseType }
  | { kind: 'release' }
  | { kind: 'money'; amount: number };

export interface TalkResult { text: string; tone: ExitTalk['tone']; drive?: number; startMorale?: number; effects?: TalkEffect[] }

export interface TalkAnswer {
  id: string;
  label: string;
  hint: string;
  /** nicht anbieten, wenn … */
  hidden?: (c: TalkCtx) => boolean;
  resolve: (c: TalkCtx) => TalkResult;
}

export interface TalkTopic {
  id: string;
  title: string;
  /** Was der Spieler sagt */
  say: (c: TalkCtx) => string;
  answers: TalkAnswer[];
  /** Antwort des Co-Trainers */
  fallback: string;
}

/** Themen und Antworten als reine Daten in content/events/gespraeche.ts (Format: eventFormat.ts, TalkTopicSpec) */
export const TOPICS: TalkTopic[] = GESPRAECHE_SPEC.map(compileTalk);
/** Rückblick auf die Saisonbewertung (Z-3) */
export const REVIEW_TOPICS: TalkTopic[] = RUECKBLICK_SPEC.map(compileTalk);

export const topicDef = (id: string) => TOPICS.find((t) => t.id === id);
export const reviewTopicDef = (id: string | null | undefined) => REVIEW_TOPICS.find((t) => t.id === id);

/** Thema des Rückblicks aus der Saisonbewertung: aufgewertet, kaum verändert, abgewertet (ab 31 Jahren: das Alter) */
export function reviewTopic(line: TestDay['lines'][number] | undefined, age: number): string {
  const d = line ? line.after - line.before : 0;
  if (d >= 3) return 'r_up';
  if (d <= -3) return age >= 31 ? 'r_old' : 'r_down';
  return 'r_flat';
}

/** Saisonbilanz eines Spielers (Hauptrunde + Nachsaison) */
export function talkStats(world: World, p: Player): TalkStats {
  const comp = p.contract ? compOf(world, p.contract.clubId) : humanComp(world);
  const r = comp?.stats.regular[p.id], po = comp?.stats.post[p.id];
  const gp = (r?.gp ?? 0) + (po?.gp ?? 0);
  const goals = (r?.g ?? 0) + (po?.g ?? 0);
  const points = goals + (r?.a ?? 0) + (po?.a ?? 0);
  const toi = gp ? ((r?.toi ?? 0) + (po?.toi ?? 0)) / gp / 60 : 0;
  const teamGames = comp ? Math.max(1, regularDays(comp)) : 52;
  const sa = (r?.sa ?? 0) + (po?.sa ?? 0), ga = (r?.ga ?? 0) + (po?.ga ?? 0);
  const svp = sa > 0 ? (sa - ga) / sa : null;
  return { gp, points, goals, toi, share: (r?.gp ?? 0) / teamGames, svp, perf: rolePerf(world, p) };
}

function ctxOf(world: World, club: Club, p: Player): TalkCtx {
  return {
    world, club, p, s: talkStats(world, p), age: ageOn(p.birthDate, world.date), pro: p.psyche.professionalism / 200,
    roll: (key) => hash01(`exit:${world.season}:${p.id}:${key}`),
    trait: (id) => hasTrait(p, id),
    kenner: staffOfClub(world, club.id).some((s) => s.traits.some((t) => t.id === 'menschenkenner' && t.strength >= 50)) ? EVENT_TRAITS.menschenkenner.TALK : 0,
    rev: summerOf(world, club.id).review?.lines.find((l) => l.playerId === p.id) ?? null,
  };
}

/** Anliegen des Spielers aus seiner Saison */
export function talkTopic(world: World, p: Player): string {
  const club = clubOf(world, p.contract?.clubId)!;
  const c = ctxOf(world, club, p);
  const role = p.contract!.role;
  if (p.contract!.untilSeason <= world.season && !p.nextContract) return 'future';
  if (c.age <= 31 && aboveLeagueCap(world, p)) return 'higher';
  if (c.age >= 33) return 'veteran';
  if (p.condition.morale < 35) return 'unhappy';
  const lowIce = p.position === 'G'
    ? (role === 'star' || role === 'top') && c.s.share < 0.45
    : (c.s.gp > 0 && c.s.toi < MORALE.EXPECTED_TOI[role] - MORALE.EXIT_TOI_SHORT) || ((role === 'star' || role === 'top' || role === 'regular') && c.s.share < 0.5 && !p.injuries.some((i) => i.date >= `${world.season}-09-01`));
  if (lowIce) return 'icetime';
  if (c.s.perf > 1.5 && c.s.gp >= 25 && p.contract!.salary < Math.min(expectedSalary(world, p, p.contract!.clubId), marketSalary(world, p)) * 0.95) return 'raise';
  if (c.s.perf < 0.65 && c.s.gp >= 20) return 'slump';
  if (c.age <= 22) return 'talent';
  return 'happy';
}

/** Gespräche für den Verein des Managers anlegen (Spieler, die bleiben oder deren Vertrag offen ist) */
export function openExitTalks(world: World, clubId: string): World {
  const players = world.players
    .filter((p) => contractedTo(p, clubId) && !(p.nextContract && p.nextContract.clubId !== clubId))
    .sort((a, b) => overall(b) - overall(a));
  const talks: Record<string, ExitTalk> = {};
  const rev = summerOf(world, clubId).review;
  for (const p of players) {
    const line = rev?.lines.find((l) => l.playerId === p.id);
    talks[p.id] = {
      playerId: p.id, topic: talkTopic(world, p), answer: null, outcome: null, tone: 'neutral', drive: 1, startMorale: 0, byCoach: false,
      review: line ? reviewTopic(line, ageOn(p.birthDate, world.date)) : null, reviewAnswer: null, reviewOutcome: null, reviewTone: 'neutral', reviewMorale: 0, reviewDrive: 1,
    };
  }
  return world.offseason ? setSummer(world, clubId, (s) => ({ ...s, talks })) : world;
}

/** Alle Exit-Gespräche (Z-2b: je Verein abgelegt; Spieler-ID → Gespräch) */
const allTalks = (world: World): Record<string, ExitTalk> => Object.assign({}, ...world.clubs.filter((c) => c.summer).map((c) => c.summer!.talks));

/** Kontext + Antworten eines offenen Gesprächs (für die Anzeige) */
export function talkView(world: World, playerId: string): { topic: TalkTopic; ctx: TalkCtx; answers: TalkAnswer[] } | null {
  const t = allTalks(world)[playerId];
  const p = world.players.find((x) => x.id === playerId);
  const topic = t ? topicDef(t.topic) : undefined;
  if (!t || !p || !topic || !p.contract) return null;
  const club = clubOf(world, p.contract!.clubId)!;
  const ctx = ctxOf(world, club, p);
  return { topic, ctx, answers: topic.answers.filter((a) => !a.hidden?.(ctx)) };
}

/** Kontext + Antworten des Rückblicks (Z-3) eines offenen Gesprächs */
export function reviewView(world: World, playerId: string): { topic: TalkTopic; ctx: TalkCtx; answers: TalkAnswer[] } | null {
  const t = allTalks(world)[playerId];
  const p = world.players.find((x) => x.id === playerId);
  const topic = reviewTopicDef(t?.review);
  if (!t || !p || !topic || !p.contract) return null;
  const club = clubOf(world, p.contract!.clubId)!;
  const ctx = ctxOf(world, club, p);
  return { topic, ctx, answers: topic.answers.filter((a) => !a.hidden?.(ctx)) };
}

/** Gespräch vollständig geführt (Rückblick und Anliegen) */
export const talkDone = (t: ExitTalk) => !!t.answer && (!t.review || !!t.reviewAnswer);

/** Rückblick beantworten (Z-3): Moral und Sommer-Motivation */
export function answerReview(world: World, playerId: string, answerId: string, byCoach = false): World {
  const v = reviewView(world, playerId);
  const t = allTalks(world)[playerId];
  if (!v || !t || t.reviewAnswer) return world;
  const ans = v.answers.find((a) => a.id === answerId) ?? v.answers.find((a) => a.id === v.topic.fallback) ?? v.answers[0];
  const res = ans.resolve(v.ctx);
  const talk: ExitTalk = { ...t, reviewAnswer: ans.id, reviewOutcome: res.text, reviewTone: res.tone, reviewDrive: res.drive ?? 1, reviewMorale: Math.round((res.startMorale ?? 0) * 10) / 10, byCoach: t.byCoach || byCoach };
  const owner = summerClubOfTalk(world, playerId) ?? v.ctx.club.id;
  return setSummer(world, owner, (s) => ({ ...s, talks: { ...s.talks, [playerId]: talk } }));
}

/** Antwort auf das Anliegen geben: Ergebnis auswürfeln und sofortige Wirkungen anwenden */
export function answerTalk(world: World, playerId: string, answerId: string, byCoach = false): World {
  const v = talkView(world, playerId);
  const t = allTalks(world)[playerId];
  if (!v || !t || t.answer) return world;
  const ans = v.answers.find((a) => a.id === answerId) ?? v.answers.find((a) => a.id === v.topic.fallback) ?? v.answers[0];
  const res = ans.resolve(v.ctx);
  let w = world;
  const clubId = v.ctx.club.id;
  for (const e of res.effects ?? []) {
    if (e.kind === 'money') w = bookExpense(w, clubId, 'staff', e.amount, 'talks');
    else w = {
      ...w,
      players: w.players.map((p) => {
        if (p.id !== playerId || !p.contract) return p;
        const c = p.contract;
        if (e.kind === 'raise') return { ...p, contract: { ...c, salary: Math.round((c.salary * (1 + e.pct)) / 1000) * 1000 } };
        if (e.kind === 'bonus') return { ...p, contract: { ...c, bonus: { ...c.bonus, perPoint: c.bonus.perPoint + e.perPoint } } };
        if (e.kind === 'promise') return c.promises.some((x) => x.type === e.type) ? p : { ...p, contract: { ...c, promises: [...c.promises, { type: e.type, status: 'ok' as const, strikes: 0 }] } };
        if (e.kind === 'release') return { ...p, contract: { ...c, untilSeason: world.season } };
        return p;
      }),
    };
    if (e.kind === 'release') w = bookExpense(w, clubId, 'salaries', Math.round(v.ctx.p.contract!.salary * 0.25), 'release');
  }
  const talk: ExitTalk = { ...t, answer: ans.id, outcome: res.text, tone: res.tone, drive: res.drive ?? 1, startMorale: Math.round((res.startMorale ?? 0) * 10) / 10, byCoach: t.byCoach || byCoach };
  const owner = summerClubOfTalk(w, playerId) ?? clubId;
  return setSummer(w, owner, (s) => ({ ...s, talks: { ...s.talks, [playerId]: talk } }));
}

/** Offene Gespräche führt der Co-Trainer (Standardantwort je Thema) */
export function coachTalks(world: World): World {
  let w = world;
  for (const t of Object.values(allTalks(world))) {
    const rt = reviewTopicDef(t.review);
    if (rt && !t.reviewAnswer) w = answerReview(w, t.playerId, rt.fallback, true);
    const topic = topicDef(t.topic);
    if (topic && !t.answer) w = answerTalk(w, t.playerId, topic.fallback, true);
  }
  return w;
}

/** Saisonstart: Moral aus den Gesprächen anwenden */
export function applyTalkMorale(world: World): World {
  const talks = allTalks(world);
  if (!Object.keys(talks).length) return world;
  return {
    ...world,
    players: world.players.map((p) => {
      const t = talks[p.id];
      const m = t ? t.startMorale + t.reviewMorale : 0;
      return m ? { ...p, condition: { ...p.condition, morale: Math.round(Math.max(MORALE.FLOOR, Math.min(100, p.condition.morale + m)) * 10) / 10 } } : p;
    }),
  };
}

/** Sommer-Motivation aus dem Gespräch (1 = neutral) – wirkt im Leistungstest am 01.08. */
export const talkDrive = (world: World, playerId: string) => {
  const p = world.players.find((x) => x.id === playerId);
  return p ? summerDrive(world, p) : 1;
};

export const talkCounts = (world: World) => {
  const all = Object.values(allTalks(world));
  return { total: all.length, open: all.filter((t) => !talkDone(t)).length };
};

