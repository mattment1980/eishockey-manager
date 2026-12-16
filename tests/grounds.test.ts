/** P-23 Vereinsgelände: Katalog, Preise, Bauzeit, Schalter (Konzept docs/p23-vereinsprestige.md, Bau docs/p23-bauanleitung.md) */
import { afterEach, describe, expect, it } from 'vitest';
import {
  CONFIG, GROUNDS_PLOTS, conditionLabel, decayStage, finishGroundsBuilds, fixedMonth, groundsMonth, groundsOptions, groundsPrestige,
  groundsUpkeep, plotValue, renovateCost, runCommand, statuePrice, stepMonths, stepPrice,
} from '@ehm/core';
import { PLOT_IDS, SCHEMA_VERSION, type World } from '@ehm/schema';
import { world as base } from './helpers.ts';

const G = CONFIG.GROUNDS;
const statues = Array.from({ length: G.STATUE_SOCKETS }, (_, n) => statuePrice(n));

describe('P-23 Katalog', () => {
  it('acht Bauflächen, 40 Bauschritte, 75 Punkte (V14)', () => {
    expect(GROUNDS_PLOTS.map((p) => p.id).sort()).toEqual([...PLOT_IDS].sort());
    const steps = GROUNDS_PLOTS.reduce((t, p) => t + p.steps.length, 0) + G.STATUE_SOCKETS;
    const points = GROUNDS_PLOTS.reduce((t, p) => t + p.steps.reduce((s, x) => s + x.points, 0), 0) + G.STATUE_SOCKETS * G.STATUE_POINTS;
    expect(steps).toBe(40);
    expect(points).toBe(75);
  });

  it('Bausummen je Baufläche und gesamt 24,5 Mio. € (V9, Tabelle im Konzept)', () => {
    const want: Record<string, number> = { office: 5_500_000, museum: 4_450_000, lounge: 3_300_000, forecourt: 2_800_000, players: 2_350_000, art: 2_100_000, bus: 500_000 };
    for (const p of GROUNDS_PLOTS) expect(plotValue(p.id, p.steps.length), p.id).toBe(want[p.id]);
    expect(statues.reduce((t, x) => t + x, 0)).toBe(3_500_000);
    const total = GROUNDS_PLOTS.reduce((t, p) => t + plotValue(p.id, p.steps.length), 0) + statues.reduce((t, x) => t + x, 0);
    expect(total).toBe(24_500_000);
  });

  it('Preis je Punkt steigt mit der Stufe, Bauzeit 2/2/3/4/5/6 Monate (V9, V10)', () => {
    expect(stepPrice('office', 1)).toBe(100_000);
    expect(stepPrice('office', 6)).toBe(4 * 550_000);
    expect([1, 2, 3, 4, 5, 6].map(stepMonths)).toEqual([2, 2, 3, 4, 5, 6]);
  });

  it('Kunstsammlung braucht die Geschäftsstelle ab Stufe 1 (B2)', () => {
    const art = GROUNDS_PLOTS.find((p) => p.id === 'art')!;
    expect(art.needs).toEqual({ plot: 'office', level: 'ART_NEEDS_OFFICE' });
    expect(G[art.needs!.level]).toBe(1);
  });

  it('Schalter aus, Schema 43', () => {
    expect(CONFIG.P23.ON).toBe(false);
    expect(SCHEMA_VERSION).toBe(43);
  });
});

describe('P-23 Bauen, Unterhalt, Verfall (Schritt 2)', () => {
  const on = () => { CONFIG.P23.ON = true; };
  afterEach(() => { CONFIG.P23.ON = false; });
  const club0 = (w: World) => w.clubs.find((c) => c.matchplan)!;
  const rich = (): World => {
    const w: World = JSON.parse(JSON.stringify(base));
    const id = club0(w).id;
    return { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance: 30_000_000, frozen: false } } : c)) };
  };
  const cmd = (w: World, name: string, ...args: unknown[]) => runCommand(w, club0(w).id, name as never, ...(args as never[]));
  /** Baufläche bestellen und fertigstellen */
  const built = (w: World, key: string) => {
    const r = cmd(w, 'orderGroundsBuild', key);
    expect(r.error, key).toBeUndefined();
    const due = club0(r.world).grounds!.builds.at(-1)!.due;
    return finishGroundsBuilds(r.world, due);
  };

  it('mit Schalter aus nicht bestellbar', () => {
    expect(cmd(rich(), 'orderGroundsBuild', 'office').error).toBe('Das Vereinsgelände ist noch nicht verfügbar');
  });

  it('Bauschritt: sofort bezahlt (Buchung „Vereinsgelände“), fertig nach der Bauzeit, je Fläche ein Auftrag (V9, V10, B6)', () => {
    on();
    const w = rich();
    const before = club0(w).finances.balance;
    const r = cmd(w, 'orderGroundsBuild', 'office');
    expect(r.error).toBeUndefined();
    const c = club0(r.world);
    expect(c.finances.balance).toBe(before - 100_000);
    expect(c.finances.ledger.find((m) => m.month === w.date.slice(0, 7))!.items.grounds).toBe(-100_000);
    const b = c.grounds!.builds[0];
    expect(b.due > w.date).toBe(true);
    expect(cmd(r.world, 'orderGroundsBuild', 'office').error).toBe('Auf dieser Fläche wird schon gebaut');
    expect(groundsOptions(c).find((o) => o.key === 'museum')!.blocked).toBeNull();
    const early = finishGroundsBuilds(r.world, w.date);
    expect(club0(early).grounds!.plots.office!.level).toBe(0);
    const done = club0(finishGroundsBuilds(r.world, b.due));
    expect(done.grounds!.plots.office).toMatchObject({ level: 1, builtOn: b.due, upkeep: true });
    expect(done.grounds!.builds).toEqual([]);
    expect(groundsOptions(done).find((o) => o.key === 'office')).toMatchObject({ to: 2, price: 300_000, months: 2 });
    expect(conditionLabel(done.grounds!.plots.office!, b.due)).toBe('Neu');
  });

  it('Kunstsammlung erst mit Geschäftsstelle; ohne Geld gesperrt (B2)', () => {
    on();
    let w = rich();
    expect(groundsOptions(club0(w)).find((o) => o.key === 'art')!.blocked).toBe('Braucht Geschäftsstelle (Stufe 1)');
    w = built(w, 'office');
    expect(groundsOptions(club0(w)).find((o) => o.key === 'art')!.blocked).toBeNull();
    const poor = { ...w, clubs: w.clubs.map((c) => (c.id === club0(w).id ? { ...c, finances: { ...c.finances, balance: 50_000 } } : c)) };
    expect(cmd(poor, 'orderGroundsBuild', 'art').error).toBe('Nicht genug Geld auf dem Konto');
  });

  it('Unterhalt 12 % der Bausumme in den festen Kosten, nur eingeschaltet (V11)', () => {
    on();
    let w = built(built(rich(), 'office'), 'office');
    expect(groundsUpkeep(club0(w))).toEqual({ total: 400_000 * 0.12, value: 400_000 });
    expect(fixedMonth(w, club0(w)).grounds).toBeCloseTo(4_000);
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    expect(fixedMonth(w, club0(w)).grounds).toBe(0);
    CONFIG.P23.ON = false;
    expect(fixedMonth(w, club0(w)).grounds).toBe(0);
  });

  it('Verfall je 12 Monate ohne Unterhalt bis zur Ruine; die Stufe bleibt; Einschalten hält, heilt nicht (V20, B3)', () => {
    on();
    let w = built(built(rich(), 'office'), 'office');
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    let c = club0(w);
    const months = (n: number) => { for (let i = 0; i < n; i++) c = groundsMonth(c); };
    expect(groundsPrestige(c)).toBe(3);
    months(11);
    expect(decayStage(c.grounds!.plots.office!.neglectMonths)).toBe(0);
    months(1);
    expect(conditionLabel(c.grounds!.plots.office!, '2040-01-01')).toBe('Vernachlässigt');
    expect(groundsPrestige(c)).toBeCloseTo(2.7);
    expect(c.grounds!.plots.office!.owed).toBeCloseTo(400_000 * 0.12);
    // wieder einschalten: Zustand bleibt
    c = { ...c, grounds: { ...c.grounds!, plots: { ...c.grounds!.plots, office: { ...c.grounds!.plots.office!, upkeep: true } } } };
    months(24);
    expect(c.grounds!.plots.office!.neglectMonths).toBe(12);
    c = { ...c, grounds: { ...c.grounds!, plots: { ...c.grounds!.plots, office: { ...c.grounds!.plots.office!, upkeep: false } } } };
    months(36);
    expect(conditionLabel(c.grounds!.plots.office!, '2040-01-01')).toBe('Ruine');
    expect(groundsPrestige(c)).toBe(0);
    expect(c.grounds!.plots.office!.level).toBe(2);
    // aufgelaufen gedeckelt: Renovierung höchstens 72 % der Bausumme (V21)
    expect(renovateCost(c.grounds!.plots.office!)).toBeCloseTo(400_000 * 0.72);
  });

  it('Renovierung: aufgelaufener Unterhalt + 50 %, belegt die Fläche, danach wie gepflegt; vorher kein Ausbau (V21)', () => {
    on();
    let w = built(rich(), 'office');
    w = cmd(w, 'setGroundsUpkeep', 'office', false).world;
    let c = club0(w);
    for (let i = 0; i < 12; i++) c = groundsMonth(c);
    w = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? c : x)) };
    const saved = 100_000 * 0.12;
    const opt = groundsOptions(c).find((o) => o.key === 'renovate:office')!;
    expect(opt.price).toBeCloseTo(saved * 1.5);
    expect(opt.price).toBeGreaterThan(saved);
    expect(groundsOptions(c).find((o) => o.key === 'office')!.blocked).toBe('Erst renovieren');
    const r = cmd(w, 'renovateGrounds', 'office');
    expect(r.error).toBeUndefined();
    expect(groundsOptions(club0(r.world)).find((o) => o.key === 'office')!.blocked).toBe('Auf dieser Fläche wird schon gebaut');
    const done = club0(finishGroundsBuilds(r.world, club0(r.world).grounds!.builds[0].due)).grounds!.plots.office!;
    expect(done).toMatchObject({ level: 1, upkeep: true, neglectMonths: 0, owed: 0 });
  });

  it('Statue nur ab Museum Stufe 3 und für eine Legende ohne Statue (V16)', () => {
    on();
    let w = rich();
    const id = club0(w).id;
    const legend = { playerId: 'leg1', firstName: 'A', lastName: 'B', position: 'C' as const, number: 9, face: null, from: 2026, to: 2038, seasons: 13, gp: 600, g: 200, a: 300, pim: 100, w: 0, so: 0, inducted: 2039 };
    w = { ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, hall: { legends: [legend], records: {} } } : c)) };
    expect(cmd(w, 'buildStatue', 'leg1').error).toBe('Braucht Vereinsmuseum und Ruhmeshalle (Stufe 3)');
    for (let i = 0; i < 3; i++) w = built(w, 'museum');
    const r = cmd(w, 'buildStatue', 'leg1');
    expect(r.error).toBeUndefined();
    expect(club0(r.world).finances.balance).toBe(club0(w).finances.balance - 300_000);
    const c = club0(finishGroundsBuilds(r.world, club0(r.world).grounds!.builds[0].due));
    expect(c.grounds!.statues.map((s) => s.legendId)).toEqual(['leg1']);
    expect(groundsPrestige(c)).toBe(4 + 2);
    expect(groundsOptions(c).some((o) => o.key === 'statue:leg1')).toBe(false);
  });
});
