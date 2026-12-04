import type { Matchplan, Search, TerminPlan, Training } from '@ehm/schema';
import { withdrawOffer, startWeek, hireStaff, releaseStaff, resolvePending, toggleScoutLeague, prepareMatchday, coverLineup, setMatchplan, setTraining, setInjuryPlay, toggleWatch, setScoutRegion, setTermine, markMagazine, addSearch, updateSearch, removeSearch, moveSearch, markReportsSeen, resolveSite, markSiteNotice, markTryoutSeen } from '@ehm/core';
import type { Act } from './types.ts';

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
  startWeek: () => void;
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
}

export const teamActions = (act: Act): TeamActions => ({
  prepareMatchday: () => act((w) => prepareMatchday(w)),
  coverLineup: () => act((w, clubId) => (clubId ? coverLineup(w, clubId) : w)),
  markMagazine: (no, what) => act((w, clubId) => markMagazine(w, clubId, no, what)),
  setMatchplan: (plan) => act((w, clubId) => setMatchplan(w, clubId, plan)),
  setTraining: (patch) => act((w, clubId) => setTraining(w, clubId, patch)),
  setInjuryPlay: (playerId, play) => act((w, clubId) => setInjuryPlay(w, clubId, playerId, play)),
  hireStaff: (staffId, seasons) => act((w, clubId) => (clubId ? hireStaff(w, clubId, staffId, seasons).world : w)),
  releaseStaff: (staffId) => act((w) => releaseStaff(w, staffId)),
  withdraw: (playerId) => act((w, clubId) => (clubId ? withdrawOffer(w, playerId, clubId) : w)),
  toggleWatch: (playerId) => act((w, clubId) => toggleWatch(w, clubId, playerId)),
  toggleScoutLeague: (leagueId) => act((w, clubId) => (clubId ? toggleScoutLeague(w, clubId, leagueId) : w)),
  setScoutRegion: (scoutId, region) => act((w, clubId) => setScoutRegion(w, clubId, scoutId, region)),
  setTermine: (plan) => act((w, clubId) => setTermine(w, clubId, plan)),
  decideEvent: (optionId) => act((w, clubId) => (clubId ? resolvePending(w, clubId, optionId) : w)),
  startWeek: () => act((w) => startWeek(w)),
  addSearch: (input) => act((w, clubId) => (clubId ? addSearch(w, clubId, input).world : w)),
  updateSearch: (id, patch) => act((w, clubId) => (clubId ? updateSearch(w, clubId, id, patch) : w)),
  removeSearch: (id) => act((w, clubId) => (clubId ? removeSearch(w, clubId, id) : w)),
  moveSearch: (id, dir) => act((w, clubId) => (clubId ? moveSearch(w, clubId, id, dir) : w)),
  markReportsSeen: () => act((w, clubId) => (clubId ? markReportsSeen(w, clubId) : w)),
  decideSite: (optionId) => act((w, clubId) => (clubId ? resolveSite(w, clubId, optionId) : w)),
  markSiteNotice: (key) => act((w, clubId) => (clubId ? markSiteNotice(w, clubId, key) : w)),
  markTryoutSeen: (callId) => act((w, clubId) => (clubId ? markTryoutSeen(w, clubId, callId) : w)),
});
