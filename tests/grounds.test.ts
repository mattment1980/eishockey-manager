/** P-23 Vereinsgelände: Katalog, Preise, Bauzeit, Schalter (Konzept docs/p23-vereinsprestige.md, Bau docs/p23-bauanleitung.md) */
import { describe, expect, it } from 'vitest';
import { CONFIG, GROUNDS_PLOTS, plotValue, statuePrice, stepMonths, stepPrice } from '@ehm/core';
import { PLOT_IDS, SCHEMA_VERSION } from '@ehm/schema';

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
