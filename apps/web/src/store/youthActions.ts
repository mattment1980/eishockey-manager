import type { EquipmentLevel, Housing, YouthBreadth, YouthFocus } from '@ehm/schema';
import type { BuildKind, ApproachChoice, PoachOffer } from '@ehm/core';
import type { CoopTerms } from '@ehm/schema';
import { commander, type Act } from './types.ts';

/** Eingaben der Jugendarbeit (S-01): Akademie, Kaderplanung, Hochziehen */
export interface YouthActions {
  orderBuild: (kind: BuildKind) => void;
  /** P-09 E21: Stufe stilllegen (Eisfläche, Leistungszentrum) bzw. Stillgelegtes wieder öffnen */
  mothballAcademy: (kind: 'rink' | 'center') => void;
  reopenAcademy: (kind: BuildKind) => void;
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
  /** Abwerbung (S-01b): Entscheidung zu einer Anfrage, Angebot an ein Talent eines anderen Vereins */
  resolveApproach: (choice: ApproachChoice) => void;
  poachTalent: (playerId: string, offer: PoachOffer) => void;
  /** K-18 Stufe 2: Kooperation anbieten bzw. beantworten, Förderspieler abgeben und zurückrufen */
  offerCoop: (partnerId: string, terms: CoopTerms) => void;
  answerCoop: (offerId: string, accept: boolean) => void;
  sendOnLoan: (playerId: string) => void;
  recallLoan: (playerId: string) => void;
}

export const youthActions = (act: Act): YouthActions => {
  const cmd = commander(act);
  return {
    orderBuild: cmd('orderBuild'),
    mothballAcademy: cmd('mothballAcademy'),
    reopenAcademy: cmd('reopenAcademy'),
    setHousing: cmd('setHousing'),
    setEquipment: cmd('setEquipment'),
    setHelpers: cmd('setHelpers'),
    tempUp: cmd('tempUp'),
    sendDown: cmd('sendDown'),
    extendUp: cmd('extendUp'),
    setYouthKeep: cmd('setYouthKeep'),
    setFocus: cmd('setFocus'),
    setBreadth: cmd('setBreadth'),
    youthRecommend: cmd('recommend'),
    resolveApproach: cmd('resolveApproach'),
    poachTalent: cmd('poachTalent'),
    offerCoop: cmd('offerCoop'),
    answerCoop: cmd('answerCoop'),
    sendOnLoan: cmd('sendOnLoan'),
    recallLoan: cmd('recallLoan'),
  };
};
