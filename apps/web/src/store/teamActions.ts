import type { Matchplan, Training } from '@ehm/schema';
import { withdrawOffer, startWeek, hireStaff, releaseStaff, resolvePending, toggleScoutLeague, prepareMatchday, coverLineup } from '@ehm/core';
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
  setTermine: (plan: { id: string; option?: string; subject?: string; sponsor?: string }[]) => void;
  /** Antwort auf das offene Zufallsereignis; ohne Antwort entscheidet der Co-Trainer */
  decideEvent: (optionId?: string) => void;
  /** Wochenablauf: Training der anstehenden Woche ausführen */
  startWeek: () => void;
  /** Nächsten Spieltag bis zum Anpfiff vorbereiten (Training, Heilung, Ereignisse) – danach Aufstellung prüfen (S-12) */
  prepareMatchday: () => void;
  /** „KI stellt auf“: Ausfälle in der eigenen Aufstellung ersetzen, Rest bleibt */
  coverLineup: () => void;
}

export const teamActions = (act: Act): TeamActions => ({
  prepareMatchday: () => act((w) => prepareMatchday(w)),
  coverLineup: () => act((w, clubId) => (clubId ? coverLineup(w, clubId) : w)),
  setMatchplan: (plan) =>
    act((w, clubId) => ({ ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, matchplan: plan } : c)) })),
  setTraining: (patch) => act((w, clubId) => ({ ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, training: { ...c.training, ...patch } } : c)) })),
  setInjuryPlay: (playerId, play) => act((w) => ({ ...w, players: w.players.map((p) => (p.id === playerId && p.injury ? { ...p, injury: { ...p.injury, play } } : p)) })),
  hireStaff: (staffId, seasons) => act((w, clubId) => (clubId ? hireStaff(w, clubId, staffId, seasons).world : w)),
  releaseStaff: (staffId) => act((w) => releaseStaff(w, staffId)),
  withdraw: (playerId) => act((w, clubId) => (clubId ? withdrawOffer(w, playerId, clubId) : w)),
  toggleWatch: (playerId) =>
    act((w, clubId) => {
      if (!clubId || !w.scouting[clubId]) return w;
      const st = w.scouting[clubId];
      const watch = st.watch.includes(playerId) ? st.watch.filter((x) => x !== playerId) : [...st.watch, playerId];
      return { ...w, scouting: { ...w.scouting, [clubId]: { ...st, watch } } };
    }),
  toggleScoutLeague: (leagueId) => act((w, clubId) => (clubId ? toggleScoutLeague(w, clubId, leagueId) : w)),
  setScoutRegion: (scoutId, region) =>
    act((w) => ({ ...w, staff: w.staff.map((x) => (x.id === scoutId ? { ...x, region } : x)) })),
  setTermine: (plan) => act((w, clubId) => ({ ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, events: { ...c.events, plan } } : c)) })),
  decideEvent: (optionId) => act((w, clubId) => (clubId ? resolvePending(w, clubId, optionId) : w)),
  startWeek: () => act((w) => startWeek(w)),
});
