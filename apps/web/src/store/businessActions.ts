import type { StandValues, LeagueClause } from '@ehm/schema';
import type { BackerAction, PlanAssumptions, StadiumPatch, Funding, BusinessPatch, MothballKey } from '@ehm/core';
import { commander, type Act } from './types.ts';

/** Eingaben rund um Sponsoren und Stadion */
export interface BusinessActions {
  /** Halle & Ausbau (S-02a): Bau in Auftrag geben (Prüfung vorab in der Oberfläche über orderVenueBuild(...).error) */
  orderVenueBuild: (key: string, funding: Funding) => void;
  /** P-09 E21: Stufen einer Anlage stilllegen bzw. wieder öffnen (Gebühr, Wartezeit) */
  mothballVenue: (key: MothballKey, levels?: number) => void;
  reopenVenue: (key: MothballKey, levels?: number) => void;
  /** P-23 Vereinsgelände: Bauschritt, Unterhalt je Bauwerk, Renovierung, Statue für eine Legende (Prüfung vorab über groundsOptions) */
  orderGroundsBuild: (key: string) => void;
  setGroundsUpkeep: (key: string, on: boolean) => void;
  renovateGrounds: (key: string) => void;
  buildStatue: (legendId: string) => void;
  /** P-09 E10: Notausgang – Vertrag in der Notlage auflösen (verhandelt bzw. erzwungen) */
  emergencyRelease: (playerId: string, forced?: boolean) => void;
  /** K-22 L26: Aufhebungsvertrag zum Saisonende, Abfindung sofort */
  endContract: (playerId: string) => void;
  /** A-100: Jugendspieler im ersten Vertragsjahr ohne Abfindung gehen lassen, wenn ein Stärkerer vom Markt da ist */
  replaceYouth: (playerId: string) => void;
  /** P-09 E11/K-12: Krisenschritte des Managers (Stufe ab 2) – Gehaltsverzicht erbitten, Notprogramm im Betrieb */
  crisisWaiver: () => void;
  savingsProgram: () => void;
  acceptSponsor: (offerId: string) => void;
  rejectSponsor: (offerId: string) => void;
  negotiateSponsor: (offerId: string, ask: { base: number; termine: number; clause?: LeagueClause }) => void;
  setSponsorPolicy: (patch: { delegate?: boolean; strategy?: 'safe' | 'balanced' | 'bonus' }) => void;
  /** Stadion: Preise, Catering, Fanshop, Geschäftsführer, Spieltagsaktionen */
  setTicketPrices: (prices: StandValues) => void;
  setStadium: (patch: StadiumPatch) => void;
  setCateringMode: (mode: 'own' | 'lease') => void;
  /** Spieltagsaktion für ein Heimspiel (null = keine) */
  setMatchdayAction: (fixtureId: string, actionId: string | null) => void;
  /** Spieltagsaktion mit Pflichttermin: für welchen Sponsor-Vertrag sie zählt */
  setActionSponsor: (fixtureId: string, dealId: string) => void;
  /** Saisonkalkulation: Annahmen ändern, mit `fix` festschreiben */
  setSeasonPlan: (a: PlanAssumptions, fix: boolean) => void;
  /** Geldgeber ansprechen: Mäzen, Konzernzuschuss, Spendenaufruf */
  askBacker: (action: BackerAction, amount?: number) => void;
  /** Betrieb & Geschäftsstelle (S-02b): Abteilungen, Medienteam, Läden, Sicherheitsdienst, Reisen, Ausrüstung */
  setBusiness: (patch: BusinessPatch) => void;
  /** Investitionsstufe Nachwuchs/Marketing */
}

export const businessActions = (act: Act): BusinessActions => {
  const cmd = commander(act);
  return {
    orderVenueBuild: cmd('orderVenueBuild'),
    mothballVenue: cmd('mothballVenue'),
    reopenVenue: cmd('reopenVenue'),
    orderGroundsBuild: cmd('orderGroundsBuild'),
    setGroundsUpkeep: cmd('setGroundsUpkeep'),
    renovateGrounds: cmd('renovateGrounds'),
    buildStatue: cmd('buildStatue'),
    emergencyRelease: cmd('emergencyRelease'),
    endContract: cmd('endContract'),
    replaceYouth: cmd('replaceYouth'),
    crisisWaiver: cmd('crisisWaiver'),
    savingsProgram: cmd('savingsProgram'),
    setSeasonPlan: cmd('setSeasonPlan'),
    askBacker: cmd('askBacker'),
    setBusiness: cmd('setBusiness'),
    acceptSponsor: cmd('acceptOffer'),
    rejectSponsor: cmd('rejectOffer'),
    negotiateSponsor: cmd('negotiateOffer'),
    setSponsorPolicy: cmd('setSponsorPolicy'),
    setTicketPrices: cmd('setTicketPrices'),
    setStadium: cmd('setStadiumOptions'),
    setCateringMode: cmd('setCateringMode'),
    setMatchdayAction: cmd('setMatchdayAction'),
    setActionSponsor: cmd('setActionSponsor'),
  };
};
