/** K-22 Jugendspieler statt Zuteilungen (A-99, A-100) und Geldplan nach dem endgültigen Saisonziel (A-101). Sollwerte von Hand */
import { describe, expect, it } from 'vitest';
import type { Club, Player, World } from '@ehm/schema';
import { CONFIG, PROBE, applyYouthPlans, clubOf, posGroup, marketDay, planRound, plansToGoal, replaceYouth, runCommand, sign, signedFor, slotCost, squadOf, standardTerms, tempUp, youthFillStrength, youthPlayers } from '@ehm/core';
import { seasonTransition } from '@ehm/data';
import { aiSeason, human60, summer } from '../fixtures.ts';

/** Welt im Dezember, Wechselschluss 15. Januar */
const w0: World = { ...human60(), date: '2026-12-06' }, ai = w0.clubs.filter((c) => c.matchplan && c.controller.type === 'ai'), id = ai[0].id, me = w0.clubs.find((c) => c.controller.type === 'human')!.id;
const editClub = (w: World, cid: string, f: (c: Club) => Club): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === cid ? f(c) : c)) });
/** Stürmer der Stärke `q` (Anzeige): alle Werte gleich */
const at = (p: Player, q: number, stars = 1): Player => ({ ...p, skater: Object.fromEntries(Object.keys(p.skater).map((k) => [k, q * 10])) as Player['skater'], hidden: { ...p.hidden, potential: stars === 5 ? 200 : 10 } });
const model = squadOf(w0, id).find((p) => p.position === 'C' && !p.loan && !p.nextContract)!;
const kid = (cid: string, name: string, q: number, o: { stars?: number; first?: number; own?: boolean; age?: number } = {}): Player => ({
  ...at(model, q, o.stars), id: name, youthClub: o.own ? cid : null, birthDate: `${w0.season - (o.age ?? 19)}-03-01`,
  contract: { ...model.contract!, clubId: cid, untilSeason: w0.season + 1, fromSeason: w0.season, youth: o.first ?? w0.season },
} as Player);
const add = (w: World, ...ps: Player[]): World => ({ ...w, players: [...w.players, ...ps] });
/** Ein Vereinsloser der Stärke `q` unterschreibt sofort bei `cid` */
function signs(w: World, cid: string, name: string, q: number): World {
  const p = { ...at(model, q), id: name, contract: null, nextContract: null, youthClub: null } as Player, x = add(w, p);
  const o = { id: `o-${name}`, playerId: name, clubId: cid, terms: { ...standardTerms(x, p, clubOf(x, cid)!, 1), years: 1 }, forSeason: x.season, date: x.date, status: 'open' as const, raises: 0 };
  return sign({ ...x, market: { ...x.market, offers: [...x.market.offers, o] } }, o);
}
const has = (w: World, pid: string) => w.players.find((p) => p.id === pid);

describe('Stärke der Jugendspieler (A-99)', () => {
  const w = editClub(w0, id, (c) => ({ ...c, academy: { ...c.academy, strength: { ...c.academy.strength, u20: { off: 82, def: 78, g: 75 } } } })), club = clubOf(w, id)!;
  const fill = (goalie: boolean, squad: Player[]) => youthFillStrength(w, club, goalie, squad, w.date);
  it('folgt der eigenen U20 und fällt je Rang; eigene junge Förderspieler belegen die ersten Ränge', () => {
    expect(fill(false, [])).toBeCloseTo(96, 5);
    expect(fill(false, [kid(id, 'a', 8), kid(id, 'b', 8)])).toBeCloseTo(87, 5);
    // 21 Jahre alt oder gewöhnlicher Vertrag: zählt nicht
    expect(fill(false, [{ ...kid(id, 'a', 8), birthDate: `${w0.season - 21}-01-01` }, { ...model, birthDate: `${w0.season - 19}-01-01` }])).toBeCloseTo(96, 5);
    expect(fill(false, Array.from({ length: 30 }, (_, i) => kid(id, `k${i}`, 8)))).toBeCloseTo(65, 5);
  });
  it('Torhüter zählen für sich, der zweite ist einen Punkt schwächer', () => {
    expect(fill(true, [kid(id, 'a', 8)])).toBeCloseTo(75, 5);
    expect(fill(true, [{ ...kid(id, 'g', 8), position: 'G' }])).toBeCloseTo(65, 5);
  });
});

describe('Am 1. August kommen nur Jugendspieler (A-100)', () => {
  it('keine Zuteilung vom Markt; Lückenfüller mit Fördervertrag über zwei Saisons; alle Kader spielfähig', () => {
    const w = aiSeason();
    PROBE.on = true; PROBE.log = [];
    let next: World, assigned: number;
    try { next = seasonTransition(w); assigned = PROBE.log.filter((e) => e.kind === 'assign').length; } finally { PROBE.on = false; PROBE.log = []; }
    expect(assigned).toBe(0);
    const known = new Set(w.players.map((p) => p.id));
    const fillers = next.players.filter((p) => !known.has(p.id) && p.contract?.youth === next.season && !p.youthClub);
    expect(fillers.length).toBeGreaterThan(0);
    for (const p of fillers) expect([p.contract!.salary, p.contract!.fromSeason, p.contract!.untilSeason]).toEqual([CONFIG.YOUTH.SALARY, next.season, next.season + 1]);
    for (const c of next.clubs.filter((x) => x.matchplan)) {
      const n = { F: 0, D: 0, G: 0 }; for (const p of squadOf(next, c.id)) n[posGroup(p.position)]++;
      expect([n.F >= 13, n.D >= 8, n.G >= 2], c.id).toEqual([true, true, true]);
    }
  });
});

describe('Jugendspieler im ersten Vertragsjahr ersetzen (A-100)', () => {
  it('erst mit einem stärkeren Neuzugang, je Neuzugang einer; der Ersetzte verlässt das Spiel ohne Abfindung', () => {
    const base = add(w0, kid(me, 'jung', 7), kid(me, 'jung2', 7.2));
    expect(replaceYouth(base, me, 'jung').error).toMatch(/stärkeren Spieler/);
    expect(replaceYouth(signs(base, me, 'neu', 6), me, 'jung').error).toMatch(/stärkeren Spieler/);
    const w = signs(base, me, 'neu', 9), { world: x, error } = replaceYouth(w, me, 'jung');
    expect(error).toBeUndefined();
    expect(has(x, 'jung')).toBeUndefined();
    expect(clubOf(x, me)!.finances).toEqual(clubOf(w, me)!.finances);
    expect(replaceYouth(x, me, 'jung2').error).toMatch(/stärkeren Spieler/);
  });
  it('am Markt bleibt, wer mindestens 8,5 stark ist oder fünf Sterne hat – eins genügt', () => {
    const gone = (q: number, stars: number) => { const x = replaceYouth(signs(add(w0, kid(me, 'jung', q, { stars })), me, 'neu', 11), me, 'jung').world, p = has(x, 'jung'); return p ? (p.contract ? 'im Verein' : 'am Markt') : 'weg'; };
    expect([gone(8.4, 1), gone(8.5, 1), gone(7, 5), gone(9, 5)]).toEqual(['weg', 'am Markt', 'am Markt', 'am Markt']);
  });
  describe('Eigener Nachwuchs geht zurück in die U20 (B-67)', () => {
    const swap = (o: Parameters<typeof kid>[3], q = 7) => replaceYouth(signs(add(w0, kid(me, 'jung', q, { own: true, ...o })), me, 'neu', 11), me, 'jung').world;
    it('ohne Vertrag, im Team nach Alter und dort wieder nutzbar; der Neuzugang hat sein Recht verbraucht', () => {
      const x = swap({}), p = has(x, 'jung')!;
      expect([p.contract, p.youthClub, p.youth!.team, p.youth!.boarding, p.youth!.keep]).toEqual([null, me, 'u20', false, null]);
      expect(youthPlayers(x, me, 'u20').map((y) => y.id)).toContain('jung');
      expect(squadOf(x, me).some((y) => y.id === 'jung')).toBe(false);
      expect(has(tempUp(x, 'jung').world, 'jung')!.contract?.clubId).toBe(me);
      expect(has(x, 'neu')!.contract!.frees).toBeUndefined();
      expect(x.market.news.some((n) => /geht zurück in die U20/.test(n.text))).toBe(true);
      expect(has(swap({ age: 16 }), 'jung')!.youth!.team).toBe('u17');
    });
    it('auch die besten: ab Stärke 8,5 oder mit fünf Sternen gehen sie nicht auf den Markt', () => {
      expect([has(swap({}, 9), 'jung')!.youth?.team, has(swap({ stars: 5 }), 'jung')!.youth?.team]).toEqual(['u20', 'u20']);
    });
    it('mit 20 zu alt: wie bisher weg oder am Markt; ebenso ein Talent aus einem anderen Verein', () => {
      expect(has(swap({ age: 20 }), 'jung')).toBeUndefined();
      expect([has(swap({ age: 20 }, 9), 'jung')!.youth, has(swap({ age: 20 }, 9), 'jung')!.contract]).toEqual([null, null]);
      const other = add(w0, { ...kid(me, 'jung', 7), youthClub: id });
      expect(has(replaceYouth(signs(other, me, 'neu', 9), me, 'jung').world, 'jung')).toBeUndefined();
    });
    it('zum nächsten Saisonwechsel plant der Verein ihn wie jeden anderen Jugendspieler', () => {
      const x = swap({ age: 18 }, 9), y = applyYouthPlans(x, w0.season + 1, `${w0.season + 1}-08-10`);
      expect([has(y, 'jung')!.youth?.team, has(y, 'jung')!.youthClub]).toEqual(['u20', me]);
    });
  });
  it('nicht ab dem zweiten Vertragsjahr und nicht für fremde Spieler; der Manager ersetzt über einen Befehl', () => {
    const old = signs(add(w0, kid(me, 'jung', 7, { first: w0.season - 1 })), me, 'neu', 9);
    expect(replaceYouth(old, me, 'jung').error).toMatch(/ersten Jahr/);
    const w = signs(add(w0, kid(me, 'jung', 7)), me, 'neu', 9);
    expect(replaceYouth(w, id, 'jung').error).toBeTruthy();
    expect(has(runCommand(w, me, 'replaceYouth', 'jung').world, 'jung')).toBeUndefined();
  });
  it('die KI ersetzt Lückenfüller von selbst, bewusst übernommene Talente und Vereine des Managers bleiben unberührt', () => {
    const run = (cid: string, own = false) => { const w = signs(add(w0, kid(cid, 'jung', 6, { own })), cid, 'neu', 10); return has(marketDay({ ...w, date: '2026-12-07' }, '2026-12-06'), 'jung'); };
    expect(run(id)).toBeUndefined();
    expect(run(id, true)).toBeDefined();
    expect(run(me)).toBeDefined();
  });
  it('der Platz eines Lückenfüllers ist für den Kaderplan offen, solange der Markt offen ist', () => {
    const w = add(w0, kid(id, 'jung', 7), kid(id, 'talent', 7, { own: true })), ids = (x: World) => signedFor(x, id, x.season).map((s) => s.p.id);
    expect([ids(w).includes('jung'), ids(w).includes('talent')]).toEqual([false, true]);
    const closed = { ...w, date: '2027-01-16' };
    expect(ids(closed)).toContain('jung');
  });
});

describe('Platzplan nach dem Restgeld (A-100)', () => {
  /** Vereine mit knappem Geld: nur 4 % über den Verträgen und Angeboten für die neue Saison */
  const tight = (date: string, edit: (c: Club) => Club = (c) => c) => {
    const w = summer('phase2'), next = w.season + 1, out: { open: number; n: number; free: number }[] = [];
    for (const c0 of w.clubs.filter((c) => c.plan?.season === next && c.controller.type === 'ai').slice(0, 12)) {
      const signed = signedFor(w, c0.id, next).reduce((t, x) => t + x.salary, 0), money = Math.round(1.04 * signed);
      const x = { ...editClub(w, c0.id, (c) => edit({ ...c, plan: { ...c.plan!, players: money, oneYear: 0 }, lead: { ...c.lead!, stage: 0 }, finances: { ...c.finances, frozen: false } })), date, market: { ...w.market, offers: [] } };
      const { slots } = clubOf(planRound(x, c0.id, next), c0.id)!.plan!;
      // `n` = geplante Plätze insgesamt: Offen ist ein Platz auch dann nicht mehr, wenn der Verein gerade für ihn bietet. `free` ohne Austauschplätze: Dort steht
      // noch ein Spieler unter Vertrag, der Platz lässt sich nicht streichen
      out.push({ open: slotCost(slots.filter((s) => !s.playerId), 'from'), n: slots.length, free: slots.filter((s) => !s.playerId && !s.out).length });
    }
    return out;
  };
  it('bis Juni bleibt der Plan stehen, ab 1. Juli werden offene Plätze schwächer; ein sparender Verein plant nur bis zur Mindestbesetzung', () => {
    const june = tight('2027-06-20'), july = tight('2027-07-02'), saving = tight('2027-07-02', (c) => ({ ...c, lead: { ...c.lead!, stage: 1 } }));
    const sum = (xs: { open: number }[]) => xs.reduce((t, x) => t + x.open, 0);
    june.forEach((x, i) => expect(july[i].open).toBeLessThanOrEqual(x.open));
    expect(sum(july)).toBeLessThan(0.8 * sum(june));
    // Wer schon alle Plätze mit unterschriebenen Spielern besetzt hat, kann nicht weniger planen
    july.forEach((x, i) => expect(saving[i].n).toBeLessThan(x.free ? x.n : x.n + 1));
    // Mindestbesetzung 23; mehr nur, wo schon mehr Spieler einer Gruppe unterschrieben haben
    expect(saving.filter((x) => x.n === 23 || !x.free).length).toBeGreaterThanOrEqual(9);
    expect(Math.max(...saving.filter((x) => x.free).map((x) => x.n))).toBeLessThanOrEqual(24);
  });
});

describe('Geldplan nach dem endgültigen Saisonziel (A-101)', () => {
  /** Verein plant mit Titel, hat nur `signed` unter Vertrag und bekommt `goal` */
  const setup = (goal: Club['seasonGoal'], free = 5_000_000): { before: World; after: World } => {
    const total = signedFor(w0, id, w0.season).reduce((t, x) => t + x.salary, 0);
    const before = editClub(w0, id, (c) => ({ ...c, seasonGoal: 'title', plan: { ...c.plan!, season: w0.season, goal: 'title', players: total + free, spare: free, oneYear: free } }));
    return { before, after: editClub(before, id, (c) => ({ ...c, seasonGoal: goal })) };
  };
  const run = (x: { before: World; after: World }) => [clubOf(x.after, id)!, clubOf(plansToGoal(x.after, x.before), id)!] as const;
  it('niedrigeres Ziel: weniger Spielerbudget, Freigeld und Gehaltsrahmen, kleinerer Einnahmeplan; gleiches Ziel ändert nichts', () => {
    const [a, b] = run(setup('survival')), less = a.plan!.players - b.plan!.players;
    expect(less).toBeGreaterThan(0);
    expect(a.plan!.spare - b.plan!.spare).toBe(less);
    expect(b.plan!.goal).toBe('survival');
    expect(b.finances.incomePlan).toBeLessThan(a.finances.incomePlan);
    const [c, d] = run(setup('title'));
    expect(d).toEqual(c);
  });
  it('stand das neue Ziel schon am 1. August in den Büchern, bleibt der Einnahmeplan; das Gesparte erhöht den erwarteten Kontostand', () => {
    const { before, after } = setup('survival'), booked = editClub(before, id, (c) => ({ ...c, seasonGoal: 'survival' }));
    const [a, b] = run({ before: booked, after });
    expect(b.finances.incomePlan).toBe(a.finances.incomePlan);
    expect(b.lead!.planEnd).toBeGreaterThan(a.lead!.planEnd);
  });
  it('höheres Ziel (L75): Das zusätzlich erwartete Geld kommt nur als Einjahresgeld ins Spielerbudget, Einnahmeplan und Rahmen ziehen mit', () => {
    const total = signedFor(w0, id, w0.season).reduce((t, x) => t + x.salary, 0);
    const before = editClub(w0, id, (c) => ({ ...c, seasonGoal: 'survival', plan: { ...c.plan!, season: w0.season, goal: 'survival', players: total, spare: 0, oneYear: 0 } }));
    const [a, b] = run({ before, after: editClub(before, id, (c) => ({ ...c, seasonGoal: 'title' })) }), more = b.plan!.players - a.plan!.players;
    expect(more).toBeGreaterThan(0);
    expect([b.plan!.oneYear, b.plan!.spare, b.plan!.goal]).toEqual([more, more, 'title']);
    expect(b.finances.incomePlan).toBeGreaterThan(a.finances.incomePlan);
    expect(b.finances.salaryBudget).toBeGreaterThan(a.finances.salaryBudget);
  });
  it('was vertraglich gebunden ist, bleibt', () => {
    const [a, b] = run(setup('survival', 0));
    expect(b.plan!.players).toBe(a.plan!.players);
  });
  it('gilt nicht für den Verein des Managers', () => {
    const w = editClub(w0, me, (c) => ({ ...c, seasonGoal: 'survival' })), up = editClub(w0, me, (c) => ({ ...c, seasonGoal: 'title' }));
    expect(clubOf(plansToGoal(w, up), me)).toEqual(clubOf(w, me));
  });
});
