/**
 * **Alle Eingaben eines Managers an einer Stelle** (X-17b, Architektur-Review 4).
 *
 * Jede Eingabe hat dieselbe Form: `(world, clubId, …Angaben)`, aufgerufen über `runCommand(world, clubId, name, …Angaben)`
 * mit dem Ergebnis `{ world, error?, reply }`. Die Oberfläche (Store) ruft nur noch `runCommand` auf – keine Eingabe-Funktion
 * direkt (Test `tests/flow/eingaben.test.ts`). Damit ist eine Eingabe ein Name plus Angaben: übertragbar, protokollierbar,
 * und die Grundlage für mehrere Manager.
 *
 * Die Regeln selbst bleiben beim jeweiligen Teilsystem in `core` (hier steht keine Spiellogik). Diese Liste ergänzt nur:
 *  - die einheitliche Form (auch für Funktionen, die bisher keinen Verein bekamen),
 *  - die Prüfung, dass Spieler, Staff oder Gespräch zum handelnden Verein gehören (`own…`),
 *  - eine einheitliche Fehlermeldung.
 *
 * Neue Eingabe: Funktion im Teilsystem schreiben (kleine in `flow/commands.ts`), hier eintragen, im Store mit `cmd('name')` anbinden.
 */
import { acceptOffer, negotiateOffer, rejectOffer } from '../marketing/index.ts';
import { addSearch, answerAgent, crisisWaiver, emergencyRelease, endContract, markReportsSeen, markTryoutSeen, moveSearch, offerTermination, removeSearch, replaceYouth, savingsProgram, updateSearch } from '../club/index.ts';
import { answerCampEvent, bookCamp, bookShortCamp, cancelShortCamp, setDiagnostics, cancelRetrain, coachPlans, coverLineup, resetLoadPlanToCoach, resetPlansToCoach, setBrake, setGroupPlan, setLoadLevel, setLoadPlan, setPlan, setRotationRule, startRehab, startRetrain, stopRehab } from '../training/index.ts';
import { answerCoop, offerCoop, recallLoan, recommend, releaseYouth, sendOnLoan, signYouth } from '../youth/index.ts';
import { answerPress, presentJersey } from '../media/index.ts';
import { askBacker, leadLog } from '../lead/index.ts';
import { chooseCaptain } from '../lineup/index.ts';
import { choosePackage, lastChance, negotiateBoard } from '../board/index.ts';
import { coachPlanTests, playTest, removeTest, scheduleTest } from './testGames.ts';
import { answerReview, answerTalk, coachTalks, countFanVote, honorFarewell, runAuction } from '../season/index.ts';
import { extendStaff, hireStaff, releaseStaff, setStaffLeave, toggleScoutLeague } from '../people/index.ts';
import { markDevReportSeen, markMagazine, markTerminSeen, readAwayPost, setActionSponsor, setBusiness, setInjuryPlay, setMatchdayAction, setScoutRegion, setSponsorPolicy, setStadiumOptions, setTermine, setTicketPrices, setTraining, toggleWatch } from './commands.ts';
import { markSiteNotice, mothballVenue, orderGroundsBuild, orderVenueBuild, setGroundsUpkeep, reopenVenue, resolveSite, sellSeasonTickets, setCateringMode, setSeasonTicketTerms } from '../arena/index.ts';
import { extendUp, mothballAcademy, orderBuild, poachTalent, reopenAcademy, resolveApproach, sendDown, setBreadth, setEquipment, setFocus, setHelpers, setHousing, setYouthKeep, tempUp } from '../academy/index.ts';
import { resolvePending } from './eventWeek.ts';
import { setSeasonPlan } from '../finance/index.ts';
import { INPUT_MSG, clubOf, contractedTo, toggleImportRelease } from '../base/index.ts';
import { prepareMatchday } from './matchday.ts';
import { refreshLineup, submitOffer, withdrawOffer } from '../market/index.ts';
import type { World } from '@ehm/schema';
import { askPsychologist } from './psychologist.ts';
import { liftSuspension, setMatchplanP12, suspendPlayer } from './personnel.ts';
import { answerPk } from './press.ts';

type Out = World | { world: World; error?: string };

export const NOT_YOURS = 'Gehört nicht zum eigenen Verein.';
const refuse = (world: World): { world: World; error: string } => ({ world, error: NOT_YOURS });

/** Spieler gehört zum Verein: laufender oder künftiger Vertrag, oder Talent aus dem eigenen Nachwuchs */
export function ownsPlayer(world: World, clubId: string, playerId: string): boolean {
  const p = world.players.find((x) => x.id === playerId);
  return !!p && (contractedTo(p, clubId) || p.nextContract?.clubId === clubId || p.youthClub === clubId);
}
/** Staff steht beim Verein unter Vertrag */
export const ownsStaff = (world: World, clubId: string, staffId: string): boolean => world.staff.some((s) => s.id === staffId && contractedTo(s, clubId));
/** Für den Spieler ist beim Verein ein Exit-Gespräch angesetzt */
const ownsTalk = (world: World, clubId: string, playerId: string): boolean => !!clubOf(world, clubId)?.summer?.talks[playerId];

/** Eingabe zu einem eigenen Spieler / eigenen Staff / eigenen Gespräch – sonst abgelehnt, die Welt bleibt unverändert */
const ownPlayer = <A extends unknown[], R extends Out>(fn: (w: World, id: string, ...a: A) => R) => (w: World, clubId: string, id: string, ...a: A) => (ownsPlayer(w, clubId, id) ? fn(w, id, ...a) : refuse(w));
const ownStaff = <A extends unknown[], R extends Out>(fn: (w: World, id: string, ...a: A) => R) => (w: World, clubId: string, id: string, ...a: A) => (ownsStaff(w, clubId, id) ? fn(w, id, ...a) : refuse(w));
const ownTalk = <A extends unknown[], R extends Out>(fn: (w: World, id: string, ...a: A) => R) => (w: World, clubId: string, id: string, ...a: A) => (ownsTalk(w, clubId, id) ? fn(w, id, ...a) : refuse(w));
/** Eingabe, deren Regel den Verein selbst bestimmt (ein Manager je Welt – Altlast für mehrere Manager, Backlog X-17) */
const worldOnly = (fn: (w: World) => World) => Object.assign((w: World, _clubId: string) => fn(w), { noClub: true });

export const COMMANDS = {
  // ── Mannschaft und Woche
  prepareMatchday: worldOnly(prepareMatchday),
  // K-18 Stufe 2: Kooperation und Förderlizenz (Prüfungen in core/youth/coop.ts: eigener Spieler, Fenster, Regeln)
  offerCoop, answerCoop, sendOnLoan, recallLoan,
  // Datum kommt nie von außen: Ersatz für den vorbereiteten Spieltag
  coverLineup: (w: World, clubId: string) => coverLineup(w, clubId),
  markMagazine, setTraining, setInjuryPlay,
  // P-12 b5b: Kapitänswechsel mit Wirkung (ohne Schalter wie vorher); Suspendierung
  setMatchplan: setMatchplanP12,
  suspendPlayer: (w: World, clubId: string, playerId: string, games: number) => (ownsPlayer(w, clubId, playerId) ? suspendPlayer(w, clubId, playerId, games) : refuse(w)),
  liftSuspension: (w: World, clubId: string, playerId: string) => (ownsPlayer(w, clubId, playerId) ? liftSuspension(w, clubId, playerId) : refuse(w)),
  hireStaff,
  releaseStaff: ownStaff(releaseStaff),
  withdrawOffer: (w: World, clubId: string, playerId: string) => withdrawOffer(w, playerId, clubId),
  submitOffer: (w: World, clubId: string, playerId: string, terms: Parameters<typeof submitOffer>[3]) => submitOffer(w, playerId, clubId, terms),
  offerTermination,
  // K-22 L26: Aufhebungsvertrag zum Saisonende (prüft den eigenen Spieler selbst)
  endContract,
  // A-100: Jugendspieler im ersten Vertragsjahr kostenlos ersetzen (prüft den eigenen Spieler selbst)
  replaceYouth,
  toggleWatch, toggleScoutLeague, setScoutRegion, setTermine,
  resolvePending, askPsychologist, answerPk, addSearch, updateSearch, removeSearch, moveSearch, markReportsSeen,
  resolveSite, markSiteNotice, markTryoutSeen, answerAgent,
  // ── Geschäft
  orderVenueBuild, setSeasonPlan, askBacker, setBusiness, acceptOffer, rejectOffer, negotiateOffer, setSponsorPolicy, setTicketPrices, setStadiumOptions,
  setCateringMode, setMatchdayAction, setActionSponsor, reopenVenue,
  // P-09 Baustein 7: Stilllegen erscheint im Vereinsleben
  // P-23 Vereinsgelände: Bauschritt (Baufläche), Unterhalt je Bauwerk, Renovierung, Statue für eine Legende
  orderGroundsBuild, setGroundsUpkeep,
  renovateGrounds: (w: World, clubId: string, key: string) => orderGroundsBuild(w, clubId, `renovate:${key}`),
  buildStatue: (w: World, clubId: string, legendId: string) => orderGroundsBuild(w, clubId, `statue:${legendId}`),
  mothballVenue: (w: World, clubId: string, key: Parameters<typeof mothballVenue>[2], levels?: number) => { const r = mothballVenue(w, clubId, key, levels); return r.error ? r : { ...r, world: leadLog(r.world, clubId, 'stilllegung', 'Teil der Halle stillgelegt') }; },
  emergencyRelease: (w: World, clubId: string, playerId: string, forced?: boolean) => (ownsPlayer(w, clubId, playerId) ? emergencyRelease(w, clubId, playerId, !!forced) : refuse(w)),
  crisisWaiver: (w: World, clubId: string) => crisisWaiver(w, clubId),
  savingsProgram: (w: World, clubId: string) => savingsProgram(w, clubId),
  // ── Sommer
  releaseYouth: ownPlayer(releaseYouth),
  signYouth: ownPlayer((w: World, playerId: string) => signYouth(w, playerId)),
  markDevReportSeen, markTerminSeen,
  answerTalk: ownTalk((w: World, playerId: string, answerId: string) => answerTalk(w, playerId, answerId)),
  answerReview: ownTalk((w: World, playerId: string, answerId: string) => answerReview(w, playerId, answerId)),
  coachTalks: worldOnly(coachTalks),
  scheduleTest, removeTest, coachPlanTests, playTest, countFanVote, honorFarewell, runAuction, choosePackage, negotiateBoard, answerPress, presentJersey,
  setSeasonTicketTerms, sellSeasonTickets, bookCamp, answerCampEvent,
  lastChance: worldOnly(lastChance),
  setPlan: ownPlayer(setPlan),
  setGroupPlan, coachPlans, resetPlansToCoach,
  setLoadPlan, resetLoadPlanToCoach, setBrake, setRotationRule, setLoadLevel, startRehab, stopRehab, bookShortCamp, cancelShortCamp, setDiagnostics,
  startRetrain: ownPlayer(startRetrain),
  cancelRetrain: ownPlayer(cancelRetrain),
  extendStaff: ownStaff(extendStaff),
  setStaffLeave: ownStaff(setStaffLeave),
  chooseCaptain, toggleImportRelease, readAwayPost,
  // ── Nachwuchs
  // ohne die Ausnahme für Auflagen der Liga, die gilt nur für den automatischen Bau
  orderBuild: (w: World, clubId: string, kind: Parameters<typeof orderBuild>[2]) => orderBuild(w, clubId, kind),
  setHousing, setEquipment, setHelpers, reopenAcademy,
  mothballAcademy: (w: World, clubId: string, kind: 'rink' | 'center') => { const r = mothballAcademy(w, clubId, kind); return r.error ? r : { ...r, world: leadLog(r.world, clubId, 'stilllegung', 'Teil der Akademie stillgelegt') }; },
  tempUp: ownPlayer(tempUp),
  // O-68: zurück in die Akademie → Aufstellung nachziehen (Ersatz oder Meldung „kein Ersatz“)
  sendDown: (w: World, clubId: string, id: string) => (ownsPlayer(w, clubId, id) ? refreshLineup(sendDown(w, id), clubId) : refuse(w)),
  extendUp: ownPlayer(extendUp),
  setYouthKeep, setFocus, setBreadth,
  recommend: (w: World, clubId: string) => recommend(w, clubId, w.season + 1),
  resolveApproach, poachTalent,
} satisfies Record<string, (w: World, clubId: string, ...a: never[]) => unknown>;

export type CommandName = keyof typeof COMMANDS;
export type CommandArgs<K extends CommandName> = (typeof COMMANDS)[K] extends (w: World, clubId: string, ...a: infer A) => unknown ? A : never;
export interface CommandResult<K extends CommandName = CommandName> {
  world: World;
  /** gesetzt, wenn die Eingabe abgelehnt wurde (die Welt ist dann unverändert, soweit die Regel nichts anderes sagt) */
  error?: string;
  /** Antwort der Regel für die Anzeige (z. B. Reaktion auf ein Vertragsangebot); bei einfachen Eingaben die neue Welt */
  reply: ReturnType<(typeof COMMANDS)[K]> | null;
  /** nur bei einem abgefangenen Absturz: Fehlertext für Prüfwerkzeuge (Affentest); der Manager sieht `error` */
  crash?: string;
}
export const COMMAND_NAMES = Object.keys(COMMANDS) as CommandName[];

/** Eine Eingabe ausführen. Ohne Verein (Spiel noch nicht begonnen) passiert nichts – außer bei Eingaben, deren Regel den Verein selbst bestimmt. */
export function runCommand<K extends CommandName>(world: World, clubId: string | null, name: K, ...args: CommandArgs<K>): CommandResult<K> {
  const fn = COMMANDS[name] as unknown as ((w: World, clubId: string, ...a: unknown[]) => Out) & { noClub?: boolean };
  if (!clubId && !fn.noClub) return { world, error: 'Kein Verein gewählt.', reply: null };
  // Absturz-Netz (T-14 E1.4): die Prüfung der Werte steht in jeder Eingabe; was sie übersieht, darf den Spielstand nicht treffen
  let out: Out;
  try { out = fn(world, clubId ?? '', ...args); } catch (e) {
    return { world, error: INPUT_MSG.crash, reply: null, crash: String((e as Error)?.stack ?? e).split('\n').slice(0, 3).join(' | ') };
  }
  const reply = out as ReturnType<(typeof COMMANDS)[K]>;
  if (out && typeof out === 'object' && 'clubs' in out) return { world: out as World, reply };
  const r = out as { world?: World; error?: string };
  return { world: r?.world ?? world, ...(r?.error ? { error: r.error } : {}), reply };
}
