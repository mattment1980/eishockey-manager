import type { World, Player, Fixture } from '@ehm/schema';
import type { MatchResult } from '../base/index.ts';
import { hash01, daysBetween } from '../base/index.ts';
import { toDisplay } from '../base/index.ts';
import { recoveryFactor } from './weekLoad.ts';
import { drainByConditioning, physioRecovery, recoverByConditioning, withGame } from './conditioning.ts';
import { clamp } from '../base/index.ts';
import { COND, FORM_EXP } from '../config/condition.ts';
import { expectedGame, lineupDefense } from './expectation.ts';
import { teamStrength } from '../lineup/index.ts';
import { hasTrait } from '../team/index.ts';
import { COND_TRAITS } from '../config/condition.ts';
import { addDays, fixturesOfClub, freshOf, p12On, p25On, withFresh } from '../base/index.ts';
import { STATE } from '../config/playerState.ts';
import { LOAD } from '../config/load.ts';
import { INJ } from '../config/injuries.ts';
import { isDefensePos, playClubId, playerIndex } from '../base/index.ts';

/**
 * Zustand der Spieler zwischen den Spielen:
 * - Fitness (0–100) sinkt mit der Eiszeit und erholt sich an spielfreien Tagen.
 *   Ausdauer und ein guter Athletiktrainer (Assistenztrainer „Entwicklung“) beschleunigen die Erholung.
 * - Form (0–100, neutral 50) folgt den eigenen Leistungen der letzten Spiele und pendelt zurück zur Mitte.
 *   Beständige Spieler schwanken weniger.
 */

export { COND };


/** Frische nach `days` Tagen Erholung: Anteil des Rückstands auf 100 % je Tag; `clubFactor` = Physio × Wochenbelastung des Vereins */
export function recoveredFreshness(p: Player, fresh: number, clubFactor: number, days = 1): number {
  const r = LOAD.FRESH_RECOVER * recoverByConditioning(p.condition.conditioning) * clubFactor * (hasTrait(p, 'athlet') ? COND_TRAITS.athlet.RECOVER : 1);
  return Math.min(100, 100 - (100 - fresh) * Math.pow(1 - Math.min(0.6, r), days));
}

/** Verbrauch der Frische durch ein Spiel mit `minutes` Eiszeit: nach Kondition, mit Zuschlag über der normalen Eiszeit; Torhüter nach Spielzeit */
export function freshDrain(p: Player, minutes: number): number {
  if (p.position === 'G') return (COND.DRAIN_GOALIE * minutes) / 60;
  const over = COND.OVERLOAD_PER_MIN * Math.max(0, minutes - (isDefensePos(p.position) ? COND.OVERLOAD_FROM_D : COND.OVERLOAD_FROM_F));
  return (minutes * COND.DRAIN_PER_MIN + over) * drainByConditioning(p.condition.conditioning);
}

/**
 * Erholung der Frische über `days` Tage (P-25): Anteil des Rückstands auf 100 %, schneller mit hoher Kondition und gutem Physio,
 * langsamer in harten Trainingswochen. Der Erholungsbonus des Co-Trainers entfällt (F27 a).
 */
function recoverFreshness(world: World, days: number): World {
  const clubs = new Map(world.clubs.map((c) => [c.id, c]));
  const byClub = new Map<string, number>();
  const clubFactor = (id: string) => {
    let v = byClub.get(id);
    if (v === undefined) { const c = clubs.get(id); v = physioRecovery(world, c) * recoveryFactor(c?.training); byClub.set(id, v); }
    return v;
  };
  return {
    ...world,
    players: world.players.map((p) => {
      const fresh = p.condition.freshness;
      if (fresh >= 100) return p;
      return { ...p, condition: { ...p.condition, freshness: Math.round(recoveredFreshness(p, fresh, clubFactor(playClubId(p) ?? ''), days) * 10) / 10 } };
    }),
  };
}

/** Erholung über `days` Tage (z. B. vor einem Spieltag) */
export function recoverFitness(world: World, days: number): World {
  if (days <= 0) return world;
  if (p25On()) return recoverFreshness(world, days);
  const bonus = new Map<string, number>();
  for (const s of world.staff) {
    if (!s.contract || s.role !== 'assistantCoach') continue;
    bonus.set(s.contract.clubId, Math.max(bonus.get(s.contract.clubId) ?? 0, (toDisplay(s.ratings.development) - 10) * 0.004));
  }
  // Trainingsbelastung der Woche: harte Wochen bremsen die Erholung, Regeneration beschleunigt sie
  const load = new Map(world.clubs.map((c) => [c.id, recoveryFactor(c.training)]));
  return {
    ...world,
    players: world.players.map((p) => {
      const fresh = freshOf(p.condition);
      if (fresh >= 100) return p;
      const r = (COND.RECOVER_BASE + toDisplay(p.skater.stamina) * COND.RECOVER_STAMINA + (bonus.get(playClubId(p) ?? '') ?? 0)) * (load.get(playClubId(p) ?? '') ?? 1)
        * (hasTrait(p, 'athlet') ? COND_TRAITS.athlet.RECOVER : 1); // P-12 Athlet
      const deficit = (100 - fresh) * Math.pow(1 - Math.min(0.6, r), days);
      return { ...p, condition: withFresh(p.condition, Math.min(100, Math.round((100 - deficit) * 10) / 10)) };
    }),
  };
}

/**
 * P-12 Partylöwe: Am FREE_DAYS-ten spielfreien Tag in Folge wird gefeiert – einmal Fitness runter, die eigene Laune rauf.
 * Läuft am Tagesende (`date` = abgelaufener Tag); nur Spieler mit dem Zug, nur in der laufenden Saison ihres Vereins.
 */
export function partyNights(world: World, date: string): World {
  const fx = COND_TRAITS.partyloewe;
  const party = world.players.filter((p) => p.contract && hasTrait(p, 'partyloewe'));
  if (!party.length) return world;
  const cache = new Map<string, Set<string>>();
  const gameDays = (clubId: string) => {
    let d = cache.get(clubId);
    if (!d) { d = new Set(fixturesOfClub(world, clubId).map((f) => f.date)); cache.set(clubId, d); }
    return d;
  };
  const hit = new Set<string>();
  for (const p of party) {
    const days = gameDays(playClubId(p)!);
    if (!days.size) continue;
    let free = 0;
    for (let i = 0; i < fx.FREE_DAYS + 1 && !days.has(addDays(date, -i)); i++) free++;
    if (free === fx.FREE_DAYS) hit.add(p.id);
  }
  if (!hit.size) return world;
  return {
    ...world,
    players: world.players.map((p) => (hit.has(p.id) ? { ...p, condition: withFresh({ ...p.condition, morale: clamp(p.condition.morale + fx.MORALE, 0, 100) },
      clamp(freshOf(p.condition) + fx.FITNESS, COND.FITNESS_MIN, 100)) } : p)),
  };
}

/** Stärke einer Mannschaft in Anzeigepunkten für die Erwartung (T-4): Aufstellung des Vereins, ohne Plan 0 */
const clubStrength = (world: World, clubId: string, byId: Map<string, Player>): number => {
  const plan = world.clubs.find((c) => c.id === clubId)?.matchplan;
  return plan ? teamStrength(plan, byId) / 10 : 0;
};

/** Abwehrwert der Feldspieler in der Aufstellung eines Vereins (Anzeigepunkte) für die Erwartung des Gegners (T-8), ohne Plan 0 */
const clubDefense = (world: World, clubId: string, byId: Map<string, Player>): number => {
  const plan = world.clubs.find((c) => c.id === clubId)?.matchplan;
  if (!plan) return 0;
  return lineupDefense([...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((id) => byId.get(id)).filter((p): p is Player => !!p));
};

/**
 * Leistungsnote gegen die Erwartung (P-22 T-4): je Baustein (tatsächlich − erwartet) × Gewicht; eigene Leistung stark,
 * Team-Effekte (Plus/Minus, Sieg) schwach. Im Mittel ≈ 0 für jeden Spieler – Stars sind nicht dauerhaft in Form.
 */
function performanceVsExpectation(p: Player, s: MatchResult['playerStats'][number], won: boolean, gap: number, teamStr: number, oppDef: number): number {
  const E = FORM_EXP, e = expectedGame(p, s.toi / 60, gap, teamStr, oppDef), w = (won ? 1 : 0) - e.win;
  if (p.position === 'G') {
    if (s.shotsAgainst < E.SV_MIN_SHOTS) return 0;
    return clamp(((s.xgaNominal ?? 0) - s.goalsAgainst) * E.GA_W, -2, 2) + E.W_WIN * w;
  }
  return clamp(E.W_PTS * (s.goals + s.assists - e.points) + E.W_XG * (s.xg - e.xg) + E.W_PM * (s.plusMinus - e.plusMinus) + E.W_WIN * w
    - (s.pim >= E.PIM_FROM ? E.PIM_HIT : 0), -2, 2);
}

/** Fitness und Form nach den Spielen eines Spieltags */
export function updateCondition(world: World, games: { fixture: Fixture; result: MatchResult }[]): World {
  const played = new Map<string, { stats: MatchResult['playerStats'][number]; won: boolean; fixtureId: string; date: string; gap: number; teamStr: number; oppDef: number }>();
  const clubsPlaying = new Set<string>();
  const byId = playerIndex(world);
  for (const { fixture, result } of games) {
    clubsPlaying.add(fixture.home); clubsPlaying.add(fixture.away);
    // T-4: Stärke beider Mannschaften (Anzeigepunkte) für die Erwartung
    const str = [clubStrength(world, fixture.home, byId), clubStrength(world, fixture.away, byId)];
    const def = [clubDefense(world, fixture.home, byId), clubDefense(world, fixture.away, byId)];
    for (const s of result.playerStats) {
      if (s.toi <= 0) continue;
      played.set(s.playerId, { stats: s, won: result.score[s.team] > result.score[1 - s.team], fixtureId: fixture.id, date: fixture.date, gap: str[s.team] - str[1 - s.team], teamStr: str[s.team], oppDef: def[1 - s.team] });
    }
  }
  return {
    ...world,
    players: world.players.map((p) => {
      const g = played.get(p.id);
      if (!g) {
        if (!p.contract || !clubsPlaying.has(playClubId(p)!)) return p;
        // verletzt: Form läuft auf einen niedrigeren Wert zu (Trainingsrückstand, S-15), sonst zur Mitte
        const target = p.injury ? INJ.FORM_INJURED_TARGET : 50;
        const form = p.condition.form + (target - p.condition.form) * COND.FORM_REVERT_IDLE;
        return { ...p, condition: { ...p.condition, form: Math.round(form * 10) / 10 } };
      }
      const minutes = g.stats.toi / 60;
      // P-22 T-3: Zuschlag für Minuten über der normalen Eiszeit je Position
      const over = p.position === 'G' ? 0 : COND.OVERLOAD_PER_MIN * Math.max(0, minutes - (isDefensePos(p.position) ? COND.OVERLOAD_FROM_D : COND.OVERLOAD_FROM_F));
      // Verbrauch nach der Kondition (hohe Kondition verbraucht weniger), Schalter aus nach der Ausdauer; Torhüter nach Spielzeit
      const drain = p25On() ? freshDrain(p, minutes) : p.position === 'G' ? (COND.DRAIN_GOALIE * minutes) / 60
        : (minutes * COND.DRAIN_PER_MIN + over) * (1.15 - toDisplay(p.skater.stamina) / 70);
      const fitness = clamp(freshOf(p.condition) - drain, COND.FITNESS_MIN, 100);
      const steady = 1.4 - p.hidden.consistency / 200; // 0,4 (sehr beständig) … 1,4 (launisch)
      const noise = (hash01(`${g.fixtureId}:${p.id}:form`) - 0.5) * 6 * steady;
      const perf = performanceVsExpectation(p, g.stats, g.won, g.gap, g.teamStr, g.oppDef) * 4 * (0.6 + steady * 0.4);
      const f0 = p.condition.form;
      // P-12: Trainingsweltmeister schwankt am Spieltag stärker, der Stille Arbeiter weniger
      const swing = (hasTrait(p, 'trainingsweltmeister') ? COND_TRAITS.trainingsweltmeister.FORM_SWING : 1) * (p12On() && hasTrait(p, 'stillerArbeiter') ? COND_TRAITS.stillerArbeiter.FORM_SWING : 1);
      const form = clamp(f0 + (50 - f0) * COND.FORM_REVERT + (perf + noise) * swing, 10, 90);
      // der Einsatz zählt als Training für die Kondition (letzte 7 Tage)
      const base = p25On() ? withGame(p, g.date, minutes) : p.condition;
      return { ...p, condition: withFresh({ ...base, form: Math.round(form * 10) / 10 }, Math.round(fitness * 10) / 10) };
    }),
  };
}

/** Tage seit dem letzten Stand (für die Erholung vor einem Spieltag) */
export const restDays = (from: string, to: string) => Math.max(0, daysBetween(from, to));

export const formLabel = (f: number) => (f >= 68 ? 'Topform' : f >= 57 ? 'gut drauf' : f >= 43 ? 'normal' : f >= 32 ? 'durchwachsen' : 'Formtief');
/** Wortstufe der Frische (Schalter aus: der Fitness); mit P-25 passend zu den Symbolen: frisch ab 💪, müde unter 🛏️, erschöpft im roten Bereich */
export const fitnessLabel = (f: number) => (p25On()
  ? (f >= STATE.FLAG_FRESH_HIGH ? 'frisch' : f >= STATE.FLAG_FRESH_LOW ? 'gut' : f >= LOAD.FRESH_RED ? 'müde' : 'erschöpft')
  : (f >= 95 ? 'frisch' : f >= 88 ? 'gut' : f >= 80 ? 'müde' : 'erschöpft'));
