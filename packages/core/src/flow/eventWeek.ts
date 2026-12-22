import { COND } from '../config/condition.ts';
import { traitCount } from '../people/index.ts';
import { EVENT_TRAITS } from '../config/events.ts';
import { fanMoodShift } from '../business/index.ts';
import type { World, Club, Player, Fixture } from '@ehm/schema';
import { vipMood } from '../base/index.ts';
import { freshOf, withFresh } from '../base/index.ts';
import type { MatchResult } from '../base/index.ts';
import { daysBetween } from '../base/index.ts';
import { mondayOf } from '../base/index.ts';
import { creditSponsorTermin } from '../marketing/index.ts';
import { clamp, compOf } from '../base/index.ts';
import { isHuman } from '../base/index.ts';
import { openSponsorTermine } from '../marketing/index.ts';
import { EVT, FANS_T14, fansT14On } from '../config/events.ts';
import { COACH_FIRE } from '../config/board.ts';
import { PLAN } from '../config/economy.ts';
import { regularTableOf } from '../competition/index.ts';
import { updateClub, clubOf, playClubId, squadOf, playerIndex } from '../base/index.ts';
import { homeWinChance } from '../lineup/index.ts';
import { type EventCtx, type RandomDef, RANDOM_EVENTS, terminDef, randomDef, eventCtx, terminBlocked, applyEffects, logEvent } from '../effects/index.ts';
import { r1, p12On } from '../base/index.ts';
import { applyAnlass, lageCtx, leanChoice, rollLage, weekTriggers } from './lageEvents.ts';
import { adviserOf, earlyWarning, psychAdvice } from './psychologist.ts';
import { calmOf, logCalm } from '../team/index.ts';
import { fundCost, teamFundLeft } from '../lead/index.ts';
import { moneyScale } from '../base/index.ts';
import { newCoachWeek } from './personnel.ts';
import { closePress } from './press.ts';
import { checkPledges } from '../effects/index.ts';
import { staffOfClub } from '../base/index.ts';

/**
 * Wochenablauf der Events: Termine der Woche auswerten, Zufallsereignis würfeln, offene Entscheidungen auflösen
 * (Standardantwort des Co-Trainers bei „Schnell weiter“), Termine der KI planen, Stimmung im Umfeld fortschreiben.
 * Wirkungen, Register und Kontext stehen in `events.ts`. (P-10 C)
 */

// ---------- Ablauf ----------

/** Termine der Woche auswerten (geplant vom Manager) */
function runTermine(world: World, clubId: string, date: string): World {
  let w = world;
  const plan = clubOf(w, clubId)!.events.plan;
  // Termine laufen an ihrem Tag (Z-1); ohne Tag (alte Spielstände, KI) am ersten Tag der Woche
  const due = plan.filter((e) => (e.day ? e.day <= date : true));
  if (!due.length) return w;
  for (const entry of due) {
    const def = terminDef(entry.id);
    if (!def) continue;
    const given = { option: entry.option, subject: entry.subject ? w.players.find((p) => p.id === entry.subject) : undefined };
    // P-12: Termine sehen die Lage (Kabine, Führung) wie die Anlässe
    const ctx = p12On() ? lageCtx(w, clubId, date, given) : eventCtx(w, clubId, date, given);
    if (terminBlocked(def, ctx)) continue;
    const out = def.resolve(ctx);
    w = applyEffects(w, clubId, out.effects, { ...ctx, ...(out.subject && { subject: out.subject }), ...(out.subject2 && { subject2: out.subject2 }) });
    // Termin mit Tag (Wochenstreifen): im Vereinsleben an diesem Tag eintragen, sofern er in der laufenden Woche liegt
    const on = entry.day && entry.day >= mondayOf(date) && entry.day <= date ? entry.day : date;
    const subj = out.subject ?? given.subject;
    w = logEvent(w, clubId, { date: on, defId: def.id, title: def.label, text: out.text, tone: out.tone }, def.id, p12On() && subj ? { subjects: [subj.id] } : {});
    if (def.sponsorTermin) w = creditSponsorTermin(w, clubId, entry.sponsor);
  }
  return updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, plan: c.events.plan.filter((e) => !due.includes(e)) } }));
}

/** Zufallsereignis würfeln (höchstens eines offen; Abstand 12–24 Tage) */
function rollRandom(world: World, clubId: string, date: string): World {
  const club = clubOf(world, clubId)!;
  if (club.events.pending) return world;
  const last = [...club.events.done].reverse().find((d) => randomDef(d.id));
  const gap = last ? daysBetween(last.date, date) : EVT.MAX_GAP;
  if (gap < EVT.MIN_GAP) return world;
  const chance = gap >= EVT.MAX_GAP ? 1 : 0.4;
  const ctx = eventCtx(world, clubId, date);
  if (ctx.roll('zufall') > chance) return world;
  const options = RANDOM_EVENTS.map((d) => {
    // P-12-Einträge (und ausgelöste) nur mit Schalter; ohne Schalter Topf wie vorher
    if (d.only === 'p12' || d.only === 'p25' || d.trigger || d.grade === 'severe') return null;
    if (d.cooldown && ctx.recent(d.id, d.cooldown) > 0) return null;
    if (d.when && !d.when(ctx)) return null;
    const subs = d.subjects ? d.subjects(ctx) : [];
    if (subs === null) return null;
    return { d, subs };
  }).filter((x): x is { d: RandomDef; subs: Player[] } => !!x);
  if (!options.length) return world;
  const total = options.reduce((s, o) => s + o.d.weight, 0);
  let r = ctx.roll('welches') * total;
  const pick = options.find((o) => (r -= o.d.weight) <= 0) ?? options[0];
  return {
    ...world,
    clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, events: { ...c.events, pending: { defId: pick.d.id, date, subjects: pick.subs.map((p) => p.id) } } } : c)),
  };
}

/** Kontext für ein offenes Zufallsereignis */
export function pendingCtx(world: World, clubId: string): { def: RandomDef; ctx: EventCtx } | null {
  const club = clubOf(world, clubId);
  const pend = club?.events.pending;
  const def = pend && randomDef(pend.defId);
  if (!club || !pend || !def) return null;
  const subjects = pend.subjects.map((id) => world.players.find((p) => p.id === id));
  // Profis des Vereins oder eigener Nachwuchs (Nachwuchs-Events, S-01b)
  if (subjects.some((p) => !p || (playClubId(p) !== clubId && !(p.youth && p.youthClub === clubId)))) return null;
  const subs = { subject: subjects[0], subject2: subjects[1], subject3: subjects[2] };
  return { def, ctx: p12On() ? lageCtx(world, clubId, pend.date, subs) : eventCtx(world, clubId, pend.date, subs) };
}

/** Entscheidung zu einem offenen Zufallsereignis */
export function resolvePending(world: World, clubId: string, optionId?: string): World {
  const pc = pendingCtx(world, clubId);
  const clear = (w: World) => (updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, pending: null } })));
  if (!pc) return clear(world);
  if (p12On()) {
    // P-12: ohne Antwort des Managers wählt der Co-Trainer nach seinem Charakter (b3a)
    const staff = staffOfClub(world, clubId);
    const coach = staff.find((s) => s.role === 'assistantCoach') ?? staff.find((s) => s.role === 'headCoach');
    const opt = optionId ? pc.def.options.find((o) => o.id === optionId) ?? pc.def.options[0] : leanChoice(pc.def, coach, pc.ctx.roll(`wahl:${pc.def.id}`));
    const out = opt.resolve({ ...pc.ctx, pendingOption: { defId: pc.def.id, option: opt.id } });
    return clear(applyAnlass(world, clubId, pc.def, pc.ctx, out, { option: opt.id, label: opt.label, popup: true, ...(!optionId && coach && { byCoach: coach }) }));
  }
  const opt = pc.def.options.find((o) => o.id === (optionId ?? pc.def.fallback)) ?? pc.def.options[0];
  const out = opt.resolve(pc.ctx);
  let w = applyEffects(world, clubId, out.effects, pc.ctx);
  w = logEvent(w, clubId, { date: pc.ctx.date, defId: pc.def.id, title: pc.def.title(pc.ctx), text: `${optionId ? '' : 'Der Co-Trainer entscheidet: '}${opt.label} – ${out.text}`, tone: out.tone }, pc.def.id);
  return clear(w);
}

/**
 * Wochenstart: Termine auswerten und ggf. ein Zufallsereignis ziehen – für alle Vereine.
 * Wird nach dem Training der Woche aufgerufen (Termine haben dort Trainingseinheiten ersetzt).
 * Der Manager entscheidet offene Zufallsereignisse selbst; bei KI-Vereinen entscheidet sofort der Co-Trainer.
 */
export function runWeekEvents(world: World, date: string): World {
  const start = mondayOf(date);
  let w = world;
  for (const club0 of world.clubs) {
    const club = clubOf(w, club0.id)!;
    // Vereine ohne Spielbetrieb (Regionalliga) haben kein Vereinsleben im Spiel
    if (!club.matchplan) continue;
    if (club.events.week && club.events.week >= start) {
      // Woche läuft schon: nur Termine, die heute fällig sind (Z-1)
      if (club.events.plan.length) w = runTermine(w, club.id, date);
      continue;
    }
    // offenes Ereignis aus der Vorwoche: Co-Trainer entscheidet
    if (club.events.pending) w = resolvePending(w, club.id);
    w = runTermine(w, club.id, date);
    // P-12: Anlässe aus der Lage (ein Taktgeber), Zusagen prüfen; Schalter aus = fester Takt wie vorher
    if (p12On()) w = logCalm(closePress(newCoachWeek(w, club.id, date), club.id, date), club.id);
    if (p12On()) w = earlyWarning(weekTriggers(rollLage(checkPledges(w, club.id), club.id, date), club.id, date), club.id, date);
    else w = rollRandom(w, club.id, date);
    if (!isHuman(club) && clubOf(w, club.id)!.events.pending) w = resolvePending(w, club.id, aiAnswer(w, club.id));
    w = updateClub(w, club.id, (c) => ({ ...c, events: { ...c.events, week: start } }));
  }
  return w;
}

/** Antwort eines KI-Vereins: meist die Standardantwort des Co-Trainers, sonst eine andere (Vereine entscheiden unterschiedlich) */
function aiAnswer(world: World, clubId: string): string | undefined {
  const pc = pendingCtx(world, clubId);
  if (!pc) return undefined;
  const r = pc.ctx.roll('ki-antwort');
  if (r < EVT.AI_FALLBACK) return pc.def.fallback;
  const others = pc.def.options.filter((o) => o.id !== pc.def.fallback);
  return others.length ? others[Math.floor(((r - EVT.AI_FALLBACK) / (1 - EVT.AI_FALLBACK)) * others.length) % others.length].id : pc.def.fallback;
}

/** P-12 b7: KI fragt bei schlechter Ruhe ihren Psychologen (sonst später den Co-Trainer) und folgt dem Rat (strukturelle Eingriffe nicht über Termine) */
function aiAdvice(world: World, clubId: string, date: string) {
  const who = adviserOf(world, clubId);
  if (!who || calmOf(world, clubId) >= (who.psychologist ? EVT.AI_P12.ASK_CALM : EVT.AI_P12.ASK_CALM_COACH)) return null;
  const a = psychAdvice(world, clubId, date);
  return a && a.id !== 'struktur' ? a : null;
}

/**
 * KI-Vereine planen zu Wochenbeginn höchstens einen Termin (vor dem Training, er ersetzt eine Einheit):
 * nach Niederlagen eine Besprechung, bei schlechter Moral einen Teamabend, bei gereizten Fans eine Autogrammstunde,
 * offene Sponsoren-Pflichttermine mit einem Werbedreh, sonst gelegentlich etwas für Fans oder Mannschaft.
 * P-12 (b7): bei schlechter Ruhe zuerst der Rat des eigenen Psychologen, dann Pressekonferenz in der Führungskrise, Mäzen-Abend bei verstimmtem Mäzen.
 */
export function planAiTermine(world: World, date: string): World {
  const start = mondayOf(date);
  let w = world;
  for (const club of world.clubs) {
    if (isHuman(club) || !club.matchplan || (club.events.week && club.events.week >= start) || club.events.plan.length) continue;
    const ctx = eventCtx(w, club.id, date);
    // P-12 b7: bezahlte Mannschaftsmaßnahmen nur, wenn der Topf der Vereinsführung reicht
    const fundOk = (id: string) => { const f = p12On() ? fundCost(id) : null; return f === null || f * moneyScale(club) <= teamFundLeft(w, club.id); };
    const ok = (id: string) => { const d = terminDef(id); return d && !terminBlocked(d, ctx) && fundOk(id) ? d : null; };
    const morale = ctx.roster.length ? ctx.roster.reduce((s, p) => s + p.condition.morale, 0) / ctx.roster.length : 50;
    const r = ctx.roll('ki-termin');
    let pick: { id: string; option?: string; subject?: string } | null = null;
    const abend = p12On() ? 'teamabendP12' : 'teamabend'; // P-12: umgebauter Teamabend
    const advice = p12On() ? aiAdvice(w, club.id, date) : null;
    const AI = EVT.AI_P12, T = EVT.AI_TERMINE;
    // E3.53: in der Krise den Mäzen ehren (einmal je Saison) – hebt seine Stimmung mehr als ein Dinner
    const honor = p12On() && club.backer.mood < AI.HONOR.BELOW && calmOf(w, club.id) < AI.HONOR.CALM && !club.events.rules.some((x) => x.id === 'maezenGeehrt' && x.season === w.season);
    if (honor && ok('maezenAbend')) pick = { id: 'maezenAbend', option: 'ehrung' };
    else if (advice && ok(advice.id)) pick = { id: advice.id, ...(advice.option && { option: advice.option }), ...(advice.subject && { subject: advice.subject }) };
    else if (p12On() && (club.boardConfidence < AI.PRESS_BELOW || club.mood.fans < AI.PRESS_BELOW) && ctx.recent('pressekonferenz', AI.PRESS_GAP) === 0 && ok('pressekonferenz')) pick = { id: 'pressekonferenz' };
    else if (p12On() && club.backer.mood < AI.BACKER_BELOW && ok('maezenAbend')) pick = { id: 'maezenAbend', option: 'dinner' };
    else if (ctx.losingStreak >= T.TALK_STREAK && ok('besprechung')) pick = { id: 'besprechung', option: morale < T.TALK_SOFT_BELOW ? 'aufbauend' : 'fordernd' };
    else if (morale < T.EVENING_BELOW && ok(abend)) pick = { id: abend };
    else if (club.mood.fans < T.AUTOGRAPH_BELOW && ok('autogrammstunde')) pick = { id: 'autogrammstunde' };
    else if (openSponsorTermine(club, w.season) > 0 && r < EVT.AI_PROMO_CHANCE && ctx.recent('werbedreh', 6) === 0 && ok('werbedreh')) pick = { id: 'werbedreh' };
    else if (r > 1 - EVT.AI_TERMIN_CHANCE) {
      const pool = [abend, 'autogrammstunde', 'offenesTraining', 'fanclubbesuch'].filter((id) => ok(id));
      if (pool.length) pick = { id: pool[Math.floor(ctx.roll('ki-pool') * pool.length)] };
    }
    if (!pick) continue;
    const def = terminDef(pick.id)!;
    if (def.cost && fundCost(def.id) === null && club.finances.balance < def.cost * 5) continue; // übrige Termine wie bisher
    w = updateClub(w, club.id, (c) => ({ ...c, events: { ...c.events, plan: [pick!] } }));
  }
  return w;
}

// ---------- Stimmung im Umfeld ----------

/** E3.42/E3.48: Lieblinge verschieben die Mitte der Fanstimmung – aufgestellte Fanlieblinge gegen den Normalfall FAV_NORMAL, dazu Medienlieblinge im Kader, gedeckelt */
function favoriteMid(world: World, clubId: string, byId: Map<string, Player>): number {
  const plan = clubOf(world, clubId)?.matchplan;
  const favs = plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies].filter((pid) => byId.get(pid)?.fanFavorite).length : 0;
  return Math.min(FANS_T14.MID_MAX, (favs - FANS_T14.FAV_NORMAL) * FANS_T14.FAV_MID + traitCount(world, clubId, 'medienliebling') * FANS_T14.MEDIA_MID);
}

/** Ziel, an dem die Fans messen: nach Kaderstärke, ohne die Verschiebung aus der Vorstandssitzung (S3-37) */
export const fanGoal = (club: Club): Club['seasonGoal'] => club.lead?.squadGoal ?? club.seasonGoal;

/** E3.54: Tabellenplatz gegen das Saisonziel verschiebt die Mitte der Fanstimmung (`FANS_T14.GOAL`); 0 ohne Ziel, zu früh in der Saison oder aus */
export function goalMid(world: World, clubId: string): number {
  const G = FANS_T14.GOAL, club = clubOf(world, clubId), comp = compOf(world, clubId);
  const goal = club && fanGoal(club);
  if (!G.PER || !goal || !comp) return 0;
  const table = regularTableOf(world, comp, club.leagueId), place = table.findIndex((r) => r.clubId === clubId) + 1;
  if (!place || table[place - 1].gp < G.FROM_GAME) return 0;
  const ahead = PLAN.GOAL_PLACE[goal] - place;
  const missed = goal === 'survival' && place >= COACH_FIRE.GOAL.SURVIVAL_PLACE;
  return clamp(G.PER * (missed ? Math.min(ahead, -COACH_FIRE.PLACE_BEHIND) : ahead), -G.MAX, G.MAX);
}

/** Nach einem Spieltag: Fanstimmung nach Ergebnissen, Sponsoren folgen langsam; Event-Boni verbrauchen. `swing`: Dämpfer an den Rändern (E3.47) */
export function updateMoods(world: World, games: { fixture: Fixture; result: MatchResult }[], swing?: Map<string, number>): World {
  if (!games.length) return world;
  const delta = new Map<string, number>();
  const gos = new Set<string>();
  const homeIds = new Set<string>();
  const p12 = p12On();
  const t14 = fansT14On();
  const byId = p12 || t14 ? playerIndex(world) : undefined;
  const mid = new Map<string, number>();
  for (const { fixture, result } of games) {
    const [h, a] = result.score;
    if (t14) {
      // E3.42: Ergebnis gegen die Erwartung – K × 2 × (Ergebnis − erwartete Siegchance), Heimvorteil in der Erwartung
      const ph = homeWinChance(world, fixture.home, fixture.away, byId!, FANS_T14.HOME_EDGE);
      const otr = result.decidedIn !== 'REG';
      const res = h > a ? (otr ? FANS_T14.OT_WIN : 1) : otr ? FANS_T14.OT_LOSS : 0;
      const k = FANS_T14.K * 2 * (Math.abs(h - a) >= 3 ? FANS_T14.BIG : 1);
      delta.set(fixture.home, (delta.get(fixture.home) ?? 0) + k * (res - ph) * (swing?.get(fixture.home) ?? 1));
      delta.set(fixture.away, (delta.get(fixture.away) ?? 0) + k * (ph - res) * (swing?.get(fixture.away) ?? 1));
      homeIds.add(fixture.home);
      for (const id of [fixture.home, fixture.away]) {
        mid.set(id, favoriteMid(world, id, byId!) + goalMid(world, id));
        if (clubOf(world, id)?.events.gameOfSeason === fixture.id) gos.add(id);
      }
      continue;
    }
    const big = Math.abs(h - a) >= 3 ? 1.4 : 1;
    const ot = result.decidedIn !== 'REG';
    // P-12 (R23): Erwartung des Spiels – Pflichtsieg wenig, Überraschung viel, Niederlage als Favorit mehr
    let eh = 1, ea = 1;
    if (p12) {
      const ph = homeWinChance(world, fixture.home, fixture.away, byId!);
      eh = h > a ? 2 * (1 - ph) : 2 * ph;
      ea = a > h ? 2 * ph : 2 * (1 - ph);
    }
    delta.set(fixture.home, (delta.get(fixture.home) ?? 0) + eh * (h > a ? (ot ? 0.8 : 1.5) * big : ot ? -0.4 : -1.4 * big));
    delta.set(fixture.away, (delta.get(fixture.away) ?? 0) + ea * (a > h ? (ot ? 0.9 : 1.8) * big : ot ? -0.3 : -1 * big));
    homeIds.add(fixture.home);
    for (const id of [fixture.home, fixture.away]) {
      // P-12 Medienliebling: Die Fans mögen ihn – je Spiel ein kleiner Plus, solange er im Kader steht
      const stars = traitCount(world, id, 'medienliebling');
      if (stars) delta.set(id, (delta.get(id) ?? 0) + stars * EVENT_TRAITS.medienliebling.FANS);
      // P-12 a8 Fanliebling: kleiner Plus, wenn er spielt
      const plan = clubOf(world, id)?.matchplan;
      const favs = plan ? [...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies].filter((pid) => world.players.find((p) => p.id === pid)?.fanFavorite).length : 0;
      if (favs) delta.set(id, (delta.get(id) ?? 0) + favs * EVT.FAN_FAVORITE);
      const c = clubOf(world, id);
      if (c?.events.gameOfSeason === fixture.id) gos.add(id);
    }
  }
  let w: World = {
    ...world,
    clubs: world.clubs.map((c) => {
      const d = delta.get(c.id);
      if (d === undefined && !gos.has(c.id)) return c;
      // langsames Zurückpendeln zur Mitte
      // Fanbetreuung (S-02b): die Stimmung pendelt sich je Stufe höher oder tiefer ein
      const fans = clamp(c.mood.fans + (d ?? 0) + (50 + fanMoodShift(world, c) + (mid.get(c.id) ?? 0) - c.mood.fans) * EVT.FANS_REVERT, 0, 100);
      // VIP-Bereich (S-02a): Treffpunkt der Sponsoren – die Stimmung pendelt sich je Stufe höher ein
      const sponsors = clamp(c.mood.sponsors + (fans - c.mood.sponsors) * 0.03 + (50 + vipMood(c) - c.mood.sponsors) * 0.01, 0, 100);
      const att = c.events.attendance && homeIds.has(c.id) ? (c.events.attendance.games > 1 ? { ...c.events.attendance, games: c.events.attendance.games - 1 } : null) : c.events.attendance;
      return { ...c, mood: { fans: r1(fans), sponsors: r1(sponsors) }, events: { ...c.events, attendance: att, gameOfSeason: gos.has(c.id) ? null : c.events.gameOfSeason } };
    }),
  };
  // „Spiel der Saison“: Delle danach
  for (const id of gos) {
    const ids = new Set(squadOf(w, id).map((p) => p.id));
    w = { ...w, players: w.players.map((p) => (ids.has(p.id) ? { ...p, condition: withFresh({ ...p.condition, morale: r1(clamp(p.condition.morale + EVT.GOS_MORALE_AFTER, 0, 100)) }, r1(clamp(freshOf(p.condition) + EVT.GOS_FITNESS_AFTER, COND.FITNESS_MIN, 100))) } : p)) };
  }
  return w;
}
