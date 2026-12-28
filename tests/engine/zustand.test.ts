/** Tests: Zustand im Spiel (P-22, Konzept docs/zustand-im-spiel.md) – eine Quelle für den Zustand zu Spielbeginn */
import { describe, it, expect } from 'vitest';
import { CONFIG, conditionFlags, dayStrength, teamStrength, drainFactor, expectedGame, scoreEffect, goalieShift, updateCondition, winExpectation, gameMorale, tankStep, traitShift, autoMatchplan, coachGrid, effectiveRating, estimatedRating, lineupOptions, overall, readiness, simulateMatch, stateFactor, withFitness, refFitness, freshOf, fitnessOf } from '@ehm/core';
import { world, input } from '../helpers.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const S = CONFIG.STATE;
/** Bezugswerte der Fitness, gegen die die Engine misst (P-25: Kondition × Frische) */
const REF = refFitness();
const c = (fitness: number, morale: number, form = 50) => ({ fitness, morale, form });
const normal = c(REF.normal, S.REF_MORALE.normal, S.REF_FORM.normal);
const top = c(REF.top, S.REF_MORALE.top, S.REF_FORM.top);
const weak = c(REF.weak, S.REF_MORALE.weak, S.REF_FORM.weak);

describe('Zustand zu Spielbeginn (P-22 Schritt 1)', () => {
  it('normaler Zustand ist neutral, top und schwach treffen die eingestellten Größen', () => {
    expect(stateFactor(normal)).toBeCloseTo(1, 10);
    expect(stateFactor(top)).toBeCloseTo(1 + S.READY_UP + S.FORM_UP, 10);
    expect(stateFactor(weak)).toBeCloseTo(1 - S.READY_DOWN - S.FORM_DOWN, 10);
  });

  it('steigt in jedem Wert', () => {
    for (const [a, b] of [
      [c(90, 60, 50), c(96, 60, 50)], [c(95, 40, 50), c(95, 70, 50)], [c(95, 60, 40), c(95, 60, 60)], [c(80, 30, 20), c(81, 31, 21)],
    ]) expect(stateFactor(b)).toBeGreaterThan(stateFactor(a));
  });

  it('schwächstes Glied: topfit mit schwacher Moral ist schlechter als beides normal', () => {
    expect(stateFactor(c(REF.top, S.REF_MORALE.weak))).toBeLessThan(stateFactor(c(REF.normal, S.REF_MORALE.normal)));
    expect(stateFactor(c(REF.weak, S.REF_MORALE.top))).toBeLessThan(stateFactor(c(REF.normal, S.REF_MORALE.normal)));
  });

  it('ein Wert allein bringt wenig: hochmotiviert bei normaler Fitness ≈ ein Drittel der vollen Bereitschaft', () => {
    const r = readiness(c(REF.normal, S.REF_MORALE.top));
    expect(r).toBeGreaterThan(0.25);
    expect(r).toBeLessThan(0.45);
    expect(readiness(c(REF.top, S.REF_MORALE.top))).toBeCloseTo(1, 10);
  });

  it('alle Werte top ergibt das Maximum der Bezugswerte', () => {
    const t = stateFactor(top);
    for (const x of [c(REF.top, S.REF_MORALE.top, S.REF_FORM.normal), c(REF.normal, S.REF_MORALE.top, S.REF_FORM.top), c(REF.top, S.REF_MORALE.normal, S.REF_FORM.top), c(REF.top - 2, S.REF_MORALE.top - 5, S.REF_FORM.top - 5)]) expect(stateFactor(x)).toBeLessThan(t);
  });

  it('Torhüter (T-1): Zustand verschiebt die Tagesform, nicht die Werte; die Form führt', () => {
    expect(goalieShift(normal)).toBeCloseTo(0, 10);
    expect(goalieShift(c(95, 60, 70))).toBeGreaterThan(goalieShift(c(95, 60, 50)));
    expect(goalieShift(top)).toBeCloseTo(S.G_FORM_SHIFT_UP + S.G_READY_SHIFT_UP, 10);
    expect(goalieShift(weak)).toBeCloseTo(-S.G_FORM_SHIFT_DOWN - S.G_READY_SHIFT_DOWN, 10);
    expect(S.G_FORM_SHIFT_UP).toBeGreaterThan(S.G_READY_SHIFT_UP);
  });

  it('Anzeige „aktuell“ und Engine nutzen dieselbe Quelle', () => {
    const p = world.players.find((x) => x.position === 'C')!;
    expect(effectiveRating({ ...p, condition: withFitness({ ...p.condition, morale: top.morale, form: top.form }, top.fitness) }, 100)).toBeCloseTo(100 + CONFIG.STATE.ABS_REF * (stateFactor(top) - 1), 10); // Zuschlag in Punkten (E3.39)
    const g = world.players.find((x) => x.position === 'G')!;
    // Torhüter: Grundwert + Verschiebung der Tagesform in Punkten, so wie sie in der Torchance wirkt (÷ K_G je 20 Punkte)
    expect(effectiveRating({ ...g, condition: { ...g.condition, form: 70 } }, 100)).toBeCloseTo(100 + (goalieShift({ fitness: fitnessOf(g.condition), morale: g.condition.morale, form: 70 }) * 20) / CONFIG.K08.K_G, 10);
  });

  langsam('Form des Torhüters wirkt im Spiel (gleicher Startwert, nur die Form anders)', () => {
    const home = world.clubs[0], away = world.clubs[1];
    const goals = (form: number) => {
      let sum = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const h = input(home.id);
        const gid = h.plan.goalies[0];
        const players = h.players.map((p) => (p.id === gid ? { ...p, condition: { ...p.condition, form } } : p));
        const r = simulateMatch({ home: { ...h, players }, away: input(away.id), seed, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
        sum += r.score[1];
      }
      return sum;
    };
    expect(goals(95)).toBeLessThan(goals(5));
  });
});

describe('Schätzung des Trainers (P-22 Schritt 2)', () => {
  /** Spieler mit Nennwert 134 (Anzeige 13,4) und einem Zustand, der ihn um `dev` Stärkepunkte wegzieht */
  const at = (dev: number) => {
    const p = world.players.find((x) => x.position === 'C')!;
    const base = 134;
    // Bereitschaft so wählen, dass base × (stateFactor − 1) = dev × 10: nur über die Form (additiv, linear)
    const s = (dev * 10) / base / (dev >= 0 ? S.FORM_UP : S.FORM_DOWN);
    const form = S.REF_FORM.normal + s * (s >= 0 ? S.REF_FORM.top - S.REF_FORM.normal : S.REF_FORM.normal - S.REF_FORM.weak);
    return { p: { ...p, condition: withFitness({ ...p.condition, morale: S.REF_MORALE.normal, form }, REF.normal) }, base };
  };
  const shown = (dev: number, grid: number) => { const { p, base } = at(dev); return Math.round(estimatedRating(p, grid, base)) / 10; };

  it('gerundet wird die Abweichung: grobes Raster übersieht −0,2 und macht aus −0,3 eine −0,5; feines zeigt −0,3', () => {
    expect(shown(-0.2, 0.5)).toBeCloseTo(13.4, 5);
    expect(shown(-0.3, 0.5)).toBeCloseTo(12.9, 5);
    expect(shown(-0.3, 0.1)).toBeCloseTo(13.1, 5);
  });

  it('die Schätzung hat nie das falsche Vorzeichen', () => {
    for (const g of S.GRID_STEPS) for (let d = -1.2; d <= 1.2; d += 0.05) {
      const { p, base } = at(d);
      const est = estimatedRating(p, g, base) - base;
      expect(est * d).toBeGreaterThanOrEqual(-1e-9);
    }
  });

  it('Raster des Trainerteams: ohne Cheftrainer gröbste Stufe, bessere Trainer feiner', () => {
    const c = world.clubs[0];
    const staff = world.staff.map((s) => (s.contract?.clubId === c.id && (s.role === 'headCoach' || s.role === 'assistantCoach') ? { ...s, ratings: { ...s.ratings, tactics: 190, motivation: 190 } } : s));
    expect(coachGrid({ staff }, c.id)).toBe(S.GRID_STEPS.at(-1));
    const weakStaff = world.staff.map((s) => (s.contract?.clubId === c.id && (s.role === 'headCoach' || s.role === 'assistantCoach') ? { ...s, ratings: { ...s.ratings, tactics: 20, motivation: 20 } } : s));
    expect(coachGrid({ staff: weakStaff }, c.id)).toBe(S.GRID_STEPS[0]);
    expect(coachGrid({ staff: world.staff.filter((s) => !(s.contract?.clubId === c.id && s.role === 'headCoach')) }, c.id)).toBe(S.GRID_STEPS[0]);
  });

  it('grobes Raster stellt den leicht müden Spieler weiter auf, feines setzt ihn hinter den gleich starken frischen', () => {
    const c = world.clubs[0];
    const roster = world.players.filter((p) => p.contract?.clubId === c.id);
    const opts = lineupOptions(world, c.id, roster);
    const plan0 = autoMatchplan(roster, { ...opts, grid: S.GRID_STEPS.at(-1) });
    // Mittelstürmer der ersten Reihe und bester Center von der Tribüne bzw. aus Reihe 4
    const firstC = plan0.forwardLines[0][1];
    const lastC = plan0.forwardLines[3][1];
    const byId = new Map(roster.map((p) => [p.id, p]));
    const nominal = overall(byId.get(firstC)!);
    // Reihe-4-Center auf praktisch denselben Nennwert bringen (minimal schwächer, damit keine Gleichheit entscheidet), dann den Erstreihen-Center leicht müde machen
    const same = (p: typeof roster[number], skater: typeof p.skater) => ({ ...p, skater });
    const lc = byId.get(lastC)!, fc = byId.get(firstC)!;
    const fresh = same({ ...lc, condition: withFitness({ ...lc.condition, morale: S.REF_MORALE.normal, form: S.REF_FORM.normal }, REF.normal) }, Object.fromEntries(Object.entries(fc.skater).map(([k, v]) => [k, v * 0.997])) as typeof fc.skater);
    const tiredFit = REF.normal - 3;
    const tired = { ...fc, condition: withFitness({ ...fc.condition, morale: S.REF_MORALE.normal, form: S.REF_FORM.normal }, tiredFit) };
    // Abweichung des Müden in Stärkepunkten: klein (zwischen feinstem und gröbstem halben Raster)
    const dev = (estimatedRating(tired, 0.0001) - nominal) / 10;
    expect(dev).toBeLessThan(-S.GRID_STEPS.at(-1)! / 2);
    expect(dev).toBeGreaterThan(-S.GRID_STEPS[0] / 2);
    const r2 = roster.map((p) => (p.id === lastC ? fresh : p.id === firstC ? tired : p));
    const rank = (grid: number) => { const pl = autoMatchplan(r2, { ...opts, grid }); return pl.forwardLines.findIndex((l) => l[1] === firstC) < pl.forwardLines.findIndex((l) => l[1] === lastC); };
    expect(rank(S.GRID_STEPS[0])).toBe(true);
    expect(rank(S.GRID_STEPS.at(-1)!)).toBe(false);
  });
});

describe('Tank im Spiel (P-22 Schritt 3)', () => {
  const T = CONFIG.TANK;
  const fresh = () => ({ drain: drainFactor(135), perm: 0, temp: 0 });
  const run = (p: ReturnType<typeof fresh>, secs: number, onIce: boolean) => { for (let t = 0; t < secs; t += 10) tankStep(p, 10, onIce); return p; };

  it('mehr Eiszeit leert stärker, gute Ausdauer verbraucht weniger', () => {
    const a = run(fresh(), 20 * 60, true), b = run(fresh(), 8 * 60, true);
    expect(a.perm + a.temp).toBeGreaterThan(b.perm + b.temp);
    const strong = run({ ...fresh(), drain: drainFactor(175) }, 600, true), weak = run(fresh(), 600, true);
    expect(strong.perm).toBeLessThan(weak.perm);
  });

  it('die Bank füllt den erholbaren Teil, ein Teil des Verbrauchs bleibt', () => {
    const p = run(fresh(), 60, true);
    const after = p.perm + p.temp, perm = p.perm;
    run(p, 180, false);
    expect(p.perm + p.temp).toBeLessThan(after);
    expect(p.perm).toBeCloseTo(perm, 10);
    expect(p.perm).toBeGreaterThan(0);
  });

  it('Auszeit und Drittelpause füllen nur den erholbaren Teil', () => {
    expect(T.TIMEOUT_KEEP).toBeLessThan(1);
    expect(T.BREAK_KEEP).toBeLessThan(1);
    expect(T.PERM_SHARE).toBeGreaterThan(0);
  });

  it('im Spiel: erste Reihe verliert mehr als die vierte; gleiches Spiel bei gleichem Startwert identisch', () => {
    const home = world.clubs[0], away = world.clubs[1];
    const go = () => simulateMatch({ home: input(home.id), away: input(away.id), seed: 7, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
    const r = go();
    expect(go().tankEnd).toEqual(r.tankEnd);
    const h = input(home.id);
    // Fitness vor dem Spiel wie in der Engine (Kondition × Frische); `condition.fitness` ist seit P-25 ein totes Feld (A-55, O-73)
    const fit = new Map(h.players.map((p) => [p.id, fitnessOf(p.condition)]));
    const drop = (id: string) => fit.get(id)! - r.tankEnd![id];
    const l1 = h.plan.forwardLines[0].map(drop), l4 = h.plan.forwardLines[3].map(drop);
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(avg(l1)).toBeGreaterThan(avg(l4));
    expect(r.tankEnd![h.plan.goalies[0]]).toBeLessThan(fit.get(h.plan.goalies[0])!);
  });

  it('Fitness 0: Tank bleibt bei allen in 0–100, auch beim Torhüter (O-71)', () => {
    const empty = (id: string) => { const t = input(id); return { ...t, players: t.players.map((p) => ({ ...p, condition: { ...p.condition, freshness: 0 } })) }; };
    const r = simulateMatch({ home: empty(world.clubs[0].id), away: empty(world.clubs[1].id), seed: 7, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
    expect(Object.values(r.tankEnd!).every((v) => v >= 0 && v <= 100)).toBe(true);
  });
});

describe('Spielmoral (P-22 Schritt 4)', () => {
  const M = CONFIG.MOOD;
  const none = { tail: 0, head: 0, blowout: 0 };
  const twoDown = { tail: 0, head: 2 / M.HEAD_DEFICIT_FULL, blowout: 0 };

  it('ohne Lage gleich der Ausgangsmoral; Rückenwind hebt alle', () => {
    expect(gameMorale(60, 0, none)).toBe(60);
    expect(gameMorale(40, 0, { ...none, tail: 0.8 })).toBeGreaterThan(40);
    expect(gameMorale(85, 0, { ...none, tail: 0.8 })).toBeGreaterThan(85);
  });

  it('2 Tore Rückstand: Moral 85 steigt („Jetzt erst recht“), Moral 40 fällt (Einbruch), Mitte bleibt', () => {
    expect(gameMorale(85, 0, twoDown)).toBeGreaterThan(85);
    expect(gameMorale(40, 0, twoDown)).toBeLessThan(40);
    expect(gameMorale((M.HIGH + M.LOW) / 2, 0, twoDown)).toBeCloseTo((M.HIGH + M.LOW) / 2, 10);
  });

  it('ab 4 Toren Rückstand sinken beide', () => {
    const four = { tail: 0, head: 0, blowout: 4 - M.BLOWOUT_FROM + 1 };
    expect(gameMorale(85, 0, four)).toBeLessThan(85);
    expect(gameMorale(40, 0, four)).toBeLessThan(40);
  });

  it('Kämpfer reagiert früher positiv, Nervenbündel später; Leader und Motivator verschieben ebenfalls', () => {
    const m = 62;
    expect(gameMorale(m, traitShift(new Set(['kaempfer'])), twoDown)).toBeGreaterThan(gameMorale(m, 0, twoDown));
    expect(gameMorale(m, traitShift(new Set(['nervenbuendel'])), twoDown)).toBeLessThan(gameMorale(m, 0, twoDown));
    expect(M.SHIFT_LEADER).toBeGreaterThan(0);
    expect(M.SHIFT_MOTIVATOR).toBeGreaterThan(0);
  });

  langsam('im Spiel: Mannschaft mit hoher Moral spielt besser als mit niedriger (gleiche Startwerte)', () => {
    const home = world.clubs[0], away = world.clubs[1];
    const withMorale = (morale: number) => { const h = input(home.id); return { ...h, players: h.players.map((p) => ({ ...p, condition: { ...p.condition, morale } })) }; };
    let hi = 0, lo = 0;
    // 200 Spiele: Die Moralwirkung ist klein (400 Spiele: Siege 281 gegen 261), 40 Spiele sind Rauschen (T-14 E2.28)
    for (let seed = 1; seed <= 200; seed++) {
      const g = (m: number) => simulateMatch({ home: withMorale(m), away: input(away.id), seed, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
      const a = g(85), b = g(40);
      hi += a.score[0] - a.score[1]; lo += b.score[0] - b.score[1];
    }
    expect(hi).toBeGreaterThan(lo);
  });
});

describe('Symbole (P-22 Schritt 8)', () => {
  it('auffällige Werte: Schwellen aus der Konfiguration, Moral mit den Schwellen der Spielmoral', () => {
    const S = CONFIG.STATE, M = CONFIG.MOOD;
    expect(conditionFlags({ form: 50, morale: (M.HIGH + M.LOW) / 2, conditioning: 100, freshness: 90, fitness: 95 })).toEqual({ form: 0, morale: 0, fitness: 0 });
    expect(conditionFlags({ form: S.FLAG_FORM_HIGH, morale: M.HIGH, conditioning: 100, freshness: S.FLAG_FRESH_HIGH, fitness: 100 })).toEqual({ form: 1, morale: 1, fitness: 1 });
    expect(conditionFlags({ form: S.FLAG_FORM_LOW - 1, morale: M.LOW - 1, conditioning: 100, freshness: S.FLAG_FRESH_LOW - 1, fitness: 100 })).toEqual({ form: -1, morale: -1, fitness: -1 });
    expect(conditionFlags({ form: S.FLAG_FORM_LOW, morale: M.LOW, conditioning: 100, freshness: S.FLAG_FRESH_LOW, fitness: 100 })).toEqual({ form: 0, morale: 0, fitness: 0 });
  });
});

describe('Überlastung nach dem Spiel (P-22 T-3)', () => {
  const C = CONFIG.COND;
  const home = world.clubs[0], away = world.clubs[1];
  const base = simulateMatch({ home: input(home.id), away: input(away.id), seed: 3, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
  const fw = world.players.find((p) => p.contract?.clubId === home.id && p.position === 'C')!;
  const df = world.players.find((p) => p.contract?.clubId === home.id && (p.position === 'LD' || p.position === 'RD'))!;
  /** Fitnessverlust nach dem Spiel für Stürmer und Verteidiger bei `min` Minuten Eiszeit (Start 90, ohne Grenzen) */
  const loss = (min: number) => {
    const w = structuredClone(world);
    for (const p of w.players) if (p.id === fw.id || p.id === df.id) p.condition = { ...p.condition, fitness: 90, freshness: 90, conditioning: 75 };
    const result = { ...base, playerStats: base.playerStats.map((s) => (s.playerId === fw.id || s.playerId === df.id ? { ...s, toi: min * 60 } : s)) };
    const after = updateCondition(w, [{ fixture: { id: 'f-t3', home: home.id, away: away.id, date: world.date } as never, result }]);
    const get = (id: string) => 90 - freshOf(after.players.find((p) => p.id === id)!.condition);
    return { f: get(fw.id), d: get(df.id) };
  };
  const sf = (p: typeof fw) => 1.15 - Math.round(p.skater.stamina / 10) / 70;

  it('unter der Schwelle wie bisher, darüber je Minute OVERLOAD_PER_MIN mehr; Stürmer und Verteidiger getrennt', () => {
    const below = loss(C.OVERLOAD_FROM_F - 3);
    // P-25: Verbrauch auf die Frische (bei Kondition 75 ohne Zu- oder Abschlag), auf ganze Punkte gerundet
    expect(below.f).toBeCloseTo((C.OVERLOAD_FROM_F - 3) * C.DRAIN_PER_MIN * sf(fw), 0);
    const atF = loss(C.OVERLOAD_FROM_F), overF = loss(C.OVERLOAD_FROM_F + 2);
    expect(overF.f - atF.f).toBeCloseTo(2 * (C.DRAIN_PER_MIN + C.OVERLOAD_PER_MIN) * sf(fw), 0);
    // Verteidiger: bei der Stürmer-Schwelle + 2 noch unter seiner eigenen Schwelle → nur der lineare Verlust
    expect(overF.d - atF.d).toBeCloseTo(2 * C.DRAIN_PER_MIN * sf(df), 0);
    const atD = loss(C.OVERLOAD_FROM_D), overD = loss(C.OVERLOAD_FROM_D + 2);
    expect(overD.d - atD.d).toBeCloseTo(2 * (C.DRAIN_PER_MIN + C.OVERLOAD_PER_MIN) * sf(df), 0);
  });

});

describe('Form gegen Erwartung (P-22 T-4)', () => {
  const c = world.players.find((p) => p.position === 'C')!;
  const better = { ...c, skater: Object.fromEntries(Object.entries(c.skater).map(([k, v]) => [k, v * 1.15])) as typeof c.skater };
  const t = 10;

  it('Erwartung steigt mit Qualität, Eiszeit und Schwäche des Gegners', () => {
    expect(expectedGame(better, 18, 0, t, 10).points).toBeGreaterThan(expectedGame(c, 18, 0, t, 10).points);
    expect(expectedGame(c, 22, 0, t, 10).points).toBeGreaterThan(expectedGame(c, 12, 0, t, 10).points);
    expect(expectedGame(c, 18, 2, t, 10).points).toBeGreaterThan(expectedGame(c, 18, -2, t, 10).points);
    expect(expectedGame(c, 18, 2, t, 10).xg).toBeGreaterThan(expectedGame(c, 18, -2, t, 10).xg);
    expect(expectedGame(c, 18, 2, t, 10).plusMinus).toBeGreaterThan(expectedGame(c, 18, -2, t, 10).plusMinus);
    // T-8: gegen eine starke Abwehr wird weniger erwartet
    expect(expectedGame(c, 18, 0, t, 12).points).toBeLessThan(expectedGame(c, 18, 0, t, 9).points);
    expect(expectedGame(c, 18, 0, t, 12).xg).toBeLessThan(expectedGame(c, 18, 0, t, 9).xg);
  });

  it('Favoritensieg bringt weniger Form als Außenseitersieg', () => {
    expect(winExpectation(0)).toBeCloseTo(0.5, 10);
    expect(1 - winExpectation(2)).toBeLessThan(1 - winExpectation(-2));
  });

  it('gleiche Statistik bringt gegen einen schwachen Gegner weniger Form als gegen einen starken (Erwartung, T-4/T-8)', () => {
    const lg = world.clubs.filter((c) => c.matchplan && c.leagueId === world.leagues[0].id);
    const byId = new Map(world.players.map((p) => [p.id, p]));
    const str = (c: typeof lg[number]) => teamStrength(c.matchplan!, byId);
    const [home, ...rest] = lg;
    const weak = rest.reduce((a, b) => (str(a) < str(b) ? a : b)), strong = rest.reduce((a, b) => (str(a) > str(b) ? a : b));
    const r = simulateMatch({ home: input(home.id), away: input(strong.id), seed: 5, phase: 'regular', format: world.leagues[0].format, keepEvents: false } as never);
    const fw = r.playerStats.find((x) => x.team === 0 && ['C', 'LW', 'RW'].includes(byId.get(x.playerId)!.position))!;
    const formAfter = (away: string) => {
      const w = structuredClone(world);
      for (const p of w.players) if (p.id === fw.playerId) p.condition = { ...p.condition, form: 50 };
      const line = { goals: 1, assists: 0, plusMinus: 1, xg: 0.5, pim: 0, toi: 18 * 60, team: 0 as const };
      const result = { ...r, playerStats: r.playerStats.map((x) => (x.playerId === fw.playerId ? { ...x, ...line } : x)) };
      // gleiche Partie-Kennung: Rauschen gleich, der Unterschied kommt nur aus der Erwartung
      const after = updateCondition(w, [{ fixture: { id: 'f-t4', home: home.id, away, date: world.date } as never, result }]);
      return after.players.find((p) => p.id === fw.playerId)!.condition.form;
    };
    expect(formAfter(weak.id)).toBeLessThan(formAfter(strong.id));
  });
});

describe('Spielstand-Effekt (P-22 T-5)', () => {
  const K = CONFIG.K08;
  it('Rückstand erhöht die Angriffs- und senkt die Abwehrwirkung, höchstens PUSH_MAX Tore', () => {
    const zero = (x: { off: number; def: number }) => { expect(x.off).toBeCloseTo(0, 12); expect(x.def).toBeCloseTo(0, 12); };
    zero(scoreEffect(0));
    const one = scoreEffect(1), two = scoreEffect(2);
    expect(one.off).toBeGreaterThan(0); expect(one.def).toBeLessThan(0);
    expect(two.off).toBeGreaterThan(one.off); expect(two.def).toBeLessThan(one.def);
    expect(scoreEffect(K.PUSH_MAX + 2)).toEqual(scoreEffect(K.PUSH_MAX));
  });
  it('Führung mit 1–2 Toren ändert nichts, ab 3 Toren sinkt der Angriff', () => {
    const zero = (x: { off: number; def: number }) => { expect(x.off).toBeCloseTo(0, 12); expect(x.def).toBeCloseTo(0, 12); };
    zero(scoreEffect(-1));
    zero(scoreEffect(-(K.LEAD_RELAX_FROM - 1)));
    const three = scoreEffect(-K.LEAD_RELAX_FROM), four = scoreEffect(-K.LEAD_RELAX_FROM - 1);
    // E2.28: Einsatz nur im Angriff heraus, die Abwehr bleibt voll (LEAD_RELAX_DEF 0); dazu langsames Tempo (LEAD_SLOW_FROM)
    expect(three.off).toBeLessThan(0); expect(three.def).toBeCloseTo(-K.LEAD_RELAX_DEF, 12);
    expect(four.off).toBeLessThan(three.off);
  });
  it('im Spiel: Stufenwechsel im Szenenprotokoll (nur mit keepEvents), Ergebnis unabhängig davon', () => {
    let risiko = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const arg = (keepEvents: boolean) => ({ home: input(world.clubs[seed % 6].id), away: input(world.clubs[(seed + 2) % 6].id), seed, phase: 'regular', format: world.leagues[0].format, keepEvents } as never);
      const r = simulateMatch(arg(true));
      expect(simulateMatch(arg(false)).score).toEqual(r.score);
      risiko += (r.scenes ?? []).filter((s) => s.kind === 'spielstand' && s.art === 'risiko').length;
    }
    expect(risiko).toBeGreaterThan(0);
  });
});

describe('Tagesstärke der Würfeltabelle (P-22 Schritt 9)', () => {
  const t = input(world.clubs.find((c) => c.leagueId === world.leagues[0].id)!.id);
  const roster = t.players, plan = t.plan;
  const withState = (m: number, f: number, fit: number) => new Map(roster.map((p) => [p.id, { ...p, condition: withFitness({ ...p.condition, morale: m, form: f }, fit) }]));
  const N = S.REF_MORALE.normal, F = S.REF_FORM.normal, FIT = REF.normal;

  it('normaler Zustand = Nennwert; besser/schlechter verschiebt in dieselbe Richtung', () => {
    const normal = withState(N, F, FIT);
    expect(dayStrength(plan, normal)).toBeCloseTo(teamStrength(plan, normal), 6);
    expect(dayStrength(plan, withState(S.REF_MORALE.top, S.REF_FORM.top, FIT))).toBeGreaterThan(teamStrength(plan, normal));
    expect(dayStrength(plan, withState(S.REF_MORALE.weak, S.REF_FORM.weak, REF.weak))).toBeLessThan(teamStrength(plan, normal));
  });

  it('Torhüter zählt über die Tagesform (wie effectiveRating)', () => {
    const g = plan.goalies[0];
    const normal = withState(N, F, FIT);
    const hot = new Map(normal); hot.set(g, { ...normal.get(g)!, condition: { ...normal.get(g)!.condition, form: S.REF_FORM.top } });
    const gp = hot.get(g)!;
    const share = CONFIG.TEAM_GOALIE_SHARE;
    expect(dayStrength(plan, hot) - dayStrength(plan, normal)).toBeCloseTo(share * (effectiveRating(gp) - overall(gp)), 6);
  });

});

describe('Torhüter-Maßstab (P-22 T-7)', () => {
  const [h, a] = world.clubs.filter((c) => c.matchplan && c.leagueId === world.leagues[0].id).slice(0, 2);
  const play = (seed: number) => simulateMatch({ home: input(h.id), away: input(a.id), seed, phase: 'regular', format: world.leagues[0].format });
  const goalies = (r: ReturnType<typeof play>) => r.playerStats.filter((s) => s.shotsAgainst > 0);

  langsam('Engine liefert die erwarteten Gegentore beim Nennwert; über viele Spiele ≈ tatsächliche Gegentore', () => {
    let exp = 0, ga = 0;
    for (let i = 0; i < 40; i++) for (const s of goalies(play(100 + i))) {
      expect(s.xgaNominal).toBeGreaterThan(0);
      expect(s.xgaNominal!).toBeLessThan(s.shotsAgainst * 0.6 + 1e-9);
      exp += s.xgaNominal!; ga += s.goalsAgainst;
    }
    expect(ga / exp).toBeGreaterThan(0.8);
    expect(ga / exp).toBeLessThan(1.25);
  });

});
