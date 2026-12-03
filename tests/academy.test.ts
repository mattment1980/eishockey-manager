/** Tests: Jugendarbeit (S-01) – Akademie, Kosten, Bauten, Kader U17/U20, Nachwuchsligen, Kaderplanung, Hochziehen */
import { describe, it, expect } from 'vitest';
import type { World } from '@ehm/schema';
import {
  academyCost, youthTarget, orderBuild, finishBuilds, nextBuild, poolPerYear, academyIndices, youthPlayers, youthLeagueOf,
  playYouthRounds, youthRoundDate, finishYouthSeason, tempUp, expireTempUps, rosterCount, availability, upCount, ageOn,
  ACADEMY, helperFactor, setHelpers, devFactors, youthOf, levelOfClub,
} from '@ehm/core';
import { generateWorld, ensureAcademy, youthYear, applyYouthPlans, exportWorldJson, importWorldJson } from '@ehm/data';

const fresh = (seed = 31): { w: World; me: string } => {
  let w = generateWorld(seed, { singleLeague: true });
  const me = w.clubs[0].id;
  w = ensureAcademy({ ...w, clubs: w.clubs.map((c) => (c.id === me ? { ...c, controller: { type: 'human' as const } } : c)) });
  return { w, me };
};

describe('Akademie', () => {
  it('Startausstattung im bisherigen Jugendbudget, Indizes 1–20, Kader U17/U20 nur beim Manager', () => {
    const { w, me } = fresh();
    for (const c of w.clubs.filter((x) => x.matchplan)) {
      // Untergrenze: Basis-Teams, beide Jugendteams und einfache Ausrüstung lassen sich nicht abspecken
      const floor = ACADEMY.BASIS_AGE_GROUPS * ACADEMY.BASIS_TEAM_COST + ACADEMY.TEAM_COST[c.academy.tiers.u17] + ACADEMY.TEAM_COST[c.academy.tiers.u20] + ACADEMY.EQUIPMENT_COST.basic + 2 * ACADEMY.HELPER_COST;
      expect(academyCost(c, w.season).total).toBeLessThanOrEqual(Math.max(youthTarget(c) * 1.1, floor));
      const i = academyIndices(w, c);
      for (const v of [i.inflow, i.talent, i.dev, i.reputation]) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(20); }
    }
    expect(youthPlayers(w, me, 'u17').length).toBeGreaterThan(10);
    expect(youthPlayers(w, me, 'u20').length).toBeGreaterThan(10);
    expect(youthPlayers(w, me).length).toBeLessThanOrEqual(2 * ACADEMY.ROSTER);
    for (const c of w.clubs.filter((x) => x.id !== me)) expect(youthPlayers(w, c.id).length).toBe(0);
    // Jugendspieler sind nicht auf dem Markt und zählen nicht zum Profikader
    const y = youthPlayers(w, me)[0];
    expect(availability(w, y, w.clubs[1].id).ok).toBe(false);
    expect(youthOf(w, me).length).toBe(0);
  });

  it('größerer Pool mit mehr Eisflächen; Bau mit Rate, fertig zum Saisonstart', () => {
    const { w, me } = fresh();
    const club = w.clubs.find((c) => c.id === me)!;
    const two = { ...club, academy: { ...club.academy, rinks: 2 } };
    expect(poolPerYear(two)).toBeGreaterThan(poolPerYear({ ...club, academy: { ...club.academy, rinks: 1 } }));
    const before = academyCost(club, w.season + 1).total;
    const b = nextBuild(club, 'center') ?? nextBuild(club, 'rink');
    expect(b).not.toBeNull();
    const kind = nextBuild(club, 'center') ? 'center' : 'rink';
    const r = orderBuild(w, me, kind);
    expect(r.error).toBeUndefined();
    const c2 = r.world.clubs.find((c) => c.id === me)!;
    expect(c2.academy.builds.length).toBe(1);
    const ready = c2.academy.builds[0].ready;
    expect(ready.endsWith('-09-01')).toBe(true);
    expect(academyCost(c2, Number(ready.slice(0, 4))).total).toBeGreaterThan(before);
    const done = finishBuilds(r.world, ready).clubs.find((c) => c.id === me)!;
    expect(done.academy.builds.length).toBe(0);
    if (kind === 'center') expect(done.academy.center).toBe(club.academy.center + 1); else expect(done.academy.rinks).toBe(club.academy.rinks + 1);
  });

  it('Übungsleiter: Unterbesetzung bremst die Entwicklung der Jugendspieler', () => {
    const { w, me } = fresh();
    const p = youthPlayers(w, me, 'u20')[0];
    const few = setHelpers(w, me, 0), many = setHelpers(w, me, 12);
    expect(helperFactor(few.clubs.find((c) => c.id === me)!)).toBeLessThan(helperFactor(many.clubs.find((c) => c.id === me)!));
    expect(devFactors(few, p, w.date).total).toBeLessThan(devFactors(many, p, w.date).total);
  });
});

describe('Nachwuchsligen', () => {
  it('Spieltage im Wochenabstand, Tabellen und Statistik; Saisonende mit Meister', () => {
    const { w, me } = fresh(33);
    const lg0 = youthLeagueOf(w, me, 'u20')!;
    expect(lg0.rounds).toBeGreaterThan(0);
    let x = playYouthRounds(w, youthRoundDate(w, 4));
    const lg = youthLeagueOf(x, me, 'u20')!;
    expect(lg.played).toBe(5);
    expect(lg.rows.reduce((t, r) => t + r.gp, 0)).toBeGreaterThan(0);
    expect(youthPlayers(x, me, 'u20').some((p) => p.youth!.g > 0)).toBe(true);
    x = finishYouthSeason(x, `${w.season + 1}-04-30`);
    expect(x.youth!.champions.length).toBe(x.youth!.leagues.length);
    expect(youthLeagueOf(x, me, 'u20')!.played).toBe(lg.rounds);
  });
});

describe('Kaderplanung und Hochziehen', () => {
  it('Jahrgang: Kandidaten mit Empfehlung, Umsetzung zum Saisonwechsel, Kader höchstens 23', () => {
    const { w: w0, me } = fresh(35);
    const season = w0.season + 1;
    let w = youthYear(w0, season);
    const cands = youthPlayers(w, me, 'cand');
    expect(cands.length).toBeGreaterThan(3);
    expect(youthPlayers(w, me).every((p) => p.youth!.keep !== null || p.youth!.team === 'u17' || p.youth!.team === 'u20')).toBe(true);
    // KI-Vereine übernehmen weiter direkt (Talente mit Fördervertrag oder vereinslos)
    expect(w.players.filter((p) => p.id.startsWith(`py${season}-`)).length).toBeGreaterThan(w.clubs.length);
    w = applyYouthPlans(w, season, `${season}-08-20`);
    expect(youthPlayers(w, me, 'cand').length).toBe(0);
    expect(youthPlayers(w, me, 'u17').length).toBeLessThanOrEqual(ACADEMY.ROSTER);
    expect(youthPlayers(w, me, 'u20').length).toBeLessThanOrEqual(ACADEMY.ROSTER);
    for (const p of youthPlayers(w, me, 'u17')) expect(season - Number(p.birthDate.slice(0, 4))).toBeLessThanOrEqual(16);
    expect(w.players.some((p) => p.contract?.clubId === me && p.youthClub === me)).toBe(true);
  });

  it('temporär hochziehen: ab 17, höchstens 3, zählt nicht zum Kader, endet nach Ablauf', () => {
    const { w: w0, me } = fresh(37);
    let w = w0;
    const before = rosterCount(w, me, w.season);
    const eligible = youthPlayers(w, me, 'u20').filter((p) => ageOn(p.birthDate, w.date) >= 17);
    for (const p of eligible.slice(0, 3)) { const r = tempUp(w, p.id); expect(r.error).toBeUndefined(); w = r.world; }
    expect(upCount(w, me)).toBe(3);
    expect(tempUp(w, eligible[3].id).error).toBeDefined();
    expect(rosterCount(w, me, w.season)).toBe(before);
    expect(w.players.filter((p) => p.contract?.clubId === me).length).toBe(before + 3);
    w = expireTempUps(w, '2099-01-01');
    expect(upCount(w, me)).toBe(0);
    expect(w.players.filter((p) => p.contract?.clubId === me).length).toBe(before);
  });

  it('Spielstand mit Jugend lässt sich speichern und laden', () => {
    const { w, me } = fresh(39);
    const r = importWorldJson(exportWorldJson(w));
    expect(r.ok).toBe(true);
    if (r.ok) expect(youthPlayers(r.world, me).length).toBe(youthPlayers(w, me).length);
    expect(levelOfClub(w, me)).toBeGreaterThan(0);
  });
});
