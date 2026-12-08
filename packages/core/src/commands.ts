/**
 * Eingaben des Managers als reine Funktionen `(world, clubId, …) => World` (X-11, Review 3; Leitplanke Multiplayer):
 * Der Store ruft sie nur auf. Später lassen sie sich als Befehle übertragen und auf dem Server gleich ausführen.
 * Jede Funktion ändert nur den Verein `clubId` bzw. dessen Spieler/Staff; ohne Verein bleibt die Welt unverändert.
 */
import type { ClubBusiness, ClubStadium, Matchplan, StandValues, TerminPlan, Training, World } from '@ehm/schema';
import { bizOf } from './business/effects.ts';
import { updateClub } from './update.ts';
import { changePrices } from './stadium/prices.ts';
import { P09 } from './config/p09.ts';
import { OFFSEASON_PHASES } from './offseason.ts';
import { stadiumMonth } from './stadium/planning.ts';
import { autoDecide } from './sponsors/negotiate.ts';
import { businessManager } from './sponsors/people.ts';
import { summerOf, setSummer } from './summerState.ts';

type ClubId = string | null | undefined;

/** Aufstellung setzen */
export const setMatchplan = (w: World, clubId: ClubId, plan: Matchplan): World => updateClub(w, clubId, (c) => ({ ...c, matchplan: plan }));

/** Training ändern (Wochenplan, Einzeltraining, Co-Trainer-Regel) */
export const setTraining = (w: World, clubId: ClubId, patch: Partial<Training>): World =>
  updateClub(w, clubId, (c) => ({ ...c, training: { ...c.training, ...patch } }));

/** Angeschlagenen Spieler des Vereins einsetzen (true) oder schonen (false) */
export const setInjuryPlay = (w: World, clubId: ClubId, playerId: string, play: boolean): World => ({
  ...w,
  players: w.players.map((p) => (p.id === playerId && p.injury && p.contract?.clubId === clubId ? { ...p, injury: { ...p.injury, play } } : p)),
});

/** Spieler auf die Beobachtungsliste der Scouts setzen oder herunternehmen */
export function toggleWatch(w: World, clubId: ClubId, playerId: string): World {
  if (!clubId || !w.scouting[clubId]) return w;
  const st = w.scouting[clubId];
  const watch = st.watch.includes(playerId) ? st.watch.filter((x) => x !== playerId) : [...st.watch, playerId];
  return { ...w, scouting: { ...w.scouting, [clubId]: { ...st, watch } } };
}

/** Einsatzregion eines eigenen Scouts */
export const setScoutRegion = (w: World, clubId: ClubId, scoutId: string, region: string): World => ({
  ...w,
  staff: w.staff.map((x) => (x.id === scoutId && x.contract?.clubId === clubId ? { ...x, region } : x)),
});

/** Termine der nächsten Woche */
export const setTermine = (w: World, clubId: ClubId, plan: TerminPlan[]): World =>
  updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, plan } }));

/** Sponsoren-Leitlinie; übernimmt der Geschäftsführer, entscheidet er offene Angebote sofort */
export function setSponsorPolicy(w: World, clubId: ClubId, patch: { delegate?: boolean; strategy?: 'safe' | 'balanced' | 'bonus' }): World {
  let x = updateClub(w, clubId, (c) => ({ ...c, sponsors: { ...c.sponsors, ...patch } }));
  if (clubId && patch.delegate && businessManager(x, clubId)) x = autoDecide(x, clubId, 'gm');
  return x;
}

/** Eintrittspreise je Bereich */
/**
 * P-09 E26: Ticketpreise gelten die ganze Saison. Gesperrt ab dem Dauerkartenverkauf bis zum Saisonende (Playoffs eingeschlossen);
 * frei in der Sommerpause vor dem Saisonwechsel und danach bis zum Dauerkartenverkauf.
 */
export function ticketPricesLocked(w: World, clubId: ClubId): boolean {
  if (!P09.B1) return false;
  const club = w.clubs.find((c) => c.id === clubId);
  if (!club || club.stadium.seasonTickets.season !== w.season) return false;
  const summer = w.offseason ? !OFFSEASON_PHASES[w.offseason.phase]?.newSeason : w.competitions.length > 0 && w.competitions.every((c) => c.finished);
  return !summer;
}
const PRICES_LOCKED = 'Die Ticketpreise stehen bis zum Saisonende fest – ändern kannst du sie wieder in der Sommerpause.';
export const setTicketPrices = (w: World, clubId: ClubId, prices: StandValues): World | { world: World; error: string } =>
  ticketPricesLocked(w, clubId) ? { world: w, error: PRICES_LOCKED } : updateClub(w, clubId, (c) => changePrices(c, prices));

export type StadiumPatch = Partial<Pick<ClubStadium, 'playoffSurcharge' | 'topSurcharge' | 'shop' | 'delegate' | 'strategy' | 'autoActions'>> & { catering?: Partial<Pick<ClubStadium['catering'], 'level' | 'pricing'>> };

/** Stadion-Einstellungen; übernimmt der Geschäftsführer die Preise, setzt er sie sofort nach Leitlinie */
export function setStadiumOptions(w: World, clubId: ClubId, patch: StadiumPatch): World | { world: World; error: string } {
  // P-09 E26 (Matthias 08.12.2026): Playoff- und Topspiel-Aufschlag gehören zur Preisstruktur der Saison und sind mit den Preisen gesperrt
  if ((patch.playoffSurcharge !== undefined || patch.topSurcharge !== undefined) && ticketPricesLocked(w, clubId)) return { world: w, error: PRICES_LOCKED };
  const x = updateClub(w, clubId, (c) => ({ ...c, stadium: { ...c.stadium, ...patch, catering: { ...c.stadium.catering, ...(patch.catering ?? {}) } } }));
  return clubId && (patch.delegate || patch.strategy) && businessManager(x, clubId) ? stadiumMonth(x, clubId) : x;
}

/** Spieltagsaktion für ein Heimspiel (null = keine) */
export const setMatchdayAction = (w: World, clubId: ClubId, fixtureId: string, actionId: string | null): World =>
  updateClub(w, clubId, (c) => {
    const actions = { ...c.stadium.actions };
    if (actionId) actions[fixtureId] = actionId; else delete actions[fixtureId];
    return { ...c, stadium: { ...c.stadium, actions } };
  });

/** Spieltagsaktion mit Pflichttermin: für welchen Sponsor-Vertrag sie zählt */
export const setActionSponsor = (w: World, clubId: ClubId, fixtureId: string, dealId: string): World =>
  updateClub(w, clubId, (c) => ({ ...c, stadium: { ...c.stadium, actionSponsors: { ...c.stadium.actionSponsors, [fixtureId]: dealId } } }));

/** Magazin „Eiszeit“ (L-02): Fenster der Ausgabe `no` gezeigt (seen) bzw. Ausgabe gelesen (read) */
export const markMagazine = (w: World, clubId: ClubId, no: number, what: 'seen' | 'read'): World =>
  updateClub(w, clubId, (c) => {
    if (!c.magazine) return c;
    return { ...c, magazine: { ...c.magazine, issues: c.magazine.issues.map((i) => (i.no === no ? { ...i, seen: true, read: what === 'read' ? true : i.read } : i)) } };
  });

/** Betrieb & Geschäftsstelle (S-02b): Abteilungen, Medienteam, Läden, Sicherheitsdienst, Reisen, Ausrüstung (wirkt ab sofort) */
export type BusinessPatch = Partial<Pick<ClubBusiness, 'media' | 'security' | 'travel' | 'equipment'>> & { office?: Partial<ClubBusiness['office']>; shops?: Partial<ClubBusiness['shops']> };
export function setBusiness(w: World, clubId: ClubId, patch: BusinessPatch): World {
  return updateClub(w, clubId, (c) => {
    const b = bizOf(c);
    const office = { ...b.office, ...patch.office };
    return {
      ...c,
      // Marketing-Stufe auch im alten Feld (Anzeige Investitionen, alte Auswertungen)
      investments: { ...c.investments, marketing: office.marketing },
      business: { ...b, ...patch, office, shops: { ...b.shops, ...patch.shops } },
    };
  });
}

/** Urlaubspost gelesen (Sommerpause): Sammelstart zurücksetzen */
export function readAwayPost(w: World, clubId: ClubId): World {
  if (!clubId || !summerOf(w, clubId).away) return w;
  return setSummer(w, clubId, (s) => ({ ...s, away: undefined }));
}

/** Entwicklungsbericht (Saisonbewertung bzw. Tag der Leistungstests) als gesehen markieren (Z-3) */
export const markDevReportSeen = (w: World, clubId: ClubId, kind: 'review' | 'athletic'): World => {
  if (!clubId) return w;
  const s = summerOf(w, clubId);
  const rep = kind === 'review' ? s.review : s.testDay;
  if (!rep || rep.seen) return w;
  return setSummer(w, clubId, (x) => (kind === 'review' ? { ...x, review: { ...rep, seen: true } } : { ...x, testDay: { ...rep, seen: true } }));
};

/** Fenster eines Sommer-Termins gesehen (Z-6; Schlüssel „Datum:Termin“) */
export const markTerminSeen = (w: World, clubId: ClubId, key: string): World =>
  clubId && !summerOf(w, clubId).seen.includes(key) ? setSummer(w, clubId, (x) => ({ ...x, seen: [...x.seen, key].slice(-80) })) : w;
