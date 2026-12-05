import type { World, Club, Matchplan, Fixture, Tactics } from '@ehm/schema';
import { toDisplay } from './ratings.ts';
import { FAM_DEFAULT } from './config/training.ts';
import { FAM_NEUTRAL } from './config/training.ts';
import { FAM_FLOOR, TACTIC_LEARN } from './config/training.ts';

/**
 * Taktik-Eingespieltheit eines Teams: Wie gut beherrscht die Mannschaft die gewählten
 * Systeme? Wächst mit jedem Spiel (und im Trainingslager), verblasst langsam, wenn ein
 * System nicht mehr gespielt wird. 0–100, neutral bei 60.
 */

export { FAM_DEFAULT };
export { FAM_NEUTRAL };
export { FAM_FLOOR };

export const TACTIC_KEYS = ['forecheck', 'forecheckIntensity', 'breakout', 'entry', 'offensiveZone', 'defensiveZone', 'gap', 'tempo', 'physicality'] as const;

/** Schlüssel der Systeme, die ein Matchplan nutzt (Teamtaktik + Special Teams) */
export function familiarityKeys(tactics: Tactics, plan?: Pick<Matchplan, 'specialTeams'>): string[] {
  const keys: string[] = TACTIC_KEYS.map((k) => `${k}:${tactics[k]}`);
  const st = plan?.specialTeams;
  if (st) keys.push(`pp:${st.ppFormation}`, `pk:${st.pkFormation}`);
  return keys;
}

export const familiarityValue = (rec: Record<string, number> | undefined, key: string) => rec?.[key] ?? FAM_DEFAULT;

/** Durchschnittliche Eingespieltheit für die Systeme eines Plans (0–100) */
export function teamFamiliarity(rec: Record<string, number> | undefined, tactics: Tactics, plan?: Pick<Matchplan, 'specialTeams'>): number {
  const keys = familiarityKeys(tactics, plan);
  return keys.reduce((s, k) => s + familiarityValue(rec, k), 0) / keys.length;
}

/** Leistungsanteil aus der Eingespieltheit (z. B. +0,02 = +2 %) */
export function familiarityEffect(avg: number, cap: number): number {
  return Math.max(-cap, Math.min(cap, ((avg - FAM_NEUTRAL) / 40) * cap));
}

/** Lerntempo des Trainerteams (Anteil der Lücke zu 100, der pro Spiel geschlossen wird) */
export function learningRate(world: World, clubId: string): number {
  const staff = world.staff.filter((s) => s.contract?.clubId === clubId);
  const head = staff.find((s) => s.role === 'headCoach');
  const tactics = head ? toDisplay(head.ratings.tactics) : 8;
  const fox = staff.some((s) => s.traits.some((t) => t.id === 'taktikfuchs' && t.strength >= 50));
  return TACTIC_LEARN.BASE + tactics * TACTIC_LEARN.PER_TACTICS + (fox ? TACTIC_LEARN.FOX : 0);
}

/**
 * Taktik-Training einer Woche (K-06): geübt werden die Einstellungen der Spieltagstaktik und die zusätzlichen Übungen (`drills`).
 * Je Einstellung (z. B. Einstieg, Abwehrform) teilt sich die Trainingszeit auf alle geübten Werte auf (Kapazität: je 2 über 65); freie Einstellungen (Tempo, Härte, Intensität)
 * und Special Teams lernen wie bisher. Danach verblasst alles über TACTIC_LEARN.HIGH etwas – so bleiben je Gruppe nur wenige Systeme hoch.
 */
export function drillFamiliarity(club: Club, plan: Matchplan, drills: string[], rate: number): Record<string, number> {
  const rec = { ...club.familiarity };
  const keys = new Set([...familiarityKeys(plan.tactics, plan).filter((k) => !k.startsWith('pp:') && !k.startsWith('pk:')), ...drills]);
  // je Einstellung (z. B. Einstieg) teilen sich die geübten Werte die Zeit: zwei Einstiegsvarianten lernen je halb so schnell
  const perDim = new Map<string, number>();
  for (const k of keys) { const d = k.split(':')[0]; if (TACTIC_LEARN.GROUPS[d]) perDim.set(d, (perDim.get(d) ?? 0) + 1); }
  for (const k of keys) {
    const d = k.split(':')[0];
    const share = TACTIC_LEARN.GROUPS[d] ? 1 / (perDim.get(d) ?? 1) : 1;
    const v = familiarityValue(rec, k);
    rec[k] = Math.min(100, v + (100 - v) * rate * share); // gerundet erst in decayFamiliarity (sonst bleibt der Wert an der Rundung hängen)
  }
  return rec;
}

/** Wöchentliches Verblassen hoher Beherrschung (Kapazität je Gruppe); rundet danach alle Werte auf eine Nachkommastelle */
export function decayFamiliarity(rec: Record<string, number> | undefined): Record<string, number> {
  const out = { ...rec };
  // Je Einstellung kann sich die Mannschaft nur wenige Varianten auf hohem Niveau merken: je mehr Varianten über HIGH, desto schneller verblassen sie
  const nHigh = new Map<string, number>();
  for (const [k, v] of Object.entries(out)) { const d = k.split(':')[0]; if (TACTIC_LEARN.GROUPS[d] && v > TACTIC_LEARN.HIGH) nHigh.set(d, (nHigh.get(d) ?? 0) + 1); }
  for (const [k, v] of Object.entries(out)) {
    const d = k.split(':')[0];
    const high = TACTIC_LEARN.GROUPS[d] && v > TACTIC_LEARN.HIGH;
    const decay = TACTIC_LEARN.DECAY_HIGH * Math.max(0, (nHigh.get(d) ?? 0) - 1);
    out[k] = Math.round((high ? v - decay : v) * 10) / 10;
  }
  return out;
}

/** Eingespieltheit nach einem Spiel (gespielt = genutzte Systeme wachsen, der Rest verblasst leicht) */
export function trainFamiliarity(world: World, club: Club, plan: Matchplan, rate: number, decay = 0.3): Record<string, number> {
  const rec = { ...club.familiarity };
  const used = new Set(familiarityKeys(plan.tactics, plan));
  // Systeme, die über Coaching-Regeln zum Einsatz kommen, lernt das Team nebenbei mit (halbes Tempo)
  const side = new Set<string>();
  for (const r of plan.rules ?? []) {
    if (!r.enabled) continue;
    for (const a of r.actions) if (a.type === 'tactic') side.add(`${a.key}:${a.value}`);
  }
  for (const k of used) { const v = familiarityValue(rec, k); rec[k] = Math.min(100, v + (100 - v) * rate); }
  for (const k of side) if (!used.has(k)) { const v = familiarityValue(rec, k); rec[k] = Math.min(100, v + (100 - v) * rate * 0.5); }
  // geübte Einstellungen (K-06) verblassen nicht zwischen den Spielen – ihr Verblassen regelt das Wochentraining
  const drilled = new Set(club.training?.drills ?? []);
  for (const k of Object.keys(rec)) {
    if (used.has(k) || side.has(k) || drilled.has(k)) continue;
    rec[k] = Math.max(FAM_FLOOR, rec[k] - decay);
  }
  for (const k of Object.keys(rec)) rec[k] = Math.round(rec[k] * 10) / 10;
  return rec;
}

/** Nach den Spielen eines Spieltags */
export function updateFamiliarity(world: World, fixtures: Fixture[]): World {
  const playing = new Set(fixtures.flatMap((f) => [f.home, f.away]));
  return {
    ...world,
    clubs: world.clubs.map((c) => (playing.has(c.id) && c.matchplan ? { ...c, familiarity: trainFamiliarity(world, c, c.matchplan, learningRate(world, c.id)) } : c)),
  };
}

/** Startwerte: Jeder Verein kennt sein aktuelles System bereits ordentlich */
export function seedFamiliarity(world: World): World {
  return {
    ...world,
    clubs: world.clubs.map((c) => {
      if (!c.matchplan || Object.keys(c.familiarity ?? {}).length) return c;
      const rec: Record<string, number> = {};
      for (const k of familiarityKeys(c.matchplan.tactics, c.matchplan)) rec[k] = 65;
      return { ...c, familiarity: rec };
    }),
  };
}

export const familiarityLabel = (v: number) => (v >= 85 ? 'verinnerlicht' : v >= 70 ? 'eingespielt' : v >= 55 ? 'ordentlich' : v >= 42 ? 'in Arbeit' : 'neu');
