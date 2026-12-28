import { COND } from '../config/condition.ts';
import { LOAD } from '../config/load.ts';
import { clubOf, squadOf, contractedTo } from '../base/index.ts';
import { freshOf, withFresh } from '../base/index.ts';
import { loanDay, trackLoans } from '../youth/index.ts';
import { equipmentMorale, travelMorale } from '../business/index.ts';
import { tripOf } from '../business/index.ts';
import { finishBuilds, expireTempUps, warnTempUpEnd } from '../academy/index.ts';
import { aiCrisisActions, finishGroundsBuilds, finishVenueBuilds } from '../arena/index.ts';
import { siteDay } from '../arena/index.ts';
import { agentDay, aiClinic, aiCoachChanges, aiCoverMinimum, aiLoadWeek, aiReleaseTroublemakers } from '../club/index.ts';
import { calmOf, damperOf, outsidePressures } from '../team/index.ts';
import { boardAfterGames } from '../board/index.ts';
import { aiCaptains } from './captainAi.ts';
import { fireTrigger, gameTriggers } from './lageEvents.ts';
import { playYouthRounds, finishYouthSeason } from '../academy/index.ts';
import { youthPoachTick } from '../academy/index.ts';
import type { World, Club, Player, Competition, Fixture, StatLine, Matchplan, News } from '@ehm/schema';
import { addNews, myNews } from '../base/index.ts';
import { isHuman, humanClubIds, p12On, p23On, playClubId } from '../base/index.ts';
import { gradesBySide } from '../media/index.ts';
import { runMagazines, finishMagazines } from '../media/index.ts';
import { runFeeds } from '../media/index.ts';
import { OffseasonSchema } from '@ehm/schema';
import { simulateMatch } from '../engine/index.ts';
import { threeStars } from '../media/index.ts';
import type { MatchInput, MatchResult, TeamInput } from '../base/index.ts';
import { bookFixture, closeMonthsBetween, evaluateSeason } from './economy.ts';
import { homeGameForecast, type GameForecast } from '../arena/index.ts';
import { scoutingRound } from '../club/index.ts';
import { marketDay } from '../club/index.ts';
import { reviewLicences } from '../season/index.ts';
import { coachingCapacity, defaultRules, teamStrength } from '../lineup/index.ts';
import { updateAfterGames, unitChemistry, captainOf } from '../lineup/index.ts';
import { updateRelations } from '../team/index.ts';
import { refreshLineup, updateBonds, windowNews } from '../market/index.ts';
import { overall } from '../base/index.ts';
import { gradeExpect, gradeMatch, gradeRelative, partyNights, recoverFitness, stepConditioning, updateCondition } from '../training/index.ts';
import { updateFamiliarity } from '../lineup/index.ts';
import { developMonths } from '../training/index.ts';
import { runTraining } from '../training/index.ts';
import { isGameOfSeason, EVT } from '../effects/index.ts';

import { healInjuries, coverInjuries, coverLineup, gameInjuries, matchReady, serveSuspensions, lineupIssues, lineupStuck, clearRest, medicalRound, noteRotation, rotatePlan, shortCampDay } from '../training/index.ts';
import { leagueOf, regularTable } from '../competition/index.ts';
import { compOf, fixturesOfClub, seasonRunning, rulesOf, homeNation } from '../base/index.ts';
import { countsYoungToi } from '../academy/index.ts';
import { sanitizePlan } from '../lineup/index.ts';
import { applyShortage, applyYoungRule, isTemp, isFillTemp, type YoungFill } from '../lineup/index.ts';
import { YOUNG } from '../config/young.ts';
import { fillStrength, belowYouthLicence } from '../academy/index.ts';
import { ruleContext, planCheck } from '../lineup/index.ts';
import { prepareNextDay, needed } from '../competition/index.ts';
import { addDays } from '../base/index.ts';
import { mondayOf } from '../base/index.ts';
import { ensureJerseyNumbers } from '../base/index.ts';
import { newDecision } from './decisions.ts';
import { THREE_STARS } from '../config/season.ts';
import { EMPTY_SUMMER } from '../base/index.ts';
import { coachGrid, isAvailable } from '../base/index.ts';
import { runWeekEvents, planAiTermine, resolvePending, updateMoods } from './eventWeek.ts';

/**
 * Ablauf eines Spieltags (`playDay`): Monate abschließen → Spiele simulieren → Statistik und Einnahmen →
 * Moral & Chemie → Fitness, Form, Eingespieltheit → Scouting → Markt → nächster Spieltag → Erholung.
 */

// ---------------------------------------------------------------- Spiele

function seedFor(world: World, fixtureId: string): number {
  let h = world.seed >>> 0;
  for (const ch of `${world.season}:${fixtureId}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Aufstellung für ein konkretes Spiel – KI rotiert den Torhüter in der Hauptrunde. */
export function planFor(world: World, club: Club, fixture: Fixture): Matchplan {
  const plan = club.matchplan!;
  if (club.controller.type !== 'ai' || fixture.stage !== 'regular') return plan;
  const played = fixturesOfClub(world, club.id).filter((f) => f.result && f.stage === 'regular').length;
  if (LOAD.BACKUP_EVERY > 0 && played % LOAD.BACKUP_EVERY === LOAD.BACKUP_EVERY - 1) return { ...plan, goalies: [plan.goalies[1], plan.goalies[0]] };
  return plan;
}

/** Aufstellung für ein Spiel: Ausfälle ersetzt, dazu Pausen und dosierte Einsätze (Stufen je Spieler, Teamregel) */
const gamePlan = (world: World, c: Club, plan: Matchplan, roster: Player[], date: string): Matchplan => rotatePlan(world, c, plan, roster, date).plan;

/** Personalnot eines Vereins für ein Spiel (S-16): Aufstellung nach „KI stellt auf“, dann drei Sturmreihen / Nachwuchs */
export function shortageFor(world: World, clubId: string, fixture: Fixture) {
  const c = clubOf(world, clubId)!;
  const roster = squadOf(world, c.id);
  const plan = gamePlan(world, c, planFor(world, c, fixture), roster, fixture.date);
  return applyShortage(plan, roster, c, fixture, world.players.find((p) => p.position !== 'G'), shortageYouth(world, c, fixture.date), tempStrength(world, c));
}

/** Stärke der Nachwuchs-Platzhalter: aus der U20 der eigenen Akademie (K-18 1i/N2) */
const tempStrength = (world: World, club: Club) => fillStrength(world, club);

/**
 * K-18: Pflichtplätze eines Vereins für ein Spiel (Tausch mit der Bank, Platzhalter, drei Reihen) – nach Ausfall-Ersatz und
 * Personalnot. Für Spieltag, Oberfläche (Hinweis) und Kennzahlen (Pflichtplätze nach Art).
 */
export function youngRuleFor(world: World, clubId: string, fixture: Fixture, short = shortageFor(world, clubId, fixture)): YoungFill {
  const c = clubOf(world, clubId)!;
  const roster = squadOf(world, c.id);
  const { rules, ctx } = ruleContext(world, c.id, roster);
  // 1j-3: Ersatzleute der Personalnot zählen nicht für die Pflicht
  const noCount = short.temps.length ? new Set([...(ctx.noCount ?? []), ...short.temps.map((p) => p.id)]) : ctx.noCount;
  // 1i: Auffüllen nur über der Lizenzschwelle
  const fill = rules.young && !belowYouthLicence(world, c) ? fillStrength(world, c) : null;
  return applyYoungRule(short.plan, [...roster, ...short.temps], c, fixture, rules, { ...ctx, noCount }, fill, world.players.find((p) => p.position !== 'G'), coachGrid(world, c.id));
}

/** S-27: einsatzfähige U20-Spieler eines Manager-Vereins für die Personalnot, beste zuerst (KI-Vereine: keine, dort Platzhalter) */
export function shortageYouth(world: World, club: Club, date: string): Player[] {
  if (!isHuman(club)) return [];
  return world.players.filter((p) => p.youthClub === club.id && !p.contract && p.youth?.team === 'u20' && isAvailable(p, date)).sort((a, b) => overall(b) - overall(a));
}

export function matchInputFor(world: World, fixture: Fixture, homeEdge?: number): MatchInput {
  const comp = compOf(world, fixture.home)!;
  const fmt = leagueOf(world, comp).format;
  const team = (id: string): TeamInput => {
    const c = clubOf(world, id)!;
    let plan = planFor(world, c, fixture);
    if (c.controller.type === 'ai' && !(plan.rules ?? []).length) plan = { ...plan, rules: defaultRules() };
    const roster = squadOf(world, c.id);
    // Verletzte ersetzen, angeschlagene Spieler mit Abzug
    plan = gamePlan(world, c, plan, roster, fixture.date);
    // Personalnot (S-16): drei Sturmreihen, dann Nachwuchs-Platzhalter (nur für dieses Spiel)
    const short = applyShortage(plan, roster, c, fixture, world.players.find((p) => p.position !== 'G'), shortageYouth(world, c, fixture.date), tempStrength(world, c));
    plan = short.plan;
    // K-18: Pflichtplätze für junge Deutsche – Tausch mit der Bank, Platzhalter aus der Akademie, sonst drei Reihen (nie sperren)
    if (rulesOf(world, c.id).young) {
      const young = youngRuleFor(world, c.id, fixture, short);
      plan = young.plan;
      short.temps.push(...young.temps);
    }
    // „Spiel der Saison“: Formschub für alle
    const gos = isGameOfSeason(c, fixture.id);
    // Betrieb (S-02b): lange Busfahrt am Spieltag kostet Frische (Auswärtsteam), Reise-Leitlinie und Ausrüstung wirken klein auf die Moral
    const trip = id === fixture.away ? tripOf(world, c, clubOf(world, fixture.home)) : null;
    const morale = equipmentMorale(world, c) + (trip ? travelMorale(c) : 0);
    const tired = trip?.fatigue ?? 0;
    const players = [...roster, ...short.temps].map((p) => matchReady(p, fixture.date)).map((p) => (gos ? { ...p, condition: { ...p.condition, form: Math.min(100, p.condition.form + EVT.GOS_FORM) } } : p))
      .map((p) => (tired || morale ? { ...p, condition: withFresh({ ...p.condition, morale: Math.max(0, Math.min(100, p.condition.morale + morale)) }, Math.max(COND.FITNESS_MIN, freshOf(p.condition) - tired)) } : p));
    const byId = new Map(players.map((p) => [p.id, p]));
    // Formationen nur mit aufgestellten Spielern (z. B. nach Umbau der Reihen)
    plan = sanitizePlan(plan, byId);
    const staff = world.staff.filter((s) => contractedTo(s, c.id));
    const head = staff.find((s) => s.role === 'headCoach');
    return {
      clubId: c.id, name: c.name, shortName: c.shortName, plan, players,
      coach: {
        ...coachingCapacity(world, c.id), traits: head ? head.traits.filter((t) => t.strength >= 50).map((t) => t.id) : [],
        // P-12: Züge der Co-Trainer (Disziplinfanatiker wirkt halb); Schalter aus = wie vorher ohne
        ...(p12On() ? { assistantTraits: staff.filter((s) => s.role === 'assistantCoach').flatMap((s) => s.traits.filter((t) => t.strength >= 50).map((t) => t.id)) } : {}),
        // Disziplin des Cheftrainers wirkt auf die Strafen (P-26 B3)
        ...(head ? { discipline: head.ratings.discipline } : {}),
      },
      chemistry: { lines: plan.forwardLines.map((l) => unitChemistry(world, l, byId)), pairs: plan.defensePairs.map((l) => unitChemistry(world, l, byId)) },
      captainId: captainOf(world, c)?.id,
      familiarity: c.familiarity,
    };
  };
  return {
    home: team(fixture.home),
    away: team(fixture.away),
    seed: seedFor(world, fixture.id),
    phase: fixture.stage === 'regular' ? 'regular' : 'playoff',
    format: fmt,
    keepEvents: false,
    // Heimvorteil aus Menge und Stimmung der Zuschauer
    // der Tagesablauf rechnet die Zuschauerprognose ohnehin und reicht den Heimvorteil durch (sonst doppelt gerechnet)
    homeEdge: homeEdge ?? homeGameForecast(world, fixture, { gameDay: true }).homeEdge,
  };
}

const emptyLine = (clubId: string): StatLine => ({ clubId, gp: 0, g: 0, a: 0, pim: 0, pm: 0, sog: 0, toi: 0, gs: 0, sa: 0, ga: 0, w: 0, so: 0 });

/** Personalnot beim Manager-Verein: Meldung „drei Sturmreihen / Nachwuchs hilft aus“ (Info-Fenster) */
function shortageNews(world: World, f: Fixture, input: MatchInput): News[] {
  const out: News[] = [];
  for (const t of [input.home, input.away]) {
    const club = clubOf(world, t.clubId);
    if (!club || !isHuman(club)) continue;
    const temps = t.players.filter((p) => isTemp(p.id) || (p.youthClub === club.id && !p.contract));
    const three = t.plan.forwardShares[3] === 0 && (club.matchplan?.forwardShares[3] ?? 0) > 0;
    if (!temps.length && !three) continue;
    const opp = world.clubs.find((c) => c.id === (t.clubId === f.home ? f.away : f.home))?.shortName ?? '';
    const parts = [three ? 'nur drei Sturmreihen' : '', temps.length ? `${temps.length === 1 ? 'ein Nachwuchsspieler hilft' : `${temps.length} Nachwuchsspieler helfen`} aus (${temps.map((p) => `${p.firstName[0]}. ${p.lastName}, ${p.position}`).join('; ')})` : ''].filter(Boolean);
    // K-18: sind es nur Pflichtplätze für junge Deutsche (Auffüllen aus der Akademie bzw. leere Plätze), heißt die Meldung auch so
    const fills = temps.filter((p) => isFillTemp(p.id)).length;
    const youngOnly = fills === temps.length && (fills > 0 || (three && !!rulesOf(world, club.id).young && (planCheck(world, club.id)?.missing ?? 0) > 0));
    out.push(myNews(f.date, `${youngOnly ? 'Pflichtplätze für junge Deutsche' : 'Personalnot'} gegen ${opp}: ${parts.join(', ')}.`, 'lineup.cover'));
  }
  return out;
}

/** Spielbericht für das gespeicherte Ergebnis (L-06): Drittel, Torfolge, Strafen, Torhüter, Penaltyschießen */
export function reportOf(res: MatchResult, byId: Map<string, Player>): Pick<NonNullable<Fixture['result']>, 'periods' | 'goals' | 'pens' | 'gk' | 'so'> {
  const side = (t: number) => (t === 1 ? 1 : 0) as 0 | 1;
  return {
    periods: res.periodScores.map((x) => [x[0], x[1]] as [number, number]),
    goals: res.events.filter((e) => e.type === 'goal' && e.players?.scorer).map((e) => ({
      t: Math.round(e.t), s: side(e.team), p: e.players!.scorer, a: [e.players!.assist1, e.players!.assist2].filter((x): x is string => !!x), k: e.result ?? 'EV',
    })),
    pens: res.events.filter((e) => e.type === 'penalty' && e.players?.player).map((e) => ({ t: Math.round(e.t), s: side(e.team), p: e.players!.player, r: e.result ?? '' })),
    gk: res.playerStats.filter((x) => x.toi > 0 && byId.get(x.playerId)?.position === 'G').map((x) => ({ s: side(x.team), p: x.playerId, sa: x.shotsAgainst, ga: x.goalsAgainst })),
    ...(res.shootout ? { so: res.shootout.attempts.map((x) => ({ s: side(x.team), p: x.shooterId, g: x.scored })) } : {}),
  };
}

function record(comp: Competition, fixture: Fixture, res: MatchResult, byId: Map<string, Player>, temps: Player[] = [], input?: MatchInput, keepGrades = false, nation = '') {
  // Spielernoten (L-02, rein darstellend): Saisonschnitt für alle, Einzelnoten nur in Ligen mit Manager-Verein
  const plans: [Matchplan, Matchplan] | undefined = input ? [input.home.plan, input.away.plan] : undefined;
  const withTemps = temps.length ? new Map([...byId, ...temps.map((p) => [p.id, p] as const)]) : byId;
  const grades = plans && !res.synthetic ? gradeMatch(res, plans, (id) => byId.get(id)?.position, gradeRelative() ? gradeExpect(plans, withTemps) : undefined) : {};
  const teamLine = (t: MatchResult['teamStats'][number]) => ({
    att: t.shotAttempts, pim: t.pim, pp: t.powerPlays, ppg: t.powerPlayGoals, shg: t.shortHandedGoals,
    fow: t.faceoffsWon, hits: t.hits, blocks: t.blocks, xg: Math.round(t.xg * 100) / 100,
  });
  fixture.result = {
    score: res.score, decidedIn: res.decidedIn, shots: [res.teamStats[0].shotsOnGoal, res.teamStats[1].shotsOnGoal],
    team: [teamLine(res.teamStats[0]), teamLine(res.teamStats[1])],
    stars: threeStars(res).map((x) => ({ p: x.playerId, r: x.reason })),
    ...reportOf(res, withTemps),
    ...(temps.length ? { nw: temps.map((p) => ({ id: p.id, n: `${p.firstName} ${p.lastName}`, pos: p.position })) } : {}),
    ...(keepGrades && Object.keys(grades).length ? { grades: gradesBySide(res, grades) } : {}),
  };
  const bucket = fixture.stage === 'regular' ? comp.stats.regular : comp.stats.post;
  const clubs = [fixture.home, fixture.away];
  for (const s of res.playerStats) {
    if (s.toi <= 0) continue;
    const p = byId.get(s.playerId);
    if (!p) continue;
    const line = (bucket[s.playerId] = { ...(bucket[s.playerId] ?? emptyLine(clubs[s.team])) });
    line.gp++;
    const g2 = grades[s.playerId];
    if (g2 !== undefined) { line.gr = (line.gr ?? 0) + g2; line.gn = (line.gn ?? 0) + 1; }
    line.g += s.goals; line.a += s.assists; line.pim += s.pim; line.pm += s.plusMinus; line.sog += s.shotsOnGoal; line.toi += s.toi;
    // O-36: Eiszeit junger Deutscher in der Hauptrunde je Verein (Nachwuchsförderung der Liga)
    if (fixture.stage === 'regular' && nation && countsYoungToi(p, comp.year, nation, YOUNG.AGE_U23)) {
      const cid = clubs[s.team];
      comp.youngToi = { ...(comp.youngToi ?? {}), [cid]: (comp.youngToi?.[cid] ?? 0) + s.toi };
    }
    if (p.position === 'G') {
      const won = res.score[s.team] > res.score[1 - s.team];
      line.gs++; line.sa += s.shotsAgainst; line.ga += s.goalsAgainst;
      if (won) line.w++;
      if (won && s.goalsAgainst === 0) line.so++;
    }
  }
  // Three Stars (L-03): Zählung je Saison (Statistik)
  (fixture.result.stars ?? []).forEach((st, i) => {
    const line = bucket[st.p];
    if (!line) return;
    const k = (['s1', 's2', 's3'] as const)[i];
    bucket[st.p] = { ...line, [k]: (line[k] ?? 0) + 1 };
  });
  if (fixture.seriesId) {
    const ser = comp.series.find((x) => x.id === fixture.seriesId)!;
    const winner = res.score[0] > res.score[1] ? fixture.home : fixture.away;
    if (winner === ser.high) ser.winsHigh++; else ser.winsLow++;
    if (ser.winsHigh >= needed(ser.bestOf)) ser.winner = ser.high;
    if (ser.winsLow >= needed(ser.bestOf)) ser.winner = ser.low;
  }
}

// ---------------------------------------------------------------- Tagesablauf (Z-1/T-20)
//
// Der Tag ist die kleinste Einheit: `advanceDay` = `prepareDay` (Tagesbeginn: Monate, Training, Heilung, Termine …)
// + `finishDay` (Spiele des Tages, Markt, Erholung). `world.date` ist der zuletzt abgeschlossene Tag,
// `world.prepared` der Tag, dessen Tagesbeginn schon gelaufen ist (z. B. für die Aufstellungs-Rückfrage vor dem Anpfiff).
// Grundsatz: Die Sprunglänge ändert nichts – 30 Tage am Stück ergeben exakt dasselbe wie 30 einzelne Schritte
// (Zufall hängt am Datum bzw. an Spiel-IDs, nie an der Zahl der Aufrufe; Test `tests/flow/day.test.ts`).

/** Spielstände vor Z-1: Der Spieltag war schon „vorbereitet“ (Training, Termine, Monate bis zum Anpfiff gelaufen) –
 *  dann springt das Datum ohne erneute Tagesläufe bis zum Vortag, damit nichts doppelt gerechnet wird. */
function normalizeLegacy(world: World): World {
  const next = addDays(world.date, 1);
  if (world.prepared && world.prepared > next) return { ...world, date: addDays(world.prepared, -1) };
  return world;
}

/** Spiele, die an diesem Tag fällig sind (nächster Spieltag je Wettbewerb mit diesem oder früherem Datum) */
function gamesOn(world: World, date: string): Competition[] {
  return world.competitions.filter((c) => !c.finished && c.fixtures.some((f) => f.day === c.day + 1 && !f.result && f.date <= date));
}

/** Tagesbeginn für den nächsten Tag (ohne Wirkung, wenn er schon gelaufen ist) */
export function prepareDay(world: World): World {
  let w = normalizeLegacy(prepareNextDay(world));
  const date = addDays(w.date, 1);
  if (w.prepared === date) return w;
  // Monatsabschlüsse, Magazin, Entwicklung beim Monatswechsel
  w = closeMonthsBetween(w, w.date, date, placeLookup(w));
  w = windowNews(w, w.date, date);
  w = runMagazines(w, date);
  w = developMonths(w, w.date, date);
  // Woche: KI plant Termine, Training (einmal je Woche, am ersten Tag der Woche)
  w = planAiTermine(w, date);
  // P-12 b7: KI-Vorstände prüfen montags ihren Cheftrainer; E3.53: Kapitän (vor einer Trennung), Unruhestifter, Aktion für den Vorstand
  if (p12On() && mondayOf(date) === date) w = aiCrisisActions(aiReleaseTroublemakers(aiCaptains(aiCoachChanges(w, date), date), date), date);
  w = runTraining(w, date);
  // Genesene zurück
  w = healInjuries(w, date);
  // Angeschlagene: Weg wählen (einsetzen, warten, Aufbau), Spezialklinik buchen (P-25)
  // dazu KI: Spezialklinik aus dem Topf der Vereinsführung, montags Planung und Buchung der Kurz-Trainingslager
  w = shortCampDay(aiLoadWeek(aiClinic(medicalRound(w, date), date), date), date);
  // K-18 Stufe 2: Förderlizenzen – Rückkehr, KI-Rückruf (montags), Eiszeit-Zusage (Monatswechsel)
  w = loanDay(w, date);
  // Jugend (S-01): fertige Bauten, Ende temporärer Hochzieh-Phasen, Spieltage der Nachwuchsligen
  // O-57: KI-Vereine unter der Mindestbesetzung ziehen Akademiespieler hoch (gleich nach dem Ende abgelaufener Phasen)
  // O-68: Manager-Vereine, deren Hochgezogene heute zurückgehen, ziehen die Aufstellung nach (Ersatz oder Meldung „kein Ersatz“); Vorwarnung vorher
  w = finishBuilds(w, date);
  const sentDown = [...new Set(w.players.filter((p) => p.youth?.upUntil && p.youth.upUntil <= date && p.youthClub).map((p) => p.youthClub!))].filter((id) => isHuman(clubOf(w, id)));
  w = expireTempUps(w, date);
  for (const id of sentDown) w = refreshLineup(w, id);
  w = playYouthRounds(aiCoverMinimum(warnTempUpEnd(w, date)), date);
  // Halle (S-02a): fertige Baustellen
  w = finishVenueBuilds(w, date);
  // P-23: fertige Bauten auf dem Vereinsgelände
  if (p23On()) w = finishGroundsBuilds(w, date);
  // Z-5: Baustellen (Spatenstich, Ereignisse mit Frist)
  w = siteDay(w, date);
  // Z-5: Berater-Anrufe (Fristen, Tryouts, Vereinslose)
  w = agentDay(w, date);
  // Abwerbung (S-01b): Versprechen, fällige Anfragen, Winterfenster
  w = youthPoachTick(w, date);
  // Events: Zufallsereignis der Woche (am ersten Tag der Woche), Termine an ihrem Tag
  w = runWeekEvents(w, date);
  // Frist offener Entscheidungen ist das nächste eigene Spiel: an diesem Tag entscheidet der Co-Trainer
  const playing = new Set(gamesOn(w, date).flatMap((c) => c.fixtures.filter((f) => f.day === c.day + 1 && !f.result).flatMap((f) => [f.home, f.away])));
  for (const c of w.clubs) if (c.events.pending && playing.has(c.id)) w = resolvePending(w, c.id);
  return { ...w, prepared: date };
}

/**
 * Tagesende: Spiele des vorbereiteten Tages, Markt, Erholung. Jedes Spiel rechnet `core` selbst – das Live-Spiel der Oberfläche nutzt
 * dieselbe Eingabe (`matchInputFor`) und denselben Startwert und geht deshalb genauso aus; Ergebnisse von außen gibt es nicht (A-58)
 */
/** Austauschbare Spielfunktion (Simulationsumgebung): statt der Engine z. B. ein gewürfeltes Ergebnis (`quickResult` in `packages/sim`) */
export type MatchPlayer = (input: MatchInput, ctx: { world: World; fixture: Fixture }) => MatchResult;
export interface DayOptions { play?: MatchPlayer }

export function finishDay(world: World, opts: DayOptions = {}): { world: World; results: Record<string, MatchResult> } {
  let w = prepareDay(world);
  const prev = w.date;
  const date = w.prepared!;
  const playing = gamesOn(w, date).map((c) => ({ c, games: c.fixtures.filter((x) => x.day === c.day + 1 && !x.result) }));
  const results: Record<string, MatchResult> = {};
  let played: Fixture[] = [];
  if (playing.length) {
    // flache Kopien: nur die Spiele des Tages, Serien und Statistikzeilen werden neu angelegt (Wettbewerbe sind groß)
    const comps = new Map(playing.map((x) => {
      const ids = new Set(x.games.map((g) => g.id));
      const c: Competition = {
        ...x.c,
        fixtures: x.c.fixtures.map((f) => (ids.has(f.id) ? { ...f } : f)),
        series: x.c.series.map((s) => ({ ...s })),
        stats: { regular: { ...x.c.stats.regular }, post: { ...x.c.stats.post } },
      };
      return [x.c.leagueId, c];
    }));
    const byId = new Map(w.players.map((p) => [p.id, p]));
    const todays = playing.flatMap((x) => x.games);
    // Ligen mit Manager-Verein: Einzelnoten je Spiel speichern (L-02)
    const gradesKept = new Set([...humanClubIds(w)].map((id) => compOf(w, id)?.leagueId).filter((x): x is string => !!x));
    // Ausfälle in den Aufstellungen ersetzen (S-11); beim Menschen nur noch als Rückfall, die Oberfläche fragt vorher
    w = coverInjuries(w, date);
    // Zuschauer vor dem Anpfiff (Nachfrage, Stimmung, Heimvorteil); Abrechnung nach dem Spiel
    const shortNews: News[] = [];
    const forecasts = new Map<string, GameForecast>(todays.map((f) => [f.id, homeGameForecast(w, f, { gameDay: true })]));
    // P-25: Eingriffe des Co-Trainers beim Manager-Verein für die Sammelmeldung der Woche
    const rotated: [string, ReturnType<typeof rotatePlan>['moves']][] = [];
    // Aufstellungen der Spiele (Note gegen die Erwartung und Form nach dem Spiel, T-14 S3 P3)
    const plansOf = new Map<string, { plans: [Matchplan, Matchplan]; temps: Player[] }>();
    for (const f of todays) for (const id of [f.home, f.away]) {
      const c = clubOf(w, id);
      if (c?.matchplan && isHuman(c)) rotated.push([id, rotatePlan(w, c, planFor(w, c, f), squadOf(w, id), f.date).moves]);
    }
    for (const x of playing) {
      const comp = comps.get(x.c.leagueId)!;
      for (const f0 of x.games) {
        const f = comp.fixtures.find((y) => y.id === f0.id)!;
        const input = matchInputFor(w, f, forecasts.get(f.id)!.homeEdge);
        const res = opts.play ? opts.play(input, { world: w, fixture: f }) : simulateMatch(input);
        results[f.id] = res;
        const temps = [...input.home.players, ...input.away.players].filter((p) => isTemp(p.id));
        record(comp, f, res, byId, temps, input, gradesKept.has(x.c.leagueId), homeNation(w, f.home));
        plansOf.set(f.id, { plans: [input.home.plan, input.away.plan], temps });
        shortNews.push(...shortageNews(w, f, input));
      }
      comp.day += 1;
    }
    w = { ...w, competitions: w.competitions.map((c) => comps.get(c.leagueId) ?? c), date };
    if (shortNews.length) w = addNews(w, shortNews);
    for (const [id, moves] of rotated) w = noteRotation(w, id, moves);
    // Three Stars (L-03): der 1. Stern freut sich (Moral)
    const firstStars = new Set(Object.keys(results).map((id) => [...comps.values()].flatMap((c) => c.fixtures).find((f) => f.id === id)?.result?.stars?.[0]?.p).filter((x): x is string => !!x));
    if (firstStars.size) w = { ...w, players: w.players.map((p) => (firstStars.has(p.id) ? { ...p, condition: { ...p.condition, morale: Math.min(100, p.condition.morale + THREE_STARS.MORALE_FIRST) } } : p)) };
    played = [...comps.values()].flatMap((c) => c.fixtures.filter((f) => results[f.id]));
    // Einnahmen/Ausgaben der Spiele, Spieltagsaktionen
    for (const f of played) w = bookFixture(w, f, forecasts.get(f.id)!);
    // Moral und Chemie
    const games = played.map((f) => ({ fixture: f, result: results[f.id], plans: plansOf.get(f.id)?.plans, temps: plansOf.get(f.id)?.temps }));
    // K-18 Stufe 2: Eiszeit der Förderspieler (vor den neuen Verletzungen des Spiels)
    w = trackLoans(w, games);
    w = updateAfterGames(w, games, p12On() ? outsidePressures(w, played) : undefined); // P-12: Druck von außen (R18)
    const bestBefore = p12On() ? new Map(w.players.filter((p) => p.bestFriend).map((p) => [p.id, p.bestFriend])) : null;
    // P-12 Beziehungen (nur mit Schalter); Mannschaftsstärke der Aufstellungen für die Erwartung (K-1b)
    const strength = new Map<string, number>();
    if (p12On()) {
      const pById = new Map(w.players.map((p) => [p.id, p]));
      for (const f of played) for (const id of [f.home, f.away]) { const plan = clubOf(w, id)?.matchplan; if (plan) strength.set(id, teamStrength(plan, pById)); }
    }
    const swing = p12On() ? damperOf(w, played) : undefined; // E3.47: Ruhe vor den Wirkungen der Ergebnisse
    w = updateRelations(w, games, strength, swing);
    w = boardAfterGames(w, played); // P-12 K-3: Vorstand spürt Serien (nur mit Schalter)
    // P-12 b3b Nr. 11: neue beste Freunde (einmal je Paar, im Verein des ersten)
    if (bestBefore) for (const p of w.players) if (p.bestFriend && bestBefore.get(p.id) !== p.bestFriend && p.id < p.bestFriend) {
      const club = playClubId(p), friend = w.players.find((x) => x.id === p.bestFriend);
      if (club && friend) w = fireTrigger(w, club, 'bestFriends', date, [p, friend]);
    }
    w = updateBonds(w, games); // P-12 Bindung an den Verein
    if (p12On()) w = gameTriggers(w, games, date); // P-12 b3a: ausgelöste Anlässe nach den Spielen
    // Fitness, Form und Taktik-Eingespieltheit
    w = updateCondition(w, games);
    // „Pause“ gilt für ein Spiel (P-25)
    w = clearRest(w, new Set(games.flatMap((g) => [g.fixture.home, g.fixture.away])));
    w = gameInjuries(w, games, date);
    w = serveSuspensions(w, played);
    w = updateMoods(w, games, swing);
    w = updateFamiliarity(w, played);
  } else {
    w = { ...w, date };
  }
  // Scouting: Spiele gegen den Verein sofort, die Scouts rechnen ihre Tage montags und an Spieltagen ab
  if (played.length || mondayOf(date) === date) w = scoutingRound(w, date, played.map((f) => ({ home: f.home, away: f.away, result: results[f.id] })));
  // Markt (Entscheidungen täglich, KI-Runde montags, Monatsprüfungen beim Monatswechsel)
  w = marketDay(w, prev);
  // nächster Spieltag der Wettbewerbe (Serien, Playoff-Spiele)
  w = prepareNextDay(w);
  // Erholung über Nacht: Die Fitness erholt sich Tag für Tag
  w = recoverFitness(w, 1);
  // Kondition läuft Tag für Tag zu ihrem Ziel aus Training und Einsätzen (P-25)
  w = stepConditioning(w, date, 1);
  w = partyNights(w, date); // P-12 Partylöwe feiert an spielfreien Tagen
  if (played.length) {
    // Aufstiegslizenz prüfen, sobald ein Wettbewerb entschieden ist (S-18)
    w = reviewLicences(w);
    // Social-Media-Feed der Manager-Vereine (rein darstellend)
    w = runFeeds(w, date, played, p12On() ? (id) => calmOf(w, id) : undefined); // P-12: Ruhe im Verein färbt den Feed
  }
  if (!seasonRunning(w)) w = finishSeason(w);
  return { world: w, results };
}

/** Einen Tag weiter (Tagesbeginn + Tagesende). Während der Sommerpause ohne Wirkung (Sommer-Ablauf: `data/offseason.ts`). */
export function advanceDay(world: World, opts: DayOptions = {}): { world: World; results: Record<string, MatchResult> } {
  world = ensureJerseyNumbers(world); // Neuzugänge bekommen ihre Rückennummer (I-32)
  if (world.offseason || !seasonRunning(world)) return { world: finishSeason(world), results: {} };
  return finishDay(world, opts);
}

/** Mehrere Tage am Stück, höchstens `days`; `stopAt` wird nach jedem Tag geprüft. */
export function advanceDays(world: World, days: number, stopAt?: (w: World) => boolean, onDay?: (w: World) => void): World {
  let w = world;
  for (let i = 0; i < days; i++) {
    if (w.offseason || !seasonRunning(w)) break;
    w = advanceDay(w).world;
    onDay?.(w);
    if (stopAt?.(w)) break;
  }
  return w;
}

/**
 * Nächsten Spieltag spielen: Tage ohne Spiele laufen durch, dann der nächste Tag mit Spielen (irgendeiner Liga).
 * Bereits (z. B. live) gespielte Partien können übergeben werden. Gibt die neue Welt und alle Ergebnisse des Spieltags zurück.
 */
export function playDay(world: World, opts: DayOptions = {}): { world: World; results: Record<string, MatchResult> } {
  let w = world;
  for (let i = 0; i < 400; i++) {
    if (w.offseason || !seasonRunning(w)) return { world: finishSeason(w), results: {} };
    const r = advanceDay(w, opts);
    w = r.world;
    if (Object.keys(r.results).length) return r;
  }
  return { world: w, results: {} };
}

/**
 * Nächsten Spieltag bis zum Anpfiff vorbereiten (S-11/S-12): Tage ohne Spiele laufen durch, dann der Tagesbeginn
 * des Spieltags (Training, Heilung, Termine); KI-Vereine ersetzen Ausfälle, die Aufstellung des Managers bleibt
 * unangetastet (Prüfung mit lineupIssues). Ohne Wirkung, wenn der Spieltag schon vorbereitet ist.
 */
export function prepareMatchday(world: World): World {
  let w = normalizeLegacy(prepareNextDay(world));
  const target = nextMatchDay(w);
  if (!target) return w;
  for (let i = 0; i < 400 && addDays(w.date, 1) < target; i++) {
    if (w.offseason || !seasonRunning(w)) return w;
    w = advanceDay(w).world;
  }
  if (w.prepared === target) return w;
  return coverInjuries(prepareDay(w), target, { human: false });
}

/**
 * „Weiter bis zum nächsten Ereignis“ (Einzelspieler): Tage laufen, bis für den Verein etwas ansteht –
 * das eigene Spiel (Halt vor dem Anpfiff, Tagesbeginn gelaufen: Aufstellung, Live oder Sofort),
 * eine neue offene Entscheidung (Haltepunkt) oder das Saisonende. `onDay` meldet jeden Tag (Animation).
 */
export function advanceToNextEvent(world: World, clubId: string, onDay?: (w: World) => void): World {
  let w = world;
  for (let i = 0; i < 400; i++) {
    if (w.offseason || !seasonRunning(w)) break;
    const next = addDays(normalizeLegacy(w).date, 1);
    const own = fixturesOfClub(w, clubId).some((f) => !f.result && f.date === next);
    if (own) {
      w = prepareMatchday(w);
      onDay?.(w);
      break;
    }
    const before = w;
    w = advanceDay(w).world;
    onDay?.(w);
    if (newDecision(before, w, clubId)) break;
  }
  return w;
}

/**
 * Muss der Manager vor dem Anpfiff gefragt werden? Probleme in seiner Aufstellung, wenn der nächste Spieltag
 * vorbereitet ist und sein Verein an dem Tag spielt (sonst leer).
 */
export function lineupQuestion(world: World, clubId: string) {
  const date = world.prepared;
  if (!date || date <= world.date) return [];
  const plays = world.competitions.some((c) => c.fixtures.some((f) => f.date === date && !f.result && (f.home === clubId || f.away === clubId)));
  if (!plays) return [];
  // Ohne möglichen Ersatz (dünner Kader) wird nicht gefragt – der Spieler muss ran (Hinweis in der Oberfläche)
  const stuck = new Set(lineupStuck(world, clubId, date));
  return lineupIssues(world, clubId, date).filter((x) => x.reason === 'nicht im Kader' || !stuck.has(x.playerId));
}

/** Datum des nächsten Spieltags über alle Wettbewerbe (null = Saison vorbei) */
export function nextMatchDay(world: World): string | null {
  const dates = world.competitions.filter((c) => !c.finished).flatMap((c) => c.fixtures.filter((f) => f.day === c.day + 1 && !f.result).map((f) => f.date));
  return dates.length ? dates.sort()[0] : null;
}

/** Alle Wettbewerbe beendet: Saisonbilanz, restliche Monate abrechnen, Sommerpause beginnt */
function finishSeason(world: World): World {
  if (world.offseason || !world.competitions.length || seasonRunning(world)) return world;
  let w = evaluateSeason(finishMagazines(finishYouthSeason(world, world.date)));
  const seasonEnd = `${w.competitions[0].year + 1}-08-01`;
  w = developMonths(w, w.date, seasonEnd);
  w = closeMonthsBetween(w, w.date, seasonEnd, () => null);
  // Sommer-Zustand je Verein (Z-2b): Manager-Vereine beginnen mit leerem Sommer, alle übrigen ohne
  w = { ...w, clubs: w.clubs.map((c) => ({ ...c, summer: c.controller.type === 'human' ? EMPTY_SUMMER : null })) };
  return { ...w, offseason: OffseasonSchema.parse({ phase: 0 }) };
}

/** Tabellenplatz je Verein (in seiner Liga) ab dem 6. Spieltag, solange die Hauptrunde läuft */
function placeLookup(world: World): (clubId: string) => number | null {
  const places = new Map<string, number>();
  for (const comp of world.competitions) {
    if (comp.day < 6 || comp.finalStandings) continue;
    for (const lid of comp.groups.length ? comp.groups : [comp.leagueId]) {
      regularTable(world, lid).forEach((r, i) => places.set(r.clubId, i + 1));
    }
  }
  return (id) => places.get(id) ?? null;
}

/** Mehrere Spieltage am Stück (z. B. bis Hauptrundenende).
 *  askLineupOf: bei Ausfällen in der Aufstellung des Vereins vor dem Anpfiff anhalten (S-12).
 *  coverLineupOf: Ausfälle ohne Rückfrage wie „KI stellt auf“ ersetzen (T-16, „Schnell weiter“). */
export function playDays(world: World, count: number, stopAt?: (w: World) => boolean, opts: { askLineupOf?: string; coverLineupOf?: string } = {}): World {
  let w = world;
  for (let i = 0; i < count; i++) {
    if (!seasonRunning(w)) break;
    if (opts.coverLineupOf) {
      w = prepareMatchday(w);
      if (lineupQuestion(w, opts.coverLineupOf).length) w = coverLineup(w, opts.coverLineupOf);
    }
    // Manager-Aufstellung mit Ausfällen: vor dem Anpfiff anhalten, damit die Oberfläche fragen kann (S-12)
    if (opts.askLineupOf) {
      w = prepareMatchday(w);
      if (lineupQuestion(w, opts.askLineupOf).length) break;
    }
    w = playDay(w).world;
    if (stopAt?.(w)) break;
  }
  return w;
}
