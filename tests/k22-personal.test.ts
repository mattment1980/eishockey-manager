import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { ensureChemistry, ensureStaff } from '@ehm/data';
import { extendStaffContracts, moneyPlan, planClub } from '@ehm/core';
import { startWorld } from './fixtures.ts';

const base = startWorld(2026), next = base.season + 1;
const CORE = ['headCoach', 'goalieCoach', 'doctor', 'physio', 'athleticsCoach', 'youthCoach'];
const extra = (w: World, id: string) => w.staff.filter((s) => s.contract?.clubId === id && !CORE.includes(s.role));
const clubIds = base.clubs.filter((c) => c.matchplan && c.controller.type === 'ai').map((c) => c.id);
const put = (w: World, id: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? f(c) : c)) });

/** Alle Zusatzverträge laufen aus, die Spielergehälter sind so hoch, dass der Verein sparen muss; je Verein eine zweite Besetzung mit längerem Vertrag */
function tight(id: string): World {
  const own = extra(base, id), long = own.find((s) => s.role === 'assistantCoach') ?? own[0];
  return { ...base,
    staff: [...base.staff.map((s) => (own.includes(s) ? { ...s, contract: { ...s.contract!, untilSeason: base.season } } : s)),
      ...(long ? [{ ...long, id: `${long.id}-2`, contract: { ...long.contract!, salary: long.contract!.salary + 5000, untilSeason: next + 1 } }] : [])],
    players: base.players.map((p) => (p.contract?.clubId === id ? { ...p, contract: { ...p.contract, salary: Math.round(p.contract.salary * 1.6), untilSeason: next } } : p)) };
}

describe('K-22 Personal: Plan und Saisonwechsel streichen dieselben Stellen (L69, Prüfbericht 4, Fund 3)', () => {
  // Vereine, deren Plan weniger Zusatzpersonal bezahlt, als es kostet, alle zu verlängern
  const full = (w: World, id: string) => moneyPlan(w, w.clubs.find((c) => c.id === id)!, 'prePlayoffs', { balance: 0, open: 0, next: true }).money.staffExtra;
  const cases = clubIds.flatMap((id) => { const w = tight(id), plan = planClub(w, id, 1, next); return plan.money.staffExtra < full(w, id) - 1 ? [{ id, w, plan }] : []; });

  it('nach dem Saisonwechsel zahlt der Verein genau das Zusatzpersonal, das im Plan steht', () => {
    expect(cases.length).toBeGreaterThan(5);
    for (const { id, w, plan } of cases) {
      const at = put({ ...w, season: next, date: `${next}-08-01` }, id, (c) => ({ ...c, plan, finances: { ...c.finances, balance: 1e6, history: [{ season: base.season }] as Club['finances']['history'] } }));
      const after = extendStaffContracts(at, next), kept = extra(after, id);
      expect(Math.abs(kept.reduce((t, s) => t + s.contract!.salary, 0) - plan.money.staffExtra), id).toBeLessThanOrEqual(1);
      expect(kept.length, id).toBeLessThan(extra(w, id).length);
      // Co-Trainer, Scout und Psychologe bleiben (E1, Variante A)
      for (const role of ['assistantCoach', 'scout', 'psychologist']) expect(kept.some((s) => s.role === role), `${id} ${role}`).toBe(extra(w, id).some((s) => s.role === role));
      // Gestrichene Stellen besetzt der Verein nicht am selben Tag neu
      expect(extra(ensureStaff(after), id).length, id).toBe(kept.length);
    }
  });

  it('auch der einzige Co-Trainer bleibt, wenn der Verein sparen muss: Gestrichen werden nur Stellen, auf die er ganz verzichten kann', () => {
    let seen = 0;
    for (const { id, w, plan } of cases) {
      // ohne die zweite Besetzung mit längerem Vertrag
      const one = { ...w, staff: w.staff.filter((s) => !s.id.endsWith('-2')) }, coaches = (x: World) => extra(x, id).filter((s) => s.role === 'assistantCoach').length;
      if (coaches(one) !== 1) continue;
      seen++;
      const at = put({ ...one, season: next, date: `${next}-08-01` }, id, (c) => ({ ...c, plan: { ...plan, staffCut: 1 }, finances: { ...c.finances, balance: 1e6 } }));
      const after = extendStaffContracts(at, next);
      expect(coaches(after), id).toBe(1);
      expect(extra(after, id).filter((s) => ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager'].includes(s.role)), id).toEqual([]);
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('ohne Sparbedarf verlängert der Verein alle', () => {
    const id = clubIds.find((x) => extra(base, x).length > 1)!;
    const at = put({ ...tight(id), season: next }, id, (c) => { const plan = planClub(base, id, 1, next); expect(plan.staffCut).toBeUndefined(); return { ...c, plan, finances: { ...c.finances, balance: 1e6 } }; });
    expect(extra(extendStaffContracts(at, next), id).length).toBe(extra(at, id).length);
  });

  it('was gestrichen wird, geht einschließlich Nebenleistungen auf: Der Gehaltsrahmen bleibt gleich', () => {
    for (const { id, w } of cases) {
      const club = w.clubs.find((c) => c.id === id)!, o = { balance: 0, open: 0, next: true };
      const a = moneyPlan(w, club, 'prePlayoffs', o), b = moneyPlan(w, club, 'prePlayoffs', { ...o, dropStaff: true });
      const frame = (m: typeof a) => m.players * (1 + m.perks) + m.money.staffExtra;
      expect(b.staffCut, id).toBeGreaterThan(0);
      if (a.players > a.oneYear) expect(Math.abs(frame(a) - frame(b)), id).toBeLessThanOrEqual(3);
    }
  });

  it('beim Manager-Verein rechnet der Plan nie mit gestrichenen Stellen: Dort entscheidet er selbst', () => {
    for (const { id, w } of cases) expect(planClub(put(w, id, (c) => ({ ...c, controller: { type: 'human', name: 'Test' } as Club['controller'] })), id, 1, next).staffCut, id).toBeUndefined();
  });

  it('Laden eines Spielstands besetzt keine Zusatzstelle neu, auch wenn der Vermerk mit dem Oktoberplan weg ist (B-47)', () => {
    // Personal im August gestrichen, im Oktober steht der Plan der nächsten Saison: Geld ist wieder da, kein Vermerk
    const gone = ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager', 'psychologist'];
    const had = base.staff.filter((s) => s.contract && gone.includes(s.role)).length;
    const october: World = { ...base, date: `${base.season}-10-15`, staff: base.staff.map((s) => (gone.includes(s.role) ? { ...s, contract: null } : s)),
      clubs: base.clubs.map((c) => (c.plan ? { ...c, finances: { ...c.finances, balance: 5e6, history: [{ season: base.season - 1 }] as Club['finances']['history'] }, plan: { ...c.plan, staffCut: undefined, money: { ...c.plan.money, staffExtra: 100_000 } } } : c)) };
    const hired = (w: World) => w.staff.filter((s) => s.contract && gone.includes(s.role)).length;
    expect(had).toBeGreaterThan(50);
    expect(hired(ensureChemistry(october))).toBe(0);
    // Im Sommer dürfen dieselben Vereine die Stellen wieder besetzen
    expect(hired(ensureStaff(october))).toBeGreaterThan(50);
  });
});
