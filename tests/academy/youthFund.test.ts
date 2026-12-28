/** Tests: O-36 Nachwuchsförderung der Liga – Sterne der Jugendarbeit, Eiszeit junger Deutscher, Topf, Abrechnung und Buchung */
import { describe, it, expect } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { academyDegree, youthWorkStars, youthFundSettlement, beginSeasonFinances, CONFIG, compOf, academyYield, levelOfClub } from '@ehm/core';
import { world } from '../helpers.ts';
import { aiSeason } from '../fixtures.ts';

const withAcademy = (c: Club, patch: Partial<Club['academy']>): Club => ({ ...c, academy: { ...c.academy, ...patch } });
const MIN = { rinks: 1, center: 0, housing: 'none' as const, equipment: 'basic' as const, helpers: 0, tiers: { u17: 3, u20: 3 } };
const MAX = { rinks: 3, center: 3, housing: 'largeBoarding' as const, equipment: 'top' as const, helpers: 14, tiers: { u17: 1, u20: 1 } };

describe('O-36: Sterne der Jugendarbeit (absolut je Liga)', () => {
  const at = (c: Club, patch: Partial<Club['academy']>) => { const x = withAcademy(c, patch); return { w: { ...world, clubs: world.clubs.map((y) => (y.id === c.id ? x : y)) } as World, x }; };
  const byLevel = (lv: number) => world.clubs.find((x) => x.matchplan && levelOfClub(world, x.id) === lv);
  const c = world.clubs.find((x) => x.matchplan)!;
  it('Mindestausbau = 1 Stern, Vollausbau = 5 Sterne', () => {
    const lo = at(c, MIN), hi = at(c, MAX);
    expect(academyDegree(lo.w, lo.x)).toBe(0);
    expect(youthWorkStars(lo.w, lo.x)).toBe(1);
    expect(academyDegree(hi.w, hi.x)).toBe(1);
    expect(youthWorkStars(hi.w, hi.x)).toBe(5);
  });
  it('mehr Ausbau → nie weniger Sterne; Übungsleiter über dem Bedarf zählen nicht', () => {
    const steps = [MIN, { ...MIN, equipment: 'good' as const }, { ...MIN, equipment: 'good' as const, center: 1 }, { ...MIN, equipment: 'top' as const, center: 2, housing: 'smallBoarding' as const }, { ...MAX, center: 2 }, MAX];
    const stars = steps.map((s) => { const r = at(c, s); return youthWorkStars(r.w, r.x); });
    for (let i = 1; i < stars.length; i++) expect(stars[i]).toBeGreaterThanOrEqual(stars[i - 1]);
    const a = at(c, { ...MIN, helpers: 20 }), b = at(c, { ...MIN, helpers: 6 });
    expect(academyDegree(a.w, a.x)).toBe(academyDegree(b.w, b.x));
  });
  it('gleiche Akademie: in tieferen Ligen mehr Sterne (Maßstab je Liga)', () => {
    const mid = { rinks: 2, center: 1, housing: 'smallBoarding' as const, equipment: 'good' as const, helpers: 10, tiers: { u17: 2, u20: 2 } };
    const lvs = [1, 2, 3].map(byLevel).filter((x): x is Club => !!x);
    const stars = lvs.map((x) => { const r = at(x, mid); return youthWorkStars(r.w, r.x); });
    for (let i = 1; i < stars.length; i++) expect(stars[i]).toBeGreaterThanOrEqual(stars[i - 1]);
    if (stars.length === 3) expect(stars[2]).toBeGreaterThan(stars[0]);
  });
});

describe('O-36: Topf und Verteilung', () => {
  const played = aiSeason();
  const comp = compOf(played, played.clubs.find((c) => c.matchplan)!.id)!;
  it('Eiszeit junger Deutscher wird in der Hauptrunde je Verein gezählt', () => {
    expect(Object.values(comp.youngToi).reduce((t, x) => t + x, 0)).toBeGreaterThan(0);
  });
  it('Summe der Auszahlungen = Topf (Ligageld-Anteil + Abgaben), mehr Sterne → mehr Anteil nach Sternen', () => {
    const s = youthFundSettlement(played);
    const clubs = played.clubs.filter((c) => s.has(c.id));
    const pot = clubs.reduce((t, c) => t + s.get(c.id)!.levy + c.finances.mediaIncome * (CONFIG.YOUTH_FUND.MEDIA_SHARE / (1 - CONFIG.YOUTH_FUND.MEDIA_SHARE)), 0);
    const paid = clubs.reduce((t, c) => t + s.get(c.id)!.payout, 0);
    expect(Math.abs(paid - pot)).toBeLessThanOrEqual(clubs.length * 500);
    const byStars = clubs.map((c) => s.get(c.id)!).sort((a, b) => a.stars - b.stars);
    expect(byStars[byStars.length - 1].starPart / byStars[byStars.length - 1].stars).toBeCloseTo(byStars[0].starPart / byStars[0].stars, -2);
    const shares = clubs.reduce((t, c) => t + s.get(c.id)!.toiShare, 0);
    expect(shares).toBeCloseTo(1, 1);
  });
  it('Abgabe je Ausländer nach Ligaebene', () => {
    const s = youthFundSettlement(played);
    for (const [id, f] of s) expect(f.levy).toBe(f.imports * CONFIG.YOUTH_FUND.IMPORT_LEVY[levelOfClub(played, id)]);
  });
});

describe('T-11: Gegenprobe Manager – kurzfristige Aufrüstung vor dem Stichtag', () => {
  it('Sterne und Ausländerzahl aus dem Saisonmittel der Monatsabschlüsse, nicht aus dem Stand am Stichtag', () => {
    const played = aiSeason();
    const c = played.clubs.find((x) => x.matchplan && x.youthWork && x.youthWork.months > 0)!;
    expect(c, 'Monatsabschlüsse schreiben das Saisonmittel mit').toBeDefined();
    const before = youthFundSettlement(played).get(c.id)!;
    // am Stichtag voll ausgebaut, im Saisonmittel aber auf dem Mindestausbau
    const pumped = { ...c, academy: { ...c.academy, ...MAX }, youthWork: { ...c.youthWork!, degree: 0 } };
    const w = { ...played, clubs: played.clubs.map((x) => (x.id === c.id ? pumped : x)) };
    expect(youthFundSettlement(w).get(c.id)!.stars).toBe(1);
    expect(before.stars).toBeGreaterThanOrEqual(1);
  });
});

describe('O-36: Buchung zum Saisonstart', () => {
  it('Auszahlung als Einnahme, Abgabe bei Lizenz/Verband, einmalig', () => {
    const c = world.clubs.find((x) => x.matchplan)!;
    const f = { season: world.season - 1, stars: 4, toiShare: 0.1, payout: 300_000, starPart: 250_000, toiRate: 0, levy: 45_000, imports: 3, booked: false };
    const w: World = { ...world, clubs: world.clubs.map((x) => (x.id === c.id ? { ...x, youthFund: f } : x)) };
    const once = beginSeasonFinances(w);
    const x = once.clubs.find((y) => y.id === c.id)!;
    const items = x.finances.ledger.reduce((t, m) => ({ ...t, ...Object.fromEntries(Object.entries(m.items).map(([k, v]) => [k, (t[k] ?? 0) + v])) }), {} as Record<string, number>);
    expect(items.youthFund).toBe(300_000);
    expect(items.license).toBeLessThanOrEqual(-45_000);
    expect(x.youthFund!.booked).toBe(true);
    const twice = beginSeasonFinances(once).clubs.find((y) => y.id === c.id)!;
    expect(twice.finances.ledger.reduce((t, m) => t + (m.items.youthFund ?? 0), 0)).toBe(0);
  });
  it('Ertragsrechnung der Akademie enthält den Anteil nach Sternen', () => {
    const c = world.clubs.find((x) => x.matchplan)!;
    const y0 = academyYield(world, { ...c, youthFund: null });
    const y1 = academyYield(world, { ...c, youthFund: { season: world.season - 1, stars: 3, toiShare: 0, payout: 100_000, starPart: 100_000, toiRate: 0, levy: 0, imports: 0, booked: true } });
    expect(y1.total - y0.total).toBe(100_000);
  });
});
