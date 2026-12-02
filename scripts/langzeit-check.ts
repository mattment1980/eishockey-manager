/**
 * Langzeit-Testlauf (Testschema Matthias 01.12.2026) – Rohdaten als JSON, Auswertung in `langzeit-report.ts`.
 *   npx tsx scripts/langzeit-check.ts basis [seed=2026] [saisons=10]       Stufe 1: nur KI-Vereine
 *   npx tsx scripts/langzeit-check.ts strategie [seed=2026] [saisons=6]    Stufe 2: je Liga 4 Vereine aus dem Mittelfeld mit Strategie
 * Strategien: spar (Gehaltsrahmen × 0,7), allin (× 1,3), jugend (Nachwuchs-Investition hoch), kontrolle (unverändert).
 * Gleiche Startwerte wie Stufe 1 → jeder Strategie-Verein lässt sich mit sich selbst im unveränderten Lauf vergleichen.
 * Ausgabe: /tmp/langzeit/<modus>-<seed>.json (Ordner über LANGZEIT_DIR änderbar)
 * Parameter-Varianten (M-06): LANGZEIT_PARAMS='{"PROMOTION.PHASE":[0.5,0.75],"STRONG_IMPORTS.1.extra":0}' überschreibt Stellschrauben
 * aus core/config und data/leagueSystem nur für diesen Lauf (Pfad = Objekt.Schlüssel…).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateWorld, advanceOffseason, offseasonPhase } from '@ehm/data';
import { playDay, levelOfClub, teamStrength, toDisplay1, overall, ageOn, payrollOf, compOfLeague, regularTableOf } from '@ehm/core';
import type { World } from '@ehm/schema';
import * as CONFIG from '../packages/core/src/config/index.ts';
import * as LEAGUES from '../packages/data/src/leagueSystem.ts';

// Parameter-Varianten nur für diesen Lauf
const overrides: Record<string, unknown> = JSON.parse(process.env.LANGZEIT_PARAMS ?? '{}');
for (const [path, value] of Object.entries(overrides)) {
  const [root, ...keys] = path.split('.');
  let obj = (CONFIG as Record<string, any>)[root] ?? (LEAGUES as Record<string, any>)[root];
  if (!obj) throw new Error(`Unbekannte Stellschraube ${root}`);
  for (const k of keys.slice(0, -1)) obj = obj[k];
  obj[keys[keys.length - 1]] = value;
  console.log(`Parameter ${path} = ${JSON.stringify(value)}`);
}

const mode = (process.argv[2] ?? 'basis') as 'basis' | 'strategie';
const seed = Number(process.argv[3] ?? 2026);
const seasons = Number(process.argv[4] ?? (mode === 'basis' ? 10 : 6));
const dir = process.env.LANGZEIT_DIR ?? '/tmp/langzeit';
mkdirSync(dir, { recursive: true });

type Strat = 'spar' | 'allin' | 'jugend' | 'kontrolle';
const FACTOR: Record<Strat, number> = { spar: 0.7, allin: 1.3, jugend: 1, kontrolle: 1 };

let w: World = generateWorld(seed);
const levels = [1, 2, 3];
const clubsOf = (x: World, lv: number) => x.clubs.filter((c) => c.matchplan && levelOfClub(x, c.id) === lv);

// Stufe 2: Strategie-Vereine wählen (je Liga die 4 Vereine um den Median des Etats), Reihenfolge je Startwert gedreht
const strat = new Map<string, Strat>();
if (mode === 'strategie') {
  const order: Strat[] = ['spar', 'allin', 'jugend', 'kontrolle'];
  const rot = seed % 4;
  for (const lv of levels) {
    const cs = clubsOf(w, lv).sort((a, b) => a.finances.budget - b.finances.budget);
    const mid = Math.floor(cs.length / 2) - 2;
    cs.slice(mid, mid + 4).forEach((c, i) => strat.set(c.id, order[(i + rot) % 4]));
  }
}
const lastSet = new Map<string, number>();
function applyStrategies(x: World): World {
  if (!strat.size) return x;
  return { ...x, clubs: x.clubs.map((c) => {
    const s = strat.get(c.id);
    if (!s) return c;
    let out = c;
    if (s === 'jugend' && c.investments.youth !== 'high') out = { ...out, investments: { ...out.investments, youth: 'high' } };
    const sb = c.finances.salaryBudget;
    if (FACTOR[s] !== 1 && sb !== lastSet.get(c.id)) {
      // neuer Gehaltsrahmen (Planung des Vereins) → Strategie anwenden
      const v = Math.round(sb * FACTOR[s]);
      lastSet.set(c.id, v);
      out = { ...out, finances: { ...out.finances, salaryBudget: v } };
    }
    return out;
  }) };
}

const out = { mode, seed, seasons, strategies: Object.fromEntries(strat), names: {} as Record<string, string>, data: [] as unknown[] };
for (const c of w.clubs) out.names[c.id] = c.name;
const t0 = Date.now();
w = applyStrategies(w);

for (let s = 0; s < seasons; s++) {
  const seasonNo = w.season;
  type L = Record<string, number> & { pairs?: [number, number][] };
  const L: Record<number, { games: number; goals: number; ge10: number; ot: number; one: number; home: number; pulled: number; ga6: number; inj: number; fit: number[]; pairs: [number, number][] }> = {};
  for (const lv of levels) L[lv] = { games: 0, goals: 0, ge10: 0, ot: 0, one: 0, home: 0, pulled: 0, ga6: 0, inj: 0, fit: [], pairs: [] };
  // Stärke zum Saisonstart
  const byId0 = new Map(w.players.map((p) => [p.id, p]));
  const strength0: Record<number, number[]> = {};
  const clubStrength: Record<string, number> = {};
  for (const lv of levels) strength0[lv] = clubsOf(w, lv).map((c) => { const v = toDisplay1(teamStrength(c.matchplan!, byId0)); clubStrength[c.id] = v; return v; });
  const faStart = { ge11: 0, ge9: 0 };
  for (const p of w.players) if (!p.contract) { const st = toDisplay1(overall(p)); if (st >= 11) faStart.ge11++; if (st >= 9) faStart.ge9++; }
  const levelAtStart = new Map(w.clubs.map((c) => [c.id, c.matchplan ? levelOfClub(w, c.id) : 0]));

  for (let i = 0; i < 400; i++) {
    const before = w;
    const byId = new Map(before.players.map((p) => [p.id, p]));
    const r = playDay(before);
    if (!Object.keys(r.results).length) break;
    for (const [fid, res] of Object.entries(r.results)) {
      const f = before.competitions.flatMap((c) => c.fixtures).find((x) => x.id === fid)!;
      const lv = levelOfClub(before, f.home);
      const st = [f.home, f.away].map((id) => { const c = before.clubs.find((x) => x.id === id)!; return c.matchplan ? toDisplay1(teamStrength(c.matchplan, byId)) : 0; });
      const [a, b] = res.score;
      const g = L[lv];
      const gks = res.playerStats.filter((x) => x.shotsAgainst > 0);
      g.games++; g.goals += a + b - (res.decidedIn === 'SO' ? 1 : 0);
      if (a + b >= 10) g.ge10++;
      if (res.decidedIn !== 'REG') g.ot++;
      if (Math.abs(a - b) === 1) g.one++;
      if (a > b) g.home++;
      if (gks.length > 2) g.pulled++;
      if (Math.max(0, ...gks.map((x) => x.goalsAgainst)) >= 6) g.ga6++;
      g.pairs.push([Math.round((st[0] - st[1]) * 100) / 100, a > b ? 1 : 0]);
      for (const id of [f.home, f.away]) {
        const c = before.clubs.find((x) => x.id === id)!;
        for (const pid of [...c.matchplan!.forwardLines.flat(), ...c.matchplan!.defensePairs.flat()]) { const p = byId.get(pid); if (p) g.fit.push(p.condition.fitness); }
      }
    }
    // neue Verletzungen des Tages
    for (const p of r.world.players) {
      if (!p.injury || !p.contract) continue;
      const old = byId.get(p.id);
      if (old?.injury?.date === p.injury.date) continue;
      const lv = levelAtStart.get(p.contract.clubId);
      if (lv) L[lv].inj++;
    }
    w = applyStrategies(r.world);
  }

  // Saisonende: Tabellen, Meister, Finanzen
  const leagues: unknown[] = [];
  const clubsOut: unknown[] = [];
  for (const lv of levels) {
    const cs = clubsOf(w, lv);
    const leagueIds = [...new Set(cs.map((c) => c.leagueId))];
    const rows = leagueIds.flatMap((lid) => { const comp = compOfLeague(w, lid); return comp ? regularTableOf(w, comp, lid) : []; });
    rows.sort((x, y) => y.pts / Math.max(1, y.gp) - x.pts / Math.max(1, x.gp));
    const champs = [...new Set(leagueIds.map((lid) => compOfLeague(w, lid)?.champion).filter(Boolean) as string[])];
    let inc = 0, exp = 0, pers = 0, neg = 0, bal = 0, pay = 0, sal = 0;
    for (const c of cs) {
      let ci = 0, ce = 0;
      for (const m of c.finances.ledger) for (const [k, v] of Object.entries(m.items)) {
        if (v > 0) ci += v; else { ce -= v; if (['salaries', 'perks', 'staff', 'bonus', 'social'].includes(k)) pers -= v; }
      }
      inc += ci; exp += ce;
      bal += c.finances.balance;
      if (c.finances.balance < 0) neg++;
      const pr = payrollOf(w, c.id); pay += pr.players + pr.staff; sal += c.finances.salaryBudget;
      const row = rows.findIndex((x) => x.clubId === c.id);
      const rr = rows[row];
      clubsOut.push({ id: c.id, lv, rank: row + 1, of: rows.length, ppg: rr ? rr.pts / Math.max(1, rr.gp) : 0, balance: c.finances.balance, result: ci - ce, income: ci, strength: clubStrength[c.id] ?? null, budget: c.finances.budget, youth: c.investments.youth, strat: strat.get(c.id) ?? null, champion: champs.includes(c.id), restructuring: !!c.finances.restructuring });
    }
    const g = L[lv];
    const fs = g.fit.sort((x, y) => x - y);
    const ppg = rows.map((x) => x.pts / Math.max(1, x.gp));
    leagues.push({
      lv, games: g.games, goals: g.goals, ge10: g.ge10, ot: g.ot, one: g.one, home: g.home, pulled: g.pulled, ga6: g.ga6, injuries: g.inj, teams: cs.length,
      fitAvg: fs.reduce((t, x) => t + x, 0) / Math.max(1, fs.length), fitP10: fs[Math.floor(fs.length * 0.1)] ?? 0, pairs: g.pairs,
      ppgTop: Math.max(...ppg), ppgBottom: Math.min(...ppg),
      strengthAvg: strength0[lv].reduce((t, x) => t + x, 0) / strength0[lv].length, strengthTop: Math.max(...strength0[lv]), strengthBottom: Math.min(...strength0[lv]),
      champions: champs, income: inc, expense: exp, personnel: pers, balanceAvg: bal / cs.length, neg, budgetUse: pay / Math.max(1, sal),
    });
  }

  // Sommerpause: Sanierungsfälle, Insolvenzen, Wechsel nach unten
  const snap = new Map(w.players.map((p) => [p.id, { club: p.contract?.clubId, lv: p.contract ? levelOfClub(w, p.contract.clubId) : 0, str: toDisplay1(overall(p)), age: ageOn(p.birthDate, `${w.season + 1}-08-01`) }]));
  const newsBefore = new Set(w.market.news.map((n) => n.date + n.text));
  let restr = 0;
  {
    while (offseasonPhase(w) !== null) { w = applyStrategies(advanceOffseason(w)); restr = Math.max(restr, w.clubs.filter((c) => c.finances.restructuring).length); }
  }
  const priceIndex = { ...w.market.priceIndex };
  const events = w.market.news.filter((n) => !newsBefore.has(n.date + n.text) && (n.text.startsWith('Zwangsabstieg') || n.text.startsWith('Insolvenz'))).map((n) => n.text.split(' hat')[0]);
  const moves: unknown[] = [];
  for (const p of w.players) {
    const o = snap.get(p.id);
    if (!o?.club || !p.contract || p.contract.clubId === o.club) continue;
    moves.push([o.lv, levelOfClub(w, p.contract.clubId), o.str, o.age]);
  }
  const levelAfter = Object.fromEntries(w.clubs.filter((c) => c.matchplan).map((c) => [c.id, levelOfClub(w, c.id)]));
  out.data.push({ season: seasonNo, leagues, clubs: clubsOut, priceIndex, restructuring: restr, events, moves, faStart, levelAfter });
  console.error(`${mode} ${seed}: Saison ${s + 1}/${seasons} fertig (${Math.round((Date.now() - t0) / 1000)} s)`);
  writeFileSync(`${dir}/${mode}-${seed}.json`, JSON.stringify(out));
}
