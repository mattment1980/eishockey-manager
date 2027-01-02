/** Talente und Markt (T-14 Schicht 7, Paket A): Niveau der Ligen, Entwicklungsgrenze, Wunsch nach oben, Nachschub */
import { afterEach, describe, expect, it } from 'vitest';
import {
  CONFIG, askFrom, climbRefusal, climbView, dealValue, devCapOfClub, isImportDE, levelOfClub, marketSalary, niveauOf, outgrows, overall, seasonAge, setNiveau, sign, standardTerms, submitOffer, toDisplay1,
} from '@ehm/core';
import { LAB, seasonTransition, youthYear } from '@ehm/data';
import type { Player, World } from '@ehm/schema';
import { leagueSeason, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);
const w0 = startWorld(2026), S = w0.season;
const clubAt = (w: World, lv: number, i = 0) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv)[i];
const L2 = clubAt(w0, 2), L3 = clubAt(w0, 3), other = clubAt(w0, 3, 1);
const cap3 = niveauOf(w0, 3)!.top;
/** ein deutscher Stürmer der Liga 3 mit gleichmäßigen Werten, auslaufender Vertrag */
const base = w0.players.find((p) => p.contract?.clubId === L3.id && !p.youth && !isImportDE(p) && p.position === 'C')!;
const make = (age: number, str: number, potential = 125): Player => ({
  ...base, skater: Object.fromEntries(Object.keys(base.skater).map((k) => [k, str])) as typeof base.skater, birthDate: `${S - age}-10-15`,
  hidden: { ...base.hidden, potential }, contract: { ...base.contract!, untilSeason: S }, nextContract: null, youthClub: null,
});
const at = (p: Player, date: string): World => ({ ...w0, date, players: w0.players.map((x) => (x.id === p.id ? p : x)) });
const march = `${S + 1}-03-10`, june = `${S + 1}-06-05`;
let undo: () => void = () => {};
afterEach(() => { undo(); undo = () => {}; });
const set = (o: LAB.Params) => { undo = LAB.applyParams(o); };

describe('Niveau der Ligen und Entwicklungsgrenze', () => {
  it('die Grenze ist das oberste Viertel der eigenen Liga; Liga 1 hat keine', () => {
    for (const lv of [2, 3]) {
      const xs = w0.players.filter((p) => p.contract && !p.youth && w0.clubs.some((c) => c.id === p.contract!.clubId && c.matchplan) && levelOfClub(w0, p.contract.clubId) === lv).map(overall);
      const cap = devCapOfClub(w0, clubAt(w0, lv).id)!, share = xs.filter((x) => x >= cap).length / xs.length;
      expect(share).toBeGreaterThan(0.24); expect(share).toBeLessThan(0.3);
    }
    expect(devCapOfClub(w0, clubAt(w0, 1).id)).toBeNull();
    expect(cap3).toBeLessThan(niveauOf(w0, 2)!.top);
  });
  it('sie gilt die ganze Saison und folgt erst der neuen Festlegung', () => {
    const better: World = { ...w0, players: w0.players.map((p) => (p.contract?.clubId && levelOfClub(w0, p.contract.clubId) === 3 ? { ...p, skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, v + 10])) as typeof p.skater } : p)) };
    expect(devCapOfClub(better, L3.id)).toBe(cap3);
    expect(devCapOfClub(setNiveau(better), L3.id)!).toBeGreaterThan(cap3 + 7);
  });
});

describe('Talente wollen nach oben', () => {
  // Beispiel von Matthias: 0,6 unter der Grenze
  const near = Math.ceil(cap3 - 6), talent = make(21, near), veteran = make(30, near);
  it('wer jung ist, Luft hat und nahe der Grenze steht, entwächst der Liga', () => {
    const is = (p: Player) => outgrows(at(p, march), p);
    expect([is(talent), is(veteran), is(make(21, near - 2)), is(make(21, near, near + 3)), is(make(25, near))]).toEqual([true, false, false, false, false]);
  });
  it('aus der eigenen Liga: vor Juni nichts, danach ein Jahr; ein 30-Jähriger verhandelt wie bisher', () => {
    const w = at(talent, march), j = at(talent, june), two = { ...standardTerms(w, talent, other, 1), years: 2 };
    expect(climbRefusal(w, talent, other.id)).toContain('wartet bis');
    expect(submitOffer(w, talent.id, other.id, { ...two, years: 1 }).response.kind).toBe('blocked');
    expect(climbRefusal(j, talent, other.id, 2)).toContain('ein Jahr'); expect(climbRefusal(j, talent, other.id, 1)).toBeNull();
    expect(standardTerms(j, talent, other, 1).years).toBe(1);
    expect(climbRefusal(at(veteran, march), veteran, other.id, 3)).toBeNull();
  });
  it('von oben: sofort, mehrere Jahre, 20 % weniger Gehalt', () => {
    // stark genug, dass der Preis nicht am Mindestgehalt liegt
    const p = make(21, 100), w = at(p, march), ask = marketSalary(w, p);
    expect(climbView(w, p, L2.id)).toBe('up'); expect(climbRefusal(w, p, L2.id, 3)).toBeNull();
    expect(Math.abs(askFrom(w, p, L2.id) - 0.8 * ask)).toBeLessThanOrEqual(500); expect(askFrom(w, p, other.id)).toBe(ask);
    const old = make(30, 100), wo = at(old, march);
    expect(askFrom(wo, old, L2.id)).toBe(marketSalary(wo, old));
    // Der Nachlass ist kein Marktpreis: Der Abschluss zählt mit der vollen Forderung
    expect(dealValue(w, p, L2.id, { salary: askFrom(w, p, L2.id), bonus: { perPoint: 0, playoffs: 0 } as never }) / ask).toBeCloseTo(1, 6);
  });
  it('ein älteres Zweijahresangebot seiner Liga gilt nur noch für ein Jahr', () => {
    const w = at(talent, june), terms = { ...standardTerms(w, talent, other, 1), years: 2 };
    const until = (id: string, p: Player) => sign(at(p, june), { id: 'o', playerId: p.id, clubId: id, terms, forSeason: S + 1, date: march, status: 'open', raises: 0 }).players.find((x) => x.id === p.id)!.nextContract!.untilSeason;
    expect([until(other.id, talent), until(L2.id, talent), until(other.id, veteran)]).toEqual([S + 1, S + 2, S + 2]);
  });
  it('Schalter aus: niemand entwächst seiner Liga, feste Grenze', () => {
    set({ 'TALENTS_ON.CLIMB': false, 'TALENTS_ON.CAP': false });
    expect(outgrows(at(talent, march), talent)).toBe(false); expect(devCapOfClub(w0, L3.id)).toBe(CONFIG.DEV.LEVEL_CAP[3]);
  });
});

describe('Nachschub', () => {
  /** neue Spieler ohne Verein nach dem Saisonwechsel */
  const fresh = (w: World) => { const old = new Set(w.players.map((p) => p.id)); return seasonTransition(w).players.filter((p) => !old.has(p.id) && !p.contract && !p.youth); };
  const avg = (ps: Player[]) => ps.reduce((t, p) => t + toDisplay1(overall(p)), 0) / ps.length;
  /** nach der Saison; jeder Verein der Liga 1 hat genau `n` Ausländer unter Vertrag, niemand ist vereinslos */
  const withImports = (n: number): World => {
    const w = leagueSeason(), count = new Map<string, number>();
    return { ...w, players: w.players.filter((p) => p.contract).map((p) => {
      const c = { ...p, nextContract: null, contract: { ...p.contract!, untilSeason: w.season + 2 } };
      if (levelOfClub(w, c.contract.clubId) !== 1 || p.youth) return c;
      const k = count.get(c.contract.clubId) ?? 0; count.set(c.contract.clubId, k + 1);
      return { ...c, nationalities: k < n ? ['CA'] : ['DE'] };
    }) } as World;
  };
  langsam('starke Ausländer kommen nur für Plätze, die spielen dürfen', () => {
    set({ 'TALENTS_ON.CURVE': false });
    const strong = (n: number) => fresh(withImports(n)).filter((p) => isImportDE(p) && overall(p) >= 122).length;
    const nine = strong(9);
    // nur der Aufsteiger hat noch freie Plätze; fehlen jedem Verein zwei, kommen rund 26 mehr
    expect(nine).toBeLessThanOrEqual(6); expect(strong(7) - nine).toBeGreaterThan(18);
  });
  langsam('Lückenfüller liegen unter dem Ligaschnitt', () => {
    // bei jedem Dritten läuft der Vertrag aus, und er ist zu schwach, um eine Lücke zu füllen
    const full = withImports(9), weak = (p: Player): Player => ({ ...p, skater: Object.fromEntries(Object.keys(p.skater).map((k) => [k, 30])) as typeof p.skater, goalie: p.goalie ? Object.fromEntries(Object.keys(p.goalie).map((k) => [k, 30])) as typeof p.goalie : p.goalie, contract: { ...p.contract!, untilSeason: full.season } });
    const w = { ...full, players: full.players.map((p, i) => (i % 3 || p.youth ? p : weak(p))) }, run = (on: boolean) => { set({ 'TALENTS_ON.FILLERS': on, 'TALENTS_ON.CURVE': false }); const x = fresh(w).filter((p) => !isImportDE(p)); undo(); return x; };
    const now = run(true), before = run(false);
    expect(now.length).toBeGreaterThan(50); expect(avg(now)).toBeLessThan(avg(before) - 1);
  });
  it('Liga 3 übernimmt nach Wert, nicht erst ab Potenzial 11', () => {
    const kept = (on: boolean) => { set({ 'TALENTS_ON.KEEP': on }); const old = new Set(w0.players.map((p) => p.id)); const x = youthYear(w0, S + 1).players.filter((p) => { const c = p.nextContract ?? p.contract; return !old.has(p.id) && c && levelOfClub(w0, c.clubId) === 3; }); undo(); return x; };
    const now = kept(true), before = kept(false);
    expect(now.length).toBeGreaterThan(before.length); expect(now.some((p) => p.hidden.potential < 110)).toBe(true); expect(now.every((p) => seasonAge(p, S + 1) <= 18)).toBe(true);
  });
});
