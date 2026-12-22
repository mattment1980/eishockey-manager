/**
 * P-12 b3a Taktgeber (R26, Konzept `docs/p12-bauanleitung.md` b3a, Matthias 13.12.2026): Anlässe aus der Lage.
 * Je Quelle (Kabine, Führung) getrennte Raten für gute und schlechte Anlässe, verschoben durch den Lagewert × Umfeld; neutrale in fester Rate.
 * Gedrosselt nur die Fragen an den Manager (ein Popup offen, Abstand `LAGE.POPUP_GAP`); was die Drossel aufhält, passiert trotzdem –
 * der Co-Trainer wählt nach seinem Charakter (Neigung je Antwort), KI-Vereine nach dem Charakter des Cheftrainers.
 * Kabinen-Anlässe sieht der Manager nur, wenn sein Trainer davon weiß (`seesRelation`); sie können durchsickern.
 * Lagewerte kommen als Zahlen aus `club` (Führungslage) und `lineup` (Kabinenstimmung) – Option B. Stellschrauben `LAGE` (config/events.ts).
 */
import type { Club, Fixture, Player, Staff, World } from '@ehm/schema';
import { GRADES_T14, LAGE, gradesOn } from '../config/events.ts';
import { TROUBLE_RELEASE } from '../config/board.ts';
import { addDays, boardCharacter, clubOf, daysBetween, fixturesOfClub, isHuman, mondayOf, squadOf, staffOfClub, updateClub, winStreak, type MatchResult } from '../base/index.ts';
import { wantsOut } from '../market/index.ts';
import type { Trigger } from '../effects/index.ts';
import { cabinMood, hasTrait, seesRelation, troublemakers } from '../team/index.ts';
import { mayReleaseAuto, protectedTop, releasePlayer } from '../club/index.ts';
import { leadershipMood } from '../team/index.ts';
import {
  type EventCtx, type Outcome, type RandomDef, RANDOM_EVENTS, applyEffects, eventCtx, logEvent,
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

/** Topf eines Anlasses: Quelle (Lagewert) oder die schweren Ereignisse (E3.49, unabhängig von der Lage) */
type Pot = RandomDef['source'] | 'severe';

/** Kandidaten eines Topfs (Quelle, Richtung) mit ihren Beteiligten */
function pool(ctx: EventCtx, source: Pot, dir: 'good' | 'bad' | null, taken: Set<string>): Draw[] {
  const out: Draw[] = [];
  for (const def of RANDOM_EVENTS) {
    if (def.trigger || def.only === 'off' || (def.grade === 'severe' ? 'severe' : def.source) !== source || taken.has(def.id)) continue;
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
  const severe = gradesOn() ? (GRADES_T14.SEVERE_PER_MONTH / 2) * WEEK : 0;
  const slots: [Pot, 'good' | 'bad' | null, number][] = [
    ['cabin', 'bad', perWeek('cabin', 'bad', lage)], ['cabin', 'good', perWeek('cabin', 'good', lage)],
    ['lead', 'bad', perWeek('lead', 'bad', lage)], ['lead', 'good', perWeek('lead', 'good', lage)],
    ['neutral', null, LAGE.NEUTRAL * WEEK],
    ['severe', 'bad', severe], ['severe', 'good', severe],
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
  // Darstellung: Feed-Schwall bei „Feed“/„Meldung + Feed“ oder durchgesickert; Meldung außer bei reiner Feed-Darstellung
  const loud = leaked || ((def.display === 'feed' || def.display === 'noteFeed') && seen);
  return logEvent(w, clubId, { date: ctx.date, defId: def.id, title: def.title(c), text, tone: out.tone, ...(loud && { loud: true }), ...(leaked && !def.public && { leaked: true }) }, def.id, {
    ...(how.option && { option: how.option }), subjects: subs.map((p) => p.id), ...(how.popup && { popup: true }), ...(human && !seen && { quiet: true }),
    ...(def.display === 'feed' && !how.popup && { news: false }),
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
  // schwere Ereignisse (E3.49) fragen den Manager auch innerhalb der Drossel
  const may = (d: Draw) => free || (human && !club.events.pending && d.def.grade === 'severe');
  const asked = draws.length ? draws.filter((d) => may(d) && d.def.options.length && !d.def.silent && visible(w, clubId, d.def, d.subs)).sort((a, b) => b.def.priority - a.def.priority)[0] : undefined;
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

// ---------------------------------------------------------------- ausgelöste Anlässe (b3a, b3b)

/** Jubiläumsspiele für den Verein (b3b G4-2) */
const MILESTONES = [100, 250, 500];

/**
 * Ausgelösten Anlass feuern: alle Einträge mit diesem Auslöser, deren Bedingung passt; Beteiligte vom Auslöser (sonst aus dem Eintrag).
 * Pause je Beteiligtem (`cooldown` gilt für dieselbe erste Person), damit ein Auslöser nicht wöchentlich wiederkehrt.
 */
export function fireTrigger(world: World, clubId: string, trigger: Trigger, date: string, given: Player[] = []): World {
  let w = world;
  for (const def of RANDOM_EVENTS) {
    if (def.trigger !== trigger || def.only === 'off') continue;
    const club = clubOf(w, clubId);
    if (!club?.matchplan) return w;
    let ctx = withSubs(lageCtx(w, clubId, date), given);
    const subs = given.length ? given : def.subjects ? def.subjects(ctx) : [];
    if (subs === null) continue;
    ctx = withSubs(ctx, subs);
    if (def.when && !def.when(ctx)) continue;
    const first = subs[0]?.id;
    if (def.cooldown && club.events.done.some((d) => d.id === def.id && daysBetween(d.date, date) < def.cooldown! * 7 && (!first || d.subjects?.[0] === first))) continue;
    const human = isHuman(club);
    if (def.silent) { w = applyAnlass(w, clubId, def, ctx, def.silent(ctx), {}); continue; }
    const lastPopup = [...club.events.done].reverse().find((d) => d.popup)?.date;
    // b4: Geldentscheidungen (`alwaysAsk`) immer beim Manager – ist schon ein Popup offen, kommt der Anlass in der nächsten Woche wieder
    if (human && def.alwaysAsk) {
      if (!club.events.pending) w = updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, pending: { defId: def.id, date, subjects: subs.map((p) => p.id) } } }));
      continue;
    }
    if (human && !club.events.pending && visible(w, clubId, def, subs) && (!lastPopup || daysBetween(lastPopup, date) >= LAGE.POPUP_GAP)) {
      w = updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, pending: { defId: def.id, date, subjects: subs.map((p) => p.id) } } }));
      continue;
    }
    const coach = decider(w, clubId, human);
    const opt = keepSquad(w, clubId, def, ctx, subs, !human && def.aiRule === 'finance' ? financeChoice(def, clubOf(w, clubId)!)
      : (!human && def.aiRule === 'troublemaker' && TROUBLE_RELEASE.ON_WISH && releaseChoice(w, clubId, def, ctx, subs)) || leanChoice(def, coach, ctx.roll(`wahl:${def.id}`)));
    const out = opt.resolve({ ...ctx, pendingOption: { defId: def.id, option: opt.id } });
    w = applyAnlass(w, clubId, def, ctx, out, { option: opt.id, label: opt.label, ...(human && coach && { byCoach: coach }) });
  }
  return w;
}

/**
 * Automatische Wahl (KI, Co-Trainer) löst keinen Vertrag unter der Mindestbesetzung auf: dann die Ausweichoption des Anlasses bzw. die erste
 * Option ohne Auflösung (O-57). Die Wahl des Managers im Popup bleibt frei.
 */
function keepSquad(world: World, clubId: string, def: RandomDef, ctx: EventCtx, subs: Player[], opt: RandomDef['options'][number]): RandomDef['options'][number] {
  const s = subs[0];
  const releases = (o: RandomDef['options'][number]) => o.resolve({ ...ctx, subject: s }).effects.some((e) => e.kind === 'release');
  if (!s || mayReleaseAuto(world, clubId, s) || !releases(opt)) return opt;
  return def.options.find((o) => o.id === def.fallback && !releases(o)) ?? def.options.find((o) => !releases(o)) ?? opt;
}

/** P-12 b7: Ist der Betroffene für den Staff ein Unruhestifter, gibt die KI ihn frei (die Option, die den Vertrag auflöst) */
function releaseChoice(world: World, clubId: string, def: RandomDef, ctx: EventCtx, subs: Player[]) {
  const s = subs[0];
  if (!s || protectedTop(world, clubId).has(s.id) || !troublemakers(world, clubId).some((x) => x.p.id === s.id)) return null;
  return def.options.find((o) => o.resolve({ ...ctx, subject: s }).effects.some((e) => e.kind === 'release')) ?? null;
}

/**
 * b4 (Matthias 13.12.2026): KI-Vereine entscheiden Geldfragen nach der Vereinsführung – Finanzlage gibt den Rahmen (Eskalationsstufe ab 2:
 * ablehnen; Stufe 1 oder Hochrechnung unter der Untergrenze des Korridors: Gegenangebot; sonst zahlen), der Charakter des Vorstands
 * verschiebt um eine Stufe (risikofreudig großzügiger, vorsichtig sparsamer).
 */
function financeChoice(def: RandomDef, club: Club): RandomDef['options'][number] {
  const order = ['ablehnen', 'gegenangebot', 'zahlen'];
  const L = club.lead;
  let i = !L ? 2 : L.stage >= 2 ? 0 : L.stage === 1 || L.planEnd < L.lower ? 1 : 2;
  const risk = boardCharacter(club).risk;
  i = Math.max(0, Math.min(2, i + (risk === 'bold' ? 1 : risk === 'careful' ? -1 : 0)));
  return def.options.find((o) => o.id === order[i]) ?? def.options.find((o) => o.id === def.fallback) ?? def.options[0];
}

const byIds = (world: World, ids: string[]) => ids.map((id) => world.players.find((p) => p.id === id)).filter((p): p is Player => !!p);

/** Wöchentliche Auslöser eines Vereins: Abgang/Wiedersehen bester Freunde, Geburtstag, Weihnachten, Wechselwunsch, Jubiläum, große Spiele */
export function weekTriggers(world: World, clubId: string, date: string): World {
  let w = world;
  const club = clubOf(w, clubId)!;
  const now = squadOf(w, clubId).map((p) => p.id);
  const before = new Set(club.events.squad);
  if (before.size) {
    const nowSet = new Set(now);
    // bester Freund geht (Zurückbleibender zuerst) bzw. kommt zurück
    for (const id of before) if (!nowSet.has(id)) {
      const gone = w.players.find((p) => p.id === id);
      const stay = gone?.bestFriend && nowSet.has(gone.bestFriend) ? byIds(w, [gone.bestFriend]) : [];
      if (gone && stay.length) w = fireTrigger(w, clubId, 'friendLeft', date, [stay[0], gone]);
    }
    for (const id of now) if (!before.has(id)) {
      const come = w.players.find((p) => p.id === id);
      if (come?.bestFriend && nowSet.has(come.bestFriend)) w = fireTrigger(w, clubId, 'reunion', date, [come, ...byIds(w, [come.bestFriend])]);
    }
  }
  w = updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, squad: now } }));
  const start = mondayOf(date), end = addDays(start, 6);
  const md = (d: string) => d.slice(5);
  const inWeek = (mmdd: string) => (md(start) <= md(end) ? mmdd >= md(start) && mmdd <= md(end) : mmdd >= md(start) || mmdd <= md(end));
  for (const p of squadOf(w, clubId)) {
    if (inWeek(md(p.birthDate))) w = fireTrigger(w, clubId, 'birthday', date, [p]);
    if (wantsOut(p, clubId)) w = fireTrigger(w, clubId, 'transferWish', date, [p]);
    const games = p.career.filter((s) => (s.regular?.clubId ?? s.post?.clubId) === clubId).reduce((s, x) => s + (x.regular?.gp ?? 0) + (x.post?.gp ?? 0), 0);
    const last = p.career[p.career.length - 1];
    const lastGp = last && (last.regular?.clubId ?? last.post?.clubId) === clubId ? (last.regular?.gp ?? 0) + (last.post?.gp ?? 0) : 0;
    if (MILESTONES.some((m) => games >= m && games - lastGp < m)) w = fireTrigger(w, clubId, 'milestone', date, [p]);
  }
  if (inWeek('12-20')) w = fireTrigger(w, clubId, 'christmas', date);
  const week = fixturesOfClub(w, clubId).filter((f) => !f.result && f.date >= start && f.date <= end);
  if (week.some((f) => f.stage !== 'regular')) {
    w = fireTrigger(w, clubId, 'bigGame', date);
    // b4: Prämie des Mannschaftsrats zu Playoff-Beginn (einmal je Saison)
    if (clubOf(w, clubId)!.events.playoffBonus?.season !== w.season) w = fireTrigger(w, clubId, 'playoffStart', date);
  }
  const rivals = new Set(clubOf(w, clubId)!.rivals);
  if (week.some((f) => rivals.has(f.home === clubId ? f.away : f.home))) w = fireTrigger(w, clubId, 'derby', date);
  return w;
}

/** Auslöser nach den Spielen eines Tages: Heimniederlage, hohe Niederlage, Shootout-Sieg, Playoff-Held */
export function gameTriggers(world: World, games: { fixture: Fixture; result: MatchResult }[], date: string): World {
  let w = world;
  for (const { fixture, result } of games) for (const side of [0, 1] as const) {
    const clubId = side === 0 ? fixture.home : fixture.away;
    if (!clubOf(w, clubId)?.matchplan) continue;
    const gf = result.score[side], ga = result.score[1 - side];
    if (gf < ga && side === 0) w = fireTrigger(w, clubId, 'homeLoss', date);
    if (ga - gf >= 4) w = fireTrigger(w, clubId, 'highLoss', date);
    if (gf > ga && result.decidedIn === 'SO') {
      const last = result.shootout?.attempts.filter((s) => s.team === side && s.scored).pop();
      if (last) w = fireTrigger(w, clubId, 'shootoutWin', date, byIds(w, [last.shooterId]));
    }
    if (gf > ga && fixture.stage !== 'regular') {
      const star = fixture.result?.stars?.[0]?.p;
      const mine = star ? byIds(w, [star]).filter((p) => squadOf(w, clubId).some((q) => q.id === p.id)) : [];
      if (mine.length) w = fireTrigger(w, clubId, 'playoffHero', date, mine);
    }
  }
  return w;
}
