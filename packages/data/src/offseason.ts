import type { World } from '@ehm/schema';
import { humanComp, resetTried, decideDueApproaches, finishVenueBuilds, aiVenueSummer, marketDay, addDays, onOrAfter } from '@ehm/core';
import type { PhaseReport } from '@ehm/schema';
import { OffseasonSchema } from '@ehm/schema';
import {
  OFFSEASON_PHASES, phaseDate, marketAdvance, daysBetween, trainingCamp, vacation, developSummer, buildTestDay, releaseRemainingYouth, resetDevRef,
  applySeasonReviews, runTraining, healInjuries, sponsorSummer, sponsorKickoff, clearTrainingLog, recoverFitness, talksReport, transferReport, summerReport, kickoffReport, trainingReport,
  openExitTalks, coachTalks, applyTalkMorale, playDueTests,
  applyAwardsMorale, countFanVote, openBoardMeeting, boardDefaults, applyBoardMeeting, checkUltimatum, checkDropOut, mediaDefaults, sellSeasonTickets, startCamp, campDefaults,
  applyEffects, eventCtx, coachPlans, runCombine, snapshotRosters, buildYouthLeagues,
} from '@ehm/core';
import { seasonTransition } from './transition.ts';
import { youthIntake } from './youth.ts';
import { applyYouthPlans } from './academy.ts';
import { humanClub, openRestructuring, aiRestructure } from '@ehm/core';

/** Aktuelle Phase der Sommerpause (null = Saison läuft) */
export function offseasonPhase(world: World): number | null {
  if (world.offseason) return world.offseason.phase;
  return world.competitions.length && world.competitions.every((c) => c.finished) ? 0 : null;
}

// ---------------------------------------------------------------- Sommerpause in Tagen (Z-2)
//
// Die Phasen bleiben als Meilensteine (Inhalte unverändert), aber die Zeit läuft Tag für Tag (Markt, Heilung, Baustellen).
// Termine nach drei Ankern (Konzept `sommerpause-neu.md`): eigenes letztes Spiel (T0), letztes Finale aller Ligen (L),
// feste Daten ab dem Sommer. Saisonbilanz = Dienstag nach der Ligagala (Samstag nach L), Kaderplanung = T0 + 14 Tage
// (frühestens am Tag nach der Saisonbilanz), danach die bisherigen festen Daten.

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
  // Saisonstart: direkt nach der Vorbereitung; die Tage bis zum ersten Spieltag laufen im Wochenablauf (Training, Monate, Termine)
  if (idx >= OFFSEASON_PHASES.length) return phaseDate(oldSeason, OFFSEASON_PHASES.length - 1);
  const id = OFFSEASON_PHASES[idx].id;
  if (id === 'end') return null;
  if ((id === 'review' || id === 'talks') && !OFFSEASON_PHASES[cur].newSeason) {
    const L = lastPlayed(world);
    const gala = onOrAfter(addDays(L, 1), 6);
    const review = addDays(gala, 3);
    if (id === 'review') return review;
    const human = humanClub(world);
    const t0 = human ? lastPlayed(world, human.id) : L;
    const talks = addDays(t0, 14);
    return talks > review ? talks : addDays(review, 1);
  }
  return phaseDate(oldSeason, idx);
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
  const human = humanClub(w);
  if (human && OFFSEASON_PHASES[cur].newSeason) w = playDueTests(w, human.id, next);
  return next >= target ? runMilestone(w) : w;
}

/** Zur nächsten Phase der Sommerpause (Tag für Tag bis zum Meilenstein); nach der letzten beginnt die Saison. */
export function advanceOffseason(world: World): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  let w = world;
  for (let i = 0; i < 200; i++) {
    w = offseasonDay(w);
    if (offseasonPhase(w) !== cur) break;
  }
  return w;
}

/**
 * „Weiter bis zum nächsten Ereignis“ in der Sommerpause (Einzelspieler): Tage laufen bis zum nächsten Meilenstein
 * (dessen Inhalt läuft mit) oder bis zum Vortag eines eigenen Testspiels (dann live oder sofort spielbar).
 */
export function advanceSummerToNext(world: World, clubId: string): World {
  const cur = offseasonPhase(world);
  if (cur === null) return world;
  let w = world;
  for (let i = 0; i < 200; i++) {
    const next = addDays(w.date, 1);
    if (i > 0 && (w.offseason?.tests ?? []).some((t) => !t.result && t.date === next)) break;
    w = offseasonDay(w);
    if (offseasonPhase(w) !== cur) break;
  }
  void clubId;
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
    // Saisonstart: letzte Testspiele vor dem ersten Spieltag
    const first = humanComp(w)?.fixtures.find((f) => f.day === 1)?.date ?? '9999-12-31';
    const humanId = humanClub(w)?.id;
    if (humanId) w = playDueTests(w, humanId, first);
    return { ...w, offseason: null };
  }
  const ph = OFFSEASON_PHASES[next];
  const target = milestoneDate(world, next) ?? phaseDate(oldSeason, next)!;
  const human = humanClub(world);
  const reports: Record<string, PhaseReport> = { ...(world.offseason?.reports ?? {}) };
  /** Bericht der neuen Phase für den Verein des Managers ablegen */
  const done = (out: World, testDay = world.offseason?.testDay, make?: (hid: string) => PhaseReport | null): World => {
    const r = human && make ? make(human.id) : null;
    if (r) reports[ph.id] = r;
    const prev = out.offseason ?? world.offseason ?? OffseasonSchema.parse({ phase: next });
    const { testDay: _old, ...rest } = prev;
    void _old;
    return { ...out, offseason: { ...rest, phase: next, reports, ...(testDay ? { testDay } : {}) } };
  };
  if (!ph.newSeason) {
    w = healInjuries(marketAdvance(w, Math.max(0, daysBetween(w.date, target))), target);
    // Halle (S-02a): Baustellen, die bis zu dieser Phase fertig sind
    w = finishVenueBuilds(w, target);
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
      w = rated;
      // Schulden-Stufe 4: Sanierungsauflage für Vereine tief im Minus (Ziel bis zum Saisonwechsel)
      w = openRestructuring(w, oldSeason + 1);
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
          if (w.offseason?.board?.ultimatum) notes.push('Der Vorstand stellt ein Ultimatum: Das Saisonziel der neuen Saison muss erreicht werden.');
        }
        const conf = w.clubs.find((c) => c.id === human.id)!.boardConfidence;
        if (r) reports.review = { ...r.report, notes: [...r.report.notes.map((n) => n.startsWith('Vertrauen des Vorstands') ? n.replace(/→ \d+ %/, `→ ${conf} %`) : n), ...notes] };
      }
      return done(w, undefined, () => reports.review ?? null);
    }
    if (ph.id === 'talks') {
      // Vorstandssitzung: offene Entscheidungen trifft der Vorstand (Kontinuität, Ruhe)
      w = boardDefaults(w);
      // Sponsoren: Angebote für auslaufende und freie Flächen
      w = sponsorSummer(w);
      // Saison-Exit-Gespräche für den Verein des Managers
      if (human) w = openExitTalks(w, human.id);
      // KI im Sanierungsfall: kostenlose Vertragsauflösungen anbieten
      w = aiRestructure(w);
      const out = w;
      return done(out, undefined, (hid) => talksReport(out, hid));
    }
    let testDay = world.offseason?.testDay;
    if (ph.id === 'summer') {
      // Offene Exit-Gespräche führt der Co-Trainer; Bilanz der Kaderplanung (Zu- und Abgänge)
      w = coachTalks(w);
      // Sommerpläne: Wer keinen Plan hat, bekommt den Vorschlag des Co-Trainers
      if (human) w = coachPlans(w, human.id);
      if (human) reports.transfer = transferReport(w, human.id);
      // Großer Entwicklungsschritt: Wachstum der Jungen, Abbau der Älteren.
      // Für den Manager als „Tag der Leistungstests“ aufbereitet (keine Einzelmeldungen vorab – nichts verraten).
      const prev = w;
      const { world: dev, report } = developSummer(w, oldSeason + 1);
      w = dev;
      if (human) {
        testDay = buildTestDay(prev, w, report, human.id);
        w = { ...w, market: { ...w.market, news: [{ date: target, kind: 'info' as const, mine: true, topic: 'summer' as const, text: 'Tag der Leistungstests: Die Ergebnisse des Sommertrainings liegen vor (Spieltag › Sommerpause).' }, ...w.market.news].slice(0, 120) } };
      }
      // Nachwuchsjahrgang für alle Vereine
      w = youthIntake(w, oldSeason + 1);
      // zweite Runde Vertragsauflösungen der KI (nach Entwicklung und Nachwuchs)
      w = aiRestructure(w);
    }
    const out = w;
    return done(out, testDay, (hid) => summerReport(out, hid, testDay?.clubId === hid ? testDay : undefined));
  }
  if (ph.id === 'kickoff') {
    const prev = w;
    // offene Abwerbe-Anfragen entscheidet der Nachwuchsleiter, Abwerbe-Versuche der neuen Saison zurücksetzen
    w = resetTried(decideDueApproaches(w, target, true));
    w = healInjuries(releaseRemainingYouth(applyYouthPlans(w, oldSeason + 1, target), target), target);
    // Sponsoren: offene Flächen unterschreibt der Vorstand bzw. der Geschäftsführer
    w = sponsorKickoff(w);
    w = clearTrainingLog(resetDevRef(seasonTransition(w)));
    // Nachwuchsligen der neuen Saison (Stufen nach Auf-/Abstieg)
    w = buildYouthLeagues(w, w.season);
    // Exit-Gespräche: Moral zum Saisonstart (der Saisonwechsel setzt den Sommer-Zustand zurück, daher die Gespräche von vorher)
    w = { ...applyTalkMorale({ ...w, offseason: world.offseason }), offseason: w.offseason };
    // Neue Saison: öffentliche Ziele zurücksetzen; Vorstandssitzung umsetzen (Gehaltsrahmen, Ziel, Zuschuss, Urlaubsmoral)
    w = { ...w, clubs: w.clubs.map((c) => (c.ambition ? { ...c, ambition: 0 } : c)) };
    if (human) w = applyBoardMeeting(w, world.offseason?.board, human.id);
    w = trainingCamp(w, 0.3, `${w.season}:auftakt`);
    // Combine zum Trainingsauftakt: Leistungsdaten des eigenen Kaders
    if (human) w = runCombine(w, human.id);
    // Trainingsauftakt: erste Trainingswoche nach dem Wochenplan
    w = recoverFitness(runTraining(w, target), 2);
    const out = w;
    return done(out, undefined, (hid) => kickoffReport(prev, out, hid));
  }
  const prev = w;
  // Testspiele vor dem Beginn der neuen Phase
  if (human) w = playDueTests(w, human.id, target);
  if (ph.id === 'camp') {
    // Medientag abschließen, Dauerkarten verkaufen (alle Vereine), eigenes Trainingslager beginnt
    if (human) w = mediaDefaults(w, human.id);
    w = sellSeasonTickets(w);
    if (human) w = startCamp(w, human.id);
  }
  if (ph.id === 'preseason' && human) w = campDefaults(w, human.id);
  w = healInjuries(marketAdvance(w, Math.max(0, daysBetween(w.date, target))), target);
  w = trainingCamp(w, ph.id === 'camp' ? 1 : 0.6, `${w.season}:${ph.id}`);
  // Trainingswochen der abgelaufenen Phase; die Wochen im Trainingslager zählen anderthalbfach
  w = recoverFitness(runTraining(w, target, ph.id === 'preseason' ? 1.5 : 1), 2);
  const out = w;
  return done(out, undefined, (hid) => trainingReport(prev, out, hid, ph.id === 'preseason'));
}
