import { describe, expect, it } from 'vitest';
import type { Club, World } from '@ehm/schema';
import { ensureChemistry, ensureStaff } from '@ehm/data';
import { extendStaffContracts, moneyPlan, planClub, wantedStaff } from '@ehm/core';
import { einmal, startWorld } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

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
  const cases = einmal(() => clubIds.flatMap((id) => { const w = tight(id), plan = planClub(w, id, 1, next); return plan.money.staffExtra < full(w, id) - 1 ? [{ id, w, plan }] : []; }));

  langsam('nach dem Saisonwechsel zahlt der Verein genau das Zusatzpersonal, das im Plan steht', () => {
    expect(cases().length).toBeGreaterThan(5);
    let exact = 0;
    for (const { id, w, plan } of cases()) {
      const at = put({ ...w, season: next, date: `${next}-08-01` }, id, (c) => ({ ...c, plan, finances: { ...c.finances, balance: 1e6, history: [{ season: base.season }] as Club['finances']['history'] } }));
      const after = extendStaffContracts(at, next), kept = extra(after, id);
      // Zu teure Co-Trainer und Scouts besetzt er neu (L81): Ihr Gehalt streut um den Plan, die übrigen kosten genau so viel wie geplant
      if (!plan.staffFit) { exact++; expect(Math.abs(kept.reduce((t, s) => t + s.contract!.salary, 0) - plan.money.staffExtra), id).toBeLessThanOrEqual(1); }
      expect(kept.length, id).toBeLessThan(extra(w, id).length);
      // Co-Trainer, Scout und Psychologe bleiben (E1, Variante A)
      for (const role of ['assistantCoach', 'scout', 'psychologist']) expect(extra(ensureStaff(after, true, at.staff), id).some((s) => s.role === role), `${id} ${role}`).toBe(extra(w, id).some((s) => s.role === role));
      // Gestrichene Stellen besetzt der Verein nicht am selben Tag neu
      expect(extra(ensureStaff(after), id).length, id).toBe(kept.length);
    }
    expect(exact).toBeGreaterThan(0);
  });

  langsam('auch der einzige Co-Trainer bleibt, wenn der Verein sparen muss: Gestrichen werden nur Stellen, auf die er ganz verzichten kann', () => {
    let seen = 0;
    for (const { id, w, plan } of cases()) {
      // ohne die zweite Besetzung mit längerem Vertrag
      const one = { ...w, staff: w.staff.filter((s) => !s.id.endsWith('-2')) }, coaches = (x: World) => extra(x, id).filter((s) => s.role === 'assistantCoach').length;
      if (coaches(one) !== 1) continue;
      seen++;
      const at = put({ ...one, season: next, date: `${next}-08-01` }, id, (c) => ({ ...c, plan: { ...plan, staffCut: 1 }, finances: { ...c.finances, balance: 1e6, history: [{ season: base.season }] as Club['finances']['history'] } }));
      const after = ensureStaff(extendStaffContracts(at, next), true, at.staff);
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

  langsam('was gestrichen wird, geht einschließlich Nebenleistungen auf: Der Gehaltsrahmen bleibt gleich', () => {
    for (const { id, w } of cases()) {
      const club = w.clubs.find((c) => c.id === id)!, o = { balance: 0, open: 0, next: true };
      const a = moneyPlan(w, club, 'prePlayoffs', o), b = moneyPlan(w, club, 'prePlayoffs', { ...o, dropStaff: true });
      const frame = (m: typeof a) => m.players * (1 + m.perks) + m.money.staffExtra;
      expect(b.staffCut, id).toBeGreaterThan(0);
      if (a.players > a.oneYear) expect(Math.abs(frame(a) - frame(b)), id).toBeLessThanOrEqual(3);
    }
  });

  describe('Zusatzstellen, die der Saisonwechsel neu besetzt (Matthias 25.12.2026)', () => {
    const GONE = ['sportsDirector', 'manager', 'sponsorManager', 'equipmentManager', 'psychologist'];
    const paid = (w: World, id: string) => extra(w, id).reduce((t, s) => t + s.contract!.salary, 0);
    /** Der Verein hatte diese Stellen und hat sie verloren; `cash` = Kontostand */
    const vacant = (cash: number): World => ({ ...base, staff: base.staff.filter((s) => !s.contract || !GONE.includes(s.role)),
      clubs: base.clubs.map((c) => (c.matchplan ? { ...c, finances: { ...c.finances, balance: cash } } : c)) });
    const past = [{ season: base.season }] as Club['finances']['history'];
    const open = clubIds.filter((id) => base.staff.some((s) => s.contract?.clubId === id && GONE.includes(s.role)));

    langsam('der Plan bezahlt die offenen Stellen; am 1. August kosten sie im Schnitt so viel wie geplant', () => {
      const w = vacant(20e6), plans = new Map(open.map((id) => [id, planClub(w, id, 1, next)]));
      const at = extendStaffContracts({ ...w, season: next, date: `${next}-08-01`, clubs: w.clubs.map((c) => (plans.has(c.id) ? { ...c, plan: plans.get(c.id)!, finances: { ...c.finances, history: past } } : c)) }, next), after = ensureStaff(at);
      const rich = open.filter((id) => !plans.get(id)!.staffCut);
      expect(rich.length).toBeGreaterThan(20);
      for (const id of rich) expect(extra(after, id).filter((s) => GONE.includes(s.role)).map((s) => s.role).sort(), id).toEqual(base.staff.filter((s) => s.contract?.clubId === id && GONE.includes(s.role)).map((s) => s.role).sort());
      const sum = (f: (id: string) => number) => rich.reduce((t, id) => t + f(id), 0), plan = sum((id) => plans.get(id)!.money.staffExtra);
      expect(sum((id) => paid(after, id)) / plan).toBeGreaterThan(0.93);
      expect(sum((id) => paid(after, id)) / plan).toBeLessThan(1.1);
      // ohne die offenen Stellen läge der Plan deutlich darunter
      expect(sum((id) => paid(at, id)) / plan).toBeLessThan(0.85);
    });

    it('mit Konto im Minus plant der Verein ohne sie und stellt niemanden ein', () => {
      const w = vacant(-1000), some = open.slice(0, 12); // knapp im Minus: Das Geld würde für die Stellen reichen
      let checked = 0;
      for (const id of some) {
        const plan = planClub(w, id, 2, next);
        checked++;
        expect(plan.staffCut, id).toBeGreaterThan(0);
        const at = put({ ...w, season: next, date: `${next}-08-01` }, id, (c) => ({ ...c, plan, finances: { ...c.finances, balance: 1e6, history: past } }));
        expect(extra(ensureStaff(at), id).filter((s) => GONE.includes(s.role)), id).toEqual([]);
      }
      expect(checked).toBe(12);
    });

    it('der Manager-Verein hat keine Wunschstellen, jede KI-Stelle steht nur einmal in der Liste', () => {
      const w = vacant(1e6), human = put(w, open[0], (c) => ({ ...c, controller: { type: 'human', name: 'Test' } as Club['controller'] }));
      expect(wantedStaff(w, open[0]).length).toBeGreaterThan(0);
      expect(wantedStaff(human, open[0])).toEqual([]);
      expect(open.flatMap((id) => wantedStaff(base, id))).toEqual([]);
    });
  });

  langsam('beim Manager-Verein rechnet der Plan nie mit gestrichenen Stellen: Dort entscheidet er selbst', () => {
    for (const { id, w } of cases()) expect(planClub(put(w, id, (c) => ({ ...c, controller: { type: 'human', name: 'Test' } as Club['controller'] })), id, 1, next).staffCut, id).toBeUndefined();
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

describe('K-22 Staff passt sich dem Budget an (L81)', () => {
  // Personalbudget 450.000 €: Grundgüte 50. Forderung zum Budget: Cheftrainer 110.000 × 0,5^2,5 = 19.000 €, Physio 7.000 €
  const id = clubIds.find((x) => base.staff.some((s) => s.contract?.clubId === x && s.role === 'physio'))!;
  const ADAPT = ['headCoach', 'doctor', 'physio', 'athleticsCoach', 'assistantCoach', 'scout'];
  const own = (w: World) => w.staff.filter((s) => s.contract?.clubId === id);
  /** Alle Verträge laufen aus, alle Kernrollen sind mit Güte `q` besetzt; der Plan der neuen Saison nennt das Personalbudget `fit` */
  const at = (q: number, fit: number | undefined, until = base.season): World => put({ ...base, season: next, date: `${next}-08-01`,
    staff: base.staff.map((s) => (s.contract?.clubId === id && ADAPT.includes(s.role) ? { ...s, ratings: Object.fromEntries(Object.keys(s.ratings).map((k) => [k, q])) as typeof s.ratings, contract: { ...s.contract, untilSeason: until } } : s)) },
  id, (c) => ({ ...c, plan: { ...c.plan!, season: next, staffFit: fit, money: { ...c.plan!.money, staffExtra: 100_000 } }, finances: { ...c.finances, balance: 1e6, history: [{ season: base.season }] as Club['finances']['history'] } }));
  const summerOf = (w: World) => ensureStaff(extendStaffContracts(w, next), true, w.staff);

  it('zu teure auslaufende Kernrollen werden ersetzt, jede Stelle ist wieder besetzt und deutlich billiger', () => {
    const w = at(100, 450_000), after = summerOf(w), was = own(w).filter((s) => ADAPT.includes(s.role)), now = own(after).filter((s) => ADAPT.includes(s.role));
    expect(now.map((s) => s.role).sort()).toEqual([...new Set(was.map((s) => s.role))].sort());
    expect(now.some((s) => was.some((x) => x.id === s.id))).toBe(false);
    // Bei Güte 100 kosten die sechs Rollen 360.000 €, bei Güte 50 rund 64.000 €
    expect(was.length).toBe(6);
    expect(now.reduce((t, s) => t + s.contract!.salary, 0)).toBeLessThan(130_000);
    // Torwarttrainer hatte der Verein nicht: Der Umbau schafft keine neuen Stellen
    expect(own(after).some((s) => s.role === 'goalieCoach')).toBe(own(w).some((s) => s.role === 'goalieCoach'));
  });
  it('passt die Forderung, läuft der Vertrag noch oder nennt der Plan nichts, bleiben alle', () => {
    for (const w of [at(45, 450_000), at(100, 450_000, next), at(100, undefined)]) expect(own(summerOf(w)).filter((s) => ADAPT.includes(s.role)).map((s) => s.id).sort()).toEqual(own(w).filter((s) => ADAPT.includes(s.role)).map((s) => s.id).sort());
  });
  it('beim Manager entscheidet er selbst', () => {
    const w = put(at(100, 450_000), id, (c) => ({ ...c, controller: { type: 'human', name: 'Test' } as Club['controller'] }));
    expect(own(extendStaffContracts(w, next)).filter((s) => ADAPT.includes(s.role)).length).toBe(6);
  });
  langsam('der Plan ersetzt erst, wenn das Geld für das Ziel nicht reicht, und rechnet dann mit billigerem Staff', () => {
    const plans = clubIds.map((x) => { const w = put(tight(x), x, (c) => ({ ...c, finances: { ...c.finances, balance: 0, ledger: [] } })), all = { ...w, staff: w.staff.map((s) => (s.contract?.clubId === x && ADAPT.includes(s.role) ? { ...s, contract: { ...s.contract, untilSeason: base.season } } : s)) }; return { x, w: all, plan: planClub(all, x, 2, next) }; });
    const fit = plans.filter((p) => p.plan.staffFit);
    expect(fit.length).toBeGreaterThan(3);
    for (const { x, w, plan } of fit) { const m = moneyPlan(w, w.clubs.find((c) => c.id === x)!, plan.goal, { balance: 0, open: 0, next: true, dropStaff: true, backer: plan.money.backer }); expect(plan.money.staffCore + plan.money.staffExtra, x).toBeLessThan(m.money.staffCore + m.money.staffExtra); }
  });
});
