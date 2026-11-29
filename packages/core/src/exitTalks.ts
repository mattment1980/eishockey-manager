import type { World, Player, Club, ExitTalk, PromiseType } from '@ehm/schema';
import { compOf, humanComp } from './leagues.ts';
import { hash01 } from './calendar.ts';
import { hasTrait } from './chemistry.ts';
import { ageOn, overall } from './ratings.ts';
import { aboveLeagueCap } from './development.ts';
import { leagueOfClub } from './leagues.ts';
import { expectedSalary, marketSalary } from './market/index.ts';
import { bookExpense } from './economy.ts';
import { regularDays } from './competition.ts';
import { isDefenseman, rolePromiseFor } from './positions.ts';

/**
 * Saison-Exit-Gespräche (Sommerpause, Phase Kaderplanung).
 *
 * Jeder Spieler des Managers bringt seine Bilanz und ein Anliegen mit (Thema). Der Manager wählt eine von
 * 2–4 Antworten; das Ergebnis ist teils zufällig (Charakter, Professionalität) und kommt als Meldung zurück.
 * Wirkung: Faktor auf den Sommer-Entwicklungsschritt (`dev`), Moral zum Saisonstart (`startMorale`) und
 * – je nach Antwort – Gehalt, Prämie, Versprechen, Vertragsauflösung oder Kosten.
 * Offene Gespräche führt der Co-Trainer (Standardantwort je Thema).
 * Neues Thema oder neue Antwort = neuer Eintrag in TOPICS.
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
const fmt1 = (v: number) => v.toFixed(1).replace('.', ',');
const name = (p: Player) => p.firstName;
const isD = isDefenseman;
const promiseFor = (p: Player): PromiseType => rolePromiseFor(p);
const PROMISE_TEXT: Record<string, string> = { top6F: 'einen Platz in den Top-6-Stürmern', top4D: 'einen Platz in den Top-4-Verteidigern', starter: 'die Nummer 1 im Tor' };
/** Auflösung nur bei Verträgen über diese Saison hinaus */
const noRelease = (c: TalkCtx) => !c.p.contract || c.p.contract.untilSeason <= c.world.season;
const diva = (c: TalkCtx) => 1 + c.trait('diva');

const release: TalkAnswer = {
  id: 'release', label: 'Wenn du gehen willst, legen wir dir keine Steine in den Weg', hint: 'Vertrag endet zum Saisonwechsel, Abfindung 25 % eines Jahresgehalts',
  hidden: noRelease,
  resolve: (c) => ({ text: `${name(c.p)} bedankt sich. Sein Vertrag wird zum Saisonwechsel aufgelöst – er sucht sich einen neuen Verein.`, tone: 'neutral', startMorale: 0, effects: [{ kind: 'release' }] }),
};

export const TOPICS: TalkTopic[] = [
  {
    id: 'future', title: 'Mein Vertrag läuft aus',
    say: (c) => `„Mein Vertrag läuft aus. Ich will wissen, ob ihr mit mir plant – sonst muss ich mich umschauen.“`,
    fallback: 'wait',
    answers: [
      { id: 'extend', label: 'Wir wollen verlängern – lass uns reden', hint: 'Moral +, er wartet auf dein Angebot (Kader › Planer)',
        resolve: (c) => ({ text: `${name(c.p)} ist erleichtert und will zuerst mit euch sprechen. Das Angebot kommt über den Planer.`, tone: 'good', startMorale: 5 }) },
      { id: 'wait', label: 'Wir warten noch ab', hint: 'neutral – aber sein Berater hört sich um',
        resolve: (c) => (c.roll('wait') < 0.45
          ? { text: `${name(c.p)} nickt, aber sein Berater führt schon Gespräche mit anderen Vereinen.`, tone: 'mixed', startMorale: -2 }
          : { text: `${name(c.p)} gibt euch noch etwas Zeit.`, tone: 'neutral', startMorale: 0 }) },
      { id: 'farewell', label: 'Wir planen ohne dich', hint: 'ehrlich – er geht im Guten',
        resolve: (c) => ({ text: `${name(c.p)} schluckt kurz, bedankt sich dann für die gemeinsame Zeit.`, tone: 'neutral', startMorale: -4 * c.trait('teamplayer') }) },
    ],
  },
  {
    // Über der Entwicklungsgrenze der Liga: will höher spielen (Balancing der Ligen, Entscheidung Matthias 29.11.2026)
    id: 'higher', title: 'Ich will höher spielen',
    say: (c) => `„Ich bin zu gut für die ${leagueOfClub(c.world, c.club.id).name}. Hier komme ich nicht mehr weiter – ich will in eine höhere Liga.“`,
    fallback: 'together',
    answers: [
      { id: 'together', label: 'Wir wollen selbst hoch – geh den Weg mit uns', hint: 'Teamplayer bleiben motiviert, andere zieht es weiter weg',
        resolve: (c) => (c.roll('together') < 0.3 + 0.35 * c.trait('teamplayer') + 0.15 * c.trait('leader')
          ? { text: `${name(c.p)} lässt sich überzeugen: „Dann steigen wir eben zusammen auf.“`, tone: 'good', startMorale: 4 }
          : { text: `${name(c.p)} glaubt nicht so recht daran. Sein Berater hört sich weiter um.`, tone: 'mixed', startMorale: -4 }) },
      { id: 'pay', label: 'Bleib – wir legen beim Gehalt 20 % drauf', hint: 'Moral +, kostet ab sofort; der Wunsch nach einer höheren Liga bleibt',
        resolve: (c) => ({ text: `${name(c.p)} nimmt das Geld gern – sportlich bleibt der Wunsch.`, tone: 'mixed', startMorale: 2, effects: [{ kind: 'raise', pct: 0.2 }] }) },
      { ...release, label: 'Dann geh – wir legen dir keine Steine in den Weg', resolve: (c) => ({ text: `${name(c.p)} bedankt sich. Sein Vertrag wird zum Saisonwechsel aufgelöst – er sucht sich einen Verein in einer höheren Liga.`, tone: 'good', startMorale: 0, effects: [{ kind: 'release' }] }) },
    ],
  },
  {
    id: 'veteran', title: 'Wie lange noch?',
    say: (c) => `„Ich bin jetzt ${c.age}. Ich will wissen, welche Rolle ich hier noch spiele.“`,
    fallback: 'leader',
    answers: [
      { id: 'leader', label: 'Du bist unser Leitwolf', hint: 'Moral +, etwas weniger Abbau im Sommer',
        resolve: (c) => ({ text: `${name(c.p)} richtet sich auf – „dann gebe ich im Sommer nochmal alles“.`, tone: 'good', startMorale: 5, dev: 1.06 }) },
      { id: 'mentor', label: 'Kümmere dich um die Jungen', hint: 'gut für Mentoren und Teamplayer, Divas fühlen sich abgeschoben',
        resolve: (c) => (c.trait('diva')
          ? { text: `${name(c.p)} fühlt sich aufs Abstellgleis geschoben.`, tone: 'bad', startMorale: -5 }
          : { text: `${name(c.p)} übernimmt gern die Patenschaft für die Talente.`, tone: 'good', startMorale: 2 + 3 * (c.trait('mentor') + c.trait('teamplayer')) }) },
      { id: 'smaller', label: 'Deine Rolle wird kleiner', hint: 'ehrlich – trifft ihn je nach Charakter',
        resolve: (c) => (c.pro > 0.7
          ? { text: `${name(c.p)} nimmt es professionell: „Ich helfe, wo ich kann.“`, tone: 'neutral', startMorale: -2 }
          : { text: `${name(c.p)} ist enttäuscht – das hatte er sich anders vorgestellt.`, tone: 'bad', startMorale: -6 * diva(c), dev: 0.95 }) },
    ],
  },
  {
    id: 'icetime', title: 'Ich will mehr spielen',
    say: (c) => (c.p.position === 'G'
      ? `„${c.s.gp} Spiele sind zu wenig für mich. Ich will die Nummer 1 sein.“`
      : `„${fmt1(c.s.toi)} Minuten pro Spiel – das ist nicht, was mir versprochen wurde.“`),
    fallback: 'earn',
    answers: [
      { id: 'promise', label: 'Versprochen: Du bekommst deine Rolle', hint: 'Moral ++, Versprechen im Vertrag – Bruch kostet später Moral und Glaubwürdigkeit',
        resolve: (c) => ({ text: `${name(c.p)} nimmt dich beim Wort: ${PROMISE_TEXT[promiseFor(c.p)]}.`, tone: 'good', startMorale: 8, effects: [{ kind: 'promise', type: promiseFor(c.p) }] }) },
      { id: 'earn', label: 'Zeig es im Sommer – dann spielst du mehr', hint: 'Sommerentwicklung ↑ bei Profis, sonst Frust',
        resolve: (c) => (c.roll('earn') < 0.3 + c.pro * 0.6
          ? { text: `${name(c.p)} nimmt die Herausforderung an und hängt sich in den Sommer rein.`, tone: 'good', startMorale: 2, dev: 1.12 }
          : { text: `${name(c.p)} hört nur „schon wieder warten“.`, tone: 'mixed', startMorale: -3 * diva(c), dev: 1.02 }) },
      { id: 'role', label: 'Deine Rolle bleibt, wie sie ist', hint: 'klar, aber Moral –',
        resolve: (c) => ({ text: c.roll('role') < 0.35 ? `${name(c.p)} verlässt wortlos den Raum. Sein Berater meldet sich.` : `${name(c.p)} akzeptiert es zähneknirschend.`, tone: 'bad', startMorale: -5 * diva(c) }) },
      release,
    ],
  },
  {
    id: 'raise', title: 'Ich will mehr verdienen',
    say: (c) => `„${c.s.points} Punkte in ${c.s.gp} Spielen. Ich finde, das sollte sich auch auf dem Konto zeigen.“`,
    fallback: 'bonus',
    answers: [
      { id: 'raise', label: 'Gehaltserhöhung um 15 %', hint: 'Moral ++, kostet ab sofort',
        resolve: (c) => ({ text: `${name(c.p)} strahlt: „Ihr werdet es nicht bereuen.“`, tone: 'good', startMorale: 8, effects: [{ kind: 'raise', pct: 0.15 }] }) },
      { id: 'bonus', label: 'Höhere Punkteprämie statt Gehalt', hint: 'Moral +, kostet nur bei Leistung',
        resolve: (c) => ({ text: `${name(c.p)} ist einverstanden – „dann treffe ich eben noch öfter“.`, tone: 'good', startMorale: 4, effects: [{ kind: 'bonus', perPoint: 500 }] }) },
      { id: 'proveit', label: 'Bestätige die Saison erst', hint: 'spart Geld; Profis nutzen den Ansporn',
        resolve: (c) => (c.roll('prove') < c.pro
          ? { text: `${name(c.p)} will es euch beweisen.`, tone: 'mixed', startMorale: -2, dev: 1.06 }
          : { text: `${name(c.p)} fühlt sich nicht wertgeschätzt.`, tone: 'bad', startMorale: -5 * diva(c) }) },
    ],
  },
  {
    id: 'slump', title: 'Eine schwache Saison',
    say: (c) => `„Ich weiß, das war nicht mein Jahr${c.p.position !== 'G' ? ` – ${c.s.points} Punkte in ${c.s.gp} Spielen` : ''}.“`,
    fallback: 'back',
    answers: [
      { id: 'demand', label: 'Klare Ansage: Der Sommer entscheidet', hint: 'Profis legen zu, andere machen zu',
        resolve: (c) => (c.roll('demand') < 0.35 + c.pro * 0.5
          ? { text: `Die Ansage sitzt: ${name(c.p)} trainiert im Sommer wie besessen.`, tone: 'good', startMorale: -1, dev: 1.15 }
          : { text: `${name(c.p)} fühlt sich unter Druck gesetzt – das hilft nicht.`, tone: 'bad', startMorale: -5, dev: 0.95 }) },
      { id: 'back', label: 'Wir stehen hinter dir', hint: 'Moral +',
        resolve: (c) => ({ text: `${name(c.p)} ist erleichtert und geht mit gutem Gefühl in den Urlaub.`, tone: 'good', startMorale: 5 }) },
      { id: 'plan', label: 'Individueller Sommerplan mit dem Athletiktrainer', hint: 'kostet 6 T€, Sommerentwicklung ↑',
        resolve: (c) => ({ text: `${name(c.p)} bekommt einen eigenen Plan – mit Video-Check alle zwei Wochen.`, tone: 'good', startMorale: 1, dev: 1.08 + c.roll('plan') * 0.06, effects: [{ kind: 'money', amount: 6000 }] }) },
    ],
  },
  {
    id: 'unhappy', title: 'Ich bin unzufrieden',
    say: () => '„Ehrlich gesagt: Ich fühle mich hier gerade nicht wohl.“',
    fallback: 'listen',
    answers: [
      { id: 'listen', label: 'Erzähl – was ist los?', hint: 'oft lässt sich viel klären',
        resolve: (c) => (c.roll('listen') < 0.6
          ? { text: `Ein langes Gespräch. ${name(c.p)} geht mit neuem Mut in den Sommer.`, tone: 'good', startMorale: 12 }
          : { text: `${name(c.p)} hat einiges losgeworden – ganz ausgeräumt ist es nicht.`, tone: 'mixed', startMorale: 4 }) },
      { id: 'tough', label: 'Reiß dich zusammen', hint: 'wirkt bei Leitwölfen und Profis, Divas explodieren',
        resolve: (c) => (c.trait('diva')
          ? { text: `${name(c.p)} knallt die Tür. Das wird ein langer Sommer.`, tone: 'bad', startMorale: -8 }
          : c.trait('leader') || c.pro > 0.7
            ? { text: `${name(c.p)} nickt – „du hast recht“.`, tone: 'good', startMorale: 3, dev: 1.04 }
            : { text: `${name(c.p)} zieht sich zurück.`, tone: 'mixed', startMorale: -3 }) },
      release,
    ],
  },
  {
    id: 'talent', title: 'Wie geht es mit mir weiter?',
    say: (c) => `„Ich bin ${c.age} und will mich entwickeln. Was ist euer Plan mit mir?“`,
    fallback: 'responsibility',
    answers: [
      { id: 'responsibility', label: 'Wir planen fest mit dir – mehr Verantwortung', hint: 'Moral +, etwas mehr Entwicklung',
        resolve: (c) => ({ text: `${name(c.p)} ist motiviert bis in die Haarspitzen.`, tone: 'good', startMorale: 6, dev: 1.06 }) },
      { id: 'program', label: 'Extra-Sommerprogramm für dich', hint: 'kostet 5 T€, Sommerentwicklung ↑↑, hart',
        resolve: (c) => ({ text: `${name(c.p)} bekommt Einzeltraining im Sommer – anstrengend, aber es lohnt sich.`, tone: 'good', startMorale: -1, dev: 1.1 + c.roll('program') * 0.08, effects: [{ kind: 'money', amount: 5000 }] }) },
      { id: 'patience', label: 'Geduld – deine Zeit kommt', hint: 'neutral',
        resolve: (c) => ({ text: `${name(c.p)} hatte sich mehr erhofft.`, tone: 'mixed', startMorale: -2 }) },
    ],
  },
  {
    id: 'happy', title: 'Alles gut',
    say: (c) => (c.s.gp ? `„Gute Saison für mich – ${c.p.position === 'G' && c.s.svp ? `${fmt1(c.s.svp * 100)} % gehalten` : `${c.s.points} Punkte`}. Ich fühle mich wohl hier.“` : '„Ich fühle mich wohl hier.“'),
    fallback: 'thanks',
    answers: [
      { id: 'thanks', label: 'Danke – genau so weiter', hint: 'Moral +',
        resolve: (c) => ({ text: `${name(c.p)} geht gut gelaunt in den Urlaub.`, tone: 'good', startMorale: 4 }) },
      { id: 'more', label: 'Ich erwarte noch mehr von dir', hint: 'Profis legen zu, Divas sind beleidigt',
        resolve: (c) => (c.roll('more') < c.pro
          ? { text: `${name(c.p)} nimmt den Ansporn mit in den Sommer.`, tone: 'good', startMorale: 0, dev: 1.06 }
          : { text: `${name(c.p)} versteht nicht, was er falsch gemacht hat.`, tone: 'mixed', startMorale: -3 * diva(c) }) },
      { id: 'short', label: 'Schönen Urlaub!', hint: 'kurz und freundlich',
        resolve: (c) => ({ text: `Kurzer Handschlag, ${name(c.p)} ist weg.`, tone: 'neutral', startMorale: 1 }) },
    ],
  },
];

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
    : gp >= 15 ? (points / gp) / (EXPECTED_PPG[role] * (isD(p) ? 0.6 : 1)) : 1;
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
  return { ...world, offseason: world.offseason ? { ...world.offseason, talks } : world.offseason };
}

/** Kontext + Antworten eines offenen Gesprächs (für die Anzeige) */
export function talkView(world: World, playerId: string): { topic: TalkTopic; ctx: TalkCtx; answers: TalkAnswer[] } | null {
  const t = world.offseason?.talks[playerId];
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
  const t = world.offseason?.talks[playerId];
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
  return { ...w, offseason: { ...w.offseason!, talks: { ...w.offseason!.talks, [playerId]: talk } } };
}

/** Offene Gespräche führt der Co-Trainer (Standardantwort je Thema) */
export function coachTalks(world: World): World {
  let w = world;
  for (const t of Object.values(world.offseason?.talks ?? {})) {
    if (t.answer) continue;
    const topic = topicDef(t.topic);
    if (topic) w = answerTalk(w, t.playerId, topic.fallback, true);
  }
  return w;
}

/** Saisonstart: Moral aus den Gesprächen anwenden */
export function applyTalkMorale(world: World): World {
  const talks = world.offseason?.talks ?? {};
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
export const talkDev = (world: World, playerId: string) => world.offseason?.talks?.[playerId]?.dev ?? 1;

export const talkCounts = (world: World) => {
  const all = Object.values(world.offseason?.talks ?? {});
  return { total: all.length, open: all.filter((t) => !t.answer).length };
};

