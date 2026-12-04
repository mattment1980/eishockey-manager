import type { Position } from '@ehm/schema';
import {
  releaseYouth, answerTalk, answerReview, markDevReportSeen, markTerminSeen, coachTalks, scheduleTest, removeTest, coachPlanTests, playTest, type MatchResult,
  countFanVote, honorFarewell, runAuction, choosePackage, negotiateBoard, setVacation, answerPress, presentJersey,
  setSeasonTicketTerms, sellSeasonTickets, bookCamp, answerCampEvent, lastChance, ST,
  setPlan, setGroupPlan, coachPlans, resetPlansToCoach, startRetrain, cancelRetrain, coachYouth, type PlanGroup,
  extendStaff, setStaffLeave, chooseCaptain, toggleImportRelease,
  summerOf, setSummer, readAwayPost,
} from '@ehm/core';
import { advanceOffseason } from '@ehm/data';
import type { Act } from './types.ts';

/** Eingaben in der Sommerpause (und Nachwuchs, Umschulung, Entlassung) */
export interface SummerActions {
  /** Sommerpause: zur nächsten Phase (nach der letzten beginnt die Saison) */
  advanceOffseason: () => void;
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
  setVacation: (v: 'rest' | 'plans') => void;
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
  coachYouth: () => void;
  /** Lücken 29.11.2026: Staff-Vertragsgespräche und Kapitänswahl in der Kaderplanung */
  extendStaff: (staffId: string, years: number) => void;
  setStaffLeave: (staffId: string, leave: boolean) => void;
  chooseCaptain: (playerId: string | null) => void;
  /** Ligawechsel mit weniger Ausländerlizenzen: Ausländer abgeben (umschalten) */
  toggleImportRelease: (playerId: string) => void;
  /** Urlaubspost gelesen */
  readAwayPost: () => void;
}

export const summerActions = (act: Act): SummerActions => ({
  advanceOffseason: () => act((w) => advanceOffseason(w)),
  releaseYouth: (playerId) => act((w) => releaseYouth(w, playerId)),
  markTestDaySeen: () => act((w, id) => markDevReportSeen(w, id, 'athletic')),
  markReviewSeen: () => act((w, id) => markDevReportSeen(w, id, 'review')),
  markTerminSeen: (key) => act((w, id) => markTerminSeen(w, id, key)),
  answerTalk: (playerId, answerId) => act((w) => answerTalk(w, playerId, answerId)),
  answerReview: (playerId, answerId) => act((w) => answerReview(w, playerId, answerId)),
  coachTalks: () => act((w) => coachTalks(w)),
  scheduleTest: (date, opponent, home) => act((w, id) => (id ? scheduleTest(w, id, date, opponent, home) : w)),
  removeTest: (id) => act((w, c) => (c ? removeTest(w, c, id) : w)),
  coachPlanTests: () => act((w, clubId) => (clubId ? coachPlanTests(w, clubId) : w)),
  playTest: (id, result) => act((w, clubId) => (clubId ? playTest(w, clubId, id, result) : w)),
  countFanVote: () => act((w, id) => (id ? countFanVote(w, id) : w)),
  honorFarewell: (playerId) => act((w, id) => (id ? honorFarewell(w, id, playerId) : w)),
  runAuction: (ids, purpose) => act((w, id) => (id ? runAuction(w, id, ids, purpose) : w)),
  choosePackage: (pkg) => act((w, id) => (id ? choosePackage(w, id, pkg) : w)),
  negotiateBoard: () => act((w, id) => (id ? negotiateBoard(w, id) : w)),
  setVacation: (v) => act((w, id) => (id ? setVacation(w, id, v) : w)),
  answerPress: (q, a) => act((w, id) => (id ? answerPress(w, id, q, a) : w)),
  presentJersey: (d) => act((w, id) => (id ? presentJersey(w, id, d) : w)),
  setSeasonTicketTerms: (d, c) => act((w, id) => (id ? setSeasonTicketTerms(w, id, d, c) : w)),
  sellSeasonTickets: () => act((w, id) => (id ? sellSeasonTickets(w, id) : w)),
  bookCamp: (c, start, days) => act((w, id) => (id ? bookCamp(w, id, c, start, days) : w)),
  answerCampEvent: (e, a) => act((w, id) => (id ? answerCampEvent(w, id, e, a) : w)),
  lastChance: () => act((w) => lastChance(w)),
  setPlan: (p, plan) => act((w) => setPlan(w, p, plan)),
  setGroupPlan: (g, plan) => act((w, id) => (id ? setGroupPlan(w, id, g, plan) : w)),
  coachPlans: () => act((w, id) => (id ? coachPlans(w, id) : w)),
  resetPlans: () => act((w, id) => (id ? resetPlansToCoach(w, id) : w)),
  startRetrain: (p, to) => act((w) => startRetrain(w, p, to).world),
  cancelRetrain: (p) => act((w) => cancelRetrain(w, p)),
  coachYouth: () => act((w, id) => (id ? coachYouth(w, id) : w)),
  extendStaff: (s, years) => act((w) => extendStaff(w, s, years)),
  setStaffLeave: (s, leave) => act((w) => setStaffLeave(w, s, leave)),
  chooseCaptain: (p) => act((w, id) => (id ? chooseCaptain(w, id, p) : w)),
  toggleImportRelease: (p) => act((w, id) => (id ? toggleImportRelease(w, id, p) : w)),
  readAwayPost: () => act((w, id) => readAwayPost(w, id)),
});
