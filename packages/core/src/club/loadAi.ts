import type { Club, World } from '@ehm/schema';
import { addDays, compOf, daysBetween, fixturesOfClub, injuryStatus, isHuman, mondayOf, overall, p25On, playClubId, seasonRunning, squadOf, updateClub } from '../base/index.ts';
import { teamFundLeft } from '../lead/index.ts';
import { bookShortCamp, diagnosticsCost, freshnessOutlook, plannedPhase, rehabCapacity, rehabUsed, shortCampBlocked, shortCampCost, startRehab } from '../training/index.ts';
import { INJ } from '../config/injuries.ts';
import { LOAD } from '../config/load.ts';

/**
 * Geld der KI für Belastungssteuerung (P-25, Konzept F18, F34): Planbares – Leistungsdiagnostik und Kurz-Trainingslager – kommt vor
 * der Saison nach dem Saisonziel in den Etat, soweit über der Untergrenze des Kontokorridors Platz ist. Spontanes – die Spezialklinik
 * für einen Stammspieler ohne Platz beim Physio – kommt aus dem Topf der Vereinsführung. Manager-Vereine entscheiden selbst.
 */

/** Platz im Plan der Saison: erwarteter Kontostand zum Saisonende über der Untergrenze des Korridors (nur ohne Eskalation) */
const room = (club: Club): number => (club.lead && club.lead.stage === 0 ? Math.max(0, club.lead.planEnd - club.lead.lower) : 0);

/** Planung einer Saison für einen KI-Verein: Stufe der Diagnostik und Zahl der Kurz-Trainingslager, die Ziel und Geld hergeben */
export function loadBudgetFor(club: Club): { diagnostics: number; camps: number; cost: number } {
  const goal = club.seasonGoal ?? 'survival';
  let left = room(club), diagnostics = 0, camps = 0;
  for (let level = LOAD.AI_DIAGNOSTICS[goal] ?? 0; level >= 1; level--) if (diagnosticsCost(level) <= left) { diagnostics = level; left -= diagnosticsCost(level); break; }
  const camp = shortCampCost(LOAD.AI_CAMP_DAYS);
  while (camps < (LOAD.AI_CAMPS[goal] ?? 0) && camp <= left) { camps++; left -= camp; }
  return { diagnostics, camps, cost: room(club) - left };
}

/** Nächster möglicher Zeitraum für ein Kurz-Trainingslager in den kommenden zwei Wochen (erster Tag), sonst null */
function nextPause(world: World, clubId: string, date: string): string | null {
  for (let i = 1; i <= 14; i++) { const start = addDays(date, i); if (!shortCampBlocked(world, clubId, start, LOAD.AI_CAMP_DAYS)) return start; }
  return null;
}

/**
 * Wochenrunde (montags, nur KI-Vereine in der laufenden Saison): einmal je Saison die Planung in den Etat schreiben, danach
 * geplante Kurz-Trainingslager in die nächste Pause legen – „Regeneration“, wenn die Mannschaft müde ist oder das Zuspitzen läuft,
 * sonst „Teambuilding“.
 */
export function aiLoadWeek(world: World, date: string): World {
  if (!p25On() || mondayOf(date) !== date || !seasonRunning(world)) return world;
  let w = world;
  for (const c0 of world.clubs) {
    if (isHuman(c0) || !c0.matchplan || !c0.lead || c0.lead.season !== world.season || !fixturesOfClub(world, c0.id).length) continue;
    if (c0.loadMoney?.season !== world.season || !c0.loadMoney.planned) {
      const plan = loadBudgetFor(c0);
      w = updateClub(w, c0.id, (c) => ({
        ...c, diagnostics: plan.diagnostics,
        loadMoney: { season: world.season, camps: plan.camps, clinic: c.loadMoney?.season === world.season ? c.loadMoney.clinic : 0, planned: true },
        lead: c.lead ? { ...c.lead, requests: c.lead.requests + plan.cost, planEnd: c.lead.planEnd - plan.cost } : c.lead,
      }));
    }
    const club = w.clubs.find((c) => c.id === c0.id)!;
    const booked = (club.shortCamps ?? []).filter((x) => x.season === world.season).length;
    if (booked >= (club.loadMoney?.camps ?? 0) || compOf(w, club.id)?.finalStandings) continue;
    const start = nextPause(w, club.id, date);
    if (!start) continue;
    const tired = freshnessOutlook(w, club, date).next < LOAD.AI_CAMP_REGEN_BELOW || plannedPhase(w, club, mondayOf(start)) === 'peak';
    w = bookShortCamp(w, club.id, tired ? 'regen' : 'team', start, LOAD.AI_CAMP_DAYS).world;
  }
  return w;
}

/**
 * Tagesrunde (nur KI-Vereine, Hauptrunde): Wartet ein Stammspieler angeschlagen ohne Aufbau, weil beim Physio kein Platz ist, zahlt die
 * Vereinsführung die Spezialklinik aus ihrem Topf – wenn der Rest der Ausfallzeit hineinpasst.
 */
export function aiClinic(world: World, date: string): World {
  if (!p25On()) return world;
  let w = world;
  for (const p of world.players) {
    if (p.injury?.way !== 'wait' || injuryStatus(p, date) !== 'knock') continue;
    const clubId = playClubId(p);
    const club = clubId ? w.clubs.find((c) => c.id === clubId) : undefined;
    if (!club || isHuman(club) || compOf(w, club.id)?.finalStandings || rehabUsed(w, club.id) < rehabCapacity(w, club.id)) continue;
    const roster = squadOf(w, club.id);
    const first = p.position === 'G' ? club.matchplan?.goalies[0] === p.id || roster.filter((x) => x.position === 'G').sort((a, b) => overall(b) - overall(a))[0]?.id === p.id
      : roster.filter((x) => x.position !== 'G').sort((a, b) => overall(b) - overall(a)).slice(0, LOAD.AI_CLINIC_TOP).some((x) => x.id === p.id);
    if (!first) continue;
    const days = Math.max(1, daysBetween(date, p.injury.out));
    if (days * INJ.CLINIC_PER_DAY > teamFundLeft(w, club.id)) continue;
    w = startRehab(w, club.id, p.id, 'clinic', date).world;
  }
  return w;
}
