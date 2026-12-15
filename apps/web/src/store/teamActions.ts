import type { LoadLevel, LoadPlanEntry, Matchplan, Rotation, Search, ShortCamp, TerminPlan, Training } from '@ehm/schema';
import { commander, type Act } from './types.ts';

/** Eingaben rund um Mannschaft und Woche: Aufstellung, Training, Lazarett, Staff, Scouting, Termine, Markt */
export interface TeamActions {
  setMatchplan: (plan: Matchplan) => void;
  /** Training des eigenen Vereins ändern (Wochenplan, Einzeltraining, Co-Trainer-Regel) */
  setTraining: (patch: Partial<Training>) => void;
  /** Angeschlagenen Spieler einsetzen (true) oder schonen (false) */
  setInjuryPlay: (playerId: string, play: boolean) => void;
  /** Staff-Markt */
  hireStaff: (staffId: string, seasons: number) => void;
  releaseStaff: (staffId: string) => void;
  toggleWatch: (playerId: string) => void;
  /** Liga von den Scouts beobachten lassen (umschalten) */
  toggleScoutLeague: (leagueId: string) => void;
  withdraw: (playerId: string) => void;
  setScoutRegion: (scoutId: string, region: string) => void;
  /** Events: Termine der nächsten Woche festlegen, Zufallsereignis entscheiden */
  setTermine: (plan: TerminPlan[]) => void;
  /** Antwort auf das offene Zufallsereignis; ohne Antwort entscheidet der Co-Trainer */
  decideEvent: (optionId?: string) => void;
  /** Wochenablauf: Training der anstehenden Woche ausführen */
  /** Nächsten Spieltag bis zum Anpfiff vorbereiten (Training, Heilung, Ereignisse) – danach Aufstellung prüfen (S-12) */
  prepareMatchday: () => void;
  /** „KI stellt auf“: Ausfälle in der eigenen Aufstellung ersetzen, Rest bleibt */
  coverLineup: () => void;
  /** Magazin „Eiszeit“: Ausgabe als gezeigt bzw. gelesen markieren */
  markMagazine: (no: number, what: 'seen' | 'read') => void;
  /** Z-4: Suchaufträge an den Sportdirektor (Voraussetzungen prüft die Oberfläche vorher: Sportdirektor, Höchstzahl) */
  addSearch: (input: Partial<Search>) => void;
  updateSearch: (id: string, patch: Partial<Search>) => void;
  removeSearch: (id: string) => void;
  moveSearch: (id: string, dir: -1 | 1) => void;
  /** Meldungen des Sportdirektors gesehen */
  markReportsSeen: () => void;
  /** Z-5: Baustellen-Ereignis beantworten (ohne Wahl: Standard), Meilenstein-Fenster und Tryout-Ende gesehen */
  decideSite: (optionId?: string) => void;
  markSiteNotice: (key: string) => void;
  markTryoutSeen: (callId: string) => void;
  /** P-12: Pressekonferenz – Frage beantworten; Psychologe (bzw. Co-Trainer) um Rat fragen; Suspendieren und Aufheben */
  answerPk: (questionId: string, answerId: string) => void;
  askPsychologist: () => void;
  suspendPlayer: (playerId: string, games: number) => void;
  liftSuspension: (playerId: string) => void;
  /** P-25: Aufbau nach Verletzung beginnen (Physio oder Spezialklinik) bzw. abbrechen */
  startRehab: (playerId: string, kind: 'physio' | 'clinic') => void;
  stopRehab: (playerId: string) => void;
  /** P-25: Saisonplan der Belastungsphasen, Bremse des Co-Trainers, Rotation, Belastungsstufe je Spieler, Diagnostik, Kurz-Trainingslager */
  setLoadPlan: (entries: LoadPlanEntry[]) => void;
  resetLoadPlanToCoach: () => void;
  setBrake: (start: string, off: boolean) => void;
  setRotationRule: (rule: Partial<Rotation>) => void;
  setLoadLevel: (playerId: string, level: LoadLevel) => void;
  setDiagnostics: (level: number) => void;
  bookShortCamp: (kind: ShortCamp['kind'], start: string, days: number) => void;
  cancelShortCamp: (start: string) => void;
}

export const teamActions = (act: Act): TeamActions => {
  const cmd = commander(act);
  return {
    prepareMatchday: cmd('prepareMatchday'),
    coverLineup: cmd('coverLineup'),
    markMagazine: cmd('markMagazine'),
    setMatchplan: cmd('setMatchplan'),
    setTraining: cmd('setTraining'),
    setInjuryPlay: cmd('setInjuryPlay'),
    hireStaff: cmd('hireStaff'),
    releaseStaff: cmd('releaseStaff'),
    withdraw: cmd('withdrawOffer'),
    toggleWatch: cmd('toggleWatch'),
    toggleScoutLeague: cmd('toggleScoutLeague'),
    setScoutRegion: cmd('setScoutRegion'),
    setTermine: cmd('setTermine'),
    decideEvent: cmd('resolvePending'),
    addSearch: cmd('addSearch'),
    updateSearch: cmd('updateSearch'),
    removeSearch: cmd('removeSearch'),
    moveSearch: cmd('moveSearch'),
    markReportsSeen: cmd('markReportsSeen'),
    decideSite: cmd('resolveSite'),
    markSiteNotice: cmd('markSiteNotice'),
    markTryoutSeen: cmd('markTryoutSeen'),
    answerPk: cmd('answerPk'),
    askPsychologist: cmd('askPsychologist'),
    suspendPlayer: cmd('suspendPlayer'),
    liftSuspension: cmd('liftSuspension'),
    startRehab: cmd('startRehab'),
    stopRehab: cmd('stopRehab'),
    setLoadPlan: cmd('setLoadPlan'),
    resetLoadPlanToCoach: cmd('resetLoadPlanToCoach'),
    setBrake: cmd('setBrake'),
    setRotationRule: cmd('setRotationRule'),
    setLoadLevel: cmd('setLoadLevel'),
    setDiagnostics: cmd('setDiagnostics'),
    bookShortCamp: cmd('bookShortCamp'),
    cancelShortCamp: cmd('cancelShortCamp'),
  };
};
