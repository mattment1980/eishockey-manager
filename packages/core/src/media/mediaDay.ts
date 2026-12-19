import { traitCount } from '../people/index.ts';
import { INPUT_MSG, type Refused, refuseInput } from '../base/index.ts';
import { EVENT_TRAITS } from '../config/events.ts';
import type { World, Player, Club, ClubSummer } from '@ehm/schema';
import { staffOfClub, summerOf, setSummer } from '../base/index.ts';
import { applyEffects, eventCtx, type Effect } from '../effects/index.ts';
import { overall } from '../base/index.ts';
import { creditSponsorTermin } from '../marketing/index.ts';
import { hash01 } from '../base/index.ts';
import { GOAL_TEXT } from '../board/index.ts';
import { updateClub, clubOf, squadOf } from '../base/index.ts';

/**
 * Medientag (Sommerpause, Phase Saisonwechsel & Trainingsauftakt): Pressekonferenz mit drei Fragen,
 * Trikotvorstellung mit dem Hauptsponsor. Dauerkarten stehen in `stadium.ts`.
 * Antworten wirken sofort (Fans, Sponsoren, Vorstand, Moral, Geld) – die Frage nach dem Ziel setzt
 * zusätzlich das öffentliche Ziel (`Club.ambition`): Kampfansage hebt Stimmung und Dauerkarten,
 * wird aber bei Verfehlen in der Saisonbilanz teurer.
 */

export interface PressCtx { world: World; club: Club; star: Player | null; rival: Club | null; roll: (k: string) => number }
export interface PressResult { text: string; tone: 'good' | 'mixed' | 'bad' | 'neutral'; effects: Effect[]; ambition?: number }
export interface PressAnswer { id: string; label: string; hint: string; resolve: (c: PressCtx) => PressResult }
export interface PressQuestion { id: string; who: string; ask: (c: PressCtx) => string; answers: PressAnswer[]; fallback: string; hidden?: (c: PressCtx) => boolean }

export const PRESS: PressQuestion[] = [
  {
    id: 'goal', who: 'Lokalzeitung',
    ask: (c) => `„Was ist Ihr Ziel für die neue Saison? Der Vorstand spricht von ${GOAL_TEXT[(c.club.seasonGoal ?? 'survival') as keyof typeof GOAL_TEXT]}.“`,
    fallback: 'board',
    answers: [
      { id: 'low', label: 'Tiefstapeln: „Erst einmal ankommen“', hint: 'wenig Druck, aber weniger Euphorie und Dauerkarten',
        resolve: () => ({ text: 'Die Schlagzeile am nächsten Tag: „Trainer bremst Erwartungen“. Die Fans hatten sich mehr erhofft.', tone: 'mixed', effects: [{ kind: 'fans', amount: -2 }], ambition: -1 }) },
      { id: 'board', label: 'Das Ziel des Vorstands', hint: 'klar und ehrlich, neutral',
        resolve: () => ({ text: 'Sachlich, klar – die Zeitung schreibt von einem „Manager mit Plan“.', tone: 'neutral', effects: [{ kind: 'board', amount: 1 }], ambition: 0 }) },
      { id: 'high', label: 'Kampfansage: „Wir wollen mehr“', hint: 'Fans und Dauerkarten ↑ – verfehlt kostet es später Stimmung und Vertrauen',
        resolve: () => ({ text: '„Wir wollen mehr!“ – die Fankurve teilt das Video tausendfach. Jetzt muss geliefert werden.', tone: 'good', effects: [{ kind: 'fans', amount: 5 }], ambition: 1 }) },
    ],
  },
  {
    id: 'star', who: 'Sportportal',
    hidden: (c) => !c.star,
    ask: (c) => `„Hängt alles an ${c.star!.firstName} ${c.star!.lastName}?“`,
    fallback: 'team',
    answers: [
      { id: 'praise', label: 'Lob: „Er ist unser Schlüsselspieler“', hint: 'Moral des Stars ↑, Egoisten werden größer, Teamplayer sehen es gelassen',
        resolve: (c) => ({ text: `${c.star!.firstName} ${c.star!.lastName} liest es gern – die Kabine sieht es gelassen.`, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 5 }, { kind: 'morale', target: 'others', amount: -0.5, traits: { egoist: -1.5, teamplayer: 0.5 } }] }) },
      { id: 'team', label: 'Teamgedanke: „Bei uns gewinnt die Mannschaft“', hint: 'Mannschaft ↑',
        resolve: () => ({ text: 'Die Mannschaft nimmt die Botschaft mit ins Training.', tone: 'good', effects: [{ kind: 'morale', target: 'team', amount: 1, traits: { teamplayer: 1 } }] }) },
      { id: 'critic', label: 'Fordernd: „Er muss noch zulegen“', hint: 'Profis nehmen es als Ansporn, Divas nicht',
        resolve: (c) => (c.star!.psyche.professionalism > 130
          ? { text: `${c.star!.firstName} ${c.star!.lastName} lächelt die Kritik weg und bleibt nach dem Training länger auf dem Eis.`, tone: 'good', effects: [{ kind: 'morale', target: 'subject', amount: 1 }, { kind: 'form', target: 'subject', amount: 4 }] }
          : { text: `${c.star!.firstName} ${c.star!.lastName} ist sauer über die öffentliche Kritik.`, tone: 'bad', effects: [{ kind: 'morale', target: 'subject', amount: -5 }] }) },
    ],
  },
  {
    id: 'rival', who: 'Fanradio',
    hidden: (c) => !c.rival,
    ask: (c) => `„Und das Derby gegen ${c.rival!.name}? Die Fans warten schon den ganzen Sommer darauf.“`,
    fallback: 'respect',
    answers: [
      { id: 'fight', label: 'Kampfansage an den Rivalen', hint: 'Fans ↑↑, Sponsoren sehen es kritisch',
        resolve: () => ({ text: 'Das Zitat hängt am nächsten Tag in der Kabine des Rivalen. Die Kurve feiert dich.', tone: 'good', effects: [{ kind: 'fans', amount: 4 }, { kind: 'sponsors', amount: -1 }] }) },
      { id: 'respect', label: 'Respekt vor dem Gegner', hint: 'Sponsoren ↑, Fans neutral',
        resolve: () => ({ text: 'Souverän und respektvoll – die Sponsoren mögen solche Töne.', tone: 'neutral', effects: [{ kind: 'sponsors', amount: 2 }] }) },
      { id: 'joke', label: 'Ein Witz über den Rivalen', hint: 'kann zünden – oder peinlich werden',
        resolve: (c) => (c.roll('witz') < 0.55
          ? { text: 'Der Saal lacht, das Video geht viral. Die Fans lieben es.', tone: 'good', effects: [{ kind: 'fans', amount: 5 }] }
          : { text: 'Der Witz zündet nicht. Peinliche Stille, die Zeitung spottet.', tone: 'bad', effects: [{ kind: 'fans', amount: -2 }, { kind: 'board', amount: -1 }] }) },
    ],
  },
];

export interface JerseyDesign { id: string; label: string; hint: string; sale: number; fans: number; profileBonus?: Club['profile'] }
export const JERSEYS: JerseyDesign[] = [
  { id: 'classic', label: 'Klassisch in den Vereinsfarben', hint: 'sicher, solide Verkäufe', sale: 1, fans: 1 },
  { id: 'modern', label: 'Modern und auffällig', hint: 'polarisiert: Verkaufsrenner oder Ladenhüter', sale: 1.15, fans: 0 },
  { id: 'retro', label: 'Retro-Design aus den Gründerjahren', hint: 'Traditionsvereine lieben es', sale: 1.05, fans: 2, profileBonus: 'tradition' },
];

function pressCtx(world: World, clubId: string): PressCtx {
  const club = clubOf(world, clubId)!;
  const star = squadOf(world, clubId).sort((a, b) => overall(b) - overall(a))[0] ?? null;
  const rival = club.rivals[0] ? world.clubs.find((c) => c.id === club.rivals[0]) ?? null : null;
  return { world, club, star, rival, roll: (k) => hash01(`presse:${world.season}:${clubId}:${k}`) };
}

export function pressQuestions(world: World, clubId: string): { q: PressQuestion; ctx: PressCtx }[] {
  const ctx = pressCtx(world, clubId);
  return PRESS.filter((q) => !q.hidden?.(ctx)).map((q) => ({ q, ctx }));
}

const updMedia = (world: World, clubId: string, f: (m: ClubSummer['media']) => ClubSummer['media']): World =>
  world.offseason ? setSummer(world, clubId, (s) => ({ ...s, media: f(s.media) })) : world;

export function answerPress(world: World, clubId: string, qId: string, answerId: string): World;
export function answerPress(world: World, clubId: string, qId: string, answerId: string): World | Refused {
  if (!world.offseason || summerOf(world, clubId).media.press[qId]) return world;
  const item = pressQuestions(world, clubId).find((x) => x.q.id === qId);
  if (!item || !item.q.answers.some((a) => a.id === answerId)) return refuseInput(world, INPUT_MSG.unknown);
  const ans = item.q.answers.find((a) => a.id === answerId) ?? item.q.answers.find((a) => a.id === item.q.fallback)!;
  const res = ans.resolve(item.ctx);
  // P-12 Medienliebling im Kader: positive Fan-Wirkung des Pressetermins stärker
  const media = 1 + traitCount(world, clubId, 'medienliebling') * EVENT_TRAITS.medienliebling.MEDIA;
  // P-12 Pressefuchs als Cheftrainer: negative Fan-Folgen gedämpft
  const fox = staffOfClub(world, clubId).some((s) => s.role === 'headCoach' && s.traits.some((t) => t.id === 'pressefuchs' && t.strength >= 50));
  const effects = res.effects.map((e) => (e.kind === 'fans' && e.amount > 0 ? { ...e, amount: e.amount * media }
    : e.kind === 'fans' && e.amount < 0 && fox ? { ...e, amount: e.amount * EVENT_TRAITS.pressefuchs.DAMP } : e));
  let w = applyEffects(world, clubId, effects, eventCtx(world, clubId, world.date, { subject: item.ctx.star ?? undefined }));
  if (res.ambition !== undefined) w = updateClub(w, clubId, (c) => ({ ...c, ambition: res.ambition! }));
  return updMedia(w, clubId, (m) => ({ ...m, press: { ...m.press, [qId]: { answer: ans.id, outcome: res.text, tone: res.tone } } }));
}

/** Trikotvorstellung: Verkauf zum Saisonstart, Fans, Pflichttermin des Hauptsponsors */
export function presentJersey(world: World, clubId: string, designId: string): World;
export function presentJersey(world: World, clubId: string, designId: string): World | Refused {
  if (!world.offseason || summerOf(world, clubId).media.jersey) return world;
  if (!JERSEYS.some((x) => x.id === designId)) return refuseInput(world);
  const d = JERSEYS.find((x) => x.id === designId) ?? JERSEYS[0];
  const club = clubOf(world, clubId)!;
  const roll = hash01(`trikot:${world.season}:${clubId}`);
  const flop = d.id === 'modern' && roll < 0.35;
  const factor = flop ? 0.7 : d.sale * (0.85 + roll * 0.3) * (d.profileBonus === club.profile ? 1.2 : 1);
  const sale = Math.round((club.fanBase * 500 * factor * (0.8 + club.mood.fans / 250) * (1 + traitCount(world, clubId, 'medienliebling') * EVENT_TRAITS.medienliebling.MEDIA)) / 100) * 100;
  const fans = d.fans + (d.profileBonus === club.profile ? 2 : 0) - (flop ? 2 : 0);
  let w = applyEffects(world, clubId, [{ kind: 'money', amount: sale, cat: 'merch' }, { kind: 'fans', amount: fans }, { kind: 'sponsors', amount: 2 }], eventCtx(world, clubId, world.date));
  w = creditSponsorTermin(w, clubId);
  const text = flop
    ? `Das neue Trikot polarisiert – in den Foren hagelt es Kritik, im Fanshop bleiben Kisten liegen (${Math.round(sale / 1000)} T€).`
    : `Großer Auftritt mit dem Hauptsponsor – das neue Trikot verkauft sich in der ersten Woche für ${Math.round(sale / 1000)} T€.`;
  return updMedia(w, clubId, (m) => ({ ...m, jersey: { answer: d.id, outcome: text, tone: flop ? 'bad' : 'good' } }));
}

/** Offene Fragen und Trikot übernimmt die Pressestelle (Standardantworten) */
export function mediaDefaults(world: World, clubId: string): World {
  let w = world;
  for (const { q } of pressQuestions(w, clubId)) if (!summerOf(w, clubId).media.press[q.id]) w = answerPress(w, clubId, q.id, q.fallback);
  if (!summerOf(w, clubId).media.jersey) w = presentJersey(w, clubId, 'classic');
  return w;
}
