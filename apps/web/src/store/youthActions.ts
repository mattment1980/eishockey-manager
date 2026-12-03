import type { EquipmentLevel, Housing, YouthBreadth, YouthFocus } from '@ehm/schema';
import { orderBuild, setHousing, setEquipment, setHelpers, tempUp, sendDown, extendUp, setYouthKeep, setFocus, setBreadth, type BuildKind } from '@ehm/core';
import { recommend } from '@ehm/data';
import type { Act } from './types.ts';

/** Eingaben der Jugendarbeit (S-01): Akademie, Kaderplanung, Hochziehen */
export interface YouthActions {
  orderBuild: (kind: BuildKind) => void;
  setHousing: (h: Housing) => void;
  setEquipment: (e: EquipmentLevel) => void;
  setHelpers: (n: number) => void;
  /** temporär zu den Profis (Fehlertext oder null) – Prüfung vorab in der Oberfläche */
  tempUp: (playerId: string) => void;
  sendDown: (playerId: string) => void;
  extendUp: (playerId: string) => void;
  setYouthKeep: (playerId: string, keep: boolean) => void;
  /** Ausbildungsphilosophie (S-01b) */
  setFocus: (f: YouthFocus) => void;
  setBreadth: (b: YouthBreadth) => void;
  /** Kaderplanung auf die Empfehlung des Nachwuchsleiters zurücksetzen */
  youthRecommend: () => void;
}

export const youthActions = (act: Act): YouthActions => ({
  orderBuild: (kind) => act((w, clubId) => (clubId ? orderBuild(w, clubId, kind).world : w)),
  setHousing: (h) => act((w, clubId) => (clubId ? setHousing(w, clubId, h) : w)),
  setEquipment: (e) => act((w, clubId) => (clubId ? setEquipment(w, clubId, e) : w)),
  setHelpers: (n) => act((w, clubId) => (clubId ? setHelpers(w, clubId, n) : w)),
  tempUp: (playerId) => act((w) => tempUp(w, playerId).world),
  sendDown: (playerId) => act((w) => sendDown(w, playerId)),
  extendUp: (playerId) => act((w) => extendUp(w, playerId)),
  setYouthKeep: (playerId, keep) => act((w, clubId) => (clubId ? setYouthKeep(w, clubId, playerId, keep) : w)),
  setFocus: (f) => act((w, clubId) => (clubId ? setFocus(w, clubId, f) : w)),
  setBreadth: (b) => act((w, clubId) => (clubId ? setBreadth(w, clubId, b) : w)),
  youthRecommend: () => act((w, clubId) => (clubId ? recommend(w, clubId, w.season + 1) : w)),
});
