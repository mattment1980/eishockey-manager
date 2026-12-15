/** Tests: Fitness und Belastung (P-25, Konzept docs/p25-fitness-belastung.md) – Kondition, Frische und die Fitness als Rechengröße */
import { describe, it, expect } from 'vitest';
import { CONFIG, addDays, coachLoadPlan, conditionFlags, conditioningBase, conditioningPace, conditioningTarget, effectiveRating, fitnessLabel, fitnessOf, freshOf, mondayOf, phaseIntensities, plannedPhase, recoverFitness, refFitness, runCommand, startCondition, stateFactor, stateOf, stepConditioning, weekEffect, weekPhase, withFitness } from '@ehm/core';
import type { Club, Player, TrainingIntensity, TrainingUnit, World } from '@ehm/schema';
import { LAB, generateWorld } from '@ehm/data';
import { startWorld } from './fixtures.ts';

const L = CONFIG.LOAD, S = CONFIG.STATE;
/** Test mit Schalter an; danach wieder wie vorher */
const on = <T>(f: () => T): T => { const undo = LAB.applyParams({ 'P25.ON': true }); try { return f(); } finally { undo(); } };
const cond = (conditioning: number, freshness: number, fitness = 100) => ({ fitness, form: 50, morale: S.REF_MORALE.normal, conditioning, freshness });

describe('Modell (P-25 Schritt 1)', () => {
  it('Schalter aus: Fitness, Bezugswerte und Symbole wie vor P-25; neue Felder ohne Wirkung', () => {
    expect(CONFIG.P25.ON).toBe(false);
    const c = cond(60, 50, 91);
    expect(fitnessOf(c)).toBe(91);
    expect(freshOf(c)).toBe(91);
    expect(refFitness()).toEqual(S.REF_FITNESS);
    expect(stateFactor(stateOf(c))).toBe(stateFactor({ fitness: 91, form: 50, morale: S.REF_MORALE.normal }));
    expect(conditionFlags(cond(100, 100, S.FLAG_FIT_LOW - 1)).fitness).toBe(-1);
    const w = startWorld(2026, { singleLeague: true });
    for (const p of w.players) expect([p.condition.conditioning, p.condition.freshness]).toEqual([100, p.condition.fitness]);
  });

  it('Fitness = Kondition × Frische / 100, gemessen gegen die neuen Bezugswerte', () => on(() => {
    expect(fitnessOf(cond(80, 90))).toBeCloseTo(72, 10);
    expect(refFitness()).toEqual(S.REF_FITNESS_LOAD);
    expect(stateFactor(stateOf(cond(80, 90)))).toBeCloseTo(1, 10);
    expect(stateFactor(stateOf(cond(88, 95)))).toBeGreaterThan(1);
    expect(stateFactor(stateOf(cond(70, 85)))).toBeLessThan(1);
    // der gespeicherte Altwert zählt nicht mehr
    expect(fitnessOf(cond(80, 90, 40))).toBe(fitnessOf(cond(80, 90, 100)));
  }));

  it('die aktuelle Stärke liest den Helfer, nicht den gespeicherten Altwert', () => on(() => {
    const w = startWorld(2026, { singleLeague: true });
    const p = w.players.find((x) => x.position === 'C')!;
    const at = (conditioning: number, freshness: number) => effectiveRating({ ...p, condition: { ...p.condition, fitness: 100, conditioning, freshness } }, 100);
    expect(at(88, 95)).toBeGreaterThan(at(80, 90));
    expect(at(80, 90)).toBeGreaterThan(at(80, 80));
  }));

  it('Grundniveau der Kondition: Ausdauer 1 → 55, Ausdauer 20 → 75, Torhüter fest 65', () => {
    const sk = (stamina: number) => ({ position: 'C' as const, skater: { stamina } as never });
    expect(conditioningBase(sk(10))).toBeCloseTo(L.BASE_MIN, 10);
    expect(conditioningBase(sk(200))).toBeCloseTo(L.BASE_MIN + L.BASE_SPAN, 10);
    expect(conditioningBase(sk(105))).toBeCloseTo(L.BASE_MIN + L.BASE_SPAN / 2, 10);
    expect(conditioningBase(sk(140))).toBeGreaterThan(conditioningBase(sk(100)));
    expect(conditioningBase({ position: 'G', skater: { stamina: 55 } as never })).toBe(L.BASE_GOALIE);
    expect(conditioningBase({ position: 'G', skater: { stamina: 200 } as never })).toBe(L.BASE_GOALIE);
  });

  it('Startwerte: Kondition um Grundniveau + Zuschlag, Frische aus dem Wurf', () => on(() => {
    const p = { position: 'C' as const, skater: { stamina: 105 } as never };
    const c = startCondition(p, { fitness: 97, form: 50, morale: 60 }, 1);
    expect(c.conditioning).toBeCloseTo(conditioningBase(p) + L.START_ABOVE_BASE + L.START_SPREAD, 1);
    expect(c.freshness).toBe(97);
    const w = generateWorld(2026, { singleLeague: true });
    for (const x of w.players) {
      // der Weltaufbau verschiebt Werte nach dem Erzeugen noch leicht (Stärke der Vereine) – daher etwas mehr als die Streuung
      const base = conditioningBase(x) + L.START_ABOVE_BASE;
      expect(Math.abs(x.condition.conditioning - base)).toBeLessThanOrEqual(L.START_SPREAD + 4);
      expect(x.condition.freshness).toBeGreaterThanOrEqual(L.START_FRESH_MIN);
      expect(x.condition.freshness).toBeLessThanOrEqual(100);
    }
    // Lage einer Startwelt: Fitness der Feldspieler zwischen „schwach“ und „top“ der neuen Bezugswerte
    const fit = w.players.filter((x) => x.position !== 'G').map((x) => fitnessOf(x.condition));
    const avg = fit.reduce((s, v) => s + v, 0) / fit.length;
    expect(avg).toBeGreaterThan(S.REF_FITNESS_LOAD.weak);
    expect(avg).toBeLessThan(S.REF_FITNESS_LOAD.top);
  }));

  it('Symbole und Wortstufen folgen der Frische', () => on(() => {
    expect(conditionFlags(cond(60, S.FLAG_FRESH_HIGH)).fitness).toBe(1);
    expect(conditionFlags(cond(95, S.FLAG_FRESH_LOW - 1)).fitness).toBe(-1);
    expect(conditionFlags(cond(60, S.FLAG_FRESH_LOW)).fitness).toBe(0);
    expect(fitnessLabel(S.FLAG_FRESH_HIGH)).toBe('frisch');
    expect(fitnessLabel(S.FLAG_FRESH_LOW)).toBe('gut');
    expect(fitnessLabel(L.FRESH_RED)).toBe('müde');
    expect(fitnessLabel(L.FRESH_RED - 1)).toBe('erschöpft');
  }));

  it('Erholung wirkt auf die Frische, die Kondition bleibt', () => on(() => {
    const w0 = startWorld(2026, { singleLeague: true });
    const p0 = w0.players.find((x) => x.contract && x.position !== 'G')!;
    const w = { ...w0, players: w0.players.map((x) => (x.id === p0.id ? { ...x, condition: { ...x.condition, conditioning: 70, freshness: 60 } } : x)) };
    const after = recoverFitness(w, 1).players.find((x) => x.id === p0.id)!.condition;
    expect(after.freshness).toBeGreaterThan(60);
    expect(after.conditioning).toBe(70);
    expect(after.fitness).toBe(p0.condition.fitness);
  }));

  it('Labor: gesetzte Fitness kommt bei der Engine an', () => on(() => {
    const c = withFitness(cond(70, 90), 60);
    expect(fitnessOf(c)).toBeCloseTo(60, 10);
    expect(c.conditioning).toBe(70);
    const up = withFitness(cond(70, 90), 85);
    expect(fitnessOf(up)).toBeCloseTo(85, 10);
    expect(up.freshness).toBeCloseTo(100, 10);
  }));
});

/** Verein mit trainierter Woche (Montag `start`) aus drei Intensitäten */
const week = (club: Club, start: string, ints: TrainingIntensity[], focus: TrainingUnit['focus'] = 'offense', individual: { playerId: string; focus: 'conditioning' | 'offense'; auto: boolean }[] = []): Club =>
  ({ ...club, training: { ...club.training, week: { start, units: ints.map((intensity) => ({ focus, intensity })), byCoach: true, individual, games: 0, load: 0 } } });
const games = (p: Player, dates: string[], share = 1): Player => ({ ...p, condition: { ...p.condition, gameLoad: dates.map((d) => ({ d, s: share })) } });

describe('Kondition (P-25 Schritt 2)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan)!;
  const p0 = w0.players.find((x) => x.contract?.clubId === club0.id && x.position === 'C')!;
  const mon = mondayOf('2026-11-04'), wed = addDays(mon, 2);
  const base = conditioningBase(p0);

  it('Ziel = Grundniveau + Punkte aus Einheiten und Einsätzen (Kontrollwerte der Bauanleitung)', () => {
    const t = (ints: TrainingIntensity[], g: number) => conditioningTarget(week(club0, mon, ints), games(p0, [mon, addDays(mon, 1), wed].slice(0, g)), wed) - base;
    expect(t(['medium', 'light', 'recovery'], 3)).toBeCloseTo(8.5, 5);   // Halten, 3 Spiele
    expect(t(['hard', 'medium', 'recovery'], 2)).toBeCloseTo(13, 5);     // Halten, 2 Spiele
    expect(t(['hard', 'medium', 'light'], 1)).toBeCloseTo(11.5, 5);      // Halten, 1 Spiel
    expect(t(['hard', 'hard', 'medium'], 0)).toBeCloseTo(16, 5);         // Halten, kein Spiel
    expect(t(['hard', 'hard', 'recovery'], 2)).toBeCloseTo(18, 5);       // Aufbau, 2 Spiele
    expect(t(['hard', 'hard', 'hard'], 0)).toBeCloseTo(L.TARGET_CAP, 5); // Aufbau, gedeckelt
    expect(t(['medium', 'light', 'recovery'], 2)).toBeCloseTo(6.5, 5);   // Zuspitzen, 2 Spiele
  });

  it('Bankspieler liegen unter Stammspielern; Einsätze zählen nur 7 Tage und nach Eiszeit', () => {
    const c = week(club0, mon, ['hard', 'medium', 'recovery']);
    expect(conditioningTarget(c, games(p0, [mon, wed]), wed) - conditioningTarget(c, p0, wed)).toBeCloseTo(2 * L.GAME_POINTS, 5);
    expect(conditioningTarget(c, games(p0, [addDays(wed, -7)]), wed)).toBe(conditioningTarget(c, p0, wed));
    expect(conditioningTarget(c, games(p0, [mon], 0.5), wed) - conditioningTarget(c, p0, wed)).toBeCloseTo(L.GAME_POINTS / 2, 5);
  });

  it('Athletik zählt mehr, Einzeltraining „Kondition“ hebt das eigene Ziel, eine alte Woche zählt nicht', () => {
    const plain = conditioningTarget(week(club0, mon, ['medium', 'medium', 'light']), p0, wed);
    expect(conditioningTarget(week(club0, mon, ['medium', 'medium', 'light'], 'athletics'), p0, wed) - base).toBeCloseTo((plain - base) * L.ATHLETICS, 5);
    const indiv = week(club0, mon, ['medium', 'medium', 'light'], 'offense', [{ playerId: p0.id, focus: 'conditioning', auto: false }]);
    expect(conditioningTarget(indiv, p0, wed) - plain).toBeCloseTo(L.INDIVIDUAL, 5);
    expect(conditioningTarget(week(club0, addDays(mon, -7), ['hard', 'hard', 'hard']), p0, wed)).toBeCloseTo(base, 5);
  });

  it('verletzt unter dem Grundniveau; Urlaub nach Professionalität', () => {
    const hurt = { ...p0, injury: { ...(p0.injury ?? {}), knock: addDays(wed, 20), out: addDays(wed, 30) } } as Player;
    expect(conditioningTarget(week(club0, mon, ['hard', 'hard', 'hard']), hurt, wed)).toBeCloseTo(base - L.INJURED_BELOW, 5);
    const pro = (v: number) => conditioningTarget(club0, { ...p0, psyche: { ...p0.psyche, professionalism: v } }, wed, true) - base;
    expect(pro(200)).toBeCloseTo(L.VACATION_MAX, 5);
    expect(pro(50)).toBeCloseTo(L.VACATION_MAX / 4, 5);
  });

  it('Tagesschritt: läuft zum Ziel, Aufbau schneller als Abbau, der Athletiktrainer bestimmt das Tempo', () => on(() => {
    const set = (k: number): World => ({ ...w0, clubs: w0.clubs.map((c) => (c.id === club0.id ? week(c, mon, ['hard', 'medium', 'recovery']) : c)), players: w0.players.map((x) => (x.id === p0.id ? { ...x, condition: { ...x.condition, conditioning: k } } : x)) });
    const k = (w: World) => w.players.find((x) => x.id === p0.id)!.condition.conditioning;
    const target = base + 9;
    const pace = conditioningPace(w0, club0);
    expect(k(stepConditioning(set(target - 10), wed, 1))).toBeCloseTo(target - 10 * (1 - pace.up), 1);
    expect(k(stepConditioning(set(target + 10), wed, 1))).toBeCloseTo(target + 10 * (1 - pace.down), 1);
    expect(pace.up).toBeGreaterThan(pace.down);
    // mehrere Tage auf einmal = Tag für Tag
    let w = set(target - 10);
    for (let i = 0; i < 5; i++) w = stepConditioning(w, wed, 1);
    expect(k(stepConditioning(set(target - 10), wed, 5))).toBeCloseTo(k(w), 1);
    // ohne Athletiktrainer das langsamste Tempo beim Aufbau und der schnellste Abbau
    const none = conditioningPace({ ...w0, staff: w0.staff.filter((s) => s.role !== 'athleticsCoach') }, club0);
    expect(none.up).toBeCloseTo(L.COND_UP[0], 10);
    expect(none.down).toBeCloseTo(L.COND_DOWN[0], 10);
  }));
});

describe('Frische hängt an der Kondition (P-25 Schritt 2)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan)!;
  const p0 = w0.players.find((x) => x.contract?.clubId === club0.id && x.position === 'C')!;
  const after = (w: World, k: number) => recoverFitness({ ...w, players: w.players.map((x) => (x.id === p0.id ? { ...x, traits: [], condition: { ...x.condition, conditioning: k, freshness: 60 } } : x)) }, 1).players.find((x) => x.id === p0.id)!.condition.freshness;

  it('hohe Kondition erholt schneller und verbraucht im Training weniger', () => on(() => {
    expect(after(w0, 90)).toBeGreaterThan(after(w0, 60));
    const units: TrainingUnit[] = [{ focus: 'offense', intensity: 'hard' }, { focus: 'offense', intensity: 'hard' }, { focus: 'offense', intensity: 'medium' }];
    const cost = (k: number) => weekEffect({ ...p0, condition: { ...p0.condition, conditioning: k } }, units, 0, false).fitness;
    expect(cost(90)).toBeGreaterThan(cost(60));
    expect(cost(60)).toBeLessThan(0);
  }));

  it('der Physio bestimmt das Tempo der Erholung; ohne Physio am langsamsten', () => on(() => {
    const physio = (v: number | null): World => ({ ...w0, staff: w0.staff.filter((s) => !(s.role === 'physio' && s.contract?.clubId === club0.id)).concat(v === null ? [] : w0.staff.filter((s) => s.role === 'physio' && s.contract).slice(0, 1).map((s) => ({ ...s, id: 'physio-test', contract: { ...s.contract!, clubId: club0.id }, ratings: { ...s.ratings, medical: v } }))) });
    const none = after(physio(null), 75), weak = after(physio(10), 75), top = after(physio(200), 75);
    expect(top).toBeGreaterThan(weak);
    expect(weak).toBeGreaterThan(none);
  }));
});

describe('Belastungsphasen und Saisonplan (P-25 Schritt 2)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan)!;

  it('Halten ist die bisherige Tabelle; Aufbau viel hart, Zuspitzen wenig Umfang, Erholen fast nur Regeneration', () => {
    for (const g of [0, 1, 2, 3]) expect(phaseIntensities('hold', g)).toEqual(CONFIG.COACH_INTENSITIES[g]);
    expect(phaseIntensities('hold', 5)).toEqual(CONFIG.COACH_INTENSITIES[3]);
    expect(phaseIntensities('build', 0)).toEqual(['hard', 'hard', 'hard']);
    expect(phaseIntensities('build', 2)).toEqual(['hard', 'hard', 'recovery']);
    expect(phaseIntensities('peak', 2)).toEqual(['medium', 'light', 'recovery']);
    expect(phaseIntensities('recover', 1).every((i) => i === 'recovery')).toBe(true);
  });

  it('Vorschlag des Co-Trainers: Vorbereitung Aufbau, Saison Halten, zwei Wochen vor den Playoffs Zuspitzen', () => {
    const plan = coachLoadPlan(w0, club0.id);
    const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort()[0]);
    const lastRegular = w0.competitions[0].fixtures.filter((f) => f.stage === 'regular').map((f) => f.date).sort().at(-1)!;
    const playoffs = addDays(mondayOf(lastRegular), 7);
    expect(plan[0]).toEqual({ from: addDays(first, -7 * L.PREP_WEEKS), phase: 'build' });
    expect(plan.every((e) => mondayOf(e.from) === e.from)).toBe(true);
    expect(plannedPhase(w0, club0, addDays(first, -14))).toBe('build');
    expect(plannedPhase(w0, club0, first)).toBe('hold');
    expect(plannedPhase(w0, club0, addDays(playoffs, -14))).toBe('peak');
    expect(plannedPhase(w0, club0, addDays(playoffs, -7))).toBe('peak');
    expect(plannedPhase(w0, club0, playoffs)).toBe('hold');
    // ein schwacher Co-Trainer bleibt bei der Schablone: nie Aufbau während der Saison
    const weak = { ...w0, staff: w0.staff.filter((s) => !(s.role === 'assistantCoach' && s.contract?.clubId === club0.id)) };
    expect(coachLoadPlan(weak, club0.id).filter((e) => e.phase === 'build').length).toBe(1);
  });

  it('Bremse: müde aufgestellte Spieler → eine Phase sanfter, sichtbar und zurücknehmbar', () => on(() => {
    const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort()[0]);
    const lined = new Set([...club0.matchplan!.forwardLines.flat(), ...club0.matchplan!.defensePairs.flat(), club0.matchplan!.goalies[0]]);
    const tired = (fresh: number, onlyBench = false): World => ({ ...w0, players: w0.players.map((x) => (x.contract?.clubId === club0.id && lined.has(x.id) !== onlyBench ? { ...x, condition: { ...x.condition, freshness: fresh } } : x)) });
    const club = (w: World) => w.clubs.find((c) => c.id === club0.id)!;
    expect(weekPhase(tired(90), club0, first)).toEqual({ phase: 'hold' });
    expect(weekPhase(tired(L.BRAKE.hold! - 1), club0, first)).toEqual({ phase: 'peak', braked: { from: 'hold', to: 'peak' } });
    expect(weekPhase(tired(L.BRAKE.build! - 1), club0, addDays(first, -14))).toEqual({ phase: 'hold', braked: { from: 'build', to: 'hold' } });
    // im Aufbau ist Frische um 82 % gewollt – keine Bremse
    expect(weekPhase(tired(82), club0, addDays(first, -14))).toEqual({ phase: 'build' });
    // es zählen die aufgestellten Spieler, nicht die Bank
    expect(weekPhase(tired(50, true), club0, first)).toEqual({ phase: 'hold' });
    const off = runCommand(tired(70), club0.id, 'setBrake', first, true).world;
    expect(weekPhase(off, club(off), first)).toEqual({ phase: 'hold' });
    const back = runCommand(off, club0.id, 'setBrake', first, false).world;
    expect(weekPhase(back, club(back), first).braked).toEqual({ from: 'hold', to: 'peak' });
  }));

  it('Saisonplan des Managers: Grenzen rasten auf Montage, gilt für die Saison, zurück zum Co-Trainer', () => on(() => {
    const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort()[0]);
    const r = runCommand(w0, club0.id, 'setLoadPlan', [{ from: addDays(first, 16), phase: 'recover' }, { from: first, phase: 'build' }]);
    expect(r.error).toBeUndefined();
    const club = r.world.clubs.find((c) => c.id === club0.id)!;
    expect(club.training.loadPlan).toEqual({ season: w0.season, entries: [{ from: first, phase: 'build' }, { from: addDays(first, 14), phase: 'recover' }] });
    expect(plannedPhase(r.world, club, addDays(first, 7))).toBe('build');
    expect(plannedPhase(r.world, club, addDays(first, 14))).toBe('recover');
    expect(plannedPhase({ ...r.world, season: w0.season + 1 }, club, addDays(first, 14))).toBe('hold');
    const reset = runCommand(r.world, club0.id, 'resetLoadPlanToCoach').world;
    expect(reset.clubs.find((c) => c.id === club0.id)!.training.loadPlan).toBeUndefined();
    expect(runCommand(w0, club0.id, 'setLoadPlan', [{ from: 'x', phase: 'build' }]).error).toBeTruthy();
  }));

  it('Schalter aus: kein Saisonplan', () => {
    expect(runCommand(w0, club0.id, 'setLoadPlan', []).error).toBeTruthy();
  });
});
