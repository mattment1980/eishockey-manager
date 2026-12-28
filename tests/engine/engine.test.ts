/** Tests: Match-Engine, Coaching-Regeln, Matchups, Special Teams */
import { describe, it, expect } from 'vitest';
import { CONFIG, matchInputFor, simulateMatch } from '@ehm/core';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Matchplan } from '@ehm/schema';
import { world, input } from '../helpers.ts';
import { startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const fmt = world.leagues[0].format;

describe('Match-Engine', () => {
  const [h, a] = [world.clubs[0].id, world.clubs[1].id];
  const fmt = world.leagues[0].format;
  it('ist reproduzierbar', () => {
    const r1 = simulateMatch({ home: input(h), away: input(a), seed: 7, phase: 'regular', format: fmt });
    const r2 = simulateMatch({ home: input(h), away: input(a), seed: 7, phase: 'regular', format: fmt });
    expect(r1.score).toEqual(r2.score);
    expect(r1.ticker).toEqual(r2.ticker);
  });
  langsam('liefert immer einen Sieger und stimmige Statistiken', () => {
    for (let s = 0; s < 40; s++) {
      const r = simulateMatch({ home: input(h), away: input(a), seed: s, phase: s % 2 ? 'playoff' : 'regular', format: fmt });
      expect(r.score[0]).not.toBe(r.score[1]);
      if (s % 2) expect(r.decidedIn).not.toBe('SO');
      const goals = r.playerStats.filter((p) => p.team === 0).reduce((x, p) => x + p.goals, 0);
      expect(goals).toBe(r.teamStats[0].goals);
      for (const ts of r.teamStats) expect(ts.shotsOnGoal).toBeLessThanOrEqual(ts.shotAttempts);
    }
  });
  it('zeichnet den Ablauf für die Eisfläche auf, ohne das Spiel zu verändern', () => {
    const base = { home: input(h), away: input(a), seed: 11, phase: 'regular' as const, format: fmt };
    const full = simulateMatch({ ...base, keepEvents: true });
    const lean = simulateMatch({ ...base, keepEvents: false });
    expect(full.score).toEqual(lean.score);
    expect(full.playerStats).toEqual(lean.playerStats);
    expect(lean.replay).toBeUndefined();
    const { steps, ice } = full.replay!;
    expect(steps.length).toBeGreaterThan(300);
    for (let i = 1; i < steps.length; i++) expect(steps[i].t).toBeGreaterThanOrEqual(steps[i - 1].t);
    for (const s of ice) {
      expect(s.skaters[0].length).toBeGreaterThanOrEqual(3);
      expect(s.skaters[1].length).toBeLessThanOrEqual(6);
    }
  });
  it('Strafbank (B-21): wer sitzt, spielt und handelt nicht; die Zahl auf dem Eis stimmt (5:4, 5:3, 4:4, Torhüter raus)', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const r = simulateMatch({ home: input(h), away: input(a), seed, phase: 'regular', format: fmt, keepEvents: true });
      // Strafbank je Seite als Zeiträume [von, bis) aus den Ereignissen
      const box: { side: number; pid: string; from: number; to: number }[] = [];
      for (const e of r.events) {
        const pl = e.players ?? {};
        if (e.type === 'penalty') box.push({ side: e.team, pid: pl.player, from: e.t, to: Infinity });
        if (e.type === 'penaltyEnd') { const b = box.find((x) => x.side === e.team && x.pid === pl.player && x.to === Infinity); if (b) b.to = e.t; }
      }
      const sitting = (side: number, t: number) => box.filter((b) => b.side === side && b.from < t && b.to > t);
      const near = (t: number) => box.some((b) => Math.abs(b.from - t) <= 1 || Math.abs(b.to - t) <= 1);
      for (const e of r.events) {
        const pl = e.players ?? {};
        if (e.type === 'penalty') expect(sitting(e.team, e.t).some((b) => b.pid === pl.player && b.from < e.t)).toBe(false);
        if (e.type === 'goal' && !near(e.t)) for (const id of [pl.scorer, pl.assist1, pl.assist2]) expect(sitting(e.team, e.t).some((b) => b.pid === id)).toBe(false);
      }
      for (const s of r.replay!.ice) {
        if (s.t >= 3600 || near(s.t)) continue;
        for (const side of [0, 1]) {
          const sit = sitting(side, s.t);
          for (const b of sit) expect(s.skaters[side]).not.toContain(b.pid);
          const n = 5 - Math.min(2, sit.length) + (s.goalies[side] === null ? 1 : 0);
          expect(s.skaters[side].length).toBe(n);
          seen.add(`${s.skaters[side].length}:${s.skaters[1 - side].length}`);
        }
      }
    }
    // die Lagen kommen in 30 Spielen vor
    for (const k of ['5:4', '5:3', '4:4', '6:5']) expect(seen.has(k), k).toBe(true);
  });
});



describe('Coaching, Matchups, Special Teams', () => {
  const w = startWorld(41, { singleLeague: true });
  const team = (i: number, patch: Partial<Matchplan> = {}) => {
    const c = w.clubs[i];
    return { clubId: c.id, name: c.name, shortName: c.shortName, plan: { ...c.matchplan!, ...patch }, players: w.players.filter((p) => p.contract?.clubId === c.id) };
  };
  const fmt = w.leagues[0].format;
  langsam('Torhüter raus führt zu Toren ins leere Tor', () => {
    let en = 0, pulls = 0;
    for (let s = 0; s < 120; s++) {
      const r = simulateMatch({ home: team(0), away: team(1), seed: s, phase: 'regular', format: fmt });
      en += r.emptyNetGoals[0] + r.emptyNetGoals[1];
      if (r.ticker.some((t) => t.text.includes('Torhüter raus'))) pulls++;
    }
    expect(pulls).toBeGreaterThan(10);
    expect(en).toBeGreaterThan(5);
  });
  langsam('Matchup-Anweisung erhöht die gemeinsame Eiszeit der Reihen', () => {
    const toi = (patch: Partial<Matchplan>) => {
      let t00 = 0, all = 0;
      for (let s = 0; s < 30; s++) {
        const r = simulateMatch({ home: team(0, patch), away: team(1), seed: s, phase: 'regular', format: fmt });
        t00 += r.lineMatrix.toi[3][0];
        all += r.lineMatrix.toi.flat().reduce((a, b) => a + b, 0);
      }
      return t00 / all;
    };
    const without = toi({ matchups: [] });
    const withM = toi({ matchups: [{ unit: 'line', mine: 3, vs: 0 }] });
    expect(withM).toBeGreaterThan(without * 1.3);
  });
  it('Regel-Report zählt Aktivierungen', () => {
    const rule = { id: 'r1', name: 'Immer aggressiv', enabled: true, conditions: [{ type: 'time' as const, fromMinute: 0 }], actions: [{ type: 'tactic' as const, key: 'tempo' as const, value: 'high' }] };
    const r = simulateMatch({ home: team(0, { rules: [rule] }), away: team(1, { rules: [] }), seed: 3, phase: 'regular', format: fmt });
    const rep = r.rules.find((x) => x.ruleId === 'r1')!;
    expect(rep.activations).toBeGreaterThanOrEqual(1);
    expect(rep.activeSeconds).toBeGreaterThan(3000);
  });
  it('Regelplätze begrenzen die Anzahl aktiver Regeln', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: `x${i}`, name: `R${i}`, enabled: true, conditions: [{ type: 'time' as const, fromMinute: 0 }], actions: [{ type: 'topLines' as const }] }));
    const r = simulateMatch({ home: { ...team(0, { rules: many }), coach: { slots: 4, fastReaction: true, matchupSkill: 0 } }, away: team(1, { rules: [] }), seed: 4, phase: 'regular', format: fmt });
    expect(r.rules.filter((x) => x.team === 0)).toHaveLength(4);
  });
});

describe('Aufstellung absichern', () => {
  langsam('Über-/Unterzahl mit nicht aufgestellten Spielern wird vor dem Spiel ersetzt', async () => {
    const core = await import('@ehm/core');
    const w = startWorld(87, { singleLeague: true });
    const club = w.clubs[0];
    const plan = club.matchplan!;
    const roster = w.players.filter((p) => p.contract?.clubId === club.id);
    const dressed = new Set([...plan.forwardLines.flat(), ...plan.defensePairs.flat(), ...plan.goalies]);
    const scratchD = roster.find((p) => (p.position === 'LD' || p.position === 'RD') && !dressed.has(p.id));
    expect(scratchD).toBeDefined();
    const broken = structuredClone(plan);
    broken.powerPlay[1].defense[1] = scratchD!.id;
    broken.penaltyKill[0].defense[1] = scratchD!.id;
    const byId = new Map(roster.map((p) => [p.id, p]));
    const fixed = core.sanitizePlan(broken, byId);
    const ids = [...fixed.powerPlay, ...fixed.penaltyKill].flatMap((u) => [...u.forwards, ...u.defense]);
    expect(ids).not.toContain(scratchD!.id);
    expect(core.sanitizePlan(plan, byId)).toBe(plan);
    const w2 = { ...w, clubs: w.clubs.map((c) => (c.id === club.id ? { ...c, matchplan: broken } : c)) };
    expect(() => core.playDay(w2)).not.toThrow();
  });
});

describe('Spieler auf fremder Position', () => {
  it('Abzug je nach Wechsel, Umschulung baut ihn ab', async () => {
    const { slotFit, positionFit } = await import('@ehm/core');
    expect(slotFit('LW', 'LW')).toBe(1);
    expect(slotFit('LW', 'RW')).toBeGreaterThan(slotFit('C', 'LW'));
    expect(slotFit('C', 'LW')).toBeGreaterThan(slotFit('LW', 'C'));
    expect(slotFit('LW', 'C')).toBeGreaterThan(slotFit('RD', 'RW'));
    const p = world.players.find((x) => x.position === 'LW')!;
    const half = { ...p, retrain: { to: 'C' as const, progress: 0.5, since: '2026-08-01' } };
    expect(positionFit(half, 'C')).toBeCloseTo(1 - (1 - slotFit('LW', 'C')) / 2, 5);
    expect(positionFit(half, 'RW')).toBe(slotFit('LW', 'RW'));
  });

  langsam('Automatische Aufstellung setzt alle auf ihre Position; Tausch Sturm ↔ Abwehr kostet Stärke und Tore', async () => {
    const { teamStrength } = await import('@ehm/core');
    const id = world.clubs[0].id;
    const base = input(id);
    const byId = new Map(base.players.map((p) => [p.id, p]));
    const fw = base.plan.forwardLines.flat().map((x) => byId.get(x)!);
    expect(fw.filter((p) => p.position === 'LD' || p.position === 'RD')).toHaveLength(0);
    // Erste Sturmreihe und erstes Verteidigerpaar über Kreuz tauschen
    const plan: Matchplan = structuredClone(base.plan);
    const [lw, , rw] = plan.forwardLines[0];
    const [ld, rd] = plan.defensePairs[0];
    plan.forwardLines[0] = [ld, plan.forwardLines[0][1], rd];
    plan.defensePairs[0] = [lw, rw];
    expect(teamStrength(plan, byId)).toBeLessThan(teamStrength(base.plan, byId));
    const a = world.clubs[1].id;
    let gNormal = 0, gSwapped = 0;
    for (let s = 0; s < 800; s++) { // 800: bei 300 Spielen kippte der Vergleich nach einer Taktik-Änderung durch Streuung (T-14 E2.18; 2.000 Spiele: Tordifferenz 1.292 gegen 432)
      // Tordifferenz statt nur eigener Tore: robuster gegen Spielstandseffekte (M-07 Kantersieg-Dämpfung)
      const n = simulateMatch({ home: base, away: input(a), seed: s, phase: 'regular', format: fmt }).score;
      const w = simulateMatch({ home: { ...base, plan }, away: input(a), seed: s, phase: 'regular', format: fmt }).score;
      gNormal += n[0] - n[1];
      gSwapped += w[0] - w[1];
    }
    expect(gSwapped).toBeLessThan(gNormal);
  });
});

// P-26 (T-12 B1, B5, B6): leeres Tor, Uhr am Drittelende, Schussbuchhaltung
describe('P-26 Regeln', () => {
  const games = () => {
    const w = startWorld(2027);
    const fx = w.competitions[0].fixtures.filter((f) => f.day <= 10);
    return fx.map((f) => simulateMatch({ ...matchInputFor(w, f), keepEvents: true }));
  };
  const rs = games();
  it('nach der Sirene fällt kein Tor (B5)', () => {
    for (const r of rs) for (const e of r.events) if (e.type === 'goal' && e.period <= 3) expect(e.t).toBeLessThanOrEqual(3600);
  });
  it('Schüsse aufs Tor = Paraden + Gegentore + Tore ins leere Tor (B1, B6)', () => {
    for (const r of rs) for (const side of [0, 1] as const) {
      const against = r.playerStats.filter((p) => p.team === side).reduce((x, p) => x + ((p as { shotsAgainst?: number }).shotsAgainst ?? 0), 0);
      expect(against).toBe(r.teamStats[1 - side].shotsOnGoal - r.emptyNetGoals[1 - side]);
    }
  });
});

// ------------------------------------------------------------------ P-29 Wertelogik: nachvollziehbar

describe('P-29 Wertelogik: kein Spielwert außerhalb der Tabelle', () => {
  const K08DIR = join(dirname(fileURLToPath(import.meta.url)), '../../packages/core/src/engine/k08');
  // Rollen der Werte (E1, E3): Primärwerte kämpfen, Modifikatoren verbessern, eigene Aufgaben wirken nur an ihrem Ort
  const PRIMARY = ['skating', 'agility', 'puckHandling', 'passing', 'shotPower', 'shotAccuracy', 'faceoffs', 'defPositioning', 'stickChecking', 'bodyChecking', 'shotBlocking', 'strength'];
  const MODS = ['hockeyIQ', 'anticipation', 'composure', 'workRate'];
  const OWN = ['stamina', 'discipline'];
  const G_PRIMARY = ['reflexes', 'positioning', 'agility', 'side', 'lowShots', 'reboundControl'];
  const G_MODS = ['concentration', 'composure'];
  const READ = /\.v\.[a-zA-Z]+|\.v\[|\bw\(|\bwg\(|\b(g|G\.g|A\.g|B\.g|D\.g)\.(reflexes|positioning|lowShots|glove|blocker|reboundControl|puckPlaying|agility|concentration|composure)\b/;
  const OWN_READ = new RegExp(`\\.v\\.(${OWN.join('|')})\\b`);

  it('die Engine liest Spielwerte nur in duel.ts (außer eigenen Aufgaben und dem markierten alten Weg bis zum Abbau des Schalters)', () => {
    const bad: string[] = [];
    for (const f of readdirSync(K08DIR).filter((x) => x.endsWith('.ts') && x !== 'duel.ts')) {
      const src = readFileSync(join(K08DIR, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
      src.split('\n').forEach((line, i) => {
        const code = line.replace(/\/\/.*$/, '');
        if (!READ.test(code) || line.includes('// alt (vor P-29)')) return;
        if (OWN_READ.test(code) && !READ.test(code.replace(OWN_READ, ''))) return;
        bad.push(`${f}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(bad).toEqual([]);
  });

  it('die Tabelle hält die Rollen aus E1/E3 ein: Gewichte Summe 1, nur Primärwerte kämpfen, Modifikatoren nur als Modifikator', () => {
    for (const [sit, e] of Object.entries(CONFIG.DUEL_TABLE)) {
      const sum = Object.values(e.w).reduce((s, x) => s + x, 0);
      if (sit !== 'mism') expect(Math.abs(sum - 1), sit).toBeLessThan(1e-9);
      for (const k of Object.keys(e.w)) expect(PRIMARY, `${sit}: ${k}`).toContain(k);
      for (const k of e.mods) expect(MODS, `${sit}: ${k}`).toContain(k);
    }
    for (const [sit, e] of Object.entries(CONFIG.GOALIE_TABLE)) {
      expect(Math.abs(Object.values(e.w).reduce((s, x) => s + x, 0) - 1), sit).toBeLessThan(1e-9);
      for (const k of Object.keys(e.w)) expect(G_PRIMARY, `${sit}: ${k}`).toContain(k);
      for (const k of e.mods) expect(G_MODS, `${sit}: ${k}`).toContain(k);
    }
    for (const sit of CONFIG.GOALIE_HELP) expect(Object.keys(CONFIG.DUEL_TABLE)).toContain(sit);
    // jeder Primärwert und Modifikator kommt in mindestens einer Situation vor
    const used = new Set(Object.values(CONFIG.DUEL_TABLE).flatMap((e) => [...Object.keys(e.w), ...e.mods]));
    for (const k of [...PRIMARY, ...MODS]) expect([...used], k).toContain(k);
  });

  it('Szenenprotokoll zeigt im Live-Spiel effektive Werte und Modifikatoren beider Seiten', () => {
    const [h, a] = [world.clubs[0].id, world.clubs[1].id];
    const r = simulateMatch({ home: input(h), away: input(a), seed: 3, phase: 'regular', format: fmt, keepEvents: true });
    const sz = (r.scenes ?? []).find((s) => s.kind === 'szene') as { werte?: { angriff: { eff: number; mods: Record<string, number> }; abwehr: { eff: number } } } | undefined;
    expect(sz?.werte?.angriff.eff).toBeGreaterThan(0);
    expect(sz?.werte?.abwehr.eff).toBeGreaterThan(0);
    const r2 = simulateMatch({ home: input(h), away: input(a), seed: 3, phase: 'regular', format: fmt });
    expect(r2.score).toEqual(r.score); // das Protokoll ändert das Spiel nicht
  });
});

describe('Anspruch des Spiels an die Fitness (T-14 S3 E3.38)', () => {
  it('Bezug der Fitness folgt dem Tempo: langsames Spiel → gleiche Fitness zählt mehr; aus = unverändert', async () => {
    const { LAB } = await import('@ehm/data');
    const { fitnessDemand, readiness } = await import('@ehm/core');
    const c = { fitness: 66, form: 50, morale: 60 };
    expect(fitnessDemand(12)).toBe(0);
    expect(fitnessDemand(8)).toBeCloseTo(-6, 9);
    expect(readiness({ ...c, demand: fitnessDemand(8) })).toBeCloseTo(readiness({ ...c, fitness: 72 }), 9);
    expect(readiness({ ...c, demand: fitnessDemand(8) })).toBeGreaterThan(readiness(c));
    const undo = LAB.applyParams({ 'STATE.DEMAND_ON': false });
    try { expect(fitnessDemand(8)).toBe(0); } finally { undo(); }
  });
});

describe('Zustand in Punkten (T-14 S3 E3.39)', () => {
  it('gleicher Zustand bringt bei schwachem und starkem Spieler denselben Zuschlag; aus = Faktor', async () => {
    const { LAB } = await import('@ehm/data');
    const { effectiveRating } = await import('@ehm/core');
    const w = startWorld(2026);
    const p = w.players.find((x) => x.position !== 'G' && x.contract)!;
    const top = { ...p, condition: { ...p.condition, morale: 85 } };
    const gain = (base: number) => effectiveRating(top, base) - effectiveRating({ ...p, condition: { ...p.condition, morale: 60 } }, base);
    expect(gain(80)).toBeCloseTo(gain(120), 9);
    const undo = LAB.applyParams({ 'STATE.ABS_REF': 0 });
    try { expect(gain(80) / gain(120)).toBeCloseTo(80 / 120, 6); } finally { undo(); }
  });
});
