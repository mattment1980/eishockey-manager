import { describe, expect, it } from 'vitest';
import type { Player, World } from '@ehm/schema';
import { advanceOffseason, offseasonDay } from '@ehm/data';
import { availability, contractCost, decisionDateFor, endContract, endContractFee, offseasonPhase, planClub, salaryMarketMonth, talentStars } from '@ehm/core';
import { einmal, aiSeason, startWorld, summer } from '../fixtures.ts';
import { langsamIn } from '../langsam.ts';

const langsam = langsamIn(import.meta.url);

const money = (w: World, id: string, balance: number): World => ({ ...w, clubs: w.clubs.map((c) => (c.id === id ? { ...c, finances: { ...c.finances, balance } } : c)) });

describe('K-22 Aufhebungsvertrag zum Saisonende (L25, L26)', () => {
  const w0 = startWorld(2026), club = w0.clubs.find((c) => c.matchplan)!;
  const p = w0.players.find((x) => x.contract?.clubId === club.id && x.contract.untilSeason === w0.season + 2)!;
  const w = money(w0, club.id, 5_000_000), fee = endContractFee(w, p);

  it('Abfindung = 80 % der zwei übrigen Saisons, sofort bezahlt; er bleibt bis zum Saisonende', () => {
    expect(Math.abs(fee - contractCost(p.contract!) * 2 * 0.8)).toBeLessThanOrEqual(500);
    const r = endContract(w, club.id, p.id);
    expect(r.error).toBeUndefined();
    expect(r.world.clubs.find((c) => c.id === club.id)!.finances.balance).toBe(5_000_000 - fee);
    const after = r.world.players.find((x) => x.id === p.id)!;
    expect(after.contract).toMatchObject({ clubId: club.id, untilSeason: w.season });
  });
  it('nach einem Gehaltsverzicht gilt für die Abfindung das volle Gehalt (B-49)', () => {
    const cut = { ...p, contract: { ...p.contract!, salary: p.contract!.salary - 5_000, waiver: { season: w.season, amount: 5_000 } } };
    expect(endContractFee(w, cut)).toBe(fee);
  });
  it('zählt in der nächsten Saison nicht mehr im Kaderplan; der eigene Verein kann ihn nicht neu verpflichten, andere schon', () => {
    const r = endContract(w, club.id, p.id).world, after = r.players.find((x) => x.id === p.id)!;
    const has = (x: World) => planClub(x, club.id, 1, x.season + 1).slots.some((s) => s.playerId === p.id);
    expect(has(w)).toBe(true);
    expect(has(r)).toBe(false);
    const later = { ...r, date: `${r.season + 1}-04-20` };
    expect(availability(later, after, club.id).ok).toBe(false);
    expect(availability(later, after, w.clubs.find((c) => c.matchplan && c.id !== club.id)!.id).ok).toBe(true);
  });
  it('geht nur, wenn das Konto die Abfindung deckt, nur beim eigenen Spieler und nur einmal', () => {
    expect(endContract(money(w, club.id, fee - 1), club.id, p.id).error).toBeTruthy();
    expect(endContract(w, w.clubs.find((c) => c.matchplan && c.id !== club.id)!.id, p.id).error).toBeTruthy();
    expect(endContract(endContract(w, club.id, p.id).world, club.id, p.id).error).toBeTruthy();
  });
});

describe('K-22 KI tauscht Spieler aus: erst Zusage, dann Aufhebung (L30)', () => {
  const base = aiSeason();
  // Tag für Tag durch die Sommerpause; `extra` = zusätzliches Geld für alle Vereine
  const run = (extra: number) => {
    let w: World = { ...base, clubs: base.clubs.map((c) => (c.matchplan ? { ...c, finances: { ...c.finances, balance: c.finances.balance + extra } } : c)) };
    const ended: { id: string; club: string; replaced: boolean; balance: number }[] = [];
    let planned = 0;
    while (w.season === base.season) {
      const before = w, until = new Map(w.players.map((p) => [p.id, p.contract?.untilSeason ?? 0])), had = new Map(w.players.map((p) => [p.id, p.nextContract?.clubId]));
      w = offseasonDay(w);
      if (w.season !== base.season) break;
      planned = Math.max(planned, w.clubs.reduce((t, c) => t + (c.plan?.swaps.length ?? 0), 0));
      for (const p of w.players) {
        if (!p.contract || p.contract.untilSeason !== w.season || until.get(p.id)! <= before.season) continue;
        const club = p.contract.clubId;
        ended.push({ id: p.id, club, replaced: w.players.some((x) => x.nextContract?.clubId === club && had.get(x.id) !== club), balance: w.clubs.find((c) => c.id === club)!.finances.balance });
      }
    }
    while (offseasonPhase(w) !== null) w = advanceOffseason(w);
    return { w, ended, planned };
  };
  const rich = einmal(() => run(6_000_000)), poor = einmal(() => run(-6_000_000));
  langsam('nur mit Geld über der Reserve: arme Vereine planen keinen Austausch', () => {
    expect(poor().planned).toBe(0);
    expect(poor().ended).toHaveLength(0);
    expect(rich().ended.length).toBeGreaterThan(0);
  });
  langsam('aufgehoben wird erst an dem Tag, an dem ein Neuer zusagt; das Konto deckt die Abfindung', () => {
    for (const e of rich().ended) { expect(e.replaced).toBe(true); expect(e.balance).toBeGreaterThanOrEqual(0); }
  });
  langsam('niemand kehrt nach der Aufhebung zum selben Verein zurück, auch nicht nach dem Saisonwechsel', () => {
    for (const e of rich().ended) expect(rich().w.players.find((x) => x.id === e.id)?.contract?.clubId).not.toBe(e.club);
  });
});

describe('K-22 Talente ohne Vertrag (L27)', () => {
  it('hören zum 1. September auf, 5-Sterne-Talente, Ältere und Spieler mit Vertrag bleiben', () => {
    const w0 = startWorld(2026), season = w0.season;
    const pool = w0.players.filter((p) => !p.contract && !p.youth && p.nationalities[0] === 'DE').slice(0, 3);
    const signed = w0.players.find((p) => p.contract && !p.youth)!;
    const make = (p: Player, age: number, potential: number): Player => ({ ...p, birthDate: `${season - age}-03-01`, hidden: { ...p.hidden, potential } });
    const [a, b, c] = [make(pool[0], 17, 100), make(pool[1], 17, 135), make(pool[2], 24, 100)];
    const s = make(signed, 17, 100);
    const swap = new Map([a, b, c, s].map((p) => [p.id, p]));
    const at = (date: string, month: string): World => ({ ...w0, date, players: w0.players.map((p) => swap.get(p.id) ?? p), market: { ...w0.market, priceMonth: month } });
    const ids = (w: World) => new Set(w.players.map((p) => p.id));
    const sept = ids(salaryMarketMonth(at(`${season}-09-01`, `${season}-08`)));
    expect(talentStars(135)).toBe(5);
    expect([sept.has(a.id), sept.has(b.id), sept.has(c.id), sept.has(s.id)]).toEqual([false, true, true, true]);
    expect(ids(salaryMarketMonth(at(`${season}-08-01`, `${season}-07`))).has(a.id)).toBe(true);
    // auch später verlässt das große Talent den Markt nicht am Boden seiner Forderung
    const w1 = at(`${season + 1}-02-01`, `${season + 1}-01`);
    expect(ids(salaryMarketMonth({ ...w1, market: { ...w1.market, asking: { [b.id]: 0.1 } } })).has(b.id)).toBe(true);
  });
});

describe('K-22 Bedenkzeit (L33)', () => {
  it('jeder Spieler entscheidet vor dem Saisonwechsel, an dem offene Angebote verfallen; Topspieler eher früher', () => {
    const w0 = startWorld(2026), club = w0.clubs.find((c) => c.matchplan)!;
    const ps = w0.players.filter((p) => p.contract && !p.youth && p.contract.clubId !== club.id).slice(0, 60);
    for (const date of [`${w0.season}-11-10`, `${w0.season + 1}-05-17`, `${w0.season + 1}-07-10`]) {
      const w: World = { ...w0, date, players: w0.players.map((p) => (p.contract ? { ...p, contract: { ...p.contract, untilSeason: w0.season } } : p)) };
      for (const p of ps) { const d = decisionDateFor(w, w.players.find((x) => x.id === p.id)!); expect(d > date).toBe(true); expect(d <= `${w0.season + 1}-07-25`).toBe(true); }
    }
  });
});

describe('K-22 KI bessert nach, bis der Spieler überzeugt ist (L8, L37)', () => {
  // Montag im Sommer: Ein Verein hat einem Spieler etwas zu wenig geboten, niemand bietet mit
  const base = aiSeason();
  const setup = (cut: number) => {
    let w: World = { ...base, market: { ...base.market, offers: [] } };
    const s = w.season;
    while (!w.clubs.some((c) => c.plan?.season === s + 1 && c.plan.phase === 2)) w = offseasonDay(w);
    const open = w.market.offers.filter((o) => o.status === 'open').map((o) => ({ o, p: w.players.find((x) => x.id === o.playerId)! }))
      .find(({ o }) => w.market.offers.filter((x) => x.playerId === o.playerId && x.status === 'open').length === 1);
    if (!open) return null;
    return { id: open.o.id, player: open.o.playerId, club: open.o.clubId, w: { ...w, market: { ...w.market, offers: w.market.offers.map((x) => (x.id === open.o.id ? { ...x, terms: { ...x.terms, salary: Math.round(x.terms.salary * cut) } } : x)) } } as World };
  };
  langsam('kein Gebot bleibt bis zum Saisonwechsel offen, ohne den Spieler zu überzeugen', () => {
    const x = setup(0.8);
    expect(x).not.toBeNull();
    let w = x!.w;
    for (let i = 0; i < 90 && w.season === base.season && w.market.offers.find((o) => o.id === x!.id)?.status === 'open'; i++) w = offseasonDay(w);
    const after = w.market.offers.find((o) => o.id === x!.id);
    // unterschrieben (auch ohne Nachbessern, wenn es ihn trotz Abzug überzeugt), nachgebessert und noch im Rennen, oder zurückgezogen – aber nie unverändert liegen geblieben
    expect(!after || after.status !== 'open' || after.raises > 0).toBe(true);
  });
  it('höchstens ein kleiner Rest der offenen Gebote überzeugt im Juli noch nicht', () => {
    const w = summer('0710');
    const open = w.market.offers.filter((o) => o.status === 'open');
    const stuck = open.filter((o) => { const from = new Date(o.date).getTime(); return new Date(w.date).getTime() - from > 14 * 864e5 && w.players.find((p) => p.id === o.playerId)?.nextContract == null && o.raises === 0 && w.market.decideBy[o.playerId] < w.date; });
    expect(stuck).toHaveLength(0);
  });
});
