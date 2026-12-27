import type { World } from '@ehm/schema';
import { humanComp, resetTried, decideDueApproaches, finishVenueBuilds, aiVenueSummer, aiGroundsSummer, finishGroundsBuilds, p23On, marketDay, addDays, onOrAfter, summerOf, setSummer, summerClubs, inCamp, campDaysInWeek, campWindow, campAutoBook, closeMonthsBetween, mondayOf, SUMMER, developSummerStep, rollApproaches, expireTempUps, isHuman, scoutingRound, applyVacationMorale, BOARD, summerEcho, siteDay, newDecision, agentDay, clubOf, applyYouthPlans, offseasonPhase, aiSummerCamps, k22Plan, planClubs, reviewOffers, spendSurplus } from '@ehm/core';
import type { PhaseReport } from '@ehm/schema';
import { OffseasonSchema } from '@ehm/schema';
import {
  OFFSEASON_PHASES, stepConditioning, phaseDate, marketAdvance, daysBetween, trainingCamp, vacation, buildTestDay, releaseRemainingYouth, resetDevRef,
  applySeasonReviews, dynastyReview, aiCoachSummer, boardNewSeason, runTraining, healInjuries, sponsorSummer, sponsorKickoff, clearTrainingLog, recoverFitness, talksReport, transferReport, summerReport, kickoffReport, trainingReport,
  openExitTalks, coachTalks, applyTalkMorale, playDueTests,
  applyAwardsMorale, countFanVote, openBoardMeeting, boardDefaults, applyBoardMeeting, checkUltimatum, checkDropOut, mediaDefaults, sellSeasonTickets, startCamp, campDefaults,
  applyEffects, eventCtx, coachPlans, runCombine, snapshotRosters, buildYouthLeagues,
} from '@ehm/core';
import { seasonTransition } from './transition.ts';
import { youthIntake } from './youth.ts';
import { gemDay } from './agents.ts';
import { dropVoided } from '@ehm/core';
import { aiCoopRound, coopSeasonChange, aiAssignLoans, endLoansAtSeasonEnd } from '@ehm/core';
import { humanClub, openRestructuring, aiRestructure, nextSeasonOutlook, startBalance, expectedIncome, restructureTargetPlanned, payrollFor, DEBT, revenueOf } from '@ehm/core';

// ---------------------------------------------------------------- Sommerpause in Tagen (Z-2)
//
// Die Phasen bleiben als Meilensteine (Inhalte unverändert), aber die Zeit läuft Tag für Tag (Markt, Heilung, Baustellen).
// Termine nach drei Ankern (Konzept `sommerpause-neu.md`): eigenes letztes Spiel (T0), letztes Finale aller Ligen (L),
// feste Daten ab dem Sommer. Saisonbilanz = Dienstag nach der Ligagala (Samstag nach L), Exit-Gespräche = T0 + 14 Tage
// (frühestens am Tag nach der Saisonbilanz) mit der Saisonbewertung (Z-3), Sommerpause = Abflug in den Urlaub
// (Exit-Gespräche + SUMMER.TALK_DAYS, Frist für Gespräche und Sommerpläne), danach die festen Daten ab 01.08.

/** Letztes gespieltes Datum aller Ligen bzw. eines Vereins in der zu Ende gehenden Saison */
function lastPlayed(world: World, clubId?: string): string {
  let last = '';
  for (const c of world.competitions) for (const f of c.fixtures) {
    if (!f.result || (clubId && f.home !== clubId && f.away !== clubId)) continue;
    if (f.date > last) last = f.date;
  }
  return last || world.date;
}

/** Datum eines Meilensteins (Phase `idx`) der laufenden Sommerpause; nach der letzten Phase: erster Spieltag */
export function milestoneDate(world: World, idx: number): string | null {
  const cur = offseasonPhase(world);
  if (cur === null) return null;
  const oldSeason = OFFSEASON_PHASES[cur].newSeason ? world.season - 1 : world.season;
  // Saisonstart: nach dem Fenster für Trainingslager und Testspiele (06.09., spätestens Vortag des ersten Spieltags);
  // die Tage bis zum ersten Spieltag laufen im Wochenablauf (Training, Monate, Termine)
  if (idx >= OFFSEASON_PHASES.length) return seasonStartDate(world, oldSeason);
  const id = OFFSEASON_PHASES[idx].id;
  if (id === 'end') return null;
  if ((id === 'review' || id === 'talks' || id === 'summer') && !OFFSEASON_PHASES[cur].newSeason) {
    const L = lastPlayed(world);
    const gala = onOrAfter(addDays(L, 1), 6);
    const review = addDays(gala, 3);
    if (id === 'review') return review;
    const human = humanClub(world);
    const t0 = human ? lastPlayed(world, human.id) : L;
    const t = addDays(t0, 14);
    const talks = t > review ? t : addDays(review, 1);
    return id === 'talks' ? talks : addDays(talks, SUMMER.TALK_DAYS);
  }
  return phaseDate(oldSeason, idx);
}

// ---------------------------------------------------------------- Sommer-Termine (Z-6)
//
// Jeder Termin liegt an seinem Tag im normalen Wochenkalender und öffnet dort ein Fenster (Oberfläche: `TerminHost`).
// Inhalte der Welt laufen an den Meilensteinen (Vorstandssitzung, Exit-Gespräche, Abflug, 01.08., 12.08., 26.08.);
// Termine ohne eigenen Inhalt sind Fenster für Entscheidungen mit Frist (Standard übernimmt der nächste Meilenstein).

export interface SummerTermin {
  id: 'finale' | 'gala' | 'board' | 'talks' | 'plans' | 'staff' | 'departure' | 'return' | 'youth' | 'camp' | 'press' | 'jersey' | 'tickets' | 'magazine';
  date: string;
  title: string;
  /** Frist (danach entscheiden Co-Trainer/Vorstand), null = keine */
  due: string | null;
  /** Schlüssel für „gesehen“ */
  key: string;
}

/** erster Werktag (Mo–Fr) ab einem Datum */
const workday = (iso: string) => { const d = new Date(`${iso}T12:00:00Z`).getUTCDay(); return d === 6 ? addDays(iso, 2) : d === 0 ? addDays(iso, 1) : iso; };

/** Alle Sommer-Termine des Vereins in der laufenden Sommerpause (vor dem 01.08. mit den Ankern der alten Saison) */
export function summerTermine(world: World, clubId: string): SummerTermin[] {
  const cur = offseasonPhase(world);
  if (cur === null) return [];
  const newSeason = OFFSEASON_PHASES[cur].newSeason;
  const year = newSeason ? world.season : world.season + 1;
  const out: Omit<SummerTermin, 'key'>[] = [];
  if (!newSeason) {
    const L = lastPlayed(world);
    const t0 = lastPlayed(world, clubId);
    const gala = onOrAfter(addDays(L, 1), 6);
    const board = milestoneDate(world, OFFSEASON_PHASES.findIndex((p) => p.id === 'review'))!;
    const talks = milestoneDate(world, OFFSEASON_PHASES.findIndex((p) => p.id === 'talks'))!;
    const departure = milestoneDate(world, OFFSEASON_PHASES.findIndex((p) => p.id === 'summer'))!;
    let finale = onOrAfter(addDays(t0, 3), 6);
    if (finale >= board) finale = addDays(board, -1);
    out.push(
      { id: 'finale', date: finale, title: 'Saisonabschlussfeier', due: board },
      { id: 'gala', date: gala, title: 'Ligagala', due: null },
      { id: 'board', date: board, title: 'Vorstandssitzung', due: talks },
      { id: 'talks', date: talks, title: 'Saison-Exit-Gespräche', due: departure },
      { id: 'plans', date: addDays(talks, 1), title: 'Sommerpläne', due: departure },
      { id: 'staff', date: addDays(talks, 2), title: 'Staff-Verträge und Kapitän', due: departure },
      { id: 'departure', date: departure, title: 'Abflug in den Urlaub', due: null },
    );
  }
  const press = workday(`${year}-08-05`);
  out.push(
    { id: 'return', date: `${year}-08-01`, title: 'Rückkehr: Leistungstest und Combine', due: null },
    { id: 'youth', date: `${year}-08-02`, title: 'Talenteabend: Kader U17/U20', due: `${year}-${SUMMER.YOUTH_DEADLINE}` },
    { id: 'camp', date: `${year}-08-03`, title: 'Trainingslager und Testspiele planen', due: `${year}-08-11` },
    { id: 'press', date: press, title: 'Pressekonferenz zum Saisonstart', due: `${year}-08-11` },
    { id: 'jersey', date: workday(addDays(press, 1)), title: 'Trikotvorstellung', due: `${year}-08-11` },
    { id: 'tickets', date: `${year}-08-07` > workday(addDays(press, 1)) ? `${year}-08-07` : addDays(workday(addDays(press, 1)), 1), title: 'Dauerkarten', due: `${year}-08-11` },
    { id: 'magazine', date: `${year}-08-26`, title: 'Saisonvorschau im Magazin „Eiszeit“', due: null },
  );
  return out.map((t) => ({ ...t, key: `${t.date}:${t.id}` }));
}

/** Fällige, noch nicht gesehene Termine (Datum erreicht) – die Oberfläche öffnet sie der Reihe nach */
export function dueTermine(world: World, clubId: string): SummerTermin[] {
  const seen = new Set(summerOf(world, clubId).seen);
  return summerTermine(world, clubId).filter((t) => t.date <= world.date && !seen.has(t.key));
}

/** Übergang in den Wochenablauf der neuen Saison: Tag nach dem Camp-/Testspielfenster, spätestens Vortag des 1. Spieltags */
export function seasonStartDate(world: World, oldSeason: number): string {
  const end = addDays(campWindow(oldSeason + 1).to, 1);
  const first = humanComp(world)?.fixtures.find((f) => f.day === 1)?.date;
  return first && addDays(first, -1) < end ? addDays(first, -1) : end;
}

/** Tag der Ligagala (Samstag nach dem letzten Finale) – nur Anzeige */
export function galaDate(world: World): string | null {
  const cur = offseasonPhase(world);
  if (cur === null || OFFSEASON_PHASES[cur].newSeason) return null;
  return onOrAfter(addDays(lastPlayed(world), 1), 6);
}

/**
 * Ein Tag der Sommerpause: Markt (täglich, KI-Runde montags), Heilung, Baustellen; erreicht das Datum den nächsten
 * Meilenstein, läuft dessen Inhalt (bisherige Phasenlogik). Testspiele des Managers, die vor dem neuen Tag lagen, werden gespielt.
 */
export function offseasonDay(world: World): World {
  const w = offseasonDayCore(world);
  if (w.date === world.date) return w;
  return echoDay(w, w.date);
}

/** Z-6: Feed und Meldungen der Manager-Vereine – an Termin-Tagen zum Termin, montags Zu-/Abgänge und Verletzungen */
function echoDay(world: World, date: string): World {
  let w = world;
  for (const c of world.clubs) {
    if (!isHuman(c)) continue;
    // alle noch nicht kommentierten Termine bis heute (die Saisonabschlussfeier kann vor Beginn der Sommerpause liegen)
    const done = new Set(summerOf(w, c.id).echoed ?? []);
    const due = summerTermine(w, c.id).filter((t) => t.date <= date && !done.has(t.key));
    if (!due.length && mondayOf(date) !== date) continue;
    w = summerEcho(w, c.id, date, due.map((t) => ({ id: t.id, title: t.title, date: t.date })));
    if (due.length) w = setSummer(w, c.id, (s) => ({ ...s, echoed: [...(s.echoed ?? []), ...due.map((t) => t.key)].slice(-40) }));
  }
  return w;
}

function offseasonDayCore(world: World): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  const target = milestoneDate(world, cur + 1);
  const next = addDays(world.date, 1);
  if (!target || target <= world.date) return runMilestone(world);
  let w: World = world.offseason ? world : { ...world, offseason: OffseasonSchema.parse({ phase: cur }) };
  w = { ...w, date: next };
  w = marketDay(w, world.date);
  w = healInjuries(w, next);
  w = finishVenueBuilds(w, next);
  w = siteDay(w, next);
  // Z-5: Berater-Anrufe (Fristen, Tryouts, Vereinslose) und Geheimtipps im Sommer
  w = agentDay(w, next);
  w = gemDay(w, next, (id) => summerTermine(w, id).find((t) => t.id === 'talks')?.date);
  // Z-4: Scouts und Sportdirektor arbeiten auch im Sommer (wöchentlich montags)
  if (mondayOf(next) === next) w = scoutingRound(w, next, []);
  if (OFFSEASON_PHASES[cur].newSeason) {
    // neue Saison (ab 01.08.): Monatsabschluss, Training einmal je Woche (Camp-Tage zählen anderthalbfach), Trainingslager
    w = closeMonthsBetween(w, world.date, next, () => null);
    for (const c of w.clubs) if (c.summer && c.summer.camp.start === next && !c.summer.camp.events.length) w = startCamp(w, c.id);
    w = runTrainingWithCamp(w, next);
    for (const c of w.clubs) if (c.summer) w = playDueTests(w, c.id, next);
    // Z-3: Frist der Kadereinteilung U17/U20 (Manager-Vereine) – nach dem Saisonwechsel
    if (next === youthDeadline(w)) w = applyYouthPlans(w, w.season, next);
  }
  // Kondition (P-25): Tag für Tag zum Ziel – im Urlaub zählt nur das private Training, ab dem Trainingsauftakt die Trainingswoche
  w = stepConditioning(w, next, 1, !OFFSEASON_PHASES[cur].newSeason);
  return next >= target ? runMilestone(w) : w;
}

/** Frist der Kadereinteilung U17/U20 in der laufenden (neuen) Saison */
export const youthDeadline = (world: World) => `${world.season}-${SUMMER.YOUTH_DEADLINE}`;

/** Zur nächsten Phase der Sommerpause (Tag für Tag bis zum Meilenstein); nach der letzten beginnt die Saison. `onDay` = nur mitlesen (Messung) */
export function advanceOffseason(world: World, onDay?: (before: World, after: World) => void): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  let w = world;
  for (let i = 0; i < 200; i++) {
    const before = w;
    w = offseasonDay(w);
    onDay?.(before, w);
    if (offseasonPhase(w) !== cur) break;
  }
  return w;
}

/** Training der Woche (am ersten Tag der Woche, idempotent); Manager-Vereine mit Trainingslager: Faktor nach Camp-Tagen */
function runTrainingWithCamp(world: World, date: string): World {
  const monday = mondayOf(date);
  return runTraining(world, date, (id) => 1 + (0.5 * campDaysInWeek(world, id, monday)) / 7);
}

/**
 * „Weiter bis zum nächsten Ereignis“ in der Sommerpause (Einzelspieler): Tage laufen bis zum nächsten Meilenstein
 * (dessen Inhalt läuft mit) oder bis zum Vortag eines eigenen Testspiels (dann live oder sofort spielbar).
 */
export function advanceSummerToNext(world: World, clubId: string): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  let w = world, before = world;
  for (let i = 0; i < 200; i++) {
    const next = addDays(w.date, 1);
    if (i > 0 && summerOf(w, clubId).tests.some((t) => !t.result && t.date === next && !inCamp(w, clubId, t.date))) break;
    // Trainingslager beginnt morgen: anhalten (Ereignisse)
    if (i > 0 && summerOf(w, clubId).camp.start === next && !summerOf(w, clubId).camp.events.length) break;
    // Meldung des Sportdirektors (Z-4): am Tag der Meldung anhalten
    // Z-4/Z-5: neue offene Entscheidung (Sportdirektor, Baustelle, Berater) → anhalten
    if (i > 0 && newDecision(before, w, clubId)) break;
    // Frist der Kadereinteilung Nachwuchs: am Vortag anhalten
    if (i > 0 && OFFSEASON_PHASES[cur].newSeason && next === youthDeadline(w)) break;
    before = w;
    w = offseasonDay(w);
    if (offseasonPhase(w) !== cur) break;
    // Z-6: an einem Sommer-Termin anhalten (dort öffnet sein Fenster)
    if (summerTermine(w, clubId).some((t) => t.date === w.date && !summerOf(w, clubId).seen.includes(t.key))) break;
  }
  // Urlaubspost: Sprung über rund zwei Wochen → Zusammenfassung der Meldungen seit dem Abflug
  if (daysBetween(world.date, w.date) >= SUMMER.AWAY_DAYS && w.clubs.some((c) => c.id === clubId && c.summer)) {
    const from = summerOf(w, clubId).away ?? world.date;
    w = setSummer(w, clubId, (s) => ({ ...s, away: from }));
  }
  return w;
}

/** Inhalt eines Meilensteins (bisherige Phasenlogik); Datum und Markt bis zum Meilenstein laufen vorher Tag für Tag */
function runMilestone(world: World): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  const next = cur + 1;
  // alte Saison: Startjahr aus dem Wettbewerb, nach dem Saisonwechsel ist es das Vorjahr
  const oldSeason = OFFSEASON_PHASES[cur].newSeason ? world.season - 1 : world.season;
  let w = world;
  if (next >= OFFSEASON_PHASES.length) {
    // Saisonstart: Trainingslager (falls noch nicht begonnen) abschließen, offene Camp-Ereignisse entscheidet der Co-Trainer,
    // letzte Testspiele vor dem ersten Spieltag
    const first = humanComp(w)?.fixtures.find((f) => f.day === 1)?.date ?? '9999-12-31';
    for (const c of summerClubs(w)) {
      if (c.summer!.camp.choice && !c.summer!.camp.events.length) w = startCamp(w, c.id);
      w = playDueTests(campDefaults(w, c.id), c.id, first);
    }
    return { ...w, offseason: null };
  }
  const ph = OFFSEASON_PHASES[next];
  const target = milestoneDate(world, next) ?? phaseDate(oldSeason, next)!;
  const human = humanClub(world);
  const reports: Record<string, PhaseReport> = { ...summerOf(world, human?.id).reports };
  /** Bericht der neuen Phase für den Verein des Managers ablegen (Z-2b: am Verein) */
  const done = (out: World, testDay = summerOf(world, human?.id).testDay, make?: (hid: string) => PhaseReport | null): World => {
    const r = human && make ? make(human.id) : null;
    if (r) reports[ph.id] = r;
    const prev = out.offseason ?? world.offseason ?? OffseasonSchema.parse({ phase: next });
    let o: World = { ...out, offseason: { ...prev, phase: next } };
    if (human) o = setSummer(o, human.id, (x) => ({ ...x, reports, testDay }));
    return o;
  };
  if (!ph.newSeason) {
    // Auf- und Abstieg stehen fest: verfallene Vorverträge lösen, bevor der Markt weiterläuft (A-113)
    if (ph.id === 'review') w = dropVoided(w);
    w = healInjuries(marketAdvance(w, Math.max(0, daysBetween(w.date, target))), target);
    // Halle (S-02a): Baustellen, die bis zu dieser Phase fertig sind
    w = finishVenueBuilds(w, target);
    // P-23: Bauten auf dem Vereinsgelände, die bis zu dieser Phase fertig sind
    if (p23On()) w = finishGroundsBuilds(w, target);
    if (ph.id === 'review') {
      // Halle (S-02a): KI-Vereine planen ihren Ausbau nach der Vorsaison (Zuschauer, Schlangen, Geld)
      w = aiVenueSummer(w);
      // Saisonfinale: Ehrungen geben Moral, die Fanwahl wird spätestens jetzt ausgezählt
      w = applyAwardsMorale(w);
      if (human) w = countFanVote(w, human.id);
      w = vacation(w);
      // Kader bei Saisonende merken (Saisonvorschau: Zu- und Abgänge)
      w = { ...w, offseason: { ...(w.offseason ?? OffseasonSchema.parse({ phase: next })), rosters: snapshotRosters(w) } };
      // Saisonbilanz: Der Vorstand bewertet alle Vereine und passt das Vertrauen an
      const { world: rated, reviews } = applySeasonReviews(w);
      // E3.53: KI-Vorstände trennen sich nach der Bilanz von ihrem Cheftrainer
      // Dynastie (K-22 L46): ausrufen, fortführen oder beenden – vor Ultimatum und Plan
      w = aiCoachSummer(dynastyReview(rated), target);
      // P-23: KI baut auf dem Gelände nach der Saisonbilanz (frische Erwartung) und nach den Hallenbauten – Prestige zuletzt (V19)
      w = aiGroundsSummer(w);
      // Schulden-Stufe 4 (P-06): Sanierungsauflage, wenn das Konto im Minus ist und die neue Saison mit den bestehenden Verträgen keine Erholung bringt
      const ws = w;
      // P-09 E41: Nach einem Minusjahr ist der Tilgungspfad das Ziel – Sanierungsfall (Stufe 4) erst, wenn der Verein mit den bestehenden
      // Verträgen nicht einmal die Tilgungsrate schafft (vorher: zurück über 0 in einer Saison)
      // Ein Minus zählt nach dem Ausgleich durch den Mäzen (K-22 L82)
      const goal = (c: World['clubs'][number]) => {
        const bal = startBalance(ws, c, expectedIncome(ws, c).backer);
        return bal < 0 ? bal + Math.min(-bal * DEBT.CARRY_SHARE, revenueOf(c) * DEBT.CARRY_MAX) : 0;
      };
      w = openRestructuring(w, oldSeason + 1, (c) => nextSeasonOutlook(ws, c, payrollFor(ws, c.id, oldSeason + 1)) < goal(c), (c) => restructureTargetPlanned(ws, c));
      if (human) {
        const r = reviews.get(human.id);
        const notes: string[] = [];
        if (r) {
          // öffentliches Ziel aus der Pressekonferenz
          const amb = human.ambition;
          if (amb > 0 && r.grades.sport < 0) {
            w = applyEffects(w, human.id, [{ kind: 'fans', amount: -8 }, { kind: 'board', amount: -3 }], eventCtx(w, human.id, target));
            notes.push('Die Kampfansage aus der Pressekonferenz fällt dir auf die Füße: Fans und Vorstand sind enttäuscht.');
          } else if (amb < 0 && r.grades.sport >= 1) {
            w = applyEffects(w, human.id, [{ kind: 'fans', amount: 3 }], eventCtx(w, human.id, target));
            notes.push('Tiefgestapelt und übertroffen – die Fans feiern die Überraschung.');
          }
          // Ultimatum der Vorsaison
          const u = checkUltimatum(w, human.id, r.grades.sport);
          w = u.world;
          if (u.note) notes.push(u.note);
          if (!w.fired) w = checkDropOut(w, human.id);
          if (!w.fired) w = openBoardMeeting(w, human.id);
          if (summerOf(w, human.id).board.ultimatum) notes.push('Der Vorstand stellt ein Ultimatum: Das Saisonziel der neuen Saison muss erreicht werden.');
        }
        const conf = clubOf(w, human.id)!.boardConfidence;
        if (r) reports.review = { ...r.report, notes: [...r.report.notes.map((n) => n.startsWith('Vertrauen des Vorstands') ? n.replace(/→ \d+ %/, `→ ${conf} %`) : n), ...notes] };
      }
      // K-22 Phase II: Plan für die kommende Saison mit der neuen Liga und dem echten Kontostand
      // Der Plan legt auch fest, wen der Verein ersetzen will (L30); danach wird der Überschuss verwendet
      // Vorher schließt die KI ihre Sponsorenverträge ab: Auf- und Absteiger verlieren viele auf einmal und wüssten sonst erst am 1. August, was sie ausgeben können
      if (k22Plan()) w = reviewOffers(spendSurplus(planClubs(sponsorSummer(w, 'ai'), 2, oldSeason + 1)), oldSeason + 1);
      // K-18 Stufe 2: Kooperationen für die kommende Saison (Auf-/Abstieg steht fest) – vor der Übernahme aus dem Jahrgang
      w = aiCoopRound(w);
      return done(w, undefined, () => reports.review ?? null);
    }
    if (ph.id === 'talks') {
      // Vorstandssitzung: offene Entscheidungen trifft der Vorstand (Kontinuität, Ruhe)
      w = boardDefaults(w);
      // Z-3: Saisonbewertung (Eishockey-Werte, Notenschnitt) für alle Vereine – aufgedeckt mit den Exit-Gesprächen
      const before = w;
      const rev = developSummerStep(w, oldSeason + 1, 'review', target);
      w = rev.world;
      for (const c of w.clubs) if (isHuman(c)) w = setSummer(w, c.id, (x) => ({ ...x, review: buildTestDay(before, w, rev.report, c.id, 'review') }));
      // Sponsoren: Angebote für auslaufende und freie Flächen; die KI hat mit dem Kaderplan schon abgeschlossen
      if (!k22Plan()) w = sponsorSummer(w, 'ai');
      w = sponsorSummer(w, 'human');
      // Saison-Exit-Gespräche für den Verein des Managers
      if (human) w = openExitTalks(w, human.id);
      // KI im Sanierungsfall: kostenlose Vertragsauflösungen anbieten
      w = aiRestructure(w);
      const out = w;
      return done(out, undefined, (hid) => talksReport(out, hid));
    }
    let testDay = summerOf(world, human?.id).testDay;
    if (ph.id === 'summer') {
      // Abflug in den Urlaub (Frist): offene Exit-Gespräche führt der Co-Trainer; Bilanz der Kaderplanung (Zu- und Abgänge)
      w = coachTalks(w);
      // Sommerpläne: Wer keinen Plan hat, bekommt den Vorschlag des Co-Trainers
      if (human) w = coachPlans(w, human.id);
      if (human) reports.transfer = transferReport(w, human.id);
      // Sommerfenster der Abwerbung (S-01b): Vereine fragen bei Top-Talenten der Manager an
      w = rollApproaches(w, target, `${oldSeason + 1}-S`);
      // zweite Runde Vertragsauflösungen der KI
      w = aiRestructure(w);
      // K-18 Stufe 2: zweite Runde der Kooperationen (abgelehnte oder verfallene Angebote an Manager)
      w = aiCoopRound(w);
    }
    const out = w;
    return done(out, testDay, (hid) => summerReport(out, hid, undefined));
  }
  if (ph.id === 'kickoff') {
    const prev = w;
    // offene Abwerbe-Anfragen entscheidet der Nachwuchsleiter, Abwerbe-Versuche der neuen Saison zurücksetzen
    w = resetTried(decideDueApproaches(w, target, true));
    // Z-3: Tag der Leistungstests – zweiter Teil der Entwicklung (Athletik: Sommerplan, Motivation aus dem Exit-Gespräch,
    // Urlaub, Sommerform, Altersabbau); für den Manager mit dem Combine aufgedeckt (keine Einzelmeldungen vorab)
    const devPrev = w;
    const ath = developSummerStep(w, oldSeason + 1, 'athletic', target);
    w = ath.world;
    const testDay = human ? buildTestDay(devPrev, w, ath.report, human.id, 'athletic') : undefined;
    if (human) w = { ...w, market: { ...w.market, news: [{ date: target, kind: 'info' as const, mine: true, topic: 'summer' as const, text: 'Tag der Leistungstests: Combine und Ergebnisse des Sommertrainings liegen vor (Spieltag › Sommerpause).' }, ...w.market.news].slice(0, 120) } };
    // Nachwuchsjahrgang für alle Vereine (Kadereinteilung der Manager bis 10.08.)
    w = youthIntake(w, oldSeason + 1);
    // temporär Hochgezogene kommen zum Saisonwechsel zurück; nicht übernommene Talente der KI werden vereinslos
    w = healInjuries(releaseRemainingYouth(expireTempUps(w, '9999-12-31'), target), target);
    // Sponsoren: offene Flächen unterschreibt der Vorstand bzw. der Geschäftsführer
    w = sponsorKickoff(w);
    // T-14 E3.43: Neubewertung des Vorstands zur neuen Saison (nur mit Schalter)
    w = boardNewSeason(w);
    // K-18 Stufe 2: Förderlizenzen enden vor dem Saisonwechsel (Spieler zählen beim Auffüllen wieder für den Stammverein)
    w = clearTrainingLog(resetDevRef(seasonTransition(endLoansAtSeasonEnd(w))));
    // K-18 Stufe 2: Förderlizenzen enden, Kooperationen werden geprüft; die KI gibt für die neue Saison ab
    w = aiAssignLoans(coopSeasonChange(w, oldSeason));
    // Nachwuchsligen der neuen Saison (Stufen nach Auf-/Abstieg)
    w = buildYouthLeagues(w, w.season);
    // Exit-Gespräche: Moral zum Saisonstart (der Sommer-Zustand liegt am Verein und bleibt erhalten)
    w = { ...applyTalkMorale(w), offseason: w.offseason ?? world.offseason };
    // Neue Saison: öffentliche Ziele zurücksetzen; Vorstandssitzung umsetzen (Gehaltsrahmen, Ziel, Zuschuss, Urlaubsmoral)
    w = { ...w, clubs: w.clubs.map((c) => (c.ambition ? { ...c, ambition: 0 } : c)) };
    if (human) w = applyBoardMeeting(w, summerOf(world, human.id).board, human.id);
    // Z-6: Stimmung nach dem Urlaub je Spieler (Entspannen oder Trainingsplan)
    if (human) w = applyVacationMorale(w, human.id, BOARD.REST_MORALE, BOARD.PLANS_MORALE);
    w = trainingCamp(w, SUMMER.CAMP_INTENSITY.KICKOFF, `${w.season}:auftakt`);
    // Combine zum Trainingsauftakt: Leistungsdaten des eigenen Kaders
    if (human) w = runCombine(w, human.id);
    // Trainingsauftakt: erste Trainingswoche nach dem Wochenplan
    w = recoverFitness(runTraining(w, target), 2);
    const out = w;
    return done(out, testDay, (hid) => {
      const k = kickoffReport(prev, out, hid);
      const s = summerReport(out, hid, testDay);
      return { ...k, lines: [...s.lines, ...k.lines] };
    });
  }
  const prev = w;
  // Testspiele vor dem Beginn der neuen Phase
  if (human) w = playDueTests(w, human.id, target);
  if (ph.id === 'camp') {
    // Medientag abschließen, Dauerkarten verkaufen (alle Vereine); das Trainingslager selbst beginnt an seinem gebuchten Tag
    if (human) w = mediaDefaults(w, human.id);
    w = sellSeasonTickets(w);
    // ohne Buchung: Trainingslager zu Hause (nächster freier Zeitraum)
    if (human) w = campAutoBook(w, human.id);
    // KI-Vereine: Trainingslager-Pauschale wie bisher, dazu (T-14 S3 P4, Schalter CAMP.AI_ON) ein eigenes Lager wie der Manager
    w = aiSummerCamps(trainingCamp(w, SUMMER.CAMP_INTENSITY.CAMP, `${w.season}:${ph.id}`));
  }
  if (ph.id === 'preseason') {
    w = trainingCamp(w, SUMMER.CAMP_INTENSITY.PRESEASON, `${w.season}:${ph.id}`);
  }
  w = healInjuries(marketAdvance(w, Math.max(0, daysBetween(w.date, target))), target);
  w = recoverFitness(w, 2);
  const out = w;
  return done(out, undefined, (hid) => trainingReport(prev, out, hid, ph.id === 'preseason'));
}
