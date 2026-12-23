import type { World } from '@ehm/schema';
import { CHEM_START } from '../lineup/index.ts';
import { pairKey } from '../team/index.ts';
import { trainFamiliarity, learningRate } from '../lineup/index.ts';
import { hash01 } from '../base/index.ts';
import { withFresh } from '../base/index.ts';
import { SUMMER } from '../config/season.ts';

/**
 * Sommerpause in Phasen: vom Saisonende bis zum ersten Spieltag.
 * Phase 0–3 gehören noch zur alten Saison (Markt läuft weiter), in Phase 4 greift der Saisonwechsel (mit Leistungstest, Z-3),
 * danach folgen Trainingslager und Vorbereitung mit Testspielen (`testGames.ts`).
 * Seit Schema v17 gibt es keine eigene Phase „Transfermarkt“ mehr; in der Kaderplanung laufen die Exit-Gespräche (`exitTalks.ts`).
 */

export interface OffseasonPhase {
  id: string;
  name: string;
  /** Datum (MM-TT); null = hängt am letzten Spiel aller Ligen (`milestoneDate` in data/summerFlow.ts, E4.17). Jahr relativ zum Saisonstartjahr der alten Saison (+1 = Folgejahr) */
  date: string | null;
  text: string;
  /** gehört schon zur neuen Saison (nach dem Saisonwechsel) */
  newSeason: boolean;
}

export const OFFSEASON_PHASES: OffseasonPhase[] = [
  { id: 'end', name: 'Saisonende', date: null, newSeason: false, text: 'Die Saison ist entschieden. Bilanz ziehen, Meister feiern – und den Blick nach vorn richten.' },
  { id: 'review', name: 'Saisonbilanz', date: null, newSeason: false, text: 'Der Vorstand bewertet die Saison. Die Spieler gehen in den Urlaub und erholen sich.' },
  { id: 'talks', name: 'Exit-Gespräche', date: null, newSeason: false, text: 'Das Trainerteam hat die Saison bewertet. In den Exit-Gesprächen erfährt jeder Spieler, wie er sich entwickelt hat – und bekommt seinen Sommerplan. Letzte Verlängerungen und Vorverträge; der Markt läuft weiter bis zum Saisonstart.' },
  { id: 'summer', name: 'Sommerpause', date: null, newSeason: false, text: 'Die Mannschaft ist im Urlaub und trainiert nach ihren Sommerplänen – wie fleißig, hängt auch von den Exit-Gesprächen ab. Letzte Chance, den Kader vor dem Saisonwechsel zu ergänzen.' },
  { id: 'kickoff', name: 'Saisonwechsel & Leistungstest', date: '08-01', newSeason: true, text: 'Neue Verträge treten in Kraft, Neuzugänge stoßen dazu. Tag der Leistungstests mit Combine: Wer hat im Sommer gearbeitet? Dazu der neue Nachwuchsjahrgang (Kadereinteilung bis 10.08.).' },
  { id: 'camp', name: 'Trainingslager', date: '08-12', newSeason: true, text: 'Intensive Einheiten nach deinem Wochenplan (Reiter Training) – im Trainingslager wirkt jede Woche anderthalbfach. Reihen spielen sich ein, das Team lernt das System.' },
  { id: 'preseason', name: 'Vorbereitungsspiele', date: '08-26', newSeason: true, text: 'Letzte Testspiele und Feinschliff. Reihen und Systeme sitzen besser – bald geht es los.' },
];

/** Datum einer Phase (ISO) bezogen auf das Startjahr der alten Saison */
export function phaseDate(oldSeason: number, idx: number): string | null {
  const ph = OFFSEASON_PHASES[idx];
  if (!ph?.date) return null;
  return `${oldSeason + 1}-${ph.date}`;
}

/**
 * Trainingsphase für alle Vereine: Reihen gewinnen Chemie, das Team lernt seine Systeme,
 * die Spieler werden fit, die Form pendelt sich ein. `intensity` 0–1.
 */
export function trainingCamp(world: World, intensity: number, tag: string): World {
  const chemistry = { ...world.chemistry };
  for (const c of world.clubs) {
    const plan = c.matchplan;
    if (!plan) continue;
    for (const unit of [...plan.forwardLines, ...plan.defensePairs]) {
      for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) {
        const k = pairKey(unit[i], unit[j]);
        const c0 = chemistry[k] ?? CHEM_START;
        chemistry[k] = Math.round(Math.min(100, c0 + Math.max(0, SUMMER.CAMP_CHEM_TARGET - c0) * SUMMER.CAMP_CHEM_RATE * intensity) * 10) / 10;
      }
    }
  }
  const clubs = world.clubs.map((c) => (c.matchplan
    ? { ...c, familiarity: trainFamiliarity(world, c, c.matchplan, Math.min(SUMMER.CAMP_LEARN_MAX, learningRate(world, c.id) * SUMMER.CAMP_LEARN * intensity), 0) }
    : c));
  const players = world.players.map((p) => {
    const f0 = p.condition.form;
    const form = 50 + (f0 - 50) * SUMMER.CAMP_FORM_KEEP + (hash01(`${tag}:${p.id}`) - 0.5) * SUMMER.CAMP_FORM_NOISE;
    return { ...p, condition: withFresh({ ...p.condition, form: Math.round(form * 10) / 10 }, 100) };
  });
  return { ...world, chemistry, clubs, players };
}

/** Urlaub: alle erholen sich, Form und Moral pendeln zur Mitte, eingespielte Systeme verblassen etwas */
export function vacation(world: World): World {
  return {
    ...world,
    clubs: world.clubs.map((c) => ({
      ...c,
      familiarity: Object.fromEntries(Object.entries(c.familiarity).map(([k, v]) => [k, Math.round((v > SUMMER.VAC_FAM_FROM ? SUMMER.VAC_FAM_FROM + (v - SUMMER.VAC_FAM_FROM) * SUMMER.VAC_FAM_KEEP : v) * 10) / 10])),
    })),
    players: world.players.map((p) => ({
      ...p,
      condition: withFresh({ ...p.condition, form: Math.round((50 + (p.condition.form - 50) * SUMMER.VAC_FORM_KEEP) * 10) / 10, morale: Math.round((p.condition.morale * SUMMER.VAC_MORALE_WEIGHT + SUMMER.VAC_MORALE_TARGET) / (SUMMER.VAC_MORALE_WEIGHT + 1) * 10) / 10 }, 100),
    })),
  };
}

/** Aktuelle Phase der Sommerpause (null = Saison läuft) */
export function offseasonPhase(world: World): number | null {
  if (world.offseason) return world.offseason.phase;
  return world.competitions.length && world.competitions.every((c) => c.finished) ? 0 : null;
}
