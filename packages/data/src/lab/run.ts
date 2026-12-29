/**
 * Langzeit-Lauf einer Welt (Testschema Matthias 01.12.2026, X-12): spielt `seasons` Saisons samt Sommerpause und sammelt
 * Kennzahlen je Liga und Saison. Ohne Dateizugriff – genutzt von der Simulationsumgebung (`packages/sim`, `pnpm simlab`).
 * Vereinsstrategien kommen über `opts.setup` (`policy.ts`, `packages/sim/src/strategy.ts`).
 */
import { advanceOffseason } from '../summerFlow.ts';
import { generateWorld } from '../generator.ts';
import { fitnessOf, standardPenalty, academyYield, squadOf, contractedTo, contractSquadOf, PROBE, offseasonPhase, loanPartnerThisSeason, compOf } from '@ehm/core';
import { probeStart, probeDecisions, usageOf, moneyOf, invariants, type T10Season } from './probe.ts';
import { youngRuleFor, rulesOf, belowYouthLicence, fillStrength, ruleStrength, autoMatchplan, lineupOptions, planCheck, youngClass, seasonAge, homeNation, dressedSkaterIds,
  playDay, CONFIG, revenueOf, patronWealth, totalSeats, loanRates, venueUpkeep, OFFSEASON_PHASES, levelOfClub, teamStrength, toDisplay1, overall, ageOn, payrollOf, compOfLeague, regularTableOf, clubOf } from '@ehm/core';
import type { Player, World } from '@ehm/schema';
import type { MatchPlayer } from '@ehm/core';
import { enforcePolicies } from './policy.ts';
import { loadCollector, streakCollector } from './load.ts';
import { groundsStats } from './grounds.ts';
import { statCollector } from './stats.ts';
import { stateCollector } from './state.ts';
import { leagueCollector } from './league.ts';
import { moneyCollector } from './money.ts';
import { economyCollector } from './economy.ts';
import { squadCollector } from './squads.ts';
import { marketCollector } from './k22.ts';
import { detailCollector, type DetailSeason } from './detail.ts';
import { simulateMatch, stance, strengthRanking, venueOptions, venuePayback } from '@ehm/core';
import type { Run as LabRun } from './analyse.ts';

/** Zusätze der Simulationsumgebung: gewürfelte Spielergebnisse (`play`) und Eingriff in die Startwelt (`setup`, z. B. Vereinsstrategien) */
export interface LabOptions {
  play?: MatchPlayer; setup?: (w: World) => World;
  /** T-10 0.3: Lauf ab diesem Spielstand statt ab der Startwelt (Verzweigen; `seed` bleibt Name der Welt) */
  start?: World;
  /** T-10 0.3: nach diesen abgeschlossenen Saisons (1 = nach der ersten) den Spielstand übergeben (Sicherung zum Verzweigen) */
  snapshotAfter?: number[];
  /** Standbild nach Saison `done`; `attendance` = Zuschauer der abgelaufenen Saison je Verein (im Standbild selbst schon geleert) */
  onSnapshot?: (w: World, done: number, attendance: Record<string, SeasonAttendance>) => void;
  /** T-10 0.4–0.7: Entscheidungsprotokoll, Nutzung, Geldfluss und Dauerprüfungen je Saison mitschreiben (Standard an) */
  t10?: boolean;
  /** Saisonstart (Kader, Etat und Spielplan stehen) – z. B. Planwerte festhalten */
  onSeasonStart?: (w: World, season: number) => void;
  /** nach dem letzten Spiel, vor der Sommerpause – z. B. Regeln einer Strategie auswerten */
  beforeSummer?: (w: World, season: number) => World;
  /** Rohdaten je Spiel, Woche und Spieler (`detail.ts`): am Ende jeder Saison übergeben */
  onDetail?: (d: DetailSeason) => void;
  /** nach der Sommerpause: Abschlussbilanz der Saison steht in `finances.history` */
  onSeasonClosed?: (w: World, season: number) => void;
}

/** Mäzene, die zwischen zwei Ständen ausgestiegen sind: nach einer Bitte in der Saison oder am Saisonwechsel (B-54) */
export function patronExits(before: World, after: World): Set<string> {
  const gone = new Set(before.clubs.filter((c) => c.backer?.gone).map((c) => c.id));
  return new Set(after.clubs.filter((c) => c.profile === 'patron' && c.backer.gone && !gone.has(c.id)).map((c) => c.id));
}

export function simulateLab(seed: number, seasons: number, onSeason?: (run: LabRun, done: number, seconds: number) => void, opts: LabOptions = {}): LabRun {
  let w: World = opts.start ?? generateWorld(seed);
  if (opts.setup && !opts.start) w = opts.setup(w);
  const t10 = opts.t10 !== false;
  // Stand am Morgen des Spieltags (Training, Heilung, ersetzte Ausfälle) – beim Anpfiff abgegriffen, gespielt wird unverändert
  let matchWorld: World | undefined;
  const play: MatchPlayer = (input, ctx) => { matchWorld = ctx.world; return opts.play ? opts.play(input, ctx) : simulateMatch(input); };
  const dayOpts = { play };
  const levels = [1, 2, 3];
  // K-18 Stufe 2: Spieler, deren Entschädigung schon gezählt ist
  const feeSeen = new Set<string>();
  const clubsOf = (x: World, lv: number) => x.clubs.filter((c) => c.matchplan && levelOfClub(x, c.id) === lv);

  const out = { mode: 'basis', seed, seasons, strategies: {}, names: {} as Record<string, string>, data: [] as unknown[] };
  for (const c of w.clubs) out.names[c.id] = c.name;
  const t0 = Date.now();
  // T-14 Schicht 5: Preisverlauf auf Monatsscheiben (nur Messung)
  const market = marketCollector();
  market.step(w);
  // T-14 Schicht 5: Budget, Finanzplan und Herkunft des Überschusses (nur Messung)
  const money = moneyCollector();
  // T-14 Schicht 6: Planung, Kredite, Preise, Stufenwechsel (nur Messung)
  const economy = economyCollector();
  // Kader, Markt, Verein und Welt (nur Messung; braucht das Entscheidungsprotokoll)
  const squads = t10 ? squadCollector(w) : null;

  for (let s = 0; s < seasons; s++) {
    const seasonNo = w.season;
    // Neulinge aus der Regionalliga kommen erst mit dem Saisonwechsel dazu – Namen je Saison nachtragen (B-25)
    for (const c of w.clubs) out.names[c.id] ??= c.name;
    opts.onSeasonStart?.(w, seasonNo);
    market.start(w);
    // T-10 0.7: Dauerprüfungen zum Saisonstart (Kader, Aufstellung, Verträge stehen), Protokoll der Saison beginnt
    const t10Checks = t10 ? invariants(w, `Saisonstart ${seasonNo}`) : [];
    if (t10) probeStart();
    type L = Record<string, number> & { pairs?: [number, number][] };
    const L: Record<number, { games: number; goals: number; ge10: number; ot: number; one: number; big: number; home: number; pulled: number; ga6: number; inj: number; fit: number[]; pairs: [number, number][]; reg: [string, string, number, number][] }> = {};
    for (const lv of levels) L[lv] = { games: 0, goals: 0, ge10: 0, ot: 0, one: 0, big: 0, home: 0, pulled: 0, ga6: 0, inj: 0, fit: [], pairs: [], reg: [] };
    // Stärke zum Saisonstart
    const byId0 = new Map(w.players.map((p) => [p.id, p]));
    const strength0: Record<number, number[]> = {};
    const clubStrength: Record<string, number> = {};
    // Rang der bestmöglichen Aufstellung, wie ihn Prämien und Klauseln lesen (`strengthRanking`)
    const bestRank = new Map(strengthRanking(w).map((id, i) => [id, i]));
    for (const lv of levels) strength0[lv] = clubsOf(w, lv).map((c) => { const v = toDisplay1(teamStrength(c.matchplan!, byId0)); clubStrength[c.id] = v; return v; });
    const faStart = { ge11: 0, ge9: 0 };
    for (const p of w.players) if (!p.contract && !p.youth) { const st = toDisplay1(overall(p)); if (st >= 11) faStart.ge11++; if (st >= 9) faStart.ge9++; }
    // K-18 Kennzahlen Stufe 1 (Konzept 6c): Stand zum Saisonstart
    const k18Start = k18SeasonStart(w);
    const k18Games: Record<number, { games: number; three: number; contract: number; up: number; temp: number; empty: number }> = {};
    for (const lv of levels) k18Games[lv] = { games: 0, three: 0, contract: 0, up: 0, temp: 0, empty: 0 };
    const frozenIds = new Set<string>();
    // Ø Alter der Vertragsspieler zum Saisonstart (A-140)
    const ages: Record<number, number> = {};
    for (const lv of levels) ages[lv] = meanAge(w, clubsOf(w, lv));
    const start = w;
    const levelAtStart = new Map(w.clubs.map((c) => [c.id, c.matchplan ? levelOfClub(w, c.id) : 0]));
    // Kondition, Frische, Rotation, Verletzte, Geld
    const loadStats = loadCollector(levels);
    const streaks = streakCollector();
    // T-14 D1: Statistik-Bericht (Hauptrunde)
    const stats = statCollector(levels);
    // T-14 Schicht 3: Zustand über die Saison (nur Messung)
    const state = stateCollector(levels);
    const levelOfStart = (id: string) => levelAtStart.get(id);
    state.seasonStart(w, levelOfStart);
    // T-14 Schicht 4: Tabelle, Serien, Lizenzen, Auflagen (nur Messung)
    const liga = leagueCollector();
    const detail = opts.onDetail ? detailCollector(w) : null;
    // Bauaufträge an der Halle von August bis Juli, auch die der zweiten Verteilung im August (T-14 S6, F12)
    const venueOrders: { id: string; lv: number; key: string; cost: number; funding: string; ready: string }[] = [], ordered = new Set<string>();
    const noteBuilds = (x: World) => { for (const c of x.clubs) for (const b of c.venue?.builds ?? []) { const k = `${c.id}|${b.key}|${b.start}`; if (b.start !== x.date || ordered.has(k)) continue; ordered.add(k); venueOrders.push({ id: c.id, lv: levelOfClub(x, c.id), key: b.key, cost: b.cost, funding: b.funding, ready: b.ready }); } };

    // A-31: Vereinsmonate je Eskalationsstufe (B-13), gezählt am Monatswechsel der Saison
    const stageMonths: Record<number, { months: number; ge1: number; ge2: number }> = {};
    const loanSlots: Record<number, { young: number; loan: number }> = {};
    for (let i = 0; i < 400; i++) {
      const before = w;
      if (t10 && i > 0 && before.date.slice(8, 10) === '01') {
        for (const c of before.clubs) {
          if (!c.matchplan || !c.lead) continue;
          const s = (stageMonths[levelAtStart.get(c.id) ?? 0] ??= { months: 0, ge1: 0, ge2: 0 });
          s.months++; if (c.lead.stage >= 1) s.ge1++; if (c.lead.stage >= 2) s.ge2++;
        }
      }
      const byId = new Map(before.players.map((p) => [p.id, p]));
      matchWorld = undefined;
      const r = playDay(before, dayOpts);
      if (!Object.keys(r.results).length) break;
      const pre = matchWorld ?? before;
      loadStats.day(pre, (id) => levelAtStart.get(id));
      let preById: Map<string, Player> | undefined;
      for (const [fid, res] of Object.entries(r.results)) {
        const f = before.competitions.flatMap((c) => c.fixtures).find((x) => x.id === fid)!;
        const lv = levelOfClub(before, f.home);
        const st = [f.home, f.away].map((id) => { const c = clubOf(before, id)!; return c.matchplan ? toDisplay1(teamStrength(c.matchplan, byId)) : 0; });
        const [a, b] = res.score;
        const g = L[lv];
        loadStats.game(pre, f, lv); streaks.result(f, [a, b]); stats.game(before, byId, f, lv, res);
        state.game(pre, f, lv); state.result(f, lv, res);
        detail?.game(pre, preById ??= new Map(pre.players.map((p) => [p.id, p])), f, res);
        const gks = res.playerStats.filter((x) => x.shotsAgainst > 0);
        g.games++; g.goals += a + b - (res.decidedIn === 'SO' ? 1 : 0);
        if (a + b >= 10) g.ge10++;
        if (res.decidedIn !== 'REG') g.ot++;
        if (Math.abs(a - b) === 1) g.one++;
        if (Math.abs(a - b) >= 3) g.big++;
        if (a > b) g.home++;
        if (gks.length > 2) g.pulled++;
        if (Math.max(0, ...gks.map((x) => x.goalsAgainst)) >= 6) g.ga6++;
        g.pairs.push([Math.round((st[0] - st[1]) * 100) / 100, a > b ? 1 : 0]);
        if (f.stage === 'regular') g.reg.push([f.home, f.away, a > b ? 1 : 0, res.decidedIn !== 'REG' ? 1 : 0]);
        // K-18: Pflichtplätze dieses Spiels nach Art (nur Ligen mit Regel)
        for (const id of [f.home, f.away]) {
          if (!rulesOf(before, id).young) continue;
          const y = youngRuleFor(before, id, f), kg = k18Games[lv];
          kg.games++; if (y.threeLines) kg.three++;
          kg.contract += y.kinds.contract; kg.up += y.kinds.up; kg.temp += y.kinds.temp; kg.empty += y.kinds.empty;
          // T-11: Herkunft der Pflichtspieler beim Partner – junge Deutsche im Aufgebot, die per Förderlizenz hier spielen
          if (t10) {
            const nation = homeNation(before, id), dressed = dressedSkaterIds(y.plan).map((pid) => byId.get(pid)).filter((p): p is NonNullable<typeof p> => !!p);
            const young = dressed.filter((p) => youngClass(p, before.season, nation) !== null);
            const pl = (loanSlots[lv] ??= { young: 0, loan: 0 });
            pl.young += young.length; pl.loan += young.filter((p) => p.loan?.clubId === id).length;
          }
        }
        for (const id of [f.home, f.away]) {
          const c = clubOf(before, id)!;
          for (const pid of [...c.matchplan!.forwardLines.flat(), ...c.matchplan!.defensePairs.flat()]) { const p = byId.get(pid); if (p) g.fit.push(fitnessOf(p.condition)); }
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
      state.day(before, r.world, levelOfStart);
      liga.day(before, r.world);
      detail?.day(r.world);
      w = r.world;
      market.step(w);
      money.step(before, w); economy.step(before, w); noteBuilds(w);
      squads?.step(before, w);
      // P-06: Transfersperre (Konto unter der Kreditlinie) – an jedem Spieltag; der Monatserste ist selten einer
      for (const c of w.clubs) if (c.matchplan && c.finances.frozen) frozenIds.add(c.id);
    }

    // Saisonende: Tabellen, Meister, Finanzen
    const coachPayMax = Math.max(0, ...w.staff.filter((s) => s.role === 'headCoach' && s.contract).map((s) => s.contract!.salary));
    const leagues: unknown[] = [];
    const clubsOut: unknown[] = [];
    detail?.end(w);
    money.end(w); economy.end(w);
    squads?.end(w);
    const loadOut = loadStats.end(w, (id) => levelAtStart.get(id));
    const stateOut = state.end(w, levelOfStart);
    for (const lv of levels) {
      const g0 = L[lv];
      const cs = clubsOf(w, lv);
      const leagueIds = [...new Set(cs.map((c) => c.leagueId))];
      const rows = leagueIds.flatMap((lid) => { const comp = compOfLeague(w, lid); return comp ? regularTableOf(w, comp, lid) : []; });
      rows.sort((x, y) => y.pts / Math.max(1, y.gp) - x.pts / Math.max(1, x.gp));
      const ligaOut = liga.end(w, lv);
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
        const pr = payrollOf(w, c.id); pay += pr.players + pr.perks + pr.staff; sal += c.finances.salaryBudget;
        const row = rows.findIndex((x) => x.clubId === c.id);
        const rr = rows[row];
        // Halle (S-02a): Stand zum Saisonende und Zuschauerlage der Saison
        const gm = c.stadium.games, cap = Math.max(1, c.arena.capacity), vv = c.venue;
        const tot = (x: (typeof gm)[number]) => x.attendance.standing + x.attendance.seated + x.attendance.business;
        const venue = vv?.blocks.length ? {
          own: vv.ownership, seats: totalSeats(vv), cap: c.arena.capacity, comfort: vv.comfort, fac: vv.facilities, loges: vv.blocks.reduce((t, b) => t + b.loges, 0),
          rates: loanRates(vv, w.season), upkeep: Math.round(venueUpkeep(c).total), building: vv.builds.length,
          fill: gm.length ? gm.reduce((t, x) => t + tot(x), 0) / gm.length / cap : 0,
          soldOut: gm.length ? gm.filter((x) => x.turnedAway >= Math.max(80, cap * 0.03)).length / gm.length : 0,
          turned: gm.length ? gm.reduce((t, x) => t + x.turnedAway, 0) / gm.length : 0,
          // Lohnt sich eine Tribüne innerhalb der Geduld des Vorstands (A-151)?
          pays: venueOptions(c).some((o) => !o.blocked && o.key.startsWith('block:') && venuePayback(w, c, o) <= stance(c).patience) ? 1 : 0,
        } : null;
        // Betrieb (S-02b): Stufen, Posten der Geschäftsstelle, Vorfälle, Mietaufschlag des Betreibers
        const items: Record<string, number> = {};
        for (const m of c.finances.ledger) for (const [k, v] of Object.entries(m.items)) items[k] = (items[k] ?? 0) + v;
        const bz = c.business;
        const biz = bz ? {
          office: bz.office, media: bz.media, shops: bz.shops, security: bz.security, travel: bz.travel, equipment: bz.equipment,
          incidents: bz.incidents.filter((i) => i.date >= `${w.season}-08-01`).length, severe: bz.incidents.filter((i) => i.date >= `${w.season}-08-01` && i.severe).length,
          opRent: vv?.operatorRent ?? 0,
          items: Object.fromEntries(['sales', 'marketing', 'fancare', 'office', 'mediaTeam', 'mediaOwn', 'security', 'gameday', 'travel', 'equipment', 'fines', 'merch', 'youth', 'fees', 'arena'].map((k) => [k, Math.round(items[k] ?? 0)])),
        } : null;
        clubsOut.push({ biz, venue, ...ligaOut.clubs.get(c.id), bestRank: bestRank.get(c.id), id: c.id, lv, rank: row + 1, of: rows.length, ppg: rr ? rr.pts / Math.max(1, rr.gp) : 0, balance: c.finances.balance, result: ci - ce, income: ci, strength: clubStrength[c.id] ?? null, budget: c.finances.budget, fill: venue?.fill ?? null, fans: c.fanBase, frame: c.finances.salaryBudget, payroll: pr.players + pr.perks + pr.staff, strat: null, champion: champs.includes(c.id), restructuring: !!c.finances.restructuring,
          // P-09: Planung der Vereinsführung (Kontostand geplant, Korridor, Stufe, Saisonziel)
          lead: c.lead ? { planEnd: c.lead.planEnd, lower: c.lead.lower, upper: c.lead.upper, path: c.lead.path, stage: c.lead.stage, oneOff: c.lead.oneOff, goal: c.seasonGoal } : null,
          // P-06: Transfersperre in der Saison, Jugend unter dem Mindestbetrag (keine neuen Talente), Mäzen
          frozen: frozenIds.has(c.id), youthLow: CONFIG.COSTS.YOUTH_GATE && ((c.lead ? c.lead.stage >= 3 : c.finances.balance < 0) || belowYouthLicence(w, c, w.season)), revenue: revenueOf(c),
          patron: c.profile === 'patron' ? { wealth: patronWealth(c), grant: c.backer.grant, asks: (c.backer.asks ?? []).filter((a) => a.date >= `${seasonNo}-08-01`).length, gone: false } : null });
      }
      const g = L[lv];
      const fs = g.fit.sort((x, y) => x - y);
      const ppg = rows.map((x) => x.pts / Math.max(1, x.gp));
      // Favoriten (Vergleich mit DEL 2022–2026): Top 4 gegen Bottom 4 je Staffel nach Hauptrundenplatz
      const fav = { n: 0, w: 0, ot: 0, otW: 0 };
      for (const lid of leagueIds) {
        const comp = compOfLeague(w, lid);
        const tbl = comp ? regularTableOf(w, comp, lid) : [];
        if (tbl.length < 8) continue;
        const top = new Set(tbl.slice(0, 4).map((x) => x.clubId)), bottom = new Set(tbl.slice(-4).map((x) => x.clubId));
        for (const [h, a2, hw, ot] of g0.reg) {
          const favHome = top.has(h) && bottom.has(a2), favAway = top.has(a2) && bottom.has(h);
          if (!favHome && !favAway) continue;
          const won = favHome ? hw : 1 - hw;
          fav.n++; fav.w += won; fav.ot += ot; fav.otW += ot ? won : 0;
        }
      }
      // Fangquote der Liga (O-08): Schüsse und Gegentore aller Torhüter der Hauptrunde
      let gSa = 0, gGa = 0;
      const pos = new Map(w.players.map((p) => [p.id, p.position]));
      for (const lid of leagueIds) {
        const comp = compOfLeague(w, lid);
        if (!comp) continue;
        for (const [id, st] of Object.entries(comp.stats.regular)) if (pos.get(id) === 'G' && cs.some((c) => c.id === st.clubId)) { gSa += st.sa; gGa += st.ga; }
      }
      // P-08 Gehaltsmarkt: Ø Gehalt bei vergleichbarer Stärke (Anzeige 8,5–9,5) je Liga, Weltschnitt der Stärke
      const mid = w.players.filter((p) => p.contract && cs.some((c) => c.id === p.contract!.clubId) && Math.abs(toDisplay1(overall(p)) - 9) <= 0.5);
      const sal9 = mid.length ? mid.reduce((t, p) => t + p.contract!.salary, 0) / mid.length : null;
      const worldStr = w.players.reduce((t, p) => t + toDisplay1(overall(p)), 0) / Math.max(1, w.players.length);
      leagues.push({
        liga: ligaOut.league,
        gSa, gGa, sal9, worldStr, ageAvg: ages[lv], turned: turnedAway(cs), load: loadOut[lv], state: stateOut[lv], streak: streaks.end(cs.map((c) => c.id)), stats: stats.end(lv),
        // P-23: nur mit Schalter (ohne Schalter gibt es nichts zu messen)
        ...(CONFIG.P23.ON ? { grounds: groundsStats(cs) } : {}),
        lv, games: g.games, goals: g.goals, ge10: g.ge10, ot: g.ot, one: g.one, big: g.big, home: g.home, pulled: g.pulled, ga6: g.ga6, injuries: g.inj, teams: cs.length,
        fitAvg: fs.reduce((t, x) => t + x, 0) / Math.max(1, fs.length), pairs: g.pairs,
        ppgTop: Math.max(...ppg), ppgBottom: Math.min(...ppg),
        strengthAvg: strength0[lv].reduce((t, x) => t + x, 0) / strength0[lv].length, strengthTop: Math.max(...strength0[lv]), strengthBottom: Math.min(...strength0[lv]),
        favN: fav.n, favW: fav.w, favOt: fav.ot, favOtW: fav.otW, champions: champs, income: inc, expense: exp, personnel: pers, balanceAvg: bal / cs.length, neg, budgetUse: pay / Math.max(1, sal),
      });
    }

    // Sommerpause: Sanierungsfälle, Insolvenzen, Wechsel nach unten
    // K-18: Eigengewächse im letzten Vertragsjahr beim Ausbildungsverein (Abschlüsse beim Ausbildungsverein) und Eskalationen zum Saisonende
    const k18Expiring = w.players.filter((p) => p.contract && !p.youth && p.youthClub === p.contract.clubId && p.contract.untilSeason === w.season && p.position !== 'G').map((p) => ({ id: p.id, club: p.contract!.clubId, lv: levelOfClub(w, p.contract!.clubId), ext: p.nextContract?.clubId === p.contract!.clubId }));
    const k18Stage = Object.fromEntries(levels.map((lv) => [lv, clubsOf(w, lv).filter((c) => (c.lead?.stage ?? 0) >= 2).length]));
    // K-18 Stufe 2: Kooperationen, Förderlizenzen, Entschädigung, Ertrag der Akademie zum Saisonende
    const k18S2 = k18Stage2End(w, levels, feeSeen);
    const k18Contracted = new Set(w.players.filter((p) => p.contract).map((p) => p.id));
    const snap = new Map(w.players.map((p) => [p.id, { club: p.contract?.clubId, lv: p.contract ? levelOfClub(w, p.contract.clubId) : 0, str: toDisplay1(overall(p)), age: ageOn(p.birthDate, `${w.season + 1}-08-01`) }]));
    const newsBefore = new Set(w.market.news.map((n) => n.date + n.text));
    let restr = 0;
    const attendance = opts.snapshotAfter?.includes(s + 1) ? attendanceOf(w) : {};
    if (opts.beforeSummer) w = opts.beforeSummer(w, seasonNo);
    // Ausstiege in der Saison (nach einer Bitte), getrennt vom Saisonwechsel danach (A-125)
    const quitEarly = patronExits(start, w);
    {
      while (offseasonPhase(w) !== null) {
        w = enforcePolicies(advanceOffseason(w, (before, after) => { market.step(after); money.step(before, after); economy.step(before, after); noteBuilds(after); squads?.step(before, after); }));
        // T-14 S4 (E4.10): Vertrauen nach der Saisonbilanz – darunter liegt das Ultimatum
        if (w.offseason && OFFSEASON_PHASES[w.offseason.phase]?.id === 'review') for (const c of clubsOut as { id: string; trustAfter?: number }[]) c.trustAfter ??= clubOf(w, c.id)?.boardConfidence;
        restr = Math.max(restr, w.clubs.filter((c) => c.finances.restructuring).length);
        // Halle (S-02a): Bauaufträge der KI direkt nach der Saisonbilanz (kleine Bauten sind bis zum Saisonstart schon fertig)
        noteBuilds(w);
      }
    }
    opts.onSeasonClosed?.(w, seasonNo);
    if (detail) opts.onDetail!(detail.closed(w));
    // O-07: Einnahmen, Ausgaben und Ergebnis aus der Abschlussbilanz (alle zwölf Monate, mit den Sommerbuchungen Juni/Juli)
    {
      const PERS = ['salaries', 'perks', 'staff', 'bonus', 'social'];
      const year = new Map<string, { i: number; e: number; p: number }>();
      for (const c of w.clubs) {
        const h = c.finances.history.find((x) => x.season === seasonNo);
        if (!h) continue;
        let i = 0, e = 0, p = 0;
        for (const [k, v] of Object.entries(h.items)) { if (v > 0) i += v; else { e -= v; if (PERS.includes(k)) p -= v; } }
        year.set(c.id, { i, e, p });
      }
      type Row = { id: string; lv: number; income: number; result: number };
      type Lg = { lv: number; income: number; expense: number; personnel: number };
      for (const c of clubsOut as Row[]) { const y = year.get(c.id); if (y) { c.income = y.i; c.result = y.i - y.e; } }
      for (const L of leagues as Lg[]) {
        // Vereine ohne Abschlussbilanz (Abmeldung in die Regionalliga) behalten ihre Werte bis Saisonende
        const rows = (clubsOut as Row[]).filter((c) => c.lv === L.lv);
        if (!rows.length) continue;
        L.income = rows.reduce((t, c) => t + c.income, 0);
        L.expense = rows.reduce((t, c) => t + c.income - c.result, 0);
        if (rows.every((c) => year.has(c.id))) L.personnel = rows.reduce((t, c) => t + year.get(c.id)!.p, 0);
      }
    }
    const priceIndex = { ...w.market.priceIndex };
    const events = w.market.news.filter((n) => !newsBefore.has(n.date + n.text) && (n.text.startsWith('Zwangsabstieg') || n.text.startsWith('Insolvenz'))).map((n) => n.text.split(' hat')[0]);
    const moves: unknown[] = [];
    for (const p of w.players) {
      const o = snap.get(p.id);
      if (!o?.club || !p.contract || contractedTo(p, o.club)) continue;
      moves.push([o.lv, levelOfClub(w, p.contract.clubId), o.str, o.age]);
    }
    const levelAfter = Object.fromEntries(w.clubs.filter((c) => c.matchplan).map((c) => [c.id, levelOfClub(w, c.id)]));
    // K-18: nach dem Sommer – Übernahmen aus der eigenen Jugend je Liga, Verbleib der Eigengewächse im letzten Vertragsjahr
    const k18After = {
      keep: Object.fromEntries(levels.map((lv) => [lv, w.players.filter((p) => p.contract && !k18Contracted.has(p.id) && p.youthClub === p.contract.clubId && !p.youth && p.contract.role === 'prospect' && levelOfClub(w, p.contract.clubId) === lv).length])),
      clubsNow: Object.fromEntries(levels.map((lv) => [lv, clubsOf(w, lv).length])),
      expiring: Object.fromEntries(levels.map((lv) => { const xs = k18Expiring.filter((x) => x.lv === lv); const byId = new Map(w.players.map((p) => [p.id, p])); return [lv, { n: xs.length, stay: xs.filter((x) => contractedTo(byId.get(x.id), x.club)).length, other: xs.filter((x) => { const c = byId.get(x.id)?.contract?.clubId; return !!c && c !== x.club; }).length }]; })),
      stage2: k18Stage,
    };
    // T-10 0.4–0.7: Entscheidungen der Saison (mit Sommer), Nutzung, Geldfluss, Dauerprüfungen nach dem Sommer
    let t10Out: T10Season | undefined;
    if (t10) {
      // A-31: Nachwuchsförderung der abgelaufenen Saison (beim Saisonwechsel abgerechnet), je Ebene zu Saisonbeginn
      const fund: NonNullable<T10Season['p21']>['fund'] = {};
      for (const c of w.clubs) {
        const f = c.youthFund;
        if (!f || f.season !== seasonNo) continue;
        const x = (fund[levelAtStart.get(c.id) ?? 0] ??= { n: 0, stars: [0, 0, 0, 0, 0], payout: 0, levy: 0, starPart: 0 });
        x.n++; x.stars[f.stars - 1]++; x.payout += f.payout; x.levy += f.levy; x.starPart += f.starPart;
      }
      t10Out = { ...probeDecisions(w, (id) => levelAtStart.get(id) ?? 0), usage: usageOf(w), money: moneyOf(w, seasonNo), checks: [...t10Checks, ...invariants(w, `nach Sommer ${seasonNo}`)], p21: { stage: stageMonths, fund, loanSlots } };
      // Rundung: Buchungen ungerundet, Kontostand je Buchung gerundet – bis 100 € je Verein und Saison ist Rundung
      const outside = Object.entries(t10Out.money).filter(([, m]) => Math.abs(m._ausserhalb ?? 0) > 100 * (m._vereine ?? 1)).map(([lv, m]) => `Liga ${lv}: ${Math.round(m._ausserhalb)} €`);
      if (outside.length) t10Out.checks.push(`Saison ${seasonNo}: Kontostand ohne Buchung verändert (${outside.join(', ')})`);
    }
    // Ausstiege in der Saison und am Saisonwechsel danach (B-54)
    const quit = patronExits(start, w);
    for (const c of clubsOut as { id: string; patron: { gone: boolean; early?: boolean } | null }[]) if (c.patron) { c.patron.gone = quit.has(c.id); c.patron.early = quitEarly.has(c.id); }
    out.data.push({ season: seasonNo, coachPayMax, leagues, clubs: clubsOut, venueOrders, priceIndex, restructuring: restr, events, moves, faStart, levelAfter, market: market.take(), money: money.closed(w, seasonNo), economy: economy.closed(w, seasonNo), ...(squads ? { squads: squads.take(seasonNo) } : {}), k18: { start: k18Start, games: k18Games, after: k18After, s2: k18S2 }, ...(t10Out ? { t10: t10Out } : {}) });
    if (opts.snapshotAfter?.includes(s + 1)) opts.onSnapshot?.(w, s + 1, attendance);
    onSeason?.(out as unknown as LabRun, s + 1, Math.round((Date.now() - t0) / 1000));
  }
  PROBE.on = false;
  return out as unknown as LabRun;

}

/** Ø Alter der Vertragsspieler, in Bruchteilen eines Jahres */
export function meanAge(w: World, cs: World['clubs']): number {
  const ages = cs.flatMap((c) => contractSquadOf(w, c.id)).map((p) => (Date.parse(w.date) - Date.parse(p.birthDate)) / 31557600000);
  return ages.reduce((t, a) => t + a, 0) / Math.max(1, ages.length);
}

/** Heimspiele der Saison: [alle, mit abgewiesenen Fans ab 5 % der Plätze] */
export function turnedAway(cs: World['clubs']): [number, number] {
  const gs = cs.flatMap((c) => c.stadium.games.map((g) => g.turnedAway >= 0.05 * c.arena.capacity));
  return [gs.length, gs.filter((x) => x).length];
}

/** Zuschauer einer Saison je Verein (Heimspiele der Hauptrunde und Playoffs): Schnitt je Platzart, Auslastung, Abgewiesene */
export interface SeasonAttendance { games: number; avg: number; fill: number; standing: number; seated: number; business: number; turnedAway: number }

/** Zuschauerdaten der Saison je Verein – vor dem Sommer abgreifen, beim Saisonwechsel werden die Heimspiele geleert (A-45a) */
export function attendanceOf(w: World): Record<string, SeasonAttendance> {
  const out: Record<string, SeasonAttendance> = {};
  for (const c of w.clubs) {
    const gm = c.stadium.games;
    if (!gm.length) continue;
    const sum = (f: (x: (typeof gm)[number]) => number) => gm.reduce((t, x) => t + f(x), 0) / gm.length;
    const st = sum((x) => x.attendance.standing), se = sum((x) => x.attendance.seated), bu = sum((x) => x.attendance.business);
    out[c.id] = { games: gm.length, avg: Math.round(st + se + bu), fill: Math.round(((st + se + bu) / Math.max(1, c.arena.capacity)) * 1000) / 1000, standing: Math.round(st), seated: Math.round(se), business: Math.round(bu), turnedAway: Math.round(sum((x) => x.turnedAway)) };
  }
  return out;
}

/**
 * K-18 Stufe 2 zum Saisonende (Messplan `k18-stufe2-entscheidungen.md`, „Vor dem Bau“ 3): je Ligaebene des abgebenden Vereins Kooperationen
 * nach Abstand (1/2 Ligen) und Laufzeit, geschickte gegen zugesagte Förderspieler, Rückrufe (davon im September), gebrochene Zusagen;
 * Entschädigungen der Saison nach Liga des neuen Vereins; Ertrag/Kosten der Akademie (Median) und Vereine mit Strafe unter dem Standard.
 */
function k18Stage2End(w: World, levels: number[], feeSeen: Set<string>) {
  const clubsOf = (lv: number) => w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
  const coops: Record<number, Record<string, number>> = {};
  for (const lv of levels) {
    const C = { n: 0, gap1: 0, gap2: 0, years: 0, sent: 0, promised: 0, recalls: 0, recallsSep: 0, strikes: 0, loansEnd: 0, yieldMed: 0, penalty: 0, fees: 0, feeSum: 0, loanPlayers: 0, gpHome: 0, gpPartner: 0, ptsHome: 0, ptsPartner: 0, toiHome: 0, toiPartner: 0 };
    const cs = clubsOf(lv);
    for (const c of cs) {
      const co = c.coop && c.coop.fromSeason <= w.season && w.season <= c.coop.untilSeason ? c.coop : null;
      if (co) {
        C.n++; const gap = levelOfClub(w, co.partnerId) - lv; if (gap === 1) C.gap1++; else C.gap2++;
        C.years += co.untilSeason - co.fromSeason + 1; C.sent += co.sentIds.length; C.promised += co.minCount; C.strikes += co.strikes;
        C.recalls += co.recalls?.length ?? 0; C.recallsSep += (co.recalls ?? []).filter((d) => d.slice(5, 7) === '09').length;
      }
      C.loansEnd += contractSquadOf(w, c.id).filter((p) => p.loan).length;
      C.penalty += standardPenalty(w, c) > 0 ? 1 : 0;
    }
    const ratios = cs.map((c) => academyYield(w, c).ratio).sort((a, b) => a - b);
    C.yieldMed = ratios[ratios.length >> 1] ?? 0;
    coops[lv] = C;
  }
  // A-45c: Saisonstatistik der Förderspieler bei beiden Vereinen (Stammverein nach Ligaebene; im Spiel liest die Anzeige nur den Stammverein)
  for (const p of w.players) {
    const part = loanPartnerThisSeason(w, p), home = p.contract?.clubId;
    if (!part || !home) continue;
    const C = coops[levelOfClub(w, home)];
    if (!C) continue;
    const at = (id: string) => { const c = compOf(w, id); return [c?.stats.regular[p.id], c?.stats.post[p.id]].filter((x) => x && x.clubId === id); };
    const sum = (id: string, f: (x: NonNullable<ReturnType<typeof at>[number]>) => number) => at(id).reduce((t, x) => t + f(x!), 0);
    C.loanPlayers++;
    C.gpHome += sum(home, (x) => x.gp); C.gpPartner += sum(part, (x) => x.gp);
    C.ptsHome += sum(home, (x) => x.g + x.a); C.ptsPartner += sum(part, (x) => x.g + x.a);
    C.toiHome += sum(home, (x) => x.toi); C.toiPartner += sum(part, (x) => x.toi);
  }
  for (const p of w.players) {
    if (!p.feePaid || feeSeen.has(p.id)) continue;
    feeSeen.add(p.id);
    const id = p.nextContract?.clubId ?? p.contract?.clubId;
    const lv = id ? levelOfClub(w, id) : 0;
    if (coops[lv]) { coops[lv].fees++; coops[lv].feeSum += p.feePaid; }
  }
  return coops;
}

/**
 * K-18 Kennzahlen Stufe 1 zum Saisonstart (Konzept `k18-konzept.md`, Tabelle „Kennzahlen Stufe 1“): Wirkung der Regel, Knappheit,
 * Akademie, Markt, Liga 3, Nebenwirkungen. Je Liga bzw. für die Welt; ausgewertet in `analyse.ts` (`k18Rows`).
 */
function k18SeasonStart(w: World) {
  const season = w.season;
  const st = (p: { position: string } & Parameters<typeof overall>[0]) => toDisplay1(overall(p));
  const leagues: Record<number, Record<string, number>> = {};
  for (const lv of [1, 2, 3]) {
    const cs = w.clubs.filter((c) => c.matchplan && levelOfClub(w, c.id) === lv);
    const L = { clubs: cs.length, bind: 0, cost: 0, below: 0, fill: 0, young: 0, own18: 0, ownToi: 0, roster: 0, german: 0, missing: 0, acad: 0 };
    for (const c of cs) {
      const roster = squadOf(w, c.id), nation = homeNation(w, c.id);
      const map = new Map(roster.map((p) => [p.id, p]));
      const rule = rulesOf(w, c.id).young;
      L.roster += roster.length;
      L.german += roster.filter((p) => p.nationalities.includes(nation)).length / Math.max(1, roster.length);
      L.below += belowYouthLicence(w, c) ? 1 : 0;
      L.fill += fillStrength(w, c).skater / 10;
      L.young += roster.filter((p) => { const k = youngClass(p, season, nation); return k === 'u21' || k === 'u23'; }).length;
      // Eigengewächse unter den 18 Feldspielern, Eiszeit-Anteil der eigenen U23 (nach den Reihenanteilen)
      const plan = c.matchplan!;
      const dressed = dressedSkaterIds(plan).map((id) => map.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
      L.own18 += dressed.filter((p) => p.youthClub === c.id).length;
      let own = 0, tot = 0;
      plan.forwardLines.forEach((l, i) => l.forEach((id) => { const p = map.get(id); const s = plan.forwardShares[i] ?? 0; tot += s; if (p && p.youthClub === c.id && seasonAge(p, season) <= CONFIG.YOUNG.AGE_U23) own += s; }));
      plan.defensePairs.forEach((l, i) => l.forEach((id) => { const p = map.get(id); const s = plan.defenseShares[i] ?? 0; tot += s; if (p && p.youthClub === c.id && seasonAge(p, season) <= CONFIG.YOUNG.AGE_U23) own += s; }));
      L.ownToi += tot ? own / tot : 0;
      if (rule) {
        L.missing += planCheck(w, c.id)?.missing ?? 0;
        try {
          // bindet die Regel? Beste Aufstellung ohne Regel verletzt sie; Stärkekosten = ohne Regel minus Aufstellung nach der Regel
          const free = autoMatchplan(roster, { ...lineupOptions(w, c.id, roster), slots: undefined });
          const miss = planCheck(w, c.id, free)?.missing ?? 0;
          if (miss > 0) { L.bind++; L.cost += toDisplay1(teamStrength(free, map)) - Math.round(ruleStrength(w, c.id, autoMatchplan(roster, lineupOptions(w, c.id, roster)), roster)) / 10; }
        } catch { /* Kader unvollständig */ }
      }
    }
    leagues[lv] = L;
  }
  // Knappheit und Markt: deutsche Feldspieler nach Klasse
  const de = w.players.filter((p) => p.position !== 'G' && !p.youth && p.nationalities.includes('DE'));
  const young = de.filter((p) => seasonAge(p, season) <= CONFIG.YOUNG.AGE_U23);
  const free = young.filter((p) => !p.contract);
  const sal = (list: typeof de) => { const xs = list.filter((p) => p.contract && p.contract.role !== 'prospect' && Math.abs(st(p) - 11) <= 1).map((p) => p.contract!.salary); return xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : null; };
  const taken = w.players.filter((p) => p.youthClub && !p.youth && [20, 21].includes(seasonAge(p, season)));
  return {
    leagues,
    world: {
      players: w.players.length,
      youngGe11: young.filter((p) => st(p) >= 11).length,
      salYoung: sal(young), salPrime: sal(de.filter((p) => { const a = seasonAge(p, season); return a >= 24 && a <= 30; })),
      freeLt9: free.filter((p) => st(p) < 9).length, free9: free.filter((p) => st(p) >= 9 && st(p) < 11).length, freeGe11: free.filter((p) => st(p) >= 11).length,
      freeU21: free.filter((p) => seasonAge(p, season) <= CONFIG.YOUNG.AGE_U21).length, freeU23: free.filter((p) => seasonAge(p, season) > CONFIG.YOUNG.AGE_U21).length,
      taken2021: taken.length, taken2021Club: taken.filter((p) => p.contract).length,
    },
  };
}
