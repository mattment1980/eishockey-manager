/** Tests: Spiel-Labor und Würfeltabelle (Simulationsumgebung, Lieferung 3) */
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { fitnessOf, teamStrength, toDisplay1 } from '@ehm/core';
import { BUCKETS, F, MATCH_KPIS, bucketOf, drawState, calibrateLevel, compareMatches, drawResult, gamesNeeded, leagueTeams, logit, matchKpis, mirrorTeam, modTeam, neutralLeague, dayStrengthOf, playMatches, winChance, type LevelCalibration, type Rec } from '@ehm/sim';
import { langsamIn } from '../langsam.ts';
import { einmal } from '../fixtures.ts';

const langsam = langsamIn(import.meta.url);

const liga = (from: number, count: number) => playMatches({ kind: 'spiel', scenario: 'liga', level: 2, worldSeed: 2026, from, count });

describe('Spiel-Labor', () => {
  langsam('Spiegelteam hat eigene Kennungen, auch im Plan', () => {
    const t = leagueTeams(2026, 2).teams[0].input;
    const m = mirrorTeam(t);
    const ids = new Set(t.players.map((p) => p.id));
    expect(m.players.every((p) => !ids.has(p.id))).toBe(true);
    const planIds = [...m.plan.forwardLines.flat(), ...m.plan.defensePairs.flat(), ...m.plan.goalies, ...m.plan.shootout, ...m.plan.powerPlay.flatMap((u) => [...u.forwards, ...u.defense]), ...m.plan.penaltyKill.flatMap((u) => [...u.forwards, ...u.defense])];
    const mine = new Set(m.players.map((p) => p.id));
    expect(planIds.every((id) => mine.has(id))).toBe(true);
    expect(m.players.length).toBe(t.players.length);
  });

  langsam('im Labor steht die Nummer 1 im Tor; `backupGoalie` tauscht, andere Änderungen wirken nur auf das Genannte', () => {
    const t = leagueTeams(2026, 1).teams[3].input;
    const b = modTeam(t, { backupGoalie: true, fitness: 80, tactics: { tempo: 'slow' } });
    expect(b.plan.goalies[0]).toBe(t.plan.goalies[1]);
    expect(b.plan.goalies[1]).toBe(t.plan.goalies[0]);
    expect(b.players.every((p) => Math.abs(fitnessOf(p.condition) - 80) < 1e-9)).toBe(true);
    expect(b.plan.tactics.tempo).toBe('slow');
    expect(b.plan.tactics.forecheck).toBe(t.plan.tactics.forecheck);
    expect(b.players[0].skater).toBe(t.players[0].skater);
    expect(modTeam(t, undefined)).toBe(t);
  });

  langsam('A-45b: Sturm, Abwehr, Tiefe, Chemie und Eingespieltheit lassen sich getrennt ändern', () => {
    const t = leagueTeams(2026, 1).teams[3].input;
    const byId = (x: typeof t) => new Map(x.players.map((p) => [p.id, p]));
    const isF = (pos: string) => ['C', 'LW', 'RW'].includes(pos), isD = (pos: string) => ['LD', 'RD'].includes(pos);
    const f = byId(modTeam(t, { forwards: 1.1 })), d = byId(modTeam(t, { defense: 1.1 }));
    for (const p of t.players.filter((x) => x.position !== 'G')) {
      expect(f.get(p.id)!.skater.skating).toBeCloseTo(p.skater.skating * (isF(p.position) ? 1.1 : 1));
      expect(d.get(p.id)!.skater.skating).toBeCloseTo(p.skater.skating * (isD(p.position) ? 1.1 : 1));
    }
    const deep = new Set([...t.plan.forwardLines.slice(2).flat(), ...t.plan.defensePairs.slice(2).flat()]);
    const dp = byId(modTeam(t, { depth: 0.9 }));
    for (const p of t.players.filter((x) => x.position !== 'G')) expect(dp.get(p.id)!.skater.skating).toBeCloseTo(p.skater.skating * (deep.has(p.id) ? 0.9 : 1));
    const c = modTeam(t, { chemistry: 70 });
    expect(c.chemistry).toEqual({ lines: [70, 70, 70, 70], pairs: [70, 70, 70] });
    const fam = modTeam({ ...t, familiarity: { 'tempo:fast': 40, 'forecheck:1-2-2': 55 } }, { familiarity: 90 });
    expect(Object.values(fam.familiarity!)).toEqual([90, 90]);
    expect(modTeam(t, { chemistry: 70 }).players[0].skater).toBe(t.players[0].skater);
  });

  langsam('Spiele sind wiederholbar und hängen nicht von der Aufteilung in Abschnitte ab', () => {
    const whole = liga(0, 8);
    expect([...liga(0, 3), ...liga(3, 5)]).toEqual(whole);
    expect(liga(0, 8)).toEqual(whole);
    for (const r of whole) {
      expect(r[F.gh]).not.toBe(r[F.ga]);
      expect([0, 1, 2]).toContain(r[F.dec]);
      if (r[F.dec] !== 0) expect(Math.abs(r[F.gh] - r[F.ga])).toBe(1);
    }
  });

  langsam('Spiegel: Mannschaft A abwechselnd Heim und Gast, Stärkeunterschied null', () => {
    const recs = playMatches({ kind: 'spiel', scenario: 'spiegel', level: 2, worldSeed: 2026, from: 0, count: 6 });
    expect(recs.map((r) => r[F.aHome])).toEqual([1, 0, 1, 0, 1, 0]);
    expect(recs.every((r) => r[F.d] === 0)).toBe(true);
    const k = matchKpis(recs, 'spiegel', 2);
    expect(k.some((x) => x.key === 'winA')).toBe(true);
    expect(matchKpis(liga(0, 6), 'liga', 2).some((x) => x.key === 'winA')).toBe(false);
  });

  it('Kennzahlen, Vergleich und nötige Spielzahl', () => {
    const mk = (gh: number, ga: number, dec = 0): Rec => [0, 0.03, gh, ga, dec, 60, 8, 2, 12, 5.5, 0, Math.max(gh, ga), 2, 0, 1, -1];
    const recs = [mk(3, 2), mk(5, 1), mk(2, 3, 1), mk(1, 2, 2), mk(6, 5)];
    const k = Object.fromEntries(matchKpis(recs, 'liga', 1).map((x) => [x.key, x.value]));
    expect(k.goals).toBeCloseTo((5 + 6 + 5 + 2 + 11) / 5, 6);
    expect(k.home).toBe(60);
    expect(k.ot).toBe(40);
    expect(k.so).toBe(20);
    expect(k.one).toBe(80);
    expect(k.big).toBe(20);
    expect(k.ge10).toBe(20);
    expect(k.pp).toBe(25);
    const same = compareMatches(recs, recs, 'liga', ['goals']);
    expect(same.every((c) => c.verdict === 'gleich')).toBe(true);
    // Siegquote: Streuung 50 Punkte → für ±2 Punkte rund 2.400 Spiele
    const half = Array.from({ length: 400 }, (_, i) => mk(i % 2 ? 3 : 2, i % 2 ? 2 : 3));
    expect(gamesNeeded(half, 'home', 2)).toBeGreaterThan(2300);
    expect(gamesNeeded(half, 'home', 2)).toBeLessThan(2500);
    expect(new Set(MATCH_KPIS.map((x) => x.key)).size).toBe(MATCH_KPIS.length);
  });
});

describe('Würfelkurve und Ergebnistabelle', () => {
  it('logit findet bekannte Koeffizienten wieder', () => {
    let s = 1; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const X: number[][] = [], y: number[] = [];
    for (let i = 0; i < 20000; i++) { const d = rnd() * 6 - 3, e = rnd() * 0.06; X.push([1, d, e]); y.push(rnd() < 1 / (1 + Math.exp(-(0.1 + 0.6 * d + 4 * e))) ? 1 : 0); }
    const b = logit(X, y);
    expect(b[0]).toBeCloseTo(0.1, 0);
    expect(b[1]).toBeCloseTo(0.6, 1);
    expect(Math.abs(b[2] - 4)).toBeLessThan(2.5);
  });

  langsam('Bereiche und Würfeln: Sieger nach der Kurve, Ergebnis aus der Tabelle', () => {
    expect(bucketOf(0.1)).toBe(0);
    expect(bucketOf(0.5)).toBe(3);
    expect(bucketOf(0.99)).toBe(BUCKETS.length);
    const cal = calibrateLevel(liga(0, 60).map((r, i) => { const x = [...r]; x[F.edge] = [0, 0.02, 0.04, 0.06][i % 4]; return x; }));
    expect(cal.n).toBe(60);
    expect(cal.buckets.length).toBe(BUCKETS.length + 1);
    expect(cal.buckets.reduce((t, b) => t + [...b.home, ...b.away].reduce((u, r) => u + r[3], 0), 0)).toBe(60);
    const p = winChance(cal.coef, 0, 0.04);
    const win = drawResult(cal, 0, 0.04, p - 1e-9, 0.5), loss = drawResult(cal, 0, 0.04, p + 1e-9, 0.5);
    expect(win.score[0]).toBeGreaterThan(win.score[1]);
    expect(loss.score[1]).toBeGreaterThan(loss.score[0]);
    for (const u of [0, 0.25, 0.5, 0.75, 0.999]) {
      const r = drawResult(cal, 2, 0.03, u, u);
      expect(r.score[0]).not.toBe(r.score[1]);
      if (r.decidedIn !== 'REG') expect(Math.abs(r.score[0] - r.score[1])).toBe(1);
    }
  });

  it('gespeicherte Würfeltabelle ist vollständig und plausibel', () => {
    const cal = JSON.parse(readFileSync(new URL('../../packages/sim/calibration.json', import.meta.url), 'utf8')) as { engineStand: string; configHash: string; spieleJeLiga: number; levels: Record<string, LevelCalibration> };
    expect(cal.engineStand).toMatch(/^[0-9a-f]{10}$/);
    for (const lv of ['1', '2', '3']) {
      const c = cal.levels[lv];
      expect(c.n).toBeGreaterThanOrEqual(6000);
      // stärkere Mannschaft und mehr Heimvorteil gewinnen häufiger
      expect(c.coef[1]).toBeGreaterThan(0.3);
      // Obergrenze ≈ 75 % bei +1 Stärkepunkt; mit P-26 steiler (Liga 1 0,95 ≈ 72 %, docs/p26-entscheidungen.md E17)
      expect(c.coef[1]).toBeLessThan(1.1);
      expect(c.coef[2]).toBeGreaterThan(0);
      const even = winChance(c.coef, 0, 0.038);
      expect(even).toBeGreaterThan(0.5);
      expect(even).toBeLessThan(0.62);
      // gewürfelte Ergebnisse treffen Verlängerungsanteil und klare Siege der Tabelle in der Größenordnung der Engine
      let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      let ot = 0, big = 0, home = 0; const N = 20000;
      for (let i = 0; i < N; i++) { const r = drawResult(c, rnd() * 2 - 1, 0.038, rnd(), rnd()); if (r.decidedIn !== 'REG') ot++; if (Math.abs(r.score[0] - r.score[1]) >= 3) big++; if (r.score[0] > r.score[1]) home++; }
      expect(ot / N).toBeGreaterThan(0.15);
      expect(ot / N).toBeLessThan(0.27);
      // Untergrenze 0,25 statt 0,3: seit A-137 (2-1-2 mit normalem Forecheck) weniger Tore und weniger klare Siege, Liga 1 geeicht 0,298 (A-143)
      expect(big / N).toBeGreaterThan(0.25);
      expect(big / N).toBeLessThan(0.5);
      expect(home / N).toBeGreaterThan(0.5);
    }
  });
});

describe('Spiel-Labor P-22 (Bauanleitung Schritt 6)', () => {
  const team = einmal(() => leagueTeams(2026, 1).teams[3].input);
  const byId = (x: ReturnType<typeof team>) => new Map(x.players.map((p) => [p.id, p]));

  langsam('Teilgruppen: erste Reihe und Torhüter getrennt, danach erst die Werte für alle; Eiszeit setzen', () => {
    const t = team();
    const m = byId(modTeam(t, { morale: 60, firstLine: { morale: 30 }, goalieState: { form: 90 } }));
    const first = new Set([...t.plan.forwardLines[0], ...t.plan.defensePairs[0]]);
    for (const p of t.players) {
      const c = m.get(p.id)!.condition;
      expect(c.morale).toBe(first.has(p.id) ? 30 : 60);
      expect(c.form).toBe(p.id === t.plan.goalies[0] ? 90 : p.condition.form);
    }
    const s = modTeam(t, { shares: { f: [0.4, 0.35, 0.25, 0], d: [0.45, 0.4, 0.15] } });
    expect(s.plan.forwardShares).toEqual([0.4, 0.35, 0.25, 0]);
    expect(s.plan.defenseShares).toEqual([0.45, 0.4, 0.15]);
    expect(() => modTeam(t, { shares: { f: [0.5, 0.5] } })).toThrow();
  });

  langsam('Zustand normal verteilt: gleicher Schlüssel = gleicher Zug, Mittelwert und Streuung stimmen, Wertebereich 0–100', () => {
    const t = team();
    const s = { morale: [60, 10] as [number, number], form: [50, 12] as [number, number], chemistry: [65, 10] as [number, number], seed: 3 };
    expect(drawState(t, s, 'x')).toEqual(drawState(t, s, 'x'));
    expect(drawState(t, s, 'x')).not.toEqual(drawState(t, s, 'y'));
    expect(drawState(t, undefined, 'x')).toBe(t);
    const ms: number[] = [];
    for (let k = 0; k < 200; k++) for (const p of drawState(t, s, String(k)).players) ms.push(p.condition.morale);
    const mean = ms.reduce((a, b) => a + b, 0) / ms.length;
    const sd = Math.sqrt(ms.reduce((a, b) => a + (b - mean) ** 2, 0) / ms.length);
    expect(mean).toBeGreaterThan(59); expect(mean).toBeLessThan(61);
    expect(sd).toBeGreaterThan(9); expect(sd).toBeLessThan(11);
    const wide = drawState(t, { morale: [50, 80] }, 'z');
    expect(wide.players.every((p) => p.condition.morale >= 0 && p.condition.morale <= 100)).toBe(true);
    const d = drawState(t, s, 'x');
    expect(d.chemistry!.lines).toHaveLength(t.plan.forwardLines.length);
    expect(d.players[0].skater).toBe(t.players[0].skater);
  });

  langsam('Spiegel mit Mannschaft B und gezogenem Zustand: wiederholbar, unabhängig von der Aufteilung; Liga ohne $teamB', () => {
    const job = (from: number, count: number) => playMatches({ kind: 'spiel', scenario: 'spiegel', level: 1, worldSeed: 2026, from, count, teamB: { fitness: 85 }, spread: { morale: [60, 10], seed: 2 } });
    const whole = job(0, 6);
    expect([...job(0, 2), ...job(2, 4)]).toEqual(whole);
    const plain = playMatches({ kind: 'spiel', scenario: 'spiegel', level: 1, worldSeed: 2026, from: 0, count: 6 });
    expect(plain).not.toEqual(whole);
    expect(() => playMatches({ kind: 'spiel', scenario: 'liga', level: 2, worldSeed: 2026, from: 0, count: 1, teamB: { fitness: 80 } })).toThrow();
  });

  langsam('neue Kennzahlen: Aufholen, Drittel, Tank, vom Zustand entschiedene Duelle', () => {
    const recs = playMatches({ kind: 'spiel', scenario: 'spiegel', level: 1, worldSeed: 2026, from: 0, count: 30 });
    const rows = new Map(matchKpis(recs, 'spiegel', 1).map((r) => [r.key, r]));
    for (const k of ['come2', 'trail2', 't3trail', 'tankTop', 'tank4', 'stateShare', 'pd1A', 'pd2A', 'pd3A']) expect(rows.has(k)).toBe(true);
    expect(rows.get('tankTop')!.value).toBeGreaterThan(rows.get('tank4')!.value);
    expect(rows.get('stateShare')!.value).toBeGreaterThan(0);
    expect(rows.get('stateShare')!.value).toBeLessThan(100);
    for (const r of recs) {
      expect(r[F.pd1] + r[F.pd2] + r[F.pd3]).toBe((r[F.aHome] === 1 ? 1 : -1) * (r[F.gh] - r[F.ga]) - (r[F.dec] === 0 ? 0 : (r[F.aHome] === 1 ? 1 : -1) * Math.sign(r[F.gh] - r[F.ga])));
      expect(r[F.win2]).toBeLessThanOrEqual(r[F.trail2]);
    }
    const liga2 = matchKpis(liga(0, 20), 'liga', 2);
    expect(liga2.some((r) => r.key === 'p1')).toBe(true);
    expect(liga2.find((r) => r.key === 'tankTop')!.value).toBeGreaterThan(0);
  });
});

describe('Spiel-Labor P-27 V10: neutraler Zustand', () => {
  langsam('--neutral: Tagesstärke = Nennstärke der Aufstellung, auch mit gezogenem Zustand; ein spread entfällt', () => {
    const lg = leagueTeams(2026, 2);
    const spread = { morale: [60, 15] as [number, number], form: [50, 15] as [number, number], fitness: [70, 10] as [number, number], chemistry: [65, 10] as [number, number], seed: 3 };
    const drawn = { ...lg, teams: lg.teams.map((t, k) => ({ ...t, input: drawState(t.input, spread, `n:${k}`) })) };
    const nom = (t: (typeof lg.teams)[number]) => toDisplay1(teamStrength(t.input.plan, new Map(t.input.players.map((p) => [p.id, p]))));
    // mit gezogenem Zustand weicht die Tagesstärke ab, neutral nicht mehr
    expect(drawn.teams.some((t) => Math.abs(dayStrengthOf(t.input) - nom(t)) >= 0.1)).toBe(true);
    for (const t of neutralLeague(drawn).teams) expect(dayStrengthOf(t.input), t.name).toBeCloseTo(nom(t), 6);
    // im Spieljob: neutral mit und ohne spread dasselbe Ergebnis
    const job = { kind: 'spiel' as const, scenario: 'liga' as const, level: 2, worldSeed: 2026, from: 0, count: 20, league: lg, neutral: true };
    expect(playMatches({ ...job, spread }).map((r) => r.join())).toEqual(playMatches(job).map((r) => r.join()));
  });
});
