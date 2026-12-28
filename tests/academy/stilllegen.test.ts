import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { CONFIG, Rng, accountCover, academyCost, academyCostBuilt, academySpend, academySteps, aiAcademy, finishBuilds, planClub, saveOnAcademy, slotCost, withAc, youthCeiling } from '@ehm/core';
import { aiSeason } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const base = aiSeason(), s = base.season + 1;
const club = (w: World, id: string) => w.clubs.find((c) => c.id === id)!;
const put = (w: World, c: Club): World => ({ ...w, clubs: w.clubs.map((x) => (x.id === c.id ? c : x)) });
/** KI-Verein, der noch offene Plätze plant */
const openRange = (cid: string): number => { const { slots } = planClub(base, cid, 2, s); return slotCost(slots, 'mid') - slotCost(slots, 'from'); };
const id = base.clubs.find((c) => c.matchplan && c.controller.type === 'ai' && !c.finances.frozen && openRange(c.id) > CONFIG.ACADEMY.AI_CUT_FROM)!.id;
/** Voll ausgebaute Akademie mit laufenden Raten */
const full = (w: World): Club => withAc(club(w, id), { equipment: 'top', housing: 'smallBoarding', center: 2, rinks: 2, helpers: 10, builds: [], dormant: undefined, loans: [{ kind: 'rink', perYear: 200_000, untilSeason: s + 9 }] } as Partial<Club['academy']>);
/** Abstand der offenen Plätze zwischen Mitte und „von“ (Gehälter) */
const range = (w: World): number => { const { slots } = planClub(w, id, 2, s); return slotCost(slots, 'mid') - slotCost(slots, 'from'); };
/** Plan mit so viel freiem Geld (minus = Lücke: fehlt auch bei den „von“-Werten); das Konto liegt um `above` über der Untergrenze */
const spare = (c: Club, w: World, v: number, youth = 0, above = 0): Club => {
  const plan = planClub(w, id, 2, s);
  return { ...c, lead: { ...c.lead!, stage: 0 }, finances: { ...c.finances, balance: 300_000 + above }, plan: { ...plan, money: { ...plan.money, build: 0, withdrawal: 0, reserve: 300_000 },
    spare: v < 0 ? v - range(w) : v, invest: { situation: 'build', money: 0, rest: 0, squad: 0, office: [], sport: false, youth, items: [] } } };
};
const summer = (c: Club, w = base, season = s) => club(aiAcademy(put({ ...w, date: `${season}-08-01` }, c), c, season, new Rng('t')), id);

describe('K-22 Nachwuchs: stilllegen statt streichen (L54)', () => {
  it('Geld vom Mai schließt zuerst die Lücke: erst Verzicht auf den Ausbau, dann Sparen', () => {
    const c = full(base), w = put(base, c), before = academyCost(c, s).total;
    expect(academyCost(summer(spare(c, w, -20_000, 200_000)), s).total).toBeGreaterThanOrEqual(before);
    expect(academyCost(summer(spare(c, w, -200_000, 50_000)), s).total).toBeLessThan(before);
  });
  langsam('das Konto über der Untergrenze deckt die Lücke, bevor der Nachwuchs spart; gekürzt wird nur, was dann noch fehlt (Matthias 26.12.2026)', () => {
    const c = full(base), w = put(base, c), cut = (gap: number, above: number) => summer(spare(c, w, gap, 0, above)).plan!.youthCut ?? 0;
    // 500.000 € Gehalt kosten mit Sozialabgaben und Nebenleistungen weniger als 1 Mio. €
    expect(cut(-500_000, 1_000_000)).toBe(0);
    // Reicht das Konto nur für einen Teil, genügt die kleine Einsparung (Ausrüstung); ohne Konto kommt eine Baustufe dazu
    expect(cut(-100_000, 120_000)).toBeGreaterThan(0);
    expect(cut(-100_000, 120_000)).toBeLessThan(cut(-100_000, 0));
    // Unter der Untergrenze hilft das Konto nicht
    expect(cut(-100_000, -200_000)).toBe(cut(-100_000, 0));
  });
  it('was das Konto trägt, von Hand: Zurückgelegtes plus alles über der Untergrenze, das nicht schon verplant ist', () => {
    const m = { build: 30_000, withdrawal: 0, reserve: 100_000 };
    expect(accountCover(150_000, m)).toBe(80_000);
    expect(accountCover(90_000, m)).toBe(30_000);
    expect(accountCover(150_000, { build: 0, withdrawal: 20_000, reserve: 100_000 })).toBe(30_000);
  });
  it('reicht das Geld für die „von“-Werte, wird nicht gekürzt, auch wenn es für die Mitte der Spannen fehlt (Prüfbericht 4, Fund 2)', () => {
    const c = full(base), w = put(base, c), open = range(w);
    expect(open).toBeGreaterThan(CONFIG.ACADEMY.AI_CUT_FROM);
    const p = spare(c, w, 0), next = summer({ ...p, plan: { ...p.plan!, spare: -open } });
    expect(next.academy).toMatchObject({ equipment: 'top', center: 2, housing: 'smallBoarding', rinks: 2, helpers: 10 });
    expect(next.plan!.youthCut).toBeUndefined();
  });
  it('ohne Lücke bleibt alles, mit kleiner Lücke reicht die Ausrüstung, sonst eine Baustufe; Raten laufen weiter', () => {
    const c = full(base), w = put(base, c);
    expect(summer(spare(c, w, 0)).academy).toMatchObject({ equipment: 'top', center: 2, housing: 'smallBoarding', rinks: 2 });
    const small = saveOnAcademy(w, id, s, 20_000, 2);
    expect(small.academy).toMatchObject({ equipment: 'good', center: 2, housing: 'smallBoarding', rinks: 2 });
    const big = summer(spare(c, w, -500_000));
    expect(big.academy).toMatchObject({ equipment: 'good', center: 1, housing: 'smallBoarding', rinks: 2, dormant: { center: 1 } });
    expect(big.academy.loans).toEqual(c.academy.loans);
    expect(big.plan!.youthCut).toBeGreaterThan(0);
  });
  it('Reihenfolge Zentrum, Internat, Eisfläche; nie unter den Mindeststandard', () => {
    let c = full(base); const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      const n = saveOnAcademy(put(base, c), id, s, 1e9, 2), a = n.academy, b = c.academy;
      seen.push([a.center < b.center && 'center', a.housing !== b.housing && 'housing', a.rinks < b.rinks && 'rink'].filter(Boolean).join('+'));
      c = n;
    }
    expect(seen).toEqual(['center', 'center', 'housing', 'rink', '', '']);
    const top = saveOnAcademy(put(base, withAc(full(base), { center: 1, housing: 'families' })), id, s, 1e9, 1);
    expect(top.academy).toMatchObject({ center: 1, housing: 'families', rinks: 1 });
  });
  it('Ausbau über zwei Sommer: Der Plan kannte die Kosten nach Fertigstellung, eine Lücke im zweiten Sommer reißt nichts ab', () => {
    const c0 = club(base, id), money = 400_000, w = { ...base, date: `${s}-08-01` };
    const planned = academySteps(w, c0, s, money, 1e9), cost = academySpend(c0, planned, s);
    expect(cost).toBeLessThanOrEqual(money);
    expect(planned.academy.builds.length).toBeGreaterThan(0);
    const first = summer(spare(c0, base, 0, Math.round(cost)));
    const done = club(finishBuilds(put(w, first), `${s + 1}-09-01`), id);
    expect(academyCost(done, s).total - academyCost(c0, s).total).toBeLessThanOrEqual(money + 1);
    expect(academyCostBuilt(first, s)).toBe(academyCost(done, s).total);
    const second = summer({ ...spare(done, base, -500_000) });
    const loss = academyCost(done, s).total - academyCost(second, s).total;
    expect(loss).toBeLessThan(150_000);
    expect(second.academy.loans).toEqual(done.academy.loans);
  });
  it('wieder Geld: erst wieder öffnen, dann neu bauen; Gebühr zählt mit', () => {
    const c = withAc(full(base), { center: 1, dormant: { rinks: 0, center: 1, housing: 0 } }), w = put(base, c);
    const next = academySteps(w, c, s, 2_000_000, 1e9);
    expect(next.academy.builds[0]).toMatchObject({ kind: 'center', reopen: true });
    expect(next.finances.balance).toBeLessThan(c.finances.balance);
    // reicht das Geld nicht zum Öffnen, wird auch nichts Neues gebaut
    expect(academySteps(w, c, s, 60_000, 1e9).academy.builds).toEqual([]);
  });
  it('die Obergrenze gilt für die Kosten nach Fertigstellung', () => {
    for (const c of base.clubs.filter((x) => x.matchplan)) {
      const top = youthCeiling(c, true), n = academySteps(base, c, s, 1e9, top);
      if (n !== c) expect(academyCostBuilt(n, s), c.name).toBeLessThanOrEqual(top);
    }
    expect(CONFIG.ACADEMY.AI_CUT_FROM).toBeGreaterThan(0);
  });
});
