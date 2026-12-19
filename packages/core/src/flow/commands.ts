/**
 * Eingaben des Managers als reine Funktionen `(world, clubId, …) => World` (X-11, Review 3; Leitplanke Multiplayer):
 * Der Store ruft sie nur auf. Später lassen sie sich als Befehle übertragen und auf dem Server gleich ausführen.
 * Jede Funktion ändert nur den Verein `clubId` bzw. dessen Spieler/Staff; ohne Verein bleibt die Welt unverändert.
 */
import type { ClubBusiness, ClubStadium, StandValues, TerminPlan, Training, World } from '@ehm/schema';
import { ClubBusinessSchema, ClubSponsorsSchema, ClubStadiumSchema, StandValuesSchema, TerminPlanSchema, TrainingSchema } from '@ehm/schema';
import { INPUT_MSG, type Refused, clubOf, fitsSchema, isDay, isOneOf, isRecord, refuseInput } from '../base/index.ts';
import { REGIONS } from '../people/index.ts';
import { bizOf } from '../business/index.ts';
import { updateClub, playsFor, contractedTo } from '../base/index.ts';
import { chooseInjuryPlay } from '../training/index.ts';
import { ACTIONS, changePrices } from '../arena/index.ts';
import { OFFSEASON_PHASES } from '../season/index.ts';
import { autoDecide } from '../marketing/index.ts';
import { businessManager } from '../people/index.ts';
import { summerOf, setSummer, gamesInWeek, mondayOf } from '../base/index.ts';
import { terminSlots } from '../effects/index.ts';

type ClubId = string | null | undefined;

/** Aufstellung setzen */

/** Training ändern (Wochenplan, Einzeltraining, Co-Trainer-Regel) */
export function setTraining(w: World, clubId: ClubId, patch: Partial<Training>): World;
export function setTraining(w: World, clubId: ClubId, patch: Partial<Training>): World | Refused {
  const club = clubOf(w, clubId ?? '');
  if (!isRecord(patch) || (club && !fitsSchema(TrainingSchema, { ...club.training, ...patch }))) return refuseInput(w);
  return updateClub(w, clubId, (c) => ({ ...c, training: { ...c.training, ...patch } }));
}

/** Angeschlagenen Spieler des Vereins einsetzen (true) oder schonen (false) */
export const setInjuryPlay = (w: World, clubId: ClubId, playerId: string, play: boolean): World => {
  if (typeof play !== 'boolean') return w;
  // einer der Wege in der Phase „angeschlagen“ (ein laufender Aufbau endet beim Einsetzen)
  return w.players.some((p) => p.id === playerId && p.injury && playsFor(p, clubId)) ? chooseInjuryPlay(w, playerId, play) : w;
};

/** Spieler auf die Beobachtungsliste der Scouts setzen oder herunternehmen */
export function toggleWatch(w: World, clubId: ClubId, playerId: string): World;
export function toggleWatch(w: World, clubId: ClubId, playerId: string): World | Refused {
  if (!clubId || !w.scouting[clubId]) return w;
  const st = w.scouting[clubId];
  if (!st.watch.includes(playerId) && !w.players.some((p) => p.id === playerId)) return refuseInput(w, INPUT_MSG.unknown);
  const watch = st.watch.includes(playerId) ? st.watch.filter((x) => x !== playerId) : [...st.watch, playerId];
  return { ...w, scouting: { ...w.scouting, [clubId]: { ...st, watch } } };
}

/** Einsatzregion eines eigenen Scouts */
export function setScoutRegion(w: World, clubId: ClubId, scoutId: string, region: string): World;
export function setScoutRegion(w: World, clubId: ClubId, scoutId: string, region: string): World | Refused {
  if (!isOneOf(region, REGIONS)) return refuseInput(w);
  return { ...w, staff: w.staff.map((x) => (x.id === scoutId && contractedTo(x, clubId) ? { ...x, region } : x)) };
}

/** Termine der nächsten Woche */
export function setTermine(w: World, clubId: ClubId, plan: TerminPlan[]): World;
export function setTermine(w: World, clubId: ClubId, plan: TerminPlan[]): World | Refused {
  if (!Array.isArray(plan) || !plan.every((t) => fitsSchema(TerminPlanSchema, t))) return refuseInput(w);
  if (!plan.every((t) => t.day === undefined || isDay(t.day))) return refuseInput(w, INPUT_MSG.date);
  // Höchstens `terminSlots` Termine je Woche (1 bei drei Spielen, sonst 2) – dieselbe Regel wie im Wochenstreifen (T-14 Sonde 6).
  // Termine, die ein Ereignis selbst eingeplant hat (`planTermin`), dürfen darüber liegen; neue kommen dann nicht mehr dazu.
  const count = (list: TerminPlan[]) => { const m = new Map<string, number>(); for (const t of list) { const wk = mondayOf(t.day ?? w.date); m.set(wk, (m.get(wk) ?? 0) + 1); } return m; };
  const before = count(clubOf(w, clubId ?? '')?.events.plan ?? []);
  if ([...count(plan)].some(([wk, n]) => n > Math.max(terminSlots(gamesInWeek(w, clubId ?? '', wk)), before.get(wk) ?? 0))) return refuseInput(w, INPUT_MSG.termine);
  return updateClub(w, clubId, (c) => ({ ...c, events: { ...c.events, plan } }));
}

/** Sponsoren-Leitlinie; übernimmt der Geschäftsführer, entscheidet er offene Angebote sofort */
export function setSponsorPolicy(w: World, clubId: ClubId, patch: { delegate?: boolean; strategy?: 'safe' | 'balanced' | 'bonus' }): World;
export function setSponsorPolicy(w: World, clubId: ClubId, patch: { delegate?: boolean; strategy?: 'safe' | 'balanced' | 'bonus' }): World | Refused {
  const club = clubOf(w, clubId ?? '');
  if (!isRecord(patch) || (club && !fitsSchema(ClubSponsorsSchema, { ...club.sponsors, ...patch }))) return refuseInput(w);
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
  
  const club = w.clubs.find((c) => c.id === clubId);
  if (!club || club.stadium.seasonTickets.season !== w.season) return false;
  const summer = w.offseason ? !OFFSEASON_PHASES[w.offseason.phase]?.newSeason : w.competitions.length > 0 && w.competitions.every((c) => c.finished);
  return !summer;
}
const PRICES_LOCKED = 'Die Ticketpreise stehen bis zum Saisonende fest – ändern kannst du sie wieder in der Sommerpause.';
export const setTicketPrices = (w: World, clubId: ClubId, prices: StandValues): World | { world: World; error: string } =>
  !fitsSchema(StandValuesSchema, prices) || !Object.values(prices).every((v) => Number.isFinite(v)) ? refuseInput(w, INPUT_MSG.number)
  : ticketPricesLocked(w, clubId) ? { world: w, error: PRICES_LOCKED } : updateClub(w, clubId, (c) => changePrices(c, prices));

export type StadiumPatch = Partial<Pick<ClubStadium, 'playoffSurcharge' | 'topSurcharge' | 'shop' | 'delegate' | 'strategy' | 'autoActions'>> & { catering?: Partial<Pick<ClubStadium['catering'], 'level' | 'pricing'>> };

/** Stadion-Einstellungen; Preise gelten die ganze Saison, auch nach Übergabe an den Geschäftsführer (P-09 E26) */
export function setStadiumOptions(w: World, clubId: ClubId, patch: StadiumPatch): World | { world: World; error: string } {
  if (!isRecord(patch) || (patch.catering !== undefined && !isRecord(patch.catering))) return refuseInput(w);
  const club = clubOf(w, clubId ?? '');
  if (club && !fitsSchema(ClubStadiumSchema, { ...club.stadium, ...patch, catering: { ...club.stadium.catering, ...(patch.catering ?? {}) } })) return refuseInput(w);
  // P-09 E26 (Matthias 08.12.2026): Playoff- und Topspiel-Aufschlag gehören zur Preisstruktur der Saison und sind mit den Preisen gesperrt
  if ((patch.playoffSurcharge !== undefined || patch.topSurcharge !== undefined) && ticketPricesLocked(w, clubId)) return { world: w, error: PRICES_LOCKED };
  const x = updateClub(w, clubId, (c) => ({ ...c, stadium: { ...c.stadium, ...patch, catering: { ...c.stadium.catering, ...(patch.catering ?? {}) } } }));
  return x;
}

/** Spieltagsaktion für ein Heimspiel (null = keine) */
export function setMatchdayAction(w: World, clubId: ClubId, fixtureId: string, actionId: string | null): World;
export function setMatchdayAction(w: World, clubId: ClubId, fixtureId: string, actionId: string | null): World | Refused {
  if (typeof fixtureId !== 'string' || (actionId !== null && !ACTIONS.some((a) => a.id === actionId))) return refuseInput(w);
  return updateClub(w, clubId, (c) => {
    const actions = { ...c.stadium.actions };
    if (actionId) actions[fixtureId] = actionId; else delete actions[fixtureId];
    return { ...c, stadium: { ...c.stadium, actions } };
  });
}

/** Spieltagsaktion mit Pflichttermin: für welchen Sponsor-Vertrag sie zählt */
export function setActionSponsor(w: World, clubId: ClubId, fixtureId: string, dealId: string): World;
export function setActionSponsor(w: World, clubId: ClubId, fixtureId: string, dealId: string): World | Refused {
  if (typeof fixtureId !== 'string' || typeof dealId !== 'string') return refuseInput(w);
  return updateClub(w, clubId, (c) => ({ ...c, stadium: { ...c.stadium, actionSponsors: { ...c.stadium.actionSponsors, [fixtureId]: dealId } } }));
}

/** Magazin „Eiszeit“ (L-02): Fenster der Ausgabe `no` gezeigt (seen) bzw. Ausgabe gelesen (read) */
export const markMagazine = (w: World, clubId: ClubId, no: number, what: 'seen' | 'read'): World =>
  updateClub(w, clubId, (c) => {
    if (!c.magazine) return c;
    return { ...c, magazine: { ...c.magazine, issues: c.magazine.issues.map((i) => (i.no === no ? { ...i, seen: true, read: what === 'read' ? true : i.read } : i)) } };
  });

/** Betrieb & Geschäftsstelle (S-02b): Abteilungen, Medienteam, Läden, Sicherheitsdienst, Reisen, Ausrüstung (wirkt ab sofort) */
export type BusinessPatch = Partial<Pick<ClubBusiness, 'media' | 'security' | 'travel' | 'equipment'>> & { office?: Partial<ClubBusiness['office']>; shops?: Partial<ClubBusiness['shops']> };
export function setBusiness(w: World, clubId: ClubId, patch: BusinessPatch): World;
export function setBusiness(w: World, clubId: ClubId, patch: BusinessPatch): World | Refused {
  if (!isRecord(patch) || (patch.office !== undefined && !isRecord(patch.office)) || (patch.shops !== undefined && !isRecord(patch.shops))) return refuseInput(w);
  const club = clubOf(w, clubId ?? '');
  if (club) {
    const b = bizOf(club);
    if (!fitsSchema(ClubBusinessSchema, { ...b, ...patch, office: { ...b.office, ...patch.office }, shops: { ...b.shops, ...patch.shops } })) return refuseInput(w);
  }
  return updateClub(w, clubId, (c) => {
    const b = bizOf(c);
    const office = { ...b.office, ...patch.office };
    return {
      ...c,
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
  typeof key === 'string' && clubId && !summerOf(w, clubId).seen.includes(key) ? setSummer(w, clubId, (x) => ({ ...x, seen: [...x.seen, key].slice(-80) })) : w;
