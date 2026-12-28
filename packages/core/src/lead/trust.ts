/**
 * P-09 Baustein 4 (E4, E5, E6, E31, E33, E34, E37, E43, E44): Vertrauen als Kanal, Anspruch und Planungsnote, Aufträge des Vorstands,
 * Zurücksetzer. Wirkt in der Saisonbilanz (`board.ts seasonReview`) und monatlich (`leadMonth`). Gleich für KI und Manager, nur der
 * Zurücksetzer gilt allein für KI-Vereine ohne Geldgeber (beim Manager bleiben Ultimatum und Entlassung).
 */
import type { Club, News, World } from '@ehm/schema';
import { LEAD } from '../config/lead.ts';
import { PLAN } from '../config/economy.ts';
import { hash01 } from '../base/index.ts';
import { fanBaseline } from '../arena/index.ts';
import { boardCharacter } from '../base/index.ts';
import { addNews } from '../base/index.ts';
import { contractedTo } from '../base/index.ts';
import { levelOfClub, p23On, probe } from '../base/index.ts';
import { prestigeReview } from './prestige.ts';

type Goal = NonNullable<Club['seasonGoal']>;
const GOAL_LEVEL: Record<Goal, number> = { title: 4, semifinal: 3, quarterfinal: 2, prePlayoffs: 1, survival: 0 };

export const TASK_LABEL: Record<string, string> = {
  playoffs: 'die Playoffs erreichen', survival: 'den Klassenerhalt sichern', goal: 'das Saisonziel erreichen', goalUp: 'eine Stufe über dem Saisonziel landen',
  homegrown: 'zwei Eigengewächse fest in die Mannschaft einbauen', stadium: 'den Ausbau der Halle finanzieren', fanbase: 'die Fanbasis steigern',
};

/** Platz in der Pyramide über alle Ligen: Vereine der höheren Ligen plus Platz innerhalb der Liga */
export function pyramidPlace(world: World, club: Club, placeInLeague: number): number {
  const lv = world.leagues.find((l) => l.id === club.leagueId)?.level ?? 9;
  const higher = world.clubs.filter((c) => c.matchplan && (world.leagues.find((l) => l.id === c.leagueId)?.level ?? 9) < lv).length;
  return higher + placeInLeague;
}

/** Anspruch zu Beginn: Rang aller Vereine nach Standort, Fanpotenzial und Historie (Grundniveau der Fanbasis, K-13 1a) – mittlere Lücke 0 */
export function initialClaims(world: World): Map<string, number> {
  const list = world.clubs.filter((c) => c.matchplan).map((c) => ({ id: c.id, v: fanBaseline(world, c).base })).sort((a, b) => b.v - a.v);
  return new Map(list.map((x, i) => [x.id, i + 1]));
}

/**
 * Auftrag des Vorstands nach Charakter und Lage (E6, E34, E44); `level` = erreichte Stufe der abgelaufenen Saison. Wer sparen muss (Eskalationsstufe
 * ab 1) oder sein Ziel verfehlt hat, soll das nächste Saisonziel erreichen – für Ausbau, Fanbasis oder eine Stufe mehr fehlen Geld und Form (O-117)
 */
export function chooseTask(world: World, club: Club, level: number): string | null {
  const ch = boardCharacter(club);
  const goal = (club.seasonGoal ?? 'survival') as Goal;
  if ((club.lead?.stage ?? 0) >= 1 || level < GOAL_LEVEL[goal]) return ch.patience > 6 && hash01(`auftrag:${club.id}:${world.season}`) < 0.5 ? 'homegrown' : 'goal';
  const fill = club.finances.attendance.length ? club.finances.attendance.reduce((t, x) => t + x, 0) / club.finances.attendance.length / Math.max(1, club.arena.capacity) : 0;
  const options: string[] = [];
  if (ch.patience <= 3) options.push(goal === 'survival' ? 'playoffs' : 'goalUp', 'goalUp');
  else if (ch.patience <= 6) options.push(goal === 'survival' ? 'survival' : 'goalUp', 'playoffs');
  else options.push('homegrown', 'homegrown');
  if (goal !== 'survival' && ch.patience > 3) options.push('playoffs');
  if (fill >= LEAD.TASK_STADIUM_FILL && club.venue.ownership !== 'operator') options.push('stadium');
  if (club.fanBase < fanBaseline(world, club).potential - 3) options.push('fanbase');
  const valid = options.filter((o) => !(o === 'playoffs' && GOAL_LEVEL[goal] >= 2));
  if (!valid.length) return null;
  return valid[Math.floor(hash01(`auftrag:${club.id}:${world.season}`) * valid.length)];
}

/** Grundwert zum Auftrag (Hallengröße, Fanbasis), um die Erfüllung später zu messen */
export const taskBase = (club: Club, id: string) => (id === 'stadium' ? club.arena.capacity : id === 'fanbase' ? club.fanBase : 0);

/** Auftrag erfüllt? Mindestleistung: höchstens eine Stufe unter dem Saisonziel; ein Abstieg erfüllt nie (E34, E44) */
export function taskMet(world: World, club: Club, level: number): boolean {
  const t = club.lead?.task;
  if (!t) return false;
  const goal = (club.seasonGoal ?? 'survival') as Goal;
  if (level < 0 || level < GOAL_LEVEL[goal] - 1) return false;
  const dressed = club.matchplan ? new Set([...club.matchplan.forwardLines.flat(), ...club.matchplan.defensePairs.flat(), ...club.matchplan.goalies]) : new Set<string>();
  switch (t.id) {
    case 'playoffs': return level >= 1;
    case 'survival': return level >= 0;
    case 'goal': return level >= GOAL_LEVEL[goal];
    case 'goalUp': return level >= GOAL_LEVEL[goal] + 1;
    case 'homegrown': return world.players.filter((p) => contractedTo(p, club.id) && p.youthClub === club.id && dressed.has(p.id)).length >= LEAD.TASK_HOMEGROWN;
    case 'stadium': return club.arena.capacity > t.base || club.venue.builds.some((b) => /^(block|upper|newArena)/.test(b.key));
    case 'fanbase': return club.fanBase >= t.base + LEAD.TASK_FANBASE;
    default: return false;
  }
}

/**
 * Saisonbilanz der Vereinsführung (Baustein 4): Planungsnote gegen den Anspruch, Auftrag auswerten, neuen Auftrag stellen, Anspruch anpassen.
 * Liefert den Vertrauenszuschlag, Zeilen für den Bericht und den neuen Zustand.
 */
export function leadReview(world: World, club: Club, level: number, placeInLeague: number, claims: Map<string, number>, confidenceAfter: number, winShare?: number): { delta: number; lines: { label: string; text: string; tone: 'good' | 'bad' | 'mixed' }[]; lead: NonNullable<Club['lead']> } {
  const L = club.lead!;
  const lines: { label: string; text: string; tone: 'good' | 'bad' | 'mixed' }[] = [];
  let delta = 0;
  // Planungsnote (E4): Planung (Saisonziel bzw. Liga) unter dem Anspruch kostet langsam und über Jahre zunehmend; ruht beim Aufsteiger und im Sanierungsfall
  const claim = L.claim ?? claims.get(club.id) ?? pyramidPlace(world, club, placeInLeague);
  const goalPlace = PLAN.GOAL_PLACE[(club.seasonGoal ?? 'survival') as Goal];
  const planned = pyramidPlace(world, club, goalPlace);
  const rest = club.profile === 'promoted' || !!club.finances.restructuring;
  let gapYears = L.gapYears;
  if (!rest && planned - claim > LEAD.PLAN_TOL) {
    gapYears++;
    const cost = LEAD.PLAN_PER_YEAR * Math.min(gapYears, LEAD.PLAN_MAX_YEARS);
    delta -= cost;
    lines.push({ label: 'Planung', text: `Planung unter dem Anspruch des Vereins (Vertrauen −${cost})`, tone: 'bad' });
  } else gapYears = 0;
  // Auftrag der abgelaufenen Saison
  if (L.task && L.task.season === world.season) {
    const met = taskMet(world, club, level);
    delta += met ? LEAD.TASK_WIN : -LEAD.TASK_LOSS;
    probe({ kind: 'task', club: club.id, option: L.task.id, chosen: met });
    lines.push({ label: 'Auftrag', text: `Auftrag „${TASK_LABEL[L.task.id] ?? L.task.id}“ ${met ? 'erfüllt' : 'verfehlt'} (Vertrauen ${met ? '+' + LEAD.TASK_WIN : '−' + LEAD.TASK_LOSS})`, tone: met ? 'good' : 'bad' });
  }
  // P-23: Ansehen – Erwartung an das Vereinsgelände fortschreiben, Rückstand kostet Vertrauen (ruht wie die Planungsnote)
  const pr = p23On() && winShare !== undefined ? prestigeReview(club, winShare, level, levelOfClub(world, club.id), rest) : null;
  if (pr) {
    delta += pr.delta;
    if (pr.line) lines.push(pr.line);
  }
  // Anspruch passt sich langsam an den tatsächlichen Platz an
  const actual = pyramidPlace(world, club, placeInLeague);
  const newClaim = claim + (actual - claim) * LEAD.CLAIM_ADAPT;
  // neuer Auftrag, wenn das Vertrauen unter der Schwelle liegt
  const after = confidenceAfter + delta;
  const id = after < LEAD.TASK_BELOW ? chooseTask(world, club, level) : null;
  const task = id ? { id, season: world.season + 1, base: taskBase(club, id) } : null;
  if (task) lines.push({ label: 'Auftrag', text: `Neuer Auftrag für die nächste Saison: ${TASK_LABEL[task.id]}.`, tone: 'mixed' });
  return { delta, lines, lead: { ...L, claim: Math.round(newClaim * 10) / 10, gapYears, task, ...(pr ? { prestigeClaim: pr.claim, prestigeYears: pr.years, prestigeWarned: pr.warned } : {}) } };
}

/** Monatlich: Zurücksetzer (E31, E33) – nur KI-Vereine ohne Geldgeber (Tradition, Ausbildung, Aufsteiger); Meldung „Wechsel an der Vereinsspitze“ */
export function trustResetMonth(world: World): World {
  
  const news: News[] = [];
  const clubs = world.clubs.map((c) => {
    if (!c.lead || !c.matchplan) return c;
    const low = c.boardConfidence < LEAD.RESET_BELOW ? c.lead.lowMonths + 1 : 0;
    const eligible = c.controller.type === 'ai' && (c.profile === 'tradition' || c.profile === 'development' || c.profile === 'promoted');
    if (eligible && low >= LEAD.RESET_MONTHS) {
      news.push({ date: world.date, kind: 'info', mine: false, topic: 'other', text: `Wechsel an der Vereinsspitze bei ${c.name}: Ein neuer Vorstand übernimmt.` });
      return { ...c, boardConfidence: LEAD.RESET_TO, lead: { ...c.lead, lowMonths: 0 } };
    }
    return low !== c.lead.lowMonths ? { ...c, lead: { ...c.lead, lowMonths: low } } : c;
  });
  return addNews({ ...world, clubs }, news);
}
