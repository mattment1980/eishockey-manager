/** K-18 Stufe 1: U23/U21-Regel – Jahrgang, gemeinsame Prüfung, günstigster Tausch, Auffüllen am Spieltag, Schalter */
import { describe, expect, it, afterEach } from 'vitest';
import {
  ageClass, youngClass, checkDressed, checkPlan, planCheck, autoMatchplan, lineupOptions, rulesOf, levelOfClub, matchInputFor, youngRuleFor,
  isFillTemp, isTemp, belowYouthLicence, threeLinesCost, ruleStrength, teamStrength, simulateMatch, updateClub, rosterOf, K18, seasonAge, dropsOutNext,
} from '@ehm/core';
import type { Player, World } from '@ehm/schema';
import { generateWorld, LAB } from '@ehm/data';

const base = generateWorld(2026);
const clubOfLevel = (w: World, lv: number, k = 0) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv)[k];
const born = (year: number, over: Partial<Player> = {}): Player => ({ ...base.players.find((p) => p.position === 'C')!, id: `t${year}-${Math.random()}`, birthDate: `${year}-03-01`, nationalities: ['DE'], ...over });
/** Alle Feldspieler eines Vereins alt machen (kein junger Deutscher mehr im Kader) */
const allOld = (w: World, clubId: string): World => ({ ...w, players: w.players.map((p) => (p.contract?.clubId === clubId && p.position !== 'G' ? { ...p, birthDate: `1996${p.birthDate.slice(4)}` } : p)) });
const firstFixture = (w: World, clubId: string) => w.competitions.flatMap((c) => c.fixtures).find((f) => !f.result && (f.home === clubId || f.away === clubId))!;
const sideOf = (w: World, clubId: string) => { const f = firstFixture(w, clubId); const i = matchInputFor(w, f); return f.home === clubId ? i.home : i.away; };

let undo: (() => void) | null = null;
afterEach(() => { undo?.(); undo = null; });

describe('Jahrgang (1e) und Klassen', () => {
  it('Saison 2026/27: U23 = 2004 und jünger, U21 = 2006 und jünger, U24 = genau 2003', () => {
    expect(ageClass(born(2004), 2026)).toBe('u23');
    expect(ageClass(born(2005), 2026)).toBe('u23');
    expect(ageClass(born(2006), 2026)).toBe('u21');
    expect(ageClass(born(2003), 2026)).toBe('u24');
    expect(ageClass(born(2002), 2026)).toBeNull();
    expect(seasonAge(born(2004), 2026)).toBe(22);
  });
  it('nur Feldspieler mit deutschem Pass zählen (1d, 1f); Doppelpass zählt', () => {
    expect(youngClass(born(2006, { position: 'G' }), 2026, 'DE')).toBeNull();
    expect(youngClass(born(2006, { nationalities: ['CA'] }), 2026, 'DE')).toBeNull();
    expect(youngClass(born(2006, { nationalities: ['CA', 'DE'] }), 2026, 'DE')).toBe('u21');
  });
  it('Kennzeichen „fällt nächste Saison raus“', () => {
    expect(dropsOutNext(born(2004), 2026, 'DE', K18.SLOTS[2])).toBe(true);
    expect(dropsOutNext(born(2004), 2026, 'DE', K18.SLOTS[1])).toBe(false); // wird U24, ein Platz bleibt
    expect(dropsOutNext(born(2003), 2026, 'DE', K18.SLOTS[1])).toBe(true);
    expect(dropsOutNext(born(2006), 2026, 'DE', K18.SLOTS[2])).toBe(false);
  });
});

describe('gemeinsame Prüfung (1a, 1b, 1l)', () => {
  const ctx = { season: 2026, nation: 'DE' };
  const old = (n: number) => Array.from({ length: n }, () => born(1996));
  it('Liga 1: 3 Plätze, einer darf ein U24 sein', () => {
    const r1 = { importSlotsGame: 9, young: K18.SLOTS[1] };
    expect(checkDressed([...old(15), born(2004), born(2005), born(2003)], [], r1, ctx).missing).toBe(0);
    expect(checkDressed([...old(15), born(2004), born(2003), born(2003)], [], r1, ctx).missing).toBe(1);
    expect(checkDressed([...old(16), born(2004), born(2005)], [], r1, ctx).missing).toBe(1);
    expect(checkDressed(old(18), [], r1, ctx).missing).toBe(3);
  });
  it('Liga 2: 3 U23, davon 2 U21, kein U24-Platz', () => {
    const r2 = { importSlotsGame: 4, young: K18.SLOTS[2] };
    expect(checkDressed([...old(15), born(2004), born(2006), born(2007)], [], r2, ctx).missing).toBe(0);
    expect(checkDressed([...old(15), born(2004), born(2005), born(2006)], [], r2, ctx).missing).toBe(1);
    expect(checkDressed([...old(15), born(2003), born(2006), born(2007)], [], r2, ctx).missing).toBe(1);
  });
  it('15 Feldspieler (drei Reihen) erfüllen die Regel immer; Ausländer werden mitgeprüft', () => {
    const r1 = { importSlotsGame: 2, young: K18.SLOTS[1] };
    const c = checkDressed([...old(12), born(1996, { nationalities: ['CA'] }), born(1996, { nationalities: ['CA'] }), born(1996, { nationalities: ['US'] })], [], r1, ctx);
    expect(c.missing).toBe(0);
    expect(c.importsOver).toBe(1);
    expect(c.ok).toBe(false);
  });
  it('wer nicht zählt (Personalnot, Hochgezogene unter der Schwelle), füllt keinen Pflichtplatz', () => {
    const r2 = { importSlotsGame: 4, young: K18.SLOTS[2] };
    const y = [born(2006), born(2007), born(2005)];
    expect(checkDressed([...old(15), ...y], [], r2, { ...ctx, noCount: new Set([y[0].id]) }).missing).toBe(1);
  });
  it('Regeln je Liga: Liga 1 und 2 mit Pflichtplätzen, Liga 3 ohne', () => {
    expect(rulesOf(base, clubOfLevel(base, 1).id).young).toEqual({ u23: 3, u21: 0, u24: 1 });
    expect(rulesOf(base, clubOfLevel(base, 2).id).young).toEqual({ u23: 3, u21: 2, u24: 0 });
    expect(rulesOf(base, clubOfLevel(base, 3).id).young).toBeUndefined();
  });
});

describe('Aufstellung und Spieltag', () => {
  it('Startwelt: die Aufstellungen der Liga 1 und 2 erfüllen die Regel, wo der Kader es hergibt', () => {
    for (const lv of [1, 2]) {
      const bad = base.clubs.filter((c) => c.matchplan && levelOfClub(base, c.id) === lv && planCheck(base, c.id)!.missing > 0);
      // jeder Verein mit Lücke hat wirklich zu wenige junge Deutsche im Kader
      for (const c of bad) {
        const plan = autoMatchplan(rosterOf(base, c.id), lineupOptions(base, c.id));
        expect(planCheck(base, c.id, plan)!.missing).toBe(planCheck(base, c.id)!.missing);
      }
      expect(bad.length).toBeLessThanOrEqual(3);
    }
  });
  it('günstigster Tausch: ohne Regel stärker oder gleich, mit Regel erfüllt', () => {
    const c = clubOfLevel(base, 2);
    const roster = rosterOf(base, c.id);
    const o = lineupOptions(base, c.id);
    const free = autoMatchplan(roster, { ...o, slots: undefined }), ruled = autoMatchplan(roster, o);
    const byId = new Map(roster.map((p) => [p.id, p]));
    expect(teamStrength(free, byId)).toBeGreaterThanOrEqual(teamStrength(ruled, byId) - 1e-9);
    if (planCheck(base, c.id, ruled)!.missing === 0) expect(checkPlan(ruled, byId, rulesOf(base, c.id), { season: base.season, nation: 'DE' }).ok).toBe(true);
  });
  it('kein junger Deutscher im Kader, Akademie über der Schwelle: Platzhalter füllen die Pflichtplätze (höchstens 3), nie im Kader', () => {
    const c = base.clubs.find((x) => x.matchplan && levelOfClub(base, x.id) === 1 && !belowYouthLicence(base, x))!;
    const w = allOld(base, c.id);
    const f = firstFixture(w, c.id);
    const y = youngRuleFor(w, c.id, f);
    expect(y.temps.length).toBe(3);
    expect(y.temps.every((p) => isFillTemp(p.id) && isTemp(p.id) && p.nationalities.includes('DE'))).toBe(true);
    expect(y.kinds).toEqual({ contract: 0, up: 0, temp: 3, empty: 0 });
    expect(y.threeLines).toBe(false);
    const t = sideOf(w, c.id);
    expect(checkPlan(t.plan, new Map(t.players.map((p) => [p.id, p])), rulesOf(w, c.id), { season: w.season, nation: 'DE' }).ok).toBe(true);
    const res = simulateMatch(matchInputFor(w, f));
    expect(res.score[0] + res.score[1]).toBeGreaterThanOrEqual(0);
    expect(w.players.some((p) => isTemp(p.id))).toBe(false);
  });
  it('unter der Lizenzschwelle: nichts kommt, Pflichtplätze bleiben leer, drei Reihen (nie gesperrt)', () => {
    const c0 = clubOfLevel(base, 1);
    let w = allOld(base, c0.id);
    w = updateClub(w, c0.id, (c) => ({ ...c, academy: { ...c.academy, helpers: 0 } }));
    expect(belowYouthLicence(w, w.clubs.find((c) => c.id === c0.id)!)).toBe(true);
    const y = youngRuleFor(w, c0.id, firstFixture(w, c0.id));
    expect(y.threeLines).toBe(true);
    expect(y.temps).toEqual([]);
    expect(y.kinds.empty).toBe(3);
    const t = sideOf(w, c0.id);
    expect(t.plan.forwardShares[3]).toBe(0);
    expect(t.plan.forwardLines[3]).toEqual(t.plan.forwardLines[0]);
    // drei Reihen kosten in der Bewertung den Abschlag (1m)
    expect(threeLinesCost(t.plan, 1)).toBeCloseTo(K18.LINE_COST[1]);
    const club = w.clubs.find((c) => c.id === c0.id)!;
    const byId = new Map(rosterOf(w, c0.id).map((p) => [p.id, p]));
    expect(ruleStrength(w, c0.id, club.matchplan!)).toBeLessThan(teamStrength(t.plan, byId));
  });
  it('Vertragsspieler gehen vor Platzhaltern (1j): ein junger Deutscher auf der Bank rückt in die Aufstellung', () => {
    const c = base.clubs.find((x) => x.matchplan && levelOfClub(base, x.id) === 1 && !belowYouthLicence(base, x))!;
    let w = allOld(base, c.id);
    // der schwächste nicht aufgestellte deutsche Feldspieler wird wieder jung
    const dressed = new Set([...c.matchplan!.forwardLines.flat(), ...c.matchplan!.defensePairs.flat()]);
    const bench = rosterOf(w, c.id).find((p) => !dressed.has(p.id) && p.position !== 'G' && p.nationalities.includes('DE') && !p.injury);
    if (!bench) return;
    w = { ...w, players: w.players.map((p) => (p.id === bench.id ? { ...p, birthDate: '2006-05-05' } : p)) };
    const y = youngRuleFor(w, c.id, firstFixture(w, c.id));
    expect(y.kinds.contract).toBe(1);
    expect(y.kinds.temp).toBe(2);
    expect(y.swaps.some((s) => s.in === bench.id)).toBe(true);
  });
});

describe('Schalter', () => {
  it('RULE aus: keine Pflichtplätze, Spieltag wie ohne Regel', () => {
    const c = clubOfLevel(base, 1);
    const w = allOld(base, c.id);
    undo = LAB.applyParams({ 'K18.RULE': false });
    expect(rulesOf(w, c.id).young).toBeUndefined();
    const t = sideOf(w, c.id);
    expect(t.players.some((p) => isTemp(p.id))).toBe(false);
    expect(t.plan.forwardShares[3]).toBeGreaterThan(0);
  });
  it('FILL aus: keine Platzhalter für Pflichtplätze – leere Plätze, drei Reihen', () => {
    const c = base.clubs.find((x) => x.matchplan && levelOfClub(base, x.id) === 1 && !belowYouthLicence(base, x))!;
    const w = allOld(base, c.id);
    undo = LAB.applyParams({ 'K18.FILL': false });
    const y = youngRuleFor(w, c.id, firstFixture(w, c.id));
    expect(y.temps).toEqual([]);
    expect(y.threeLines).toBe(true);
  });
  it('THREE_LINES_COST aus: kein Abschlag', () => {
    undo = LAB.applyParams({ 'K18.THREE_LINES_COST': false });
    expect(threeLinesCost({ forwardShares: [0.4, 0.35, 0.25, 0] }, 1)).toBe(0);
  });
  it('ON aus: alles K-18 ist aus', () => {
    undo = LAB.applyParams({ 'K18.ON': false });
    expect(rulesOf(base, clubOfLevel(base, 1).id).young).toBeUndefined();
    expect(threeLinesCost({ forwardShares: [0.4, 0.35, 0.25, 0] }, 1)).toBe(0);
  });
});
