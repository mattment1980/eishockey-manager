/** Paket „Kleinigkeiten“ (04.12.2026): G-08, S-27, S-28, L-03, W-16 */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import * as core from '@ehm/core';
import { generateWorld } from '@ehm/data';
import { humanSeason, human60 } from './fixtures.ts';

describe('G-08 Gesichter', () => {
  it('kein Gesicht doppelt im selben Kader (neue Welt)', () => {
    const w = generateWorld(2031);
    for (const c of w.clubs) {
      const faces = w.players.filter((p) => p.contract?.clubId === c.id).map(core.faceOf);
      expect(new Set(faces).size).toBe(faces.length);
    }
  });
  it('freeFace weicht einem vergebenen Gesicht aus', () => {
    const f = core.newFace('x1', 'DE');
    expect(core.freeFace('x1', 'DE', new Set([f]))).not.toBe(f);
  });
});

describe('S-28 eigener Nachwuchs genau gescoutet', () => {
  it('U17/U20 und Kandidaten: Stufe 4', () => {
    const w = humanSeason();
    const me = core.humanClub(w)!.id;
    const youth = w.players.filter((p) => p.youthClub === me && !p.contract).slice(0, 5);
    expect(youth.length).toBeGreaterThan(0);
    for (const p of youth) expect(core.playerView(w, me, p, 18).level).toBe(4);
  });
});

describe('S-27 Personalnot mit echten U20-Spielern', () => {
  it('Manager-Verein: erst U20, KI: Platzhalter', () => {
    const w: World = human60();
    const me = core.humanClub(w)!;
    // offenes Spiel des Vereins; ist die Saison für ihn schon vorbei (früh aus den Playoffs), das letzte Spiel
    const mine = core.compOf(w, me.id)!.fixtures.filter((x) => x.home === me.id || x.away === me.id);
    const f = mine.find((x) => !x.result) ?? mine[mine.length - 1];
    const roster = w.players.filter((p) => p.contract?.clubId === me.id);
    // alle Stürmer der ersten Reihe verletzt
    const hurt = new Set(me.matchplan!.forwardLines.flat().slice(0, 6));
    const sick = roster.map((p) => (hurt.has(p.id) ? { ...p, injury: { kind: 'muscle', date: f.date, out: core.addDays(f.date, 30), knock: core.addDays(f.date, 25) } as never } : p));
    const youth = core.shortageYouth(w, me, f.date);
    if (!youth.length) return;
    const sh = core.applyShortage(me.matchplan!, sick, me, f, roster[0], youth);
    const real = sh.temps.filter((p) => !core.isTemp(p.id));
    expect(real.length).toBeGreaterThan(0);
    expect(real.every((p) => p.youthClub === me.id)).toBe(true);
    const ai = w.clubs.find((c) => !core.isHuman(c) && c.leagueId === me.leagueId)!;
    expect(core.shortageYouth(w, ai, f.date)).toHaveLength(0);
  });
});

describe('L-03 Three Stars', () => {
  it('Sterne werden je Saison gezählt (1. Stern = Zahl der Spiele)', () => {
    const w = humanSeason();
    const comp = core.compOf(w, core.humanClub(w)!.id)!;
    const games = comp.fixtures.filter((f) => f.result?.stars?.length).length;
    const s1 = [...Object.values(comp.stats.regular), ...Object.values(comp.stats.post)].reduce((t, l) => t + (l.s1 ?? 0), 0);
    expect(s1).toBe(games);
    expect(core.clubHonors(w, core.humanClub(w)!.id).stars).not.toBeNull();
  });
});

describe('W-16 Sponsorentermine', () => {
  it('alle Flächen zusammen 3–6 Pflichttermine', () => {
    const slots = Object.values(core.SLOT);
    expect(slots.reduce((t, s) => t + s.termine[0], 0)).toBe(3);
    expect(slots.reduce((t, s) => t + s.termine[1], 0)).toBe(6);
  });
});
