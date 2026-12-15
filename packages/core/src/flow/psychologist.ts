/**
 * P-12 b5a Psychologe (Matthias 14.12.2026): Frühwarnung und Rat. Er hebt Moral und Kabine nicht selbst – er hilft, die Lage zu lesen.
 * Rat: bewertet die Maßnahmen unter „Kabine“ mit denselben Größen, nach denen sie wirken (Kabine, Lager, Moral, Fitness, Bindung,
 * Serien, Grundeigenschaften), und empfiehlt die beste – Treffer nach seiner Qualität (`EVT.PSY.ADVICE_*`), sonst die zweit- oder drittbeste.
 * In einer kaputten Kabine (`EVT.BROKEN`) verweist er auf strukturelle Eingriffe. Ohne Psychologen rät schwächer der Co-Trainer (b7); die Frühwarnung gibt dann
 * der Co-Trainer, aber erst spät (`EVT.PSY.WARN_COACH`).
 */
import type { Player, Staff, World } from '@ehm/schema';
import { EVT } from '../config/events.ts';
import { MORALE } from '../config/chemistry.ts';
import { addNews, clubOf, daysBetween, freshOf, hash01, isHuman, mondayOf, myNews, squadOf, staffOfClub, toDisplay, updateClub, winStreak } from '../base/index.ts';
import { cabinCamps, cabinMood, cabinPairs, expectedIce, friendCounts } from '../team/index.ts';
import { eventCtx, terminBlocked, terminDef } from '../effects/index.ts';

export const psychologistOf = (world: World, clubId: string): Staff | undefined => staffOfClub(world, clubId).find((s) => s.role === 'psychologist');
const quality = (s: Staff) => toDisplay(s.ratings.motivation) / 20;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const nm = (p: Player) => `${p.firstName} ${p.lastName}`;

/** Einschätzung je Maßnahme: Nutzen (höher = besser) und Begründung */
/** Empfehlung: Maßnahme (Termin-Kennung bzw. 'struktur'), Variante und betroffener Spieler, dazu der Satz des Psychologen */
export interface Advice { id: string; score: number; text: string; option?: string; subject?: string }

function assess(world: World, clubId: string, date: string): Advice[] {
  const roster = squadOf(world, clubId);
  const pairs = cabinPairs(world, clubId);
  const cabin = cabinMood(world, clubId, pairs);
  const camps = cabinCamps(world, clubId, pairs);
  const ctx = eventCtx(world, clubId, date);
  const can = (id: string) => { const d = terminDef(id); return !!d && !terminBlocked(d, ctx); };
  const morale = avg(roster.map((p) => p.condition.morale)), fit = avg(roster.map((p) => freshOf(p.condition)));
  const newcomers = roster.filter((p) => p.bond && daysBetween(p.bond.since, date) < 365).length / Math.max(1, roster.length);
  const nervous = roster.filter((p) => p.psyche.composure < 90).length / Math.max(1, roster.length);
  const lazy = roster.filter((p) => p.psyche.ambition < 90).length / Math.max(1, roster.length);
  const streakW = winStreak(world, clubId), streakL = ctx.losingStreak;
  const out: Advice[] = [];
  if (cabin < EVT.BROKEN) out.push({ id: 'struktur', score: 100, text: 'Mit Feiern ist es nicht mehr getan. Hier helfen nur noch klare Schnitte: suspendieren, abgeben – oder ein neuer Trainer.' });
  if (camps && can('teamEvent')) out.push({ id: 'teamEvent', score: 55 + camps[0].members.length + camps[1].members.length, text: 'Die Kabine zerfällt in zwei Lager. Ein gemeinsames Team-Event würde sie zusammenbringen.' });
  if (!camps && cabin > EVT.BROKEN && cabin < 15 && can('teamabendP12')) out.push({ id: 'teamabendP12', score: 35 - cabin / 2, text: 'Die Stimmung ist etwas angespannt. Ein Teamabend würde gut tun.' });
  if (can('familienausflug')) out.push({ id: 'familienausflug', score: newcomers * 90, text: 'Viele sind noch nicht richtig angekommen. Ein Familienausflug mit Partnern und Kindern würde helfen, dass sie sich hier zu Hause fühlen.' });
  if (can('wellness')) out.push({ id: 'wellness', score: (90 - fit) * 2, text: 'Die Mannschaft wirkt platt. Ein paar Tage Erholung wären jetzt wichtiger als alles andere.' });
  if (morale < 50 && cabin > EVT.BROKEN && can('motivationscoach')) out.push({ id: 'motivationscoach', score: (55 - morale) * 2, text: 'Die Köpfe hängen. Jetzt wäre der Moment für einen Motivationscoach – noch ist es nicht zu spät.' });
  if (can('besprechung')) {
    if (streakL >= 3) out.push({ id: 'besprechung', option: nervous > 0.4 ? 'aufbauend' : 'fordernd', score: 30 + nervous * 40, text: nervous > 0.4 ? 'Nach den Niederlagen sind viele verunsichert. Eine aufbauende Ansprache wäre richtig – keine Abrechnung.' : 'Die Mannschaft verträgt nach den Niederlagen auch klare Worte.' });
    if (streakW >= 4) out.push({ id: 'besprechung', option: 'fordernd', score: 20 + lazy * 60, text: 'Es läuft – vielleicht zu gut. Einige werden bequem. Eine fordernde Ansprache würde sie wachrütteln.' });
  }
  // Einzelgespräch mit dem Spieler, dem es am schlechtesten geht – und welche Absicht passt
  const low = [...roster].sort((a, b) => a.condition.morale - b.condition.morale)[0];
  if (low && can('gespraech')) {
    const short = low.iceAvg !== null && low.iceAvg < expectedIce(low) - MORALE.TOI_GRACE;
    const enemies = pairs.some((x) => (x.a.id === low.id || x.b.id === low.id) && x.value < -40);
    const intent = short ? 'rolle' : enemies && low.psyche.agreeableness >= 100 ? 'konflikt' : low.psyche.composure < 100 ? 'aufbauen' : 'fordern';
    const how = { rolle: 'die Rolle klären', konflikt: 'den Konflikt mit einem Mitspieler ansprechen', aufbauen: 'ihn aufbauen', fordern: 'ihn fordern' }[intent];
    out.push({ id: 'gespraech', option: intent, subject: low.id, score: (55 - low.condition.morale) * 1.5, text: `${nm(low)} geht es nicht gut. Ein Einzelgespräch würde helfen – ich würde ${how}.` });
  }
  const lonely = friendCounts(pairs);
  const alone = roster.find((p) => (lonely.get(p.id) ?? 0) === 0 && p.psyche.sociability < 100);
  if (alone && can('gespraech')) out.push({ id: 'gespraech', option: 'aufbauen', subject: alone.id, score: 20, text: `${nm(alone)} ist in der Mannschaft nicht angekommen. Sprich mit ihm – oder gib ihm einen Mentor an die Seite.` });
  return out.sort((a, b) => b.score - a.score);
}

/** Wer rät (P-12 b7, Matthias 14.12.2026): der Psychologe, sonst schwächer der Co-Trainer (`EVT.PSY.COACH_Q` × seine Qualität) – für alle gleich */
export function adviserOf(world: World, clubId: string): { staff: Staff; q: number; psychologist: boolean } | null {
  const psy = psychologistOf(world, clubId);
  if (psy) return { staff: psy, q: quality(psy), psychologist: true };
  const co = staffOfClub(world, clubId).find((s) => s.role === 'assistantCoach');
  return co ? { staff: co, q: EVT.PSY.COACH_Q * quality(co), psychologist: false } : null;
}

/** Rat des eigenen Psychologen bzw. Co-Trainers (null: keiner da oder nichts zu tun) – Treffer nach seiner Qualität, sonst die zweit- oder drittbeste Maßnahme.
 *  Eine Quelle für den Manager (Meldung) und die KI (sie bucht, was er rät; P-12 b7). */
export function psychAdvice(world: World, clubId: string, date: string): Advice | null {
  const who = adviserOf(world, clubId);
  if (!who) return null;
  const list = assess(world, clubId, date);
  if (!list.length) return null;
  const q = EVT.PSY.ADVICE_MIN + (EVT.PSY.ADVICE_MAX - EVT.PSY.ADVICE_MIN) * who.q;
  return hash01(`${clubId}:${date}:rat`) < q ? list[0] : list[Math.min(list.length - 1, 1 + Math.floor(hash01(`${clubId}:${date}:rat2`) * 2))];
}

/** Den Psychologen um Rat fragen (einmal pro Woche): Meldung mit seiner Empfehlung */
export function askPsychologist(world: World, clubId: string): World {
  const club = clubOf(world, clubId);
  const who = adviserOf(world, clubId);
  if (!club || !who) return world;
  const date = world.date, week = mondayOf(date);
  if (club.events.done.some((d) => d.id === 'psyRat' && d.date >= week)) return world;
  const pick = psychAdvice(world, clubId, date);
  const text = pick ? pick.text : 'Im Moment sehe ich keinen Handlungsbedarf. Die Mannschaft ist in sich ruhig.';
  const w = updateClub(world, clubId, (c) => ({ ...c, events: { ...c.events, done: [...c.events.done, { id: 'psyRat', date }].slice(-200) } }));
  return addNews(w, myNews(date, `${who.psychologist ? 'Psychologe' : 'Co-Trainer'} ${who.staff.firstName} ${who.staff.lastName}: „${text}“`, 'event'));
}

/** Frühwarnung (wöchentlich, nur Manager-Vereine): Psychologe früh, sonst Co-Trainer spät */
export function earlyWarning(world: World, clubId: string, date: string): World {
  const club = clubOf(world, clubId);
  if (!club || !isHuman(club)) return world;
  if (club.events.done.some((d) => d.id === 'psyWarnung' && daysBetween(d.date, date) < EVT.PSY.WARN_WEEKS * 7)) return world;
  const psy = psychologistOf(world, clubId);
  const cabin = cabinMood(world, clubId);
  const limit = psy ? EVT.PSY.WARN_PSY + EVT.PSY.WARN_Q * quality(psy) : EVT.PSY.WARN_COACH;
  if (cabin >= limit) return world;
  const who = psy ? `Psychologe ${psy.firstName} ${psy.lastName}` : 'Der Co-Trainer';
  const w = updateClub(world, clubId, (c) => ({ ...c, events: { ...c.events, done: [...c.events.done, { id: 'psyWarnung', date }].slice(-200) } }));
  return addNews(w, myNews(date, `${who}: „Die Stimmung droht zu kippen. Wir sollten handeln.“`, 'calm.warning'));
}
