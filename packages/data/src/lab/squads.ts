/**
 * T-14 Schicht 5, Block 2 und 3 „Markt, Kader, Verein, Welt“: Messfühler für die übrigen Zeilen der Abdeckungsliste
 * (`docs/t14-daten/abdeckung-schicht5.md`). Liest die Welt und das Entscheidungsprotokoll nur. Auswertung: `squadValues.ts`.
 * Zeitpunkte: Mai (Plan nach der Saisonbilanz), 31. Juli, 1. September, letzter Spieltag; dazu jeder Abschluss einzeln.
 */
import type { Club, Player, World } from '@ehm/schema';
import {
  CONFIG, PROBE, ROLE_MAIN, ROSTER_MIN, aboveLeagueCap, academyDegree, ageOn, bidderOf, clubOf, coachSkill, contractedTo, expectedIncome, isImportDE, leagueStrengths, levelOfClub, marketValue, mondayOf,
  overall, playerIndex, posGroup, rulesOf, seasonAge, signedFor, squadOf, staffOfClub, starters, strengthForGoal, talentStars, teamStrength, toDisplay1, type ProbeEntry,
} from '@ehm/core';

const GOALS = ['survival', 'prePlayoffs', 'quarterfinal', 'semifinal', 'title'];
const st = (p: Player) => toDisplay1(overall(p));
const r2 = (v: number) => Math.round(v * 100) / 100;
export type Tally = Record<string, number>;
const add = (t: Tally, k: string, n = 1) => { t[k] = (t[k] ?? 0) + n; };

/** Ein Abschluss (KI oder automatische Zuteilung); `ratio` = Gehalt ohne Rabatte ÷ Basispreis des Spielers, `over` = Gehalt ÷ „bis“ des Platzes */
export type Deal = {
  date: string; club: string; lv: number; p: string; g: 'F' | 'D' | 'G'; q: number; age: number; imp: 0 | 1; ext: 0 | 1; season: number; now: 0 | 1;
  sal: number; ratio: number; years: number; n: number; final: 0 | 1; type: number; why: string | null; over: number | null; long: 0 | 1; ask: number; auto: 0 | 1;
};
export type Shot = { goal: number; need: number; strength: number; players: number; oneYear: number; signed: number; slots: number; swaps: number; items: Tally; rest: number; situation: string | null; announcedNeed: number | null; survivalNeed: number };
export type SquadRow = {
  id: string; lv: number; lid: string; style: Club['profile']; bidder: number; dynasty: 0 | 1; patron: 0 | 1;
  /** Ligaebene der Vorsaison (0 = neu) */
  prev: number;
  wish: number | null; goal: number | null; announced: number | null; final: number | null;
  may: Shot | null; sep: Shot | null;
  /** Kader am 1. September */
  squad: { n: number; F: number; D: number; G: number; imp: number; u23: number; ge12: number; ge13: number; aboveCap: number; top: number; mid: number; low: number; avg: number; max: number; years: [number, number, number]; badLeague: number; newcomers: number; staffShare: number; staffSkill: number; coach: number } | null;
  strength: number | null;
  /** Gehalt der Ausländer und der Deutschen bei Stärke 10–12: Summe, Zahl */
  pay: { imp: [number, number]; de: [number, number] } | null;
  /** Gerüst (Stufe 1 des Platzplans) belegt am letzten Spieltag: belegt, vorgesehen */
  core: [number, number] | null;
  /** Spieler über den 25 Plätzen am 31. Juli */
  tooMany: number | null;
  sponsor: number | null; upside: number | null; academy: number | null; dormant: number; youthCut: number;
  months: { n: number; ge1: number; ge2: number };
  requests: number; trust: number;
  /** Stammspieler, die in der Saison gingen: ersetzt binnen 6 Wochen bzw. Grund, warum nicht */
  left: Tally;
  /** lange Ausfälle von Stammspielern und Ersatz binnen 4 Wochen */
  outs: [number, number];
  /** Abschlüsse je Gebot ab November: Gebote, Abschlüsse (ohne eigene Spieler) */
  nov: [number, number];
  /** auslaufende Verträge, davon geblieben */
  expiring: [number, number];
  release: { n: number; gain: number; fee: number };
};
export type WorldRow = {
  /** Zu- und Abgänge der Welt nach Art; Spieler je Stärkeband am 1. September; Talente ohne Vertrag nach Ausgang */
  out: Tally; in: Tally; bands: Tally; talents: Tally;
  /** letzte Runde: Beginn je Monat und Art, letzte Gebote je Bietertyp und Stand, Stichtage ohne Zusage */
  finals: Tally; bids: Tally; undecided: number;
  /** Gebote und Abschlüsse je Monat; am 1. August verfallene und alle Gebote für die neue Saison; Gründe offener Plätze und abgelehnter Gebote */
  offers: Tally; expired: [number, number]; reasons: Tally; ruleBreaks: Tally;
  freeStaff: Tally; underMin: number;
};
export type SquadSeason = { clubs: SquadRow[]; world: WorldRow; deals: Deal[] };

const emptyWorld = (): WorldRow => ({ out: {}, in: {}, bands: {}, talents: {}, finals: {}, bids: {}, undecided: 0, offers: {}, expired: [0, 0], reasons: {}, ruleBreaks: {}, freeStaff: {}, underMin: 0 });
type Acc = Omit<SquadRow, 'id' | 'style'>;
const emptyAcc = (): Acc => ({
  lv: 0, lid: '', bidder: 0, dynasty: 0, patron: 0, prev: 0, wish: null, goal: null, announced: null, final: null, may: null, sep: null, squad: null, strength: null, pay: null, core: null, tooMany: null,
  sponsor: null, upside: null, academy: null, dormant: 0, youthCut: 0, months: { n: 0, ge1: 0, ge2: 0 }, requests: 0, trust: 0, left: {}, outs: [0, 0], nov: [0, 0], expiring: [0, 0], release: { n: 0, gain: 0, fee: 0 },
});
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const coreSlots = (c: Club) => (c.plan?.slots ?? []).filter((s) => CONFIG.SLOT_PLAN.TIER[s.line as keyof typeof CONFIG.SLOT_PLAN.TIER] === 1);

/** Warum ein Spieler nicht mehr in der Welt ist bzw. woher ein neuer kommt */
function exitKind(before: World, after: World, p: Player, abroad: ReadonlySet<string>): string {
  if (abroad.has(p.id)) return 'Ausland';
  if (p.youth) return 'Jugend aussortiert';
  if (p.contract && !clubOf(after, p.contract.clubId)?.matchplan) return 'Regionalliga';
  const age = ageOn(p.birthDate, after.date);
  return seasonAge(p, before.season) <= CONFIG.TALENT_EXIT.MAX_AGE ? 'Talent hört auf' : age >= CONFIG.BASE_PRICE.RETIRE_AGE ? 'Karriereende' : 'übrige';
}
function entryKind(before: World, p: Player, abroad: ReadonlySet<string>): string {
  if (abroad.has(p.id)) return 'Rückkehrer';
  if (p.youth) return 'Jugend';
  if (p.contract && !clubOf(before, p.contract.clubId)?.matchplan) return 'Neuling';
  if (p.youthClub && contractedTo(p, p.youthClub)) return 'eigener Nachwuchs';
  return isImportDE(p) ? 'neue Ausländer' : p.contract?.role === 'prospect' ? 'Notfall-Nachwuchs' : 'Nachschub';
}

export function squadCollector(w0: World) {
  let seen = 0, week = '';
  // alles zur Saison, in der es geschah (Saisonwechsel am 1. August)
  const worlds = new Map<number, WorldRow>(), dealsOf = new Map<number, Deal[]>();
  const worldOf = (s: number): WorldRow => { let x = worlds.get(s); if (!x) { x = emptyWorld(); worlds.set(s, x); } return x; };
  const rows = new Map<string, Acc>();
  const row = (season: number, id: string): Acc => { const k = `${season}|${id}`; let r = rows.get(k); if (!r) { r = emptyAcc(); rows.set(k, r); } return r; };
  const clubs = (w: World) => w.clubs.filter((c) => c.matchplan);
  const done = new Set<string>();
  /** Vereinszugehörigkeit am letzten Spieltag; Ligaebene der Vorsaison; aufgehobene Verträge (Spieler → Verein); Talente ohne Vertrag */
  let member = new Map<string, string>(), level = new Map<string, number>();
  const released = new Map<string, string>(), talents = new Map<string, string>(), outs: { club: string; season: number; g: string; date: string }[] = [];
  for (const p of w0.players) if (p.contract && !p.youth) member.set(p.id, p.contract.clubId);

  function shot(w: World, c: Club, S: (lid: string) => number[]): Shot {
    const p = c.plan!, items: Tally = {}, signed = signedFor(w, c.id, p.season);
    for (const i of p.invest?.items ?? []) add(items, i.pot, i.cost);
    return { goal: GOALS.indexOf(p.goal), need: p.need ?? p.strength, strength: p.strength, players: p.players, oneYear: p.oneYear, signed: signed.reduce((t, x) => t + x.salary, 0), slots: p.slots.filter((s) => s.playerId).length,
      swaps: p.swaps.length, items, rest: Math.max(0, p.spare), situation: p.invest?.situation ?? null, announcedNeed: p.announced ? r2(strengthForGoal(S(c.leagueId), p.announced)) : null, survivalNeed: r2(strengthForGoal(S(c.leagueId), 'survival')) };
  }
  /** Stärken je Liga nur einmal je Zeitpunkt */
  const strengthsOf = (w: World) => { const m = new Map<string, number[]>(); return (lid: string) => { let s = m.get(lid); if (!s) { s = leagueStrengths(w, clubs(w).filter((c) => c.leagueId === lid).map((c) => c.id)); m.set(lid, s); } return s; }; };

  function september(w: World): void {
    const world = worldOf(w.season);
    const byId = playerIndex(w), S = strengthsOf(w);
    for (const p of w.players) if (!p.youth) { const q = st(p); add(world.bands, q >= 13 ? 'ab 13' : q >= 11 ? '11–12' : q >= 9 ? '9–10' : q >= 7 ? '7–8' : 'unter 7'); }
    for (const s of w.staff) if (!s.contract) add(world.freeStaff, s.role === 'headCoach' ? 'Cheftrainer' : 'übrige');
    for (const [id, from] of talents) { const p = byId.get(id); if (!p) add(world.talents, 'aufgehört'); else add(world.talents, !p.contract ? 'offen' : contractedTo(p, from) ? 'übernommen' : 'anderer Verein'); }
    talents.clear();
    for (const c of clubs(w)) {
      const r = row(w.season, c.id), lv = levelOfClub(w, c.id), own = w.players.filter((p) => contractedTo(p, c.id) && !p.youth), sal = own.map((p) => p.contract!.salary).sort((a, b) => b - a);
      const g = { F: 0, D: 0, G: 0 };
      for (const p of own) g[posGroup(p.position)]++;
      const staff = staffOfClub(w, c.id), skill = (x: (typeof staff)[number]) => (x.role === 'headCoach' ? coachSkill(x) : toDisplay1(x.ratings[ROLE_MAIN[x.role]]));
      const staffPay = staff.reduce((t, x) => t + (x.contract?.salary ?? 0), 0), total = sal.reduce((t, x) => t + x, 0);
      const part = (a: number, b: number) => { const xs = sal.slice(Math.floor(a * sal.length), Math.max(1, Math.ceil(b * sal.length))); return xs.length ? Math.round(xs.reduce((t, x) => t + x, 0) / xs.length) : 0; };
      const years: [number, number, number] = [0, 0, 0];
      for (const p of own) years[Math.min(2, Math.max(0, p.contract!.untilSeason - w.season))]++;
      const pay = (imp: boolean): [number, number] => { const xs = own.filter((p) => isImportDE(p) === imp && st(p) >= 10 && st(p) <= 12); return [xs.reduce((t, p) => t + p.contract!.salary, 0), xs.length]; };
      r.prev = level.get(c.id) ?? 0; r.lv = lv; r.lid = c.leagueId;
      r.bidder = bidderOf(c); r.dynasty = c.dynasty ? 1 : 0; r.patron = c.profile === 'patron' ? 1 : 0;
      if (c.plan?.season === w.season) {
        r.sep = shot(w, c, S); r.wish = GOALS.indexOf(c.plan.wish); r.goal = GOALS.indexOf(c.plan.goal); r.announced = c.plan.announced ? GOALS.indexOf(c.plan.announced) : null; r.youthCut = c.plan.youthCut ?? 0;
        r.upside = Math.round(expectedIncome(w, c, c.plan.goal).sponsorUpside);
      }
      r.strength = r2(toDisplay1(teamStrength(c.matchplan!, byId)));
      r.squad = {
        n: own.length, ...g, imp: own.filter(isImportDE).length, u23: own.filter((p) => !isImportDE(p) && seasonAge(p, w.season) <= CONFIG.YOUNG.AGE_U23).length, ge12: own.filter((p) => st(p) >= 12).length, ge13: own.filter((p) => st(p) >= 13).length,
        aboveCap: own.filter((p) => aboveLeagueCap(w, p, c.id)).length, top: part(0, 0.15), mid: part(0.15, 0.7), low: part(0.7, 1), avg: part(0, 1), max: sal[0] ?? 0, years,
        badLeague: own.filter((p) => p.contract!.clauses.league !== null && p.contract!.clauses.league !== lv).length,
        newcomers: own.filter((p) => member.get(p.id) !== c.id && p.youthClub !== c.id).length,
        staffShare: staffPay / Math.max(1, staffPay + total), staffSkill: staff.length ? r2(staff.reduce((t, x) => t + skill(x), 0) / staff.length) : 0, coach: r2(Math.max(0, ...staff.filter((x) => x.role === 'headCoach').map(skill))),
      };
      if (r.squad.imp > rulesOf(w, c.id).importSlotsRoster) add(world.ruleBreaks, 'Ausländer über dem Limit');
      r.pay = { imp: pay(true), de: pay(false) };
      r.sponsor = marketValue(w, c).success;
      r.academy = r2(academyDegree(w, c)); r.dormant = Object.values(c.academy.dormant ?? {}).reduce((t: number, v) => t + (typeof v === 'number' ? v : 0), 0);
    }
  }

  function log(before: World, w: World): void {
    if (PROBE.log.length < seen) seen = 0;
    const list: ProbeEntry[] = PROBE.log.slice(seen);
    seen = PROBE.log.length;
    if (!list.length) return;
    const world = worldOf(w.season);
    const byId = playerIndex(before), later = playerIndex(w), month = w.date.slice(5, 7), summer = w.season !== before.season;
    for (const e of list) {
      if (e.kind === 'deal' || e.kind === 'assign') {
        const p = byId.get(e.ref!) ?? later.get(e.ref!), c = clubOf(before, e.club) ?? clubOf(w, e.club);
        if (!p || !c) continue;
        const season = e.data!.season, plan = c.plan?.season === season ? c.plan : null, slot = plan?.slots.find((s) => s.playerId === p.id), g = posGroup(p.position);
        // Mehrjahresvertrag über dem dauerhaften Geld (L13): zählt nur, wer damit über der Grenze steht
        const long = plan && e.data!.years > 1 ? signedFor(w, c.id, season).filter((x) => (x.p.nextContract && season > w.season ? x.p.nextContract : x.p.contract!).untilSeason > season).reduce((t, x) => t + x.salary, 0) > plan.players - plan.oneYear + 1000 : false;
        const d: Deal = {
          date: w.date, club: e.club, lv: c.matchplan ? levelOfClub(before, c.id) : 0, p: p.id, g, q: st(p), age: ageOn(p.birthDate, w.date), imp: isImportDE(p) ? 1 : 0, ext: e.option === 'Verlängerung' ? 1 : 0, season, now: season === w.season && !summer ? 1 : 0,
          sal: e.cost!, ratio: e.kind === 'assign' ? 1 : r2(e.value!), years: e.data!.years, n: e.data!.bidders ?? 0, final: e.data!.final ? 1 : 0, type: c.lead ? bidderOf(c) : 0, why: e.reason ?? null, over: e.kind === 'assign' ? r2(e.value!) : slot && slot.to > 0 ? r2(e.cost! / slot.to) : null, long: long ? 1 : 0, ask: r2(e.data!.ask ?? 1), auto: e.kind === 'assign' ? 1 : 0,
        };
        const all = dealsOf.get(w.season); if (all) all.push(d); else dealsOf.set(w.season, [d]);
        if (!d.auto) add(world.offers, `Abschluss ${month}`);
        if (released.get(p.id) === e.club && !d.ext) add(world.ruleBreaks, 'Rückkehr nach Aufhebung');
        if (!d.ext && !d.auto && d.now === 0 && (month >= '11' || month < '08')) row(w.season, e.club).nov[1]++;
      } else if (e.kind === 'offer') {
        if (e.chosen) { add(world.offers, `Gebot ${month}`); if (!e.option.startsWith('Verlängerung') && e.option !== 'Ersatz Abgang' && (month >= '11' || month < '08')) row(w.season, e.club).nov[0]++; }
        else if (e.option === 'Ersatz Abgang') add(row(w.season, e.club).left, `Versuch: ${e.reason}`);
        else add(world.reasons, (e.reason ?? '').replace(/^Plan \w+: /, 'Spieler: ').replace(/ \(.*\)$/, ''));
      } else if (e.kind === 'slot') add(world.reasons, e.reason!);
      else if (e.kind === 'finalOpen') add(world.finals, `${e.option} ${e.reason}`);
      else if (e.kind === 'final') add(world.bids, `${e.option}|${e.reason}|${!e.chosen ? 'steigt aus' : e.value! > 0 ? 'legt drauf' : 'bleibt'}`);
      else if (e.kind === 'undecided') world.undecided++;
      else if (e.kind === 'release' && e.option === 'Aufhebung' && e.chosen) {
        const r = row(w.season + 1, e.club).release; r.n++; r.gain += e.value!; r.fee += e.cost!;
        released.set(e.ref!, e.club);
      }
    }
  }

  return {
    /** nach jedem Schritt (Spieltag oder Sommertag); `before` = Welt davor */
    step(before: World, w: World): void {
      log(before, w);
      const world = worldOf(w.season);
      // Zu- und Abgänge der Welt
      if (before.players !== w.players) {
        const a = playerIndex(before), b = playerIndex(w), gone = new Set((w.abroad ?? []).map((x) => x.player.id)), away = new Set((before.abroad ?? []).map((x) => x.player.id));
        for (const p of before.players) {
          const q = b.get(p.id);
          if (!q) {
            const kind = exitKind(before, w, p, gone);
            add(world.out, kind);
            if (kind === 'Talent hört auf' && talentStars(p.hidden.potential) >= CONFIG.TALENT_EXIT.KEEP_STARS) add(world.ruleBreaks, '5-Sterne-Talent weg');
          } else if (p.youth && !q.youth && !q.contract) talents.set(p.id, p.youthClub ?? '');
          else if (p.youth && !q.youth && q.contract) add(world.talents, 'übernommen');
        }
        for (const p of w.players) if (!a.has(p.id)) add(world.in, entryKind(before, p, away));
      }
      // lange Ausfälle von Stammspielern
      if (before.season === w.season) for (const p of w.players) {
        if (!p.injury || !p.contract || p.youth) continue;
        const old = playerIndex(before).get(p.id);
        if (!old || old.injury?.date === p.injury.date || days(w.date, p.injury.out) < CONFIG.SQUAD.REQUEST_OUT_DAYS) continue;
        const g = posGroup(p.position);
        if (starters(before, p.contract.clubId, g).slice(0, CONFIG.SQUAD.REQUEST_STARTERS[g]).some((x) => x.id === p.id)) { outs.push({ club: p.contract.clubId, season: w.season, g, date: w.date }); row(w.season, p.contract.clubId).outs[0]++; }
      }
      // Mai: Plan nach der Saisonbilanz
      let S: ReturnType<typeof strengthsOf> | null = null;
      for (const c of clubs(w)) {
        const old = clubOf(before, c.id);
        if (c.plan && c.plan.phase === 2 && c.plan.season === w.season + 1 && old?.plan?.phase !== 2) row(c.plan.season, c.id).may = shot(w, c, S ??= strengthsOf(w));
        if (c.lead?.goalFinal && old?.lead && !old.lead.goalFinal) {
          const r = row(w.season, c.id), own = GOALS.indexOf(c.lead.squadGoal ?? c.seasonGoal ?? 'survival'), said = c.plan?.season === w.season ? c.plan.announced : old.plan?.season === w.season ? old.plan.announced : undefined;
          r.final = own; r.trust = said ? Math.max(0, GOALS.indexOf(said) - own) * CONFIG.LEAD.PLAN_MISS : 0;
        }
      }
      if (before.season !== w.season) {
        // Saisonwechsel: 31. Juli mit den Verträgen der alten Saison, dann die neuen
        for (const o of before.market.offers) if (o.forSeason === w.season) { world.expired[1]++; if (o.status === 'open') world.expired[0]++; }
        for (const c of clubs(before)) {
          const r = row(before.season, c.id), n = signedFor(before, c.id, w.season).length;
          row(w.season, c.id).tooMany = Math.max(0, n - (c.plan?.slots.length ?? 25));
          for (const p of before.players) if (contractedTo(p, c.id) && !p.youth && p.contract.untilSeason === before.season) { r.expiring[0]++; const q = playerIndex(w).get(p.id); if (q && contractedTo(q, c.id)) r.expiring[1]++; }
          level.set(c.id, levelOfClub(before, c.id));
        }
      }
      if (w.date.slice(0, 7) !== before.date.slice(0, 7)) for (const c of clubs(w)) { const m = row(w.season, c.id).months; m.n++; if ((c.lead?.stage ?? 0) >= 1) m.ge1++; if ((c.lead?.stage ?? 0) >= 2) m.ge2++; }
      const wk = mondayOf(w.date);
      if (wk !== week) {
        week = wk;
        for (const c of clubs(w)) { const sq = squadOf(w, c.id); if ((['G', 'D', 'F'] as const).some((g) => sq.filter((p) => posGroup(p.position) === g).length < ROSTER_MIN[g])) world.underMin++; }
      }
      const tag = `${w.season}-09-01`;
      if (w.date >= tag && !done.has(tag)) { done.add(tag); september(w); }
    },
    /** nach dem letzten Spiel, vor der Sommerpause */
    end(w: World): void {
      member = new Map(w.players.filter((p) => p.contract && !p.youth).map((p) => [p.id, p.contract!.clubId]));
      for (const c of clubs(w)) {
        const r = row(w.season, c.id);
        const core = coreSlots(c);
        // nach der Vorplanung steht hier der Platzplan der nächsten Saison: das Gerüst soll zum Saisonende stehen
        r.core = core.length ? [core.filter((s) => s.playerId).length, core.length] : null;
        r.requests = c.lead?.requests ?? 0;
        const mine = (dealsOf.get(w.season) ?? []).filter((d) => d.club === c.id && d.now), used = new Set<Deal>();
        const covered = (g: string, from: string, within: number) => { const d = mine.find((x) => !used.has(x) && x.g === g && days(from, x.date) >= 0 && days(from, x.date) <= within); if (d) used.add(d); return !!d; };
        for (const x of c.lead?.left ?? []) add(r.left, covered(x.group, x.date, 42) ? 'ersetzt' : r.left['Versuch: abgelehnt'] ? 'abgelehnt' : r.left['Versuch: zu teuer'] ? 'zu teuer' : r.left['Versuch: kein Passender'] ? 'kein Passender' : 'kein Versuch');
        for (const x of outs.filter((o) => o.club === c.id && o.season === w.season)) if (covered(x.g, x.date, 28)) r.outs[1]++;
      }
      outs.length = 0;
    },
    /** nach der Sommerpause: alles zur Saison `season` (August bis Juli) */
    take(w: World, season: number): SquadSeason {
      const out: SquadRow[] = [];
      for (const [k, r] of [...rows]) {
        const [s, id] = k.split('|');
        if (Number(s) !== season) continue;
        rows.delete(k);
        const c = clubOf(w, id);
        if (c && r.squad) out.push({ id, style: c.profile, ...r });
      }
      const res = { clubs: out, world: worldOf(season), deals: dealsOf.get(season) ?? [] };
      worlds.delete(season); dealsOf.delete(season);
      seen = PROBE.log.length;
      return res;
    },
  };
}
