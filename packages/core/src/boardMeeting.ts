import type { World, Club } from '@ehm/schema';
import { hash01 } from './calendar.ts';
import { businessManager } from './sponsors/index.ts';
import { bookExpense } from './economy.ts';
import { humanClub } from './managers.ts';
import { compOf, nextLeagueOf } from './leagues.ts';

/**
 * Vorstandssitzung (Sommerpause, Phase Saisonbilanz).
 * Nach der Bewertung legt der Vorstand 2–3 Pakete für die neue Saison vor: Gehaltsrahmen gegen Saisonziel.
 * Ein höheres Ziel bezahlen die Gesellschafter mit einem Zuschuss (die Finanznote bleibt fair, der Druck steigt über das Ziel).
 * Einmal nachverhandeln ist möglich (Erfolg hängt vom Vertrauen und vom Geschäftsführer ab, Misserfolg kostet Vertrauen).
 * Bei wackeliger Position (Vertrauen < 35) stellt der Vorstand ein Ultimatum: Wird das Saisonziel verfehlt, folgt die Entlassung.
 * Dazu die Wahl für den Urlaub: Ruhe (Moral +) oder Sommerpläne (Sommerentwicklung +, Moral −).
 * Umgesetzt wird alles beim Saisonwechsel (`applyBoardMeeting`).
 */

export const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'] as const;
export const GOAL_TEXT: Record<(typeof GOALS)[number], string> = { survival: 'Klassenerhalt', prePlayoffs: 'Pre-Playoffs', quarterfinal: 'Direkt ins Viertelfinale', semifinal: 'Halbfinale', title: 'Meisterschaft' };

export const BOARD = {
  /** Vertrauen, ab dem ein Ultimatum gestellt wird */
  ULTIMATUM_BELOW: 35,
  /** Vertrauen, ab dem der Vorstand mehr Geld freigibt */
  AMBITION_FROM: 45,
  /** Urlaub: Moral und Sommerfaktor */
  REST_MORALE: 2,
  PLANS_MORALE: -1.5,
  PLANS_DEV: 1.03,
};

export interface BoardPackage { id: string; label: string; text: string; salaryFactor: number; goalShift: number; grantShare: number }

export const PACKAGES: BoardPackage[] = [
  { id: 'attack', label: 'Angriff', text: 'Die Gesellschafter geben mehr Geld frei – dafür soll es eine Runde weiter gehen.', salaryFactor: 1.1, goalShift: 1, grantShare: 0.1 },
  { id: 'steady', label: 'Kontinuität', text: 'Alles bleibt, wie es ist – kein Extrageld, kein Extradruck.', salaryFactor: 1, goalShift: 0, grantShare: 0 },
  { id: 'savings', label: 'Konsolidierung', text: 'Weniger Gehaltsrahmen, dafür geringere sportliche Erwartungen.', salaryFactor: 0.92, goalShift: -1, grantShare: 0 },
];

const human = humanClub;
const upd = (world: World, f: (b: NonNullable<World['offseason']>['board']) => NonNullable<World['offseason']>['board']): World =>
  world.offseason ? { ...world, offseason: { ...world.offseason, board: f(world.offseason.board) } } : world;

/** Pakete, die der Vorstand anbietet */
export function boardPackages(world: World, clubId: string): BoardPackage[] {
  const club = world.clubs.find((c) => c.id === clubId)!;
  return PACKAGES.filter((p) => p.id !== 'attack' || club.boardConfidence >= BOARD.AMBITION_FROM);
}

/** Nach der Bewertung: Ultimatum prüfen und stellen */
export function openBoardMeeting(world: World, clubId: string): World {
  const club = world.clubs.find((c) => c.id === clubId)!;
  const ultimatum = club.boardConfidence < BOARD.ULTIMATUM_BELOW;
  let w = upd(world, (b) => ({ ...b, ultimatum }));
  if (ultimatum) w = { ...w, clubs: w.clubs.map((c) => (c.id === clubId ? { ...c, ultimatum: { season: world.season + 1 } } : c)) };
  return w;
}

export function choosePackage(world: World, clubId: string, pkgId: string): World {
  const pkg = boardPackages(world, clubId).find((p) => p.id === pkgId);
  if (!pkg || world.offseason?.board.negotiated !== 'no') return world;
  const club = world.clubs.find((c) => c.id === clubId)!;
  return upd(world, (b) => ({ ...b, pkg: pkg.id, salaryFactor: pkg.salaryFactor, goalShift: pkg.goalShift, grant: Math.round((club.finances.salaryBudget * pkg.grantShare) / 10_000) * 10_000, outcome: null }));
}

/** Einmal nachverhandeln: 5 % mehr Gehaltsrahmen (mit Zuschuss) – oder Vertrauen verlieren */
export function negotiateBoard(world: World, clubId: string): World {
  const b = world.offseason?.board;
  if (!b?.pkg || b.negotiated !== 'no') return world;
  const club = world.clubs.find((c) => c.id === clubId)!;
  const gm = businessManager(world, clubId);
  const chance = Math.min(0.85, 0.15 + club.boardConfidence / 150 + (gm ? (gm.skill - 10) * 0.02 : 0) - (b.ultimatum ? 0.15 : 0));
  const won = hash01(`vorstand:${world.season}:${clubId}`) < chance;
  if (won) {
    const extra = Math.round((club.finances.salaryBudget * 0.05) / 10_000) * 10_000;
    return upd(world, (x) => ({ ...x, negotiated: 'won', salaryFactor: Math.round((x.salaryFactor + 0.05) * 100) / 100, grant: x.grant + extra, outcome: `Der Vorstand lenkt ein: 5 % mehr Gehaltsrahmen, die Gesellschafter legen ${Math.round(extra / 1000)} T€ dazu.` }));
  }
  const w = { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, boardConfidence: Math.max(0, c.boardConfidence - 4) } : c)) };
  return upd(w, (x) => ({ ...x, negotiated: 'lost', outcome: 'Der Vorstand bleibt hart – und notiert sich, dass du mehr wolltest (Vertrauen −4).' }));
}

export const setVacation = (world: World, v: 'rest' | 'plans'): World => upd(world, (b) => ({ ...b, vacation: v }));

/** Offene Entscheidungen übernimmt der Vorstand (Kontinuität, Ruhe) */
export function boardDefaults(world: World): World {
  const h = human(world);
  const b = world.offseason?.board;
  if (!h || !b) return world;
  let w = world;
  if (!b.pkg) w = choosePackage(w, h.id, 'steady');
  if (!w.offseason!.board.vacation) w = setVacation(w, 'rest');
  return w;
}

/** Faktor der Sommerpläne auf den Sommer-Entwicklungsschritt */
export const vacationDev = (world: World) => (world.offseason?.board.vacation === 'plans' ? BOARD.PLANS_DEV : 1);

/** Saisonwechsel: Gehaltsrahmen, Ziel, Zuschuss, Urlaubsmoral (mit dem Sommer-Zustand von vorher) */
export function applyBoardMeeting(world: World, board: NonNullable<World['offseason']>['board'] | undefined, clubId: string): World {
  if (!board?.pkg) return world;
  let w: World = {
    ...world,
    clubs: world.clubs.map((c) => {
      if (c.id !== clubId) return c;
      const goal = c.seasonGoal ?? 'survival';
      const i = Math.max(0, Math.min(GOALS.length - 1, GOALS.indexOf(goal) + board.goalShift));
      return { ...c, seasonGoal: GOALS[i], finances: { ...c.finances, salaryBudget: Math.round((c.finances.salaryBudget * board.salaryFactor) / 10_000) * 10_000 } };
    }),
  };
  if (board.grant) w = bookExpense(w, clubId, 'subsidy', -board.grant);
  const dm = board.vacation === 'plans' ? BOARD.PLANS_MORALE : board.vacation === 'rest' ? BOARD.REST_MORALE : 0;
  if (dm) w = { ...w, players: w.players.map((p) => (p.contract?.clubId === clubId ? { ...p, condition: { ...p.condition, morale: Math.round(Math.max(5, Math.min(100, p.condition.morale + dm)) * 10) / 10 } } : p)) };
  return w;
}

/** Ultimatum auswerten (Saisonbilanz): verfehlt → Entlassung, erfüllt → aufgehoben */
export function checkUltimatum(world: World, clubId: string, sportGrade: number): { world: World; note: string | null } {
  const club = world.clubs.find((c) => c.id === clubId)!;
  if (!club.ultimatum || club.ultimatum.season !== (compOf(world, clubId)?.year ?? world.season)) return { world, note: null };
  const cleared = { ...world, clubs: world.clubs.map((c) => (c.id === clubId ? { ...c, ultimatum: null } : c)) };
  if (sportGrade < 0) {
    return {
      world: { ...cleared, fired: { clubId, season: world.season, text: `Ultimatum verfehlt: Der Vorstand von ${club.name} trennt sich von dir.`, final: false } },
      note: 'Ultimatum verfehlt – der Vorstand zieht die Konsequenzen.',
    };
  }
  return { world: cleared, note: 'Ultimatum erfüllt – der Vorstand hält Wort.' };
}

/**
 * Abstieg aus der untersten spielbaren Liga (Oberliga → Regionalliga): Der Spielbetrieb endet, der Manager ist entlassen
 * (Entscheidung Matthias: Game Over, keine letzte Chance).
 */
export function checkDropOut(world: World, clubId: string): World {
  const comp = compOf(world, clubId);
  if (!comp?.down.includes(clubId)) return world;
  if (nextLeagueOf(world, clubId).playable) return world;
  const club = world.clubs.find((c) => c.id === clubId)!;
  return { ...world, fired: { clubId, season: world.season, final: true, text: `${club.name} steigt in die Regionalliga ab. Der Profi-Spielbetrieb endet – und damit auch deine Zeit als Manager.` } };
}

/** Nach der Entlassung: letzte Chance (Weiterspielen mit 25 % Vertrauen) – nicht nach dem Abstieg aus dem Profibereich */
export function lastChance(world: World): World {
  if (!world.fired || world.fired.final) return world;
  const id = world.fired.clubId;
  return { ...world, fired: null, clubs: world.clubs.map((c) => (c.id === id ? { ...c, boardConfidence: 25 } : c)) };
}
