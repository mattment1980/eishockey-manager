/** Tests: Fitness und Belastung (P-25, Konzept docs/p25-fitness-belastung.md) – Kondition, Frische und die Fitness als Rechengröße */
import { describe, it, expect } from 'vitest';
import { CONFIG, addDays, aiClinic, aiLoadWeek, coachPlan, individualFor, loadBudgetFor, teamFundLeft, applyEffects, eventCtx, diagnosticsCost, shortCampBlocked, shortCampCost, shortCampDay, shortCampStrength, freshnessOutlook, conditionRisk, daysBetween, isAvailable, matchReady, medicalRound, noteRotation, loadWeekNews, rehabCapacity, rehabExtension, rehabStopDate, rehabUsed, coachLoadPlan, conditionFlags, conditioningBase, conditioningPace, conditioningTarget, effectiveRating, fitnessLabel, fitnessOf, freshOf, mondayOf, phaseIntensities, plannedPhase, rotatePlan, rotationOf, squadOf, recoverFitness, refFitness, runCommand, startCondition, stateFactor, stateOf, stepConditioning, weekEffect, weekPhase, withFitness } from '@ehm/core';
import type { Club, LoadLevel, Player, TrainingIntensity, TrainingUnit, World } from '@ehm/schema';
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
    expect(phaseIntensities('peak', 2)).toEqual(['light', 'recovery', 'recovery']);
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

  it('Bremse: wären die Aufgestellten vor dem Spiel zu müde, eine Phase sanfter – sichtbar und zurücknehmbar', () => on(() => {
    const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort()[0]);
    const out = (v: number) => ({ next: v, low: v });
    expect(weekPhase(w0, club0, first, out(90))).toEqual({ phase: 'hold' });
    expect(weekPhase(w0, club0, first, out(L.BRAKE.hold! - 1))).toEqual({ phase: 'peak', braked: { from: 'hold', to: 'peak' } });
    expect(weekPhase(w0, club0, addDays(first, -14), out(L.BRAKE.build! - 1))).toEqual({ phase: 'hold', braked: { from: 'build', to: 'hold' } });
    // im Aufbau ist Frische um 82 % gewollt – keine Bremse
    expect(weekPhase(w0, club0, addDays(first, -14), out(82))).toEqual({ phase: 'build' });
    // mit Diagnostik zählt auch ein müdes Spiel später im Blickfeld
    expect(weekPhase(w0, club0, first, { next: 90, low: L.BRAKE.hold! - 1 }).braked).toEqual({ from: 'hold', to: 'peak' });
    const off = runCommand(w0, club0.id, 'setBrake', first, true).world;
    expect(weekPhase(off, off.clubs.find((c) => c.id === club0.id)!, first, out(60))).toEqual({ phase: 'hold' });
    const back = runCommand(off, club0.id, 'setBrake', first, false).world;
    expect(weekPhase(back, back.clubs.find((c) => c.id === club0.id)!, first, out(60)).braked).toEqual({ from: 'hold', to: 'peak' });
  }));

  it('Vorausschau: rechnet Training, Spiele und Erholung der Woche; es zählen die Aufgestellten; Diagnostik schaut weiter', () => on(() => {
    const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort()[0]);
    const lined = new Set([...club0.matchplan!.forwardLines.flat(), ...club0.matchplan!.defensePairs.flat(), club0.matchplan!.goalies[0]]);
    const tired = (fresh: number, onlyBench = false): World => ({ ...w0, players: w0.players.map((x) => (x.contract?.clubId === club0.id && lined.has(x.id) !== onlyBench ? { ...x, condition: { ...x.condition, freshness: fresh } } : x)) });
    const fresh = freshnessOutlook(tired(96), club0, first), worn = freshnessOutlook(tired(50), club0, first);
    expect(worn.next).toBeLessThan(fresh.next);
    expect(worn.next).toBeGreaterThan(50); // bis zum Spiel erholt sich die Mannschaft
    expect(freshnessOutlook(tired(50, true), club0, first).next).toBeCloseTo(freshnessOutlook(w0, club0, first).next, 5);
    expect(Object.keys(fresh.byPlayer).sort()).toEqual([...lined].sort());
    // weiteres Blickfeld: der tiefste Punkt kann nur gleich oder tiefer liegen
    const far = freshnessOutlook(tired(96), { ...club0, diagnostics: 3 }, first);
    expect(far.low).toBeLessThanOrEqual(fresh.low);
    expect(far.next).toBeCloseTo(fresh.next, 5);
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

describe('Rotation (P-25 Schritt 3)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
  const plan0 = club0.matchplan!;
  const date = w0.date;
  const star = plan0.forwardLines[0][1];
  const dressed = new Set([...plan0.forwardLines.flat(), ...plan0.defensePairs.flat(), ...plan0.goalies]);
  const starP = w0.players.find((p) => p.id === star)!;
  const bench = squadOf(w0, club0.id).filter((p) => !dressed.has(p.id) && p.position !== 'G' && p.position !== 'LD' && p.position !== 'RD');
  /** Welt: alle frisch, der Mittelstürmer der ersten Reihe mit `fresh`; ein Bankspieler so stark wie er × `subFactor`, die übrigen Bankstürmer schwach */
  const setup = (fresh: number, subFactor: number, levels: Record<string, LoadLevel> = {}): { w: World; club: Club; sub: string } => {
    const sub = bench[0].id;
    const scale = (sk: Player['skater'], f: number) => Object.fromEntries(Object.entries(sk).map(([k, v]) => [k, v * f])) as Player['skater'];
    const players = w0.players.map((p) => {
      if (p.contract?.clubId !== club0.id) return p;
      const c = { ...p.condition, freshness: p.id === star ? fresh : 96, conditioning: 75, form: 50, morale: 60 };
      if (p.id === sub) return { ...p, position: starP.position, nationalities: starP.nationalities, birthDate: starP.birthDate, skater: scale(starP.skater, subFactor), condition: c, injury: null, suspended: 0 };
      if (bench.some((b) => b.id === p.id)) return { ...p, skater: scale(p.skater, 0.5), condition: c };
      return { ...p, condition: c, injury: null, suspended: 0 };
    });
    const clubs = w0.clubs.map((c) => (c.id === club0.id ? { ...c, loadLevels: levels } : c));
    const w = { ...w0, players, clubs };
    return { w, club: clubs.find((c) => c.id === club0.id)!, sub };
  };
  const run = (x: { w: World; club: Club }) => rotatePlan(x.w, x.club, plan0, squadOf(x.w, club0.id), date);

  it('Vorgabe 84 / 78 %; der Co-Trainer rotiert von selbst, auch beim Manager', () => {
    expect(rotationOf(club0)).toEqual({ ...L.ROTATION, auto: true });
    expect(rotationOf({ ...club0, controller: { type: 'human' } } as Club).auto).toBe(true);
  });

  it('ohne Kandidaten bleibt die Aufstellung stehen', () => on(() => {
    const r = run(setup(96, 1));
    expect(r.moves).toEqual([]);
    expect(r.plan).toEqual(plan0);
  }));

  it('müder Spieler pausiert bei fast gleich starkem Ersatz – bei deutlich schwächerem spielt er', () => on(() => {
    const ok = setup(L.ROTATION.rest - 3, 1);
    const r = run(ok);
    expect(r.moves).toContainEqual({ playerId: star, kind: 'rest', by: 'coach', with: ok.sub });
    expect(r.plan.forwardLines[0][1]).toBe(ok.sub);
    expect([...r.plan.powerPlay, ...r.plan.penaltyKill].flatMap((u) => [...u.forwards, ...u.defense])).not.toContain(star);
    const weak = run(setup(L.ROTATION.rest - 3, 0.8));
    expect(weak.moves.filter((m) => m.kind === 'rest')).toEqual([]);
    expect([...weak.plan.forwardLines.flat()]).toContain(star);
  }));

  it('dosiert: eine Reihe tiefer und keine Über- und Unterzahl – von der Regel nur bei fast gleich starkem Tauschpartner', () => on(() => {
    const forced = run(setup(96, 0.5, { [star]: 'dosed' }));
    const partner = plan0.forwardLines[1][1];
    expect(forced.moves).toEqual([{ playerId: star, kind: 'dosed', by: 'manager', with: partner }]);
    expect(forced.plan.forwardLines[1][1]).toBe(star);
    expect(forced.plan.forwardLines[0][1]).toBe(partner);
    expect([...forced.plan.powerPlay, ...forced.plan.penaltyKill].flatMap((u) => [...u.forwards, ...u.defense])).not.toContain(star);
    // Regel: zwischen dose und rest, Tauschpartner so stark wie er
    const base = setup(L.ROTATION.dose - 2, 0.5);
    const equal: World = { ...base.w, players: base.w.players.map((p) => (p.id === partner ? { ...p, position: starP.position, skater: starP.skater } : p)) };
    const byRule = rotatePlan(equal, base.club, plan0, squadOf(equal, club0.id), date);
    expect(byRule.moves).toContainEqual({ playerId: star, kind: 'dosed', by: 'coach', with: partner });
    const far: World = { ...base.w, players: base.w.players.map((p) => (p.id === partner ? { ...p, skater: Object.fromEntries(Object.entries(starP.skater).map(([k, v]) => [k, v * 0.8])) as Player['skater'] } : p)) };
    expect(rotatePlan(far, base.club, plan0, squadOf(far, club0.id), date).moves).toEqual([]);
  }));

  it('Stufen übersteuern die Regel: geschützt wird nie rotiert, Pause gilt auch bei schwachem Ersatz und nur für ein Spiel', () => on(() => {
    expect(run(setup(60, 1, { [star]: 'protected' })).moves).toEqual([]);
    const forced = setup(96, 0.8, { [star]: 'rest' });
    expect(run(forced).moves).toEqual([{ playerId: star, kind: 'rest', by: 'manager', with: forced.sub }]);
    // „Co-Trainer rotiert“ abgestellt: nur gesetzte Stufen wirken
    const human = setup(60, 1);
    expect(rotatePlan(human.w, { ...human.club, rotation: { ...L.ROTATION, auto: false } } as Club, plan0, squadOf(human.w, club0.id), date).moves).toEqual([]);
  }));

  it('Eingaben: Regel in Grenzen, Stufe nur für eigene Spieler, „voll“ entfernt den Eintrag', () => on(() => {
    const r = runCommand(w0, club0.id, 'setRotationRule', { dose: 99, rest: 50, auto: false });
    expect(r.world.clubs.find((c) => c.id === club0.id)!.rotation).toEqual({ dose: L.ROTATION_MAX, rest: L.ROTATION_MIN, auto: false });
    const l = runCommand(w0, club0.id, 'setLoadLevel', star, 'protected').world;
    expect(l.clubs.find((c) => c.id === club0.id)!.loadLevels).toEqual({ [star]: 'protected' });
    expect(runCommand(l, club0.id, 'setLoadLevel', star, 'full').world.clubs.find((c) => c.id === club0.id)!.loadLevels).toEqual({});
    const other = w0.players.find((p) => p.contract && p.contract.clubId !== club0.id)!;
    expect(runCommand(w0, club0.id, 'setLoadLevel', other.id, 'rest').error).toBeTruthy();
  }));
});

describe('Verletzungen und Aufbau (P-25 Schritt 4)', () => {
  const I = CONFIG.INJ;
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan)!;
  const mine = w0.players.filter((x) => x.contract?.clubId === club0.id && x.position !== 'G');
  const today = w0.date;
  /** Spieler mit Verletzung: seit `ago` Tagen, angeschlagen seit gestern, Rückkehr in `left` Tagen */
  const hurt = (w: World, id: string, ago = 30, left = 10): World => ({ ...w, players: w.players.map((p) => (p.id === id ? { ...p, injury: { kind: 'zerrung' as const, date: addDays(today, -ago), knock: addDays(today, -1), out: addDays(today, left), est: [ago + left - 2, ago + left + 2] as [number, number], play: false, relapses: 0, cause: 'game' as const } } : p)) });
  const physio = (w: World, v: number | null): World => ({ ...w, staff: w.staff.filter((s) => !(s.role === 'physio' && s.contract?.clubId === club0.id)).concat(v === null ? [] : w.staff.filter((s) => s.role === 'physio' && s.contract).slice(0, 1).map((s) => ({ ...s, id: 'physio-test', contract: { ...s.contract!, clubId: club0.id }, ratings: { ...s.ratings, medical: v } }))) });
  const inj = (w: World, id: string) => w.players.find((p) => p.id === id)!.injury!;
  const [a, b] = mine;

  it('Risiko: niedrige Frische und Kondition unter dem eigenen Grundniveau – der Faktor endet am Grundniveau', () => on(() => {
    const at = (k: number, f: number) => conditionRisk({ ...a, condition: { ...a.condition, conditioning: k, freshness: f } });
    const base = conditioningBase(a);
    expect(at(base + 5, 95)).toBe(1);
    expect(at(base + 5, I.FRESH_MID_BELOW - 1)).toBeCloseTo(I.FRESH_MID, 10);
    expect(at(base + 5, I.FRESH_LOW_BELOW - 1)).toBeCloseTo(I.FRESH_LOW, 10);
    expect(at(base - 1, 95)).toBeCloseTo(I.UNTRAINED, 10);
    expect(at(base, 95)).toBe(1);
  }));

  it('angeschlagen gespielt: Frische höchstens 80 %, nur im Spiel', () => on(() => {
    const w = hurt(w0, a.id);
    const p = { ...w.players.find((x) => x.id === a.id)!, condition: { ...a.condition, freshness: 95 } };
    expect(matchReady(p, today).condition.freshness).toBe(I.KNOCK_FRESH_MAX);
    expect(matchReady({ ...p, condition: { ...p.condition, freshness: 70 } }, today).condition.freshness).toBe(70);
    expect(matchReady({ ...p, injury: null }, today).condition.freshness).toBe(95);
  }));

  it('Plätze beim Physio nach seinem Wert: 1 / 2 / 3, ohne Physio keine', () => {
    expect(rehabCapacity(physio(w0, null), club0.id)).toBe(0);
    expect(rehabCapacity(physio(w0, 70), club0.id)).toBe(1);
    expect(rehabCapacity(physio(w0, 80), club0.id)).toBe(2);
    expect(rehabCapacity(physio(w0, 120), club0.id)).toBe(2);
    expect(rehabCapacity(physio(w0, 130), club0.id)).toBe(3);
  });

  it('Aufbau mit dem Physio: später zurück, spielt nicht, Kondition mit Halten-Ziel; Abbruch nach der Hälfte = halbe Verlängerung', () => on(() => {
    const w = physio(hurt(w0, a.id, 30, 10), 70);
    const ext = rehabExtension(inj(w, a.id));
    expect(ext).toBe(Math.round(40 * I.REHAB_EXTRA));
    const r = runCommand(w, club0.id, 'startRehab', a.id, 'physio');
    expect(r.error).toBeUndefined();
    const i = inj(r.world, a.id);
    expect(i.out).toBe(addDays(today, 10 + ext));
    expect(i.rehab).toEqual({ kind: 'physio', since: today, out0: addDays(today, 10), ext });
    expect(isAvailable(r.world.players.find((p) => p.id === a.id)!, today)).toBe(false);
    const p = r.world.players.find((x) => x.id === a.id)!;
    expect(conditioningTarget(club0, p, today)).toBeCloseTo(conditioningBase(p) + L.REHAB_ABOVE, 5);
    expect(conditioningTarget(club0, w.players.find((x) => x.id === a.id)!, today)).toBeCloseTo(conditioningBase(p) - L.INJURED_BELOW, 5);
    // Abbruch nach der Hälfte des geplanten Aufbaus
    const half = addDays(today, (10 + ext) / 2);
    expect(daysBetween(addDays(today, 10), rehabStopDate(i, half))).toBe(Math.round(ext / 2));
    expect(rehabStopDate(i, today)).toBe(addDays(today, 10));
    const stopped = runCommand(r.world, club0.id, 'stopRehab', a.id).world;
    expect(inj(stopped, a.id).out).toBe(addDays(today, 10));
    expect(inj(stopped, a.id).rehab).toBeUndefined();
    expect(inj(stopped, a.id).way).toBe('wait');
  }));

  it('Kapazität greift; die Spezialklinik ist immer buchbar, ohne Verlängerung, und kostet je Tag', () => on(() => {
    const w = physio(hurt(hurt(w0, a.id), b.id), 70);
    const first = runCommand(w, club0.id, 'startRehab', a.id, 'physio').world;
    expect(rehabUsed(first, club0.id)).toBe(1);
    expect(runCommand(first, club0.id, 'startRehab', b.id, 'physio').error).toBeTruthy();
    const clinic = runCommand(first, club0.id, 'startRehab', b.id, 'clinic');
    expect(clinic.error).toBeUndefined();
    expect(inj(clinic.world, b.id).out).toBe(inj(w, b.id).out);
    expect(inj(clinic.world, b.id).rehab?.kind).toBe('clinic');
    const cash = (x: World) => x.clubs.find((c) => c.id === club0.id)!.finances.balance;
    const after = medicalRound(clinic.world, today);
    expect(cash(clinic.world) - cash(after)).toBe(I.CLINIC_PER_DAY);
    // einsetzen beendet den Aufbau
    const play = runCommand(first, club0.id, 'setInjuryPlay', a.id, true).world;
    expect(inj(play, a.id).rehab).toBeUndefined();
    expect(inj(play, a.id).play).toBe(true);
  }));

  it('ohne Eingriff entscheidet die medizinische Abteilung: Hauptrunde Aufbau (wenn Platz), sonst warten', () => on(() => {
    const w = medicalRound(physio(hurt(hurt(w0, a.id), b.id), 70), today);
    expect([inj(w, a.id).way, inj(w, b.id).way].sort()).toEqual(['physio', 'wait']);
    // eine gesetzte Wahl bleibt
    const kept = medicalRound(runCommand(physio(hurt(w0, a.id), 70), club0.id, 'setInjuryPlay', a.id, false).world, today);
    expect(inj(kept, a.id).way).toBe('wait');
  }));

  it('kein Platz beim Physio: der Manager bekommt die Meldung für sein Fenster, die KI nicht', () => on(() => {
    const full = physio(hurt(hurt(w0, a.id), b.id), 70);
    const topics = (w: World) => w.market.news.filter((n) => n.topic === 'load.physio');
    expect(topics(medicalRound(full, today))).toHaveLength(0);
    const human = medicalRound({ ...full, clubs: full.clubs.map((c) => (c.id === club0.id ? { ...c, controller: { type: 'human' as const } } : c)) }, today);
    expect(topics(human)).toHaveLength(1);
    expect(topics(human)[0].mine).toBe(true);
    // am nächsten Tag keine zweite Meldung für denselben Spieler
    expect(topics(medicalRound(human, addDays(today, 1)))).toHaveLength(1);
  }));
});

describe('Geld und Ereignisse (P-25 Schritt 5)', () => {
  const base0 = startWorld(2026, { singleLeague: true });
  const club0 = base0.clubs.find((c) => c.matchplan)!;
  const mineDates = base0.competitions[0].fixtures.filter((f) => f.home === club0.id || f.away === club0.id).map((f) => f.date).sort();
  // Pause schaffen: die Spiele des Vereins zwischen dem 10. und 13. Spieltermin fallen weg (Länderspielpause)
  const gapFrom = mineDates[9], gapTo = mineDates[13];
  const w0: World = { ...base0, date: addDays(gapFrom, -3), competitions: base0.competitions.map((c) => ({ ...c, fixtures: c.fixtures.filter((f) => !((f.home === club0.id || f.away === club0.id) && f.date > gapFrom && f.date < gapTo)) })) };
  const start = addDays(gapFrom, 1);
  const clubOf0 = (w: World) => w.clubs.find((c) => c.id === club0.id)!;
  const S = L.SHORT_CAMP;

  it('Kurz-Trainingslager: nur in einer Pause, 2–4 Tage, höchstens zwei je Saison, fester Preis', () => on(() => {
    expect(shortCampBlocked(w0, club0.id, start, 3)).toBeNull();
    expect(shortCampBlocked(w0, club0.id, start, 5)).toBeTruthy();
    expect(shortCampBlocked(w0, club0.id, addDays(gapFrom, -1), 2)).toBeTruthy(); // Spiel im Zeitraum
    expect(shortCampBlocked(base0, club0.id, addDays(mineDates[20], 1), 2)).toBeTruthy(); // keine Pause
    expect(shortCampCost(3)).toBe(3 * S.COST_PER_DAY);
    const one = runCommand(w0, club0.id, 'bookShortCamp', 'regen', start, 2);
    expect(one.error).toBeUndefined();
    const two = runCommand(one.world, club0.id, 'bookShortCamp', 'team', addDays(start, 3), 2);
    expect(two.error).toBeUndefined();
    expect(runCommand(two.world, club0.id, 'bookShortCamp', 'alps', addDays(start, 6), 2).error).toBeTruthy();
    expect(clubOf0(runCommand(two.world, club0.id, 'cancelShortCamp', start).world).shortCamps!.length).toBe(1);
  }));

  it('Regeneration bringt Frische, Teambuilding Moral und Chemie; bezahlt wird am ersten Tag', () => on(() => {
    const worn: World = { ...w0, players: w0.players.map((p) => (p.contract?.clubId === club0.id ? { ...p, condition: { ...p.condition, freshness: 80, morale: 60 } } : p)) };
    const mine = (w: World) => w.players.filter((p) => p.contract?.clubId === club0.id);
    const avg = (w: World, k: 'freshness' | 'morale') => mine(w).reduce((s, p) => s + p.condition[k], 0) / mine(w).length;
    const regen = shortCampDay(runCommand(worn, club0.id, 'bookShortCamp', 'regen', start, 4).world, start);
    expect(avg(regen, 'freshness') - 80).toBeCloseTo(CONFIG.SHORT_CAMP_VALUES.regen.fitness * shortCampStrength(4), 1);
    expect(clubOf0(worn).finances.balance - clubOf0(regen).finances.balance).toBe(4 * S.COST_PER_DAY);
    expect(clubOf0(regen).shortCamps![0].done).toBe(true);
    expect(shortCampDay(regen, start)).toBe(regen); // wirkt nur einmal
    const team = shortCampDay(runCommand(worn, club0.id, 'bookShortCamp', 'team', start, 4).world, start);
    expect(avg(team, 'morale')).toBeGreaterThan(avg(regen, 'morale'));
    expect(shortCampStrength(4)).toBeGreaterThan(shortCampStrength(2));
  }));

  it('Höhentraining: Einheiten zählen im Lager mehr für die Kondition', () => {
    const p0 = w0.players.find((x) => x.contract?.clubId === club0.id && x.position === 'C')!;
    const mon = mondayOf(start);
    const wk = (c: Club): Club => ({ ...c, training: { ...c.training, week: { start: mon, units: [{ focus: 'offense', intensity: 'medium' }, { focus: 'offense', intensity: 'medium' }, { focus: 'offense', intensity: 'light' }], byCoach: true, individual: [], games: 0, load: 0 } } });
    const plain = conditioningTarget(wk(club0), p0, mon) - conditioningBase(p0);
    const alps = conditioningTarget(wk({ ...club0, shortCamps: [{ season: w0.season, kind: 'alps', start: mon, days: 7 }] }), p0, mon) - conditioningBase(p0);
    expect(alps).toBeCloseTo(plain * CONFIG.TRAIN.CAMP_HARD, 5);
    const team = conditioningTarget(wk({ ...club0, shortCamps: [{ season: w0.season, kind: 'team', start: mon, days: 7 }] }), p0, mon) - conditioningBase(p0);
    expect(team).toBeCloseTo(plain, 5);
  });

  it('Leistungsdiagnostik: fester Preis je Stufe; mit ihr rotiert der Co-Trainer nach der Vorausschau früher', () => on(() => {
    expect([1, 2, 3].map(diagnosticsCost)).toEqual(L.DIAGNOSTICS_COST);
    expect(diagnosticsCost(0)).toBe(0);
    expect(clubOf0(runCommand(w0, club0.id, 'setDiagnostics', 2).world).diagnostics).toBe(2);
    expect(runCommand(w0, club0.id, 'setDiagnostics', 4).error).toBeTruthy();
    // heute frisch, aber die Vorausschau sieht ihn vor einem Spiel unter der Schwelle
    const ai = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
    const plan = ai.matchplan!;
    const star = plan.forwardLines[0][1], partner = plan.forwardLines[1][1];
    const starP = w0.players.find((p) => p.id === star)!;
    const w: World = { ...w0, players: w0.players.map((p) => (p.contract?.clubId !== ai.id ? p : { ...p, ...(p.id === partner ? { position: starP.position, skater: starP.skater } : {}), injury: null, suspended: 0, condition: { ...p.condition, freshness: 96, conditioning: 75, form: 50, morale: 60 } })) };
    const date = w.date;
    const withOutlook = (o?: Record<string, number>): Club => ({ ...ai, training: { ...ai.training, week: { start: mondayOf(date), units: [], byCoach: true, individual: [], games: 2, load: 0, ...(o ? { outlook: o } : {}) } } });
    expect(rotatePlan(w, withOutlook(), plan, squadOf(w, ai.id), date).moves).toEqual([]);
    const early = rotatePlan(w, withOutlook({ [star]: L.ROTATION.dose - 3 }), plan, squadOf(w, ai.id), date).moves;
    expect(early).toContainEqual({ playerId: star, kind: 'dosed', by: 'coach', with: partner });
  }));

  it('Ereignisse: „fitness“ trifft die Frische (× Faktor), „conditioning“ die Kondition', () => on(() => {
    const p0 = w0.players.find((x) => x.contract?.clubId === club0.id)!;
    const w: World = { ...w0, players: w0.players.map((p) => (p.id === p0.id ? { ...p, condition: { ...p.condition, freshness: 90, conditioning: 70 } } : p)) };
    const ctx = eventCtx(w, club0.id, w.date, { subject: w.players.find((p) => p.id === p0.id) });
    const after = applyEffects(w, club0.id, [{ kind: 'fitness', target: 'subject', amount: -4 }, { kind: 'conditioning', target: 'subject', amount: 3 }], ctx).players.find((p) => p.id === p0.id)!.condition;
    expect(after.freshness).toBeCloseTo(90 - 4 * L.EVENT_FRESH, 1);
    expect(after.conditioning).toBeCloseTo(73, 5);
  }));

  it('Schalter aus: „conditioning“ ohne Wirkung, kein Kurz-Trainingslager', () => {
    const p0 = w0.players.find((x) => x.contract?.clubId === club0.id)!;
    const ctx = eventCtx(w0, club0.id, w0.date, { subject: p0 });
    expect(applyEffects(w0, club0.id, [{ kind: 'conditioning', target: 'subject', amount: 3 }], ctx).players.find((p) => p.id === p0.id)!.condition).toEqual(p0.condition);
    expect(runCommand(w0, club0.id, 'bookShortCamp', 'regen', start, 2).error).toBeTruthy();
  });
});

describe('KI (P-25 Schritt 6)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const ai = w0.clubs.find((c) => c.matchplan && c.controller.type === 'ai')!;
  const lead = (planEnd: number, stage = 0): Club['lead'] => ({ ...(ai.lead ?? { season: w0.season, lower: 0, upper: 0, floor: 0, seasonRisk: 0, structRisk: 0, path: null, oneOff: 0, stageSince: null, goalFinal: false, goalShift: 0, guide: { horizon: 1, pay: 0, hedge: 1, depth: 1 }, task: null, claim: null, gapYears: 0, lowMonths: 0, dates: null, requests: 0, newcomer: false }), season: w0.season, lower: 100_000, planEnd, stage } as Club['lead']);
  const withClub = (w: World, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === ai.id ? f(c) : c)) });
  const first = mondayOf(w0.competitions[0].fixtures.filter((f) => f.home === ai.id || f.away === ai.id).map((f) => f.date).sort()[0]);

  it('Etat: Diagnostik und Kurz-Trainingslager nach Saisonziel, nur mit Polster und ohne Eskalation', () => {
    const club = (goal: Club['seasonGoal'], planEnd: number, stage = 0) => ({ ...ai, seasonGoal: goal, lead: lead(planEnd, stage) });
    const camp = L.SHORT_CAMP.COST_PER_DAY * L.AI_CAMP_DAYS;
    // Vorgabe: KI ohne Diagnostik, nur Kurz-Trainingslager
    expect(loadBudgetFor(club('title', 1_000_000))).toEqual({ diagnostics: 0, camps: 2, cost: 2 * camp });
    expect(loadBudgetFor(club('quarterfinal', 1_000_000))).toEqual({ diagnostics: 0, camps: 1, cost: camp });
    // der Mechanismus mit Diagnostik-Stufen je Saisonziel bleibt (Stellschraube)
    const undo = LAB.applyParams({ 'LOAD.AI_DIAGNOSTICS': { title: 3, semifinal: 3, quarterfinal: 2, prePlayoffs: 1, survival: 0 } });
    try {
    expect(loadBudgetFor(club('title', 1_000_000))).toEqual({ diagnostics: 3, camps: 2, cost: L.DIAGNOSTICS_COST[2] + 2 * camp });
    expect(loadBudgetFor(club('title', 100_000 + L.DIAGNOSTICS_COST[1] + 5_000))).toEqual({ diagnostics: 2, camps: 0, cost: L.DIAGNOSTICS_COST[1] });
    expect(loadBudgetFor(club('title', 100_000))).toEqual({ diagnostics: 0, camps: 0, cost: 0 });
    expect(loadBudgetFor(club('title', 1_000_000, 2))).toEqual({ diagnostics: 0, camps: 0, cost: 0 });
    expect(loadBudgetFor(club('survival', 1_000_000))).toEqual({ diagnostics: 0, camps: 0, cost: 0 });
    expect(loadBudgetFor(club('quarterfinal', 1_000_000))).toEqual({ diagnostics: 2, camps: 1, cost: L.DIAGNOSTICS_COST[1] + camp });
    } finally { undo(); }
  });

  it('Wochenrunde: plant einmal je Saison und zieht die Kosten vom Plan ab', () => on(() => {
    const w = withClub({ ...w0, date: first }, (c) => ({ ...c, seasonGoal: 'title', lead: lead(1_000_000) }));
    const a = aiLoadWeek(w, first), ca = a.clubs.find((c) => c.id === ai.id)!;
    expect(ca.diagnostics ?? 0).toBe(0);
    expect(ca.loadMoney).toMatchObject({ season: w0.season, camps: 2, planned: true });
    expect(ca.lead!.planEnd).toBe(1_000_000 - loadBudgetFor({ ...ai, seasonGoal: 'title', lead: lead(1_000_000) }).cost);
    const b = aiLoadWeek(a, addDays(first, 7));
    expect(b.clubs.find((c) => c.id === ai.id)!.lead!.planEnd).toBe(ca.lead!.planEnd);
    expect(aiLoadWeek(w, addDays(first, 1))).toBe(w); // nur montags
  }));

  it('Co-Trainer: im Aufbau zuerst Athletik; Einzeltraining „Kondition“ für Aufgestellte mit Rückstand', () => on(() => {
    const prep = addDays(first, -14);
    expect(coachPlan(w0, ai, prep)[0].focus).toBe('athletics');
    const star = ai.matchplan!.forwardLines[1][0];
    const w: World = { ...w0, players: w0.players.map((p) => (p.contract?.clubId !== ai.id ? p : { ...p, injury: null, condition: { ...p.condition, conditioning: p.id === star ? 55 : 75 } })) };
    expect(individualFor(w, ai, first)[0]).toEqual({ playerId: star, focus: 'conditioning', auto: true });
    expect(individualFor(w0, { ...ai, controller: { type: 'human' } } as Club, first).some((x) => x.focus === 'conditioning')).toBe(false);
  }));

  it('Playoffs: die ersten beiden Reihen, Paare und der Torhüter werden nicht rotiert', () => on(() => {
    const plan = ai.matchplan!;
    const star = plan.forwardLines[0][1], partner = plan.forwardLines[1][1], starP = w0.players.find((p) => p.id === star)!;
    const tired: World = { ...w0, players: w0.players.map((p) => (p.contract?.clubId !== ai.id ? p : { ...p, ...(p.id === partner ? { position: starP.position, skater: starP.skater } : {}), injury: null, suspended: 0, condition: { ...p.condition, freshness: p.id === star ? L.ROTATION.dose - 3 : 96, conditioning: 75, form: 50, morale: 60 } })) };
    expect(rotatePlan(tired, ai, plan, squadOf(tired, ai.id), tired.date).moves.length).toBe(1);
    const playoffs: World = { ...tired, competitions: tired.competitions.map((c) => ({ ...c, finalStandings: c.finalStandings ?? [] })) };
    expect(rotatePlan(playoffs, ai, plan, squadOf(playoffs, ai.id), playoffs.date).moves).toEqual([]);
  }));

  it('Spezialklinik: nur für einen Stammspieler ohne Platz beim Physio und nur, wenn der Topf reicht', () => on(() => {
    const today = w0.date;
    const hurt = (w: World, id: string): World => ({ ...w, players: w.players.map((p) => (p.id === id ? { ...p, injury: { kind: 'zerrung' as const, date: addDays(today, -30), knock: addDays(today, -1), out: addDays(today, 6), est: [34, 38] as [number, number], play: false, relapses: 0, cause: 'game' as const, way: 'wait' as const } } : p)) });
    const noPhysio = (w: World): World => ({ ...w, staff: w.staff.filter((s) => !(s.role === 'physio' && s.contract?.clubId === ai.id)) });
    const top = aiClinic(noPhysio(hurt(w0, ai.matchplan!.forwardLines[0][1])), today).players.find((p) => p.id === ai.matchplan!.forwardLines[0][1])!.injury!;
    const fund = teamFundLeft(noPhysio(w0), ai.id);
    if (fund >= 6 * CONFIG.INJ.CLINIC_PER_DAY) expect(top.rehab?.kind).toBe('clinic'); else expect(top.rehab).toBeUndefined();
    // mit freiem Platz beim Physio keine Klinik
    const kept = aiClinic(hurt(w0, ai.matchplan!.forwardLines[0][1]), today).players.find((p) => p.id === ai.matchplan!.forwardLines[0][1])!.injury!;
    expect(kept.rehab).toBeUndefined();
  }));

  it('Höhentraining hebt den Deckel des Ziels anteilig', () => {
    const p0 = w0.players.find((x) => x.contract?.clubId === ai.id && x.position === 'C')!;
    const mon = first;
    const wk = (c: Club): Club => ({ ...c, training: { ...c.training, week: { start: mon, units: [{ focus: 'offense', intensity: 'hard' }, { focus: 'offense', intensity: 'hard' }, { focus: 'offense', intensity: 'hard' }], byCoach: true, individual: [], games: 0, load: 0 } } });
    expect(conditioningTarget(wk(ai), p0, mon) - conditioningBase(p0)).toBeCloseTo(L.TARGET_CAP, 5);
    expect(conditioningTarget(wk({ ...ai, shortCamps: [{ season: w0.season, kind: 'alps', start: mon, days: 7 }] }), p0, mon) - conditioningBase(p0)).toBeCloseTo(L.TARGET_CAP + L.ALTITUDE_CAP, 5);
  });
});

describe('Meldungen (P-25 Schritt 7)', () => {
  const w0 = startWorld(2026, { singleLeague: true });
  const club0 = w0.clubs.find((c) => c.matchplan)!;
  const plan = club0.matchplan!;
  const [a, b] = plan.forwardLines[0];
  const mon = mondayOf(w0.date);
  const wk = { start: mon, units: [], byCoach: true, individual: [], games: 2, load: 0 };
  const withWeek = (extra: object): Club => ({ ...club0, training: { ...club0.training, week: { ...wk, ...extra } } });

  it('gemerkt werden nur Eingriffe des Co-Trainers, nicht die Stufen des Managers', () => {
    const w = { ...w0, clubs: w0.clubs.map((c) => (c.id === club0.id ? withWeek({}) : c)) };
    const next = noteRotation(w, club0.id, [{ playerId: a, kind: 'rest', by: 'coach' }, { playerId: b, kind: 'dosed', by: 'manager' }]);
    expect(next.clubs.find((c) => c.id === club0.id)!.training.week!.rotated).toEqual([{ playerId: a, kind: 'rest' }]);
    expect(noteRotation(w, club0.id, [{ playerId: b, kind: 'dosed', by: 'manager' }])).toBe(w);
  });

  it('Sammelmeldung der Woche: Rotation der letzten Woche und gebremste Woche in einer Meldung; ohne Anlass keine', () => {
    const before = withWeek({ rotated: [{ playerId: a, kind: 'rest' }, { playerId: a, kind: 'rest' }, { playerId: b, kind: 'dosed' }] });
    const after = withWeek({ braked: { from: 'build', to: 'hold' } });
    const news = loadWeekNews(w0, before, after, addDays(mon, 7)).filter((n) => n.topic === 'load.week');
    expect(news).toHaveLength(1);
    const last = (id: string) => w0.players.find((p) => p.id === id)!.lastName;
    expect(news[0].text).toContain(`${last(a)} (2×)`);
    expect(news[0].text).toContain(last(b));
    expect(news[0].text).toContain('Halten');
    expect(loadWeekNews(w0, withWeek({}), withWeek({}), addDays(mon, 7)).filter((n) => n.topic === 'load.week')).toHaveLength(0);
  });

  it('Kondition im Keller: nur wer neu deutlich unter den Schnitt der Aufgestellten fällt', () => {
    const set = (k: number, before: number): World => ({ ...w0, players: w0.players.map((p) => (p.contract?.clubId !== club0.id ? p : { ...p, injury: null, condition: { ...p.condition, conditioning: p.id === a ? k : 75, trail: [{ d: mon, k: p.id === a ? before : 75, f: 95 }] } })) });
    const low = (w: World) => loadWeekNews(w, club0, club0, addDays(mon, 7)).filter((n) => n.topic === 'load.low');
    expect(low(set(75 - L.BEHIND_GAP - 2, 75))).toHaveLength(1);
    expect(low(set(75 - L.BEHIND_GAP - 2, 75 - L.BEHIND_GAP - 2))).toHaveLength(0);
    expect(low(set(75, 75))).toHaveLength(0);
  });
});
