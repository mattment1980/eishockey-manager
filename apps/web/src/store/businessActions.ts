import type { ClubStadium, StandValues } from '@ehm/schema';
import { setInvestment, type InvestLevel, askBacker, type BackerAction, setSeasonPlan, type PlanAssumptions, acceptOffer, rejectOffer, negotiateOffer, autoDecide, businessManager, changePrices, setCateringMode, stadiumMonth } from '@ehm/core';
import type { Act } from './types.ts';

/** Eingaben rund um Sponsoren und Stadion */
export interface BusinessActions {
  acceptSponsor: (offerId: string) => void;
  rejectSponsor: (offerId: string) => void;
  negotiateSponsor: (offerId: string, ask: { base: number; termine: number }) => void;
  setSponsorPolicy: (patch: { delegate?: boolean; strategy?: 'safe' | 'balanced' | 'bonus' }) => void;
  /** Stadion: Preise, Catering, Fanshop, Geschäftsführer, Spieltagsaktionen */
  setTicketPrices: (prices: StandValues) => void;
  setStadium: (patch: Partial<Pick<ClubStadium, 'playoffSurcharge' | 'topSurcharge' | 'shop' | 'delegate' | 'strategy' | 'autoActions'>> & { catering?: Partial<Pick<ClubStadium['catering'], 'level' | 'pricing'>> }) => void;
  setCateringMode: (mode: 'own' | 'lease') => void;
  /** Spieltagsaktion für ein Heimspiel (null = keine) */
  setMatchdayAction: (fixtureId: string, actionId: string | null) => void;
  /** Spieltagsaktion mit Pflichttermin: für welchen Sponsor-Vertrag sie zählt */
  setActionSponsor: (fixtureId: string, dealId: string) => void;
  /** Saisonkalkulation: Annahmen ändern, mit `fix` festschreiben */
  setSeasonPlan: (a: PlanAssumptions, fix: boolean) => void;
  /** Geldgeber ansprechen: Mäzen, Konzernzuschuss, Spendenaufruf */
  askBacker: (action: BackerAction) => void;
  /** Investitionsstufe Nachwuchs/Marketing */
  setInvestment: (area: 'youth' | 'marketing', level: InvestLevel) => void;
}

export const businessActions = (act: Act): BusinessActions => ({
  setSeasonPlan: (a, fix) => act((w, clubId) => (clubId ? setSeasonPlan(w, clubId, a, fix) : w)),
  askBacker: (action) => act((w, clubId) => (clubId ? askBacker(w, clubId, action).world : w)),
  setInvestment: (area, level) => act((w, clubId) => (clubId ? setInvestment(w, clubId, area, level) : w)),
  acceptSponsor: (offerId) => act((w, clubId) => (clubId ? acceptOffer(w, clubId, offerId) : w)),
  rejectSponsor: (offerId) => act((w, clubId) => (clubId ? rejectOffer(w, clubId, offerId) : w)),
  negotiateSponsor: (offerId, ask) => act((w, clubId) => (clubId ? negotiateOffer(w, clubId, offerId, ask).world : w)),
  setSponsorPolicy: (patch) => act((w, clubId) => {
    let x = { ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, sponsors: { ...c.sponsors, ...patch } } : c)) };
    // Geschäftsführer übernimmt: offene Angebote sofort entscheiden
    if (clubId && patch.delegate && businessManager(x, clubId)) x = autoDecide(x, clubId, 'gm');
    return x;
  }),
  setTicketPrices: (prices) => act((w, clubId) => ({ ...w, clubs: w.clubs.map((c) => (c.id === clubId ? changePrices(c, prices) : c)) })),
  setStadium: (patch) => act((w, clubId) => {
    const x = {
      ...w,
      clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, stadium: { ...c.stadium, ...patch, catering: { ...c.stadium.catering, ...(patch.catering ?? {}) } } } : c)),
    };
    // Geschäftsführer übernimmt die Preise: sofort nach Leitlinie setzen (nur der eigene Verein)
    return clubId && (patch.delegate || patch.strategy) && businessManager(x, clubId)
      ? stadiumMonth(x, clubId)
      : x;
  }),
  setCateringMode: (mode) => act((w, clubId) => (clubId ? setCateringMode(w, clubId, mode) : w)),
  setMatchdayAction: (fixtureId, actionId) => act((w, clubId) => ({
    ...w,
    clubs: w.clubs.map((c) => {
      if (c.id !== clubId) return c;
      const actions = { ...c.stadium.actions };
      if (actionId) actions[fixtureId] = actionId; else delete actions[fixtureId];
      return { ...c, stadium: { ...c.stadium, actions } };
    }),
  })),
  setActionSponsor: (fixtureId, dealId) => act((w, clubId) => ({
    ...w,
    clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, stadium: { ...c.stadium, actionSponsors: { ...c.stadium.actionSponsors, [fixtureId]: dealId } } } : c)),
  })),
});
