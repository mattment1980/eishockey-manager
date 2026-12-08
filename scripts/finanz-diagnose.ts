/**
 * Finanz-Diagnose (Matthias 07.12.2026: „gründliche Analyse der Problemfälle, keine Lücken“): spielt eine Welt und schreibt je Verein und
 * Saison alles, was für Plan gegen Ist, Absturz ins Minus, Sanierung und Insolvenz nötig ist.
 * Aufruf: npx tsx scripts/finanz-diagnose.ts <startwert> [saisons=12] → diag-<startwert>.json
 */
import { writeFileSync } from 'node:fs';
import { LAB } from '@ehm/data';
import { quickPlayer } from '@ehm/sim';
import {
  levelOfClub, payrollOf, seasonCalc, defaultAssumptions, revenueOf, finalPlaceOf, cityClassOf, toDisplay1, overall, teamStrength,
  reserveOf, restructureStatus, INCOME, EXPENSE,
  marketValue, expectedIncome, pricesOf, refPrices, seatsOf, fanBaseChange, activeDeals, baseDemand, fanLoyalty, policyOf,
} from '@ehm/core';
import type { World } from '@ehm/schema';
import { loadCalibration } from './simlab-lib.ts';

const seed = Number(process.argv[2] ?? 2026);
const seasons = Number(process.argv[3] ?? 12);
type Row = Record<string, unknown>;
const rows = new Map<string, Row>();
const key = (id: string, s: number) => `${id}:${s}`;
const events: { season: number; text: string }[] = [];
const monthly: Record<string, { m: string; bal: number; frozen: boolean }[]> = {};
let lastMonth = '';
let seenNews = new Set<string>();

const sumItems = (items: Record<string, number>, cats: string[]) => cats.reduce((t, k) => t + (items[k] ?? 0), 0);

LAB.simulateLab(seed, seasons, (_r, d, s) => console.log(`Welt ${seed}: Saison ${d}/${seasons} (${s} s)`), {
  play: quickPlayer(loadCalibration() as never),
  onSeasonStart: (w: World, season: number) => {
    const byId = new Map(w.players.map((p) => [p.id, p]));
    const str = new Map<string, number>();
    for (const c of w.clubs) if (c.matchplan) str.set(c.id, teamStrength(c.matchplan, byId));
    for (const c of w.clubs) {
      if (!c.matchplan) continue;
      const lv = levelOfClub(w, c.id);
      const same = w.clubs.filter((x) => x.matchplan && x.leagueId === c.leagueId).map((x) => x.id).sort((a, b) => (str.get(b) ?? 0) - (str.get(a) ?? 0));
      const calc = seasonCalc(w, c.id, defaultAssumptions(c), 'season');
      const pay = payrollOf(w, c.id);
      rows.set(key(c.id, season), {
        id: c.id, name: c.name, season, lv, league: c.leagueId, profile: c.profile, city: cityClassOf(c), fanBase: c.fanBase, cap: c.arena.capacity,
        own: c.venue?.ownership ?? null, bal0: c.finances.balance, carry: c.finances.carry, budget: c.finances.budget, frame: c.finances.salaryBudget,
        incomePlan: c.finances.incomePlan, revenuePrev: revenueOf(c), reserve: reserveOf(c), goal: c.seasonGoal,
        strRank: same.indexOf(c.id) + 1, strOf: same.length, str: Math.round((str.get(c.id) ?? 0) * 100) / 100,
        pay0: pay.players + pay.perks + pay.staff, roster0: w.players.filter((p) => p.contract?.clubId === c.id).length,
        plan: calc.lines, planInc: calc.income, planExp: calc.expense, planRes: calc.result,
        restr0: c.finances.restructuring ? { ...c.finances.restructuring } : null,
        // P-08 Treiber (Analyse 07.12.2026): Marktwert-Faktoren, Sponsorenverträge, Einnahmenplan je Posten, Investitionen, Halle
        mv: (() => { const m = marketValue(w, c); return { total: m.total, league: m.league, location: m.location, type: m.type, fans: m.fans, success: m.success, image: m.image, work: m.work }; })(),
        deals: activeDeals(c, w.season).map((d) => ({ slot: d.slot, base: d.base, bonus: d.bonuses.reduce((t, b) => t + b.amount, 0), loyalty: d.loyalty, since: d.since ?? null, until: d.untilSeason, type: d.type })),
        expInc: expectedIncome(w, c, c.seasonGoal),
        inv: c.investments ?? null, office: c.business?.office ?? null, policySalary: policyOf(c).salary ?? 1,
        comfort: c.venue?.comfort ?? null, fac: c.venue?.facilities ?? null, loyalty: Math.round(fanLoyalty(c) * 10) / 10,
        planUplift: c.stadium.planUplift, planDemand: c.stadium.planDemand, prices0: pricesOf(c), ref0: refPrices(c, c.leagueId ? (w.leagues.find((l) => l.id === c.leagueId)?.level) : undefined), seats0: seatsOf(c),
        demand0: Math.round(baseDemand(w, c)), moodFans0: c.mood.fans, moodSpon0: c.mood.sponsors,
        avgStr: (() => { const r = w.players.filter((p) => p.contract?.clubId === c.id); return r.length ? Math.round(r.reduce((t, p) => t + toDisplay1(overall(p)), 0) / r.length * 100) / 100 : null; })(),
      });
    }
    seenNews = new Set(w.market.news.map((n) => n.date + n.text));
  },
  beforeSummer: (w: World, season: number) => {
    for (const c of w.clubs) {
      const r = rows.get(key(c.id, season));
      if (!r) continue;
      const pay = payrollOf(w, c.id);
      const games = c.stadium.games.filter((g) => !g.playoffs);
      Object.assign(r, {
        balEnd: c.finances.balance, place: finalPlaceOf(w, c.id), frozenEnd: c.finances.frozen, rescue: c.finances.rescue?.season === season,
        waivers: w.players.filter((p) => p.contract?.clubId === c.id && p.contract.waiver?.season === season).length,
        waiverSum: w.players.filter((p) => p.contract?.clubId === c.id && p.contract.waiver?.season === season).reduce((t, p) => t + p.contract!.waiver!.amount, 0),
        payEnd: pay.players + pay.perks + pay.staff, rosterEnd: w.players.filter((p) => p.contract?.clubId === c.id).length,
        fill: games.length ? games.reduce((t, g) => t + (g.attendance.standing + g.attendance.seated + g.attendance.business), 0) / games.length / c.arena.capacity : null,
        pricesEnd: pricesOf(c), homeGames: games.length,
        fanBaseEnd: c.fanBase, fbChange: (() => { const f = fanBaseChange(w, c); return { delta: f.delta, drift: f.drift, parts: Object.fromEntries((f.parts ?? []).map(([k, v]) => [k, Math.round(v * 100) / 100])) }; })(),
        want: games.length ? games.reduce((t, g) => t + (g.demand.standing + g.demand.seated + g.demand.business), 0) / games.length / c.arena.capacity : null,
        tickAvg: games.length ? games.reduce((t, g) => t + (g.attendance.standing + g.attendance.seated + g.attendance.business), 0) / games.length : null,
        business: c.business ? { office: c.business.office, media: c.business.media, travel: c.business.travel } : null,
      });
    }
    // Monatsverlauf ist im Buch: Kontostand je Monat rekonstruieren
    for (const c of w.clubs) {
      const r = rows.get(key(c.id, season));
      if (!r) continue;
      const months = c.finances.ledger.map((m) => ({ m: m.month, sum: Object.values(m.items).reduce((t, v) => t + v, 0) }));
      let bal = (r.bal0 as number);
      r.monthBal = months.map((x) => { bal += x.sum; return { m: x.m, bal: Math.round(bal) }; });
    }
    return w;
  },
  onSeasonClosed: (w: World, season: number) => {
    for (const n of w.market.news) if (!seenNews.has(n.date + n.text) && /^(Insolvenz|Zwangsabstieg|Sanierungsfall)/.test(n.text)) events.push({ season, text: n.text });
    for (const c of w.clubs) {
      const r = rows.get(key(c.id, season));
      if (!r) continue;
      const h = c.finances.history.find((x) => x.season === season);
      const items = h?.items ?? {};
      Object.assign(r, {
        actual: items, actInc: sumItems(items, INCOME), actExp: sumItems(items, EXPENSE), actRes: sumItems(items, INCOME) + sumItems(items, EXPENSE),
        balClose: h?.balance ?? null, lvNext: c.matchplan ? levelOfClub(w, c.id) : 0,
        restrNext: c.finances.restructuring ? { ...c.finances.restructuring, ...(restructureStatus(w, c.id) ?? {}) } : null,
      });
    }
  },
});
void lastMonth; void monthly;
writeFileSync(`diag-${seed}.json`, JSON.stringify({ seed, rows: [...rows.values()], events }));
console.log(`fertig → diag-${seed}.json`);
