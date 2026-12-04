import type { Position } from '@ehm/schema';
import { type MatchResult, ST, type PlanGroup } from '@ehm/core';
import { commander, type Act } from './types.ts';

/** Eingaben in der Sommerpause (und Nachwuchs, Umschulung, Entlassung) */
export interface SummerActions {
  /** Sommerpause: zur nächsten Phase (nach der letzten beginnt die Saison) */
  releaseYouth: (playerId: string) => void;
  /** Tag der Leistungstests als gesehen markieren */
  markTestDaySeen: () => void;
  /** Saisonbewertung (Z-3) als gesehen markieren */
  markReviewSeen: () => void;
  /** Fenster eines Sommer-Termins gesehen (Z-6) */
  markTerminSeen: (key: string) => void;
  /** Exit-Gespräche (Rückblick und Anliegen) und Testspiele */
  answerTalk: (playerId: string, answerId: string) => void;
  answerReview: (playerId: string, answerId: string) => void;
  coachTalks: () => void;
  scheduleTest: (date: string, opponent: string, home: boolean) => void;
  removeTest: (id: string) => void;
  coachPlanTests: () => void;
  /** Testspiel austragen (mit Ergebnis aus dem Live-Spiel oder sofort) */
  playTest: (id: string, result?: MatchResult) => void;
  /** Sommer 2: Saisonfinale, Vorstandssitzung, Medientag, Trainingslager */
  countFanVote: () => void;
  honorFarewell: (playerId: string) => void;
  runAuction: (playerIds: string[], purpose: 'club' | 'charity') => void;
  choosePackage: (id: string) => void;
  negotiateBoard: () => void;
  answerPress: (questionId: string, answerId: string) => void;
  presentJersey: (designId: string) => void;
  setSeasonTicketTerms: (discount: number, campaign: keyof typeof ST.ST_CAMPAIGN) => void;
  sellSeasonTickets: () => void;
  /** Trainingslager buchen: Camp, Starttag (ISO), Dauer in Tagen (1–14) */
  bookCamp: (id: string, start: string, days: number) => void;
  answerCampEvent: (id: string, answerId: string) => void;
  /** nach der Entlassung weiterspielen (letzte Chance) */
  lastChance: () => void;
  /** Sommer 3: Sommerpläne, Umschulung, Talenteabend */
  setPlan: (playerId: string, planId: string) => void;
  setGroupPlan: (group: PlanGroup, planId: string) => void;
  coachPlans: () => void;
  /** Alle Sommerpläne auf den Vorschlag des Co-Trainers zurücksetzen */
  resetPlans: () => void;
  startRetrain: (playerId: string, to: Position) => void;
  cancelRetrain: (playerId: string) => void;
  /** Lücken 29.11.2026: Staff-Vertragsgespräche und Kapitänswahl in der Kaderplanung */
  extendStaff: (staffId: string, years: number) => void;
  setStaffLeave: (staffId: string, leave: boolean) => void;
  chooseCaptain: (playerId: string | null) => void;
  /** Ligawechsel mit weniger Ausländerlizenzen: Ausländer abgeben (umschalten) */
  toggleImportRelease: (playerId: string) => void;
  /** Urlaubspost gelesen */
  readAwayPost: () => void;
}

export const summerActions = (act: Act): SummerActions => {
  const cmd = commander(act);
  return {
    releaseYouth: cmd('releaseYouth'),
    markTestDaySeen: () => cmd('markDevReportSeen')('athletic'),
    markReviewSeen: () => cmd('markDevReportSeen')('review'),
    markTerminSeen: cmd('markTerminSeen'),
    answerTalk: cmd('answerTalk'),
    answerReview: cmd('answerReview'),
    coachTalks: cmd('coachTalks'),
    scheduleTest: cmd('scheduleTest'),
    removeTest: cmd('removeTest'),
    coachPlanTests: cmd('coachPlanTests'),
    playTest: cmd('playTest'),
    countFanVote: cmd('countFanVote'),
    honorFarewell: cmd('honorFarewell'),
    runAuction: cmd('runAuction'),
    choosePackage: cmd('choosePackage'),
    negotiateBoard: cmd('negotiateBoard'),
    answerPress: cmd('answerPress'),
    presentJersey: cmd('presentJersey'),
    setSeasonTicketTerms: cmd('setSeasonTicketTerms'),
    sellSeasonTickets: cmd('sellSeasonTickets'),
    bookCamp: cmd('bookCamp'),
    answerCampEvent: cmd('answerCampEvent'),
    lastChance: cmd('lastChance'),
    setPlan: cmd('setPlan'),
    setGroupPlan: cmd('setGroupPlan'),
    coachPlans: cmd('coachPlans'),
    resetPlans: cmd('resetPlansToCoach'),
    startRetrain: cmd('startRetrain'),
    cancelRetrain: cmd('cancelRetrain'),
    extendStaff: cmd('extendStaff'),
    setStaffLeave: cmd('setStaffLeave'),
    chooseCaptain: cmd('chooseCaptain'),
    toggleImportRelease: cmd('toggleImportRelease'),
    readAwayPost: cmd('readAwayPost'),
  };
};
