import type { World, Player, Club, ExitTalk, PromiseType } from '@ehm/schema';
import { setSummer, summerClubOfTalk } from './summerState.ts';
import { compOf, humanComp } from './leagues.ts';
import { hash01 } from './calendar.ts';
import { hasTrait } from './chemistry.ts';
import { ageOn, overall } from './ratings.ts';
import { aboveLeagueCap } from './development.ts';
import { leagueOfClub } from './leagues.ts';
import { expectedSalary, marketSalary } from './market/index.ts';
import { bookExpense } from './economy.ts';
import { regularDays } from './competition.ts';
import { isDefenseman } from './positions.ts';
import { GESPRAECHE_SPEC } from './content/events/gespraeche.ts';
import { compileTalk } from './content/events/compile.ts';

/**
 * Saison-Exit-Gespräche (Sommerpause, Phase Kaderplanung).
 *
 * Jeder Spieler des Managers bringt seine Bilanz und ein Anliegen mit (Thema). Der Manager wählt eine von
 * 2–4 Antworten; das Ergebnis ist teils zufällig (Charakter, Professionalität) und kommt als Meldung zurück.
 * Wirkung: Faktor auf den Sommer-Entwicklungsschritt (`dev`), Moral zum Saisonstart (`startMorale`) und
 * – je nach Antwort – Gehalt, Prämie, Versprechen, Vertragsauflösung oder Kosten.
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
}

export type TalkEffect =
  | { kind: 'raise'; pct: number }
  | { kind: 'bonus'; perPoint: number }
  | { kind: 'promise'; type: PromiseType }
  | { kind: 'release' }
  | { kind: 'money'; amount: number };

export interface TalkResult { text: string; tone: ExitTalk['tone']; dev?: number; startMorale?: number; effects?: TalkEffect[] }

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

const EXPECTED_TOI: Record<string, number> = { star: 17, top: 15, regular: 12, depth: 8, prospect: 6 };
const EXPECTED_PPG: Record<string, number> = { star: 0.85, top: 0.6, regular: 0.35, depth: 0.15, prospect: 0.15 };
/** Themen und Antworten als reine Daten in content/events/gespraeche.ts (Format: content/events/format.ts, TalkTopicSpec) */
export const TOPICS: TalkTopic[] = GESPRAECHE_SPEC.map(compileTalk);

export const topicDef = (id: string) => TOPICS.find((t) => t.id === id);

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
  const role = p.contract?.role ?? 'regular';
  const perf = p.position === 'G'
    ? (svp !== null && (r?.gs ?? 0) >= 8 ? 1 + (svp - 0.9) * 25 : 1)
    : gp >= 15 ? (points / gp) / (EXPECTED_PPG[role] * (isDefenseman(p) ? 0.6 : 1)) : 1;
  return { gp, points, goals, toi, share: (r?.gp ?? 0) / teamGames, svp, perf };
}

function ctxOf(world: World, club: Club, p: Player): TalkCtx {
  return {
    world, club, p, s: talkStats(world, p), age: ageOn(p.birthDate, world.date), pro: p.hidden.professionalism / 200,
    roll: (key) => hash01(`exit:${world.season}:${p.id}:${key}`),
    trait: (id) => hasTrait(p, id),
  };
}

/** Anliegen des Spielers aus seiner Saison */
export function talkTopic(world: World, p: Player): string {
  const club = world.clubs.find((c) => c.id === p.contract?.clubId)!;
  const c = ctxOf(world, club, p);
  const role = p.contract!.role;
  if (p.contract!.untilSeason <= world.season && !p.nextContract) return 'future';
  if (c.age <= 31 && aboveLeagueCap(world, p)) return 'higher';
  if (c.age >= 33) return 'veteran';
  if (p.condition.morale < 35) return 'unhappy';
  const lowIce = p.position === 'G'
    ? (role === 'star' || role === 'top') && c.s.share < 0.45
    : (c.s.gp > 0 && c.s.toi < EXPECTED_TOI[role] - 3) || ((role === 'star' || role === 'top' || role === 'regular') && c.s.share < 0.5 && !p.injuries.some((i) => i.date >= `${world.season}-09-01`));
  if (lowIce) return 'icetime';
  if (c.s.perf > 1.5 && c.s.gp >= 25 && p.contract!.salary < Math.min(expectedSalary(world, p, p.contract!.clubId), marketSalary(world, p)) * 0.95) return 'raise';
  if (c.s.perf < 0.65 && c.s.gp >= 20) return 'slump';
  if (c.age <= 22) return 'talent';
  return 'happy';
}

/** Gespräche für den Verein des Managers anlegen (Spieler, die bleiben oder deren Vertrag offen ist) */
export function openExitTalks(world: World, clubId: string): World {
  const players = world.players
    .filter((p) => p.contract?.clubId === clubId && !(p.nextContract && p.nextContract.clubId !== clubId))
    .sort((a, b) => overall(b) - overall(a));
  const talks: Record<string, ExitTalk> = {};
  for (const p of players) talks[p.id] = { playerId: p.id, topic: talkTopic(world, p), answer: null, outcome: null, tone: 'neutral', dev: 1, startMorale: 0, byCoach: false };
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
  const club = world.clubs.find((c) => c.id === p.contract!.clubId)!;
  const ctx = ctxOf(world, club, p);
  return { topic, ctx, answers: topic.answers.filter((a) => !a.hidden?.(ctx)) };
}

/** Antwort geben: Ergebnis auswürfeln und sofortige Wirkungen anwenden */
export function answerTalk(world: World, playerId: string, answerId: string, byCoach = false): World {
  const v = talkView(world, playerId);
  const t = allTalks(world)[playerId];
  if (!v || !t || t.answer) return world;
  const ans = v.answers.find((a) => a.id === answerId) ?? v.answers.find((a) => a.id === v.topic.fallback) ?? v.answers[0];
  const res = ans.resolve(v.ctx);
  let w = world;
  const clubId = v.ctx.club.id;
  for (const e of res.effects ?? []) {
    if (e.kind === 'money') w = bookExpense(w, clubId, 'staff', e.amount);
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
    if (e.kind === 'release') w = bookExpense(w, clubId, 'salaries', Math.round(v.ctx.p.contract!.salary * 0.25));
  }
  const talk: ExitTalk = { ...t, answer: ans.id, outcome: res.text, tone: res.tone, dev: res.dev ?? 1, startMorale: Math.round((res.startMorale ?? 0) * 10) / 10, byCoach };
  const owner = summerClubOfTalk(w, playerId) ?? clubId;
  return setSummer(w, owner, (s) => ({ ...s, talks: { ...s.talks, [playerId]: talk } }));
}

/** Offene Gespräche führt der Co-Trainer (Standardantwort je Thema) */
export function coachTalks(world: World): World {
  let w = world;
  for (const t of Object.values(allTalks(world))) {
    if (t.answer) continue;
    const topic = topicDef(t.topic);
    if (topic) w = answerTalk(w, t.playerId, topic.fallback, true);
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
      return t?.startMorale ? { ...p, condition: { ...p.condition, morale: Math.round(Math.max(5, Math.min(100, p.condition.morale + t.startMorale)) * 10) / 10 } } : p;
    }),
  };
}

/** Faktor des Gesprächs auf den Sommerschritt */
export const talkDev = (world: World, playerId: string) => allTalks(world)[playerId]?.dev ?? 1;

export const talkCounts = (world: World) => {
  const all = Object.values(allTalks(world));
  return { total: all.length, open: all.filter((t) => !t.answer).length };
};

