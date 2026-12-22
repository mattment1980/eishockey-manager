/**
 * T-14 Schicht 3 (Abdeckungsliste `docs/t14-daten/abdeckung-schicht3.md`, Abschnitt E): Messfühler für den Zustand über die Saison im Welt-Lauf.
 * Nur Zählen, ohne Dateizugriff und ohne Eingriff in die Welt – der Fingerabdruck bleibt gleich. Zielwerte und Auswertung in `analyse.ts`.
 * Gemessen wird am Morgen des Spieltags (Stand vor dem Spiel, wie `load.ts`), wöchentlich (erster Spieltag einer Kalenderwoche), zum
 * Saisonstart (nach der Sommerpause, vor dem 1. Spieltag) und zum Saisonende (vor der Sommerpause).
 */
import type { Fixture, Player, World } from '@ehm/schema';
import {
  CONFIG, SCHWERE_SPEC, TERMINE, RANDOM_EVENTS, cabinCamps, contractedTo, staffOfClub, cabinMood, cabinPairs, calmOf, staffLevel, clubOf, coachGrid, compOf, dayStrength, fitnessOf, freshOf, hasTrait,
  isFillTemp, isTemp, leagueDemand, moraleMiddle, mondayOf, pairKey, squadOf, teamStrength, toDisplay1, troublemakers,
} from '@ehm/core';
import { ZUSTAND_DEF } from './analyse.ts';
import { measuresCollector, type MeasuresLg } from './measures.ts';

/** Ergebnis eines Spiels, soweit der Sammler es braucht */
type Res = { score: [number, number]; decidedIn: string; playerStats: { playerId: string; toi: number }[] };

/** Kennzahlen des Zustands je Liga-Ebene und Saison */
export type StateLg = {
  /** A8/A9: aufgestellte Feldspieler vor dem Spiel – Form und Moral (Summe, Quadratsumme, Anteile über 70 bzw. unter 30) */
  dist: { n: number; form: number; formSq: number; formHi: number; formLo: number; mor: number; morSq: number; morHi: number; morLo: number };
  /** K3.3 (E3.16): Team-Spieltage, an denen die Tagesstärke mindestens TOP_GAP über der Nennstärke liegt */
  top: { teamGames: number; gapTop: number };
  /**
   * E3.34–E3.37 (Werte müssen hoch gehen können): je Team-Spiel der Schnitt der aufgestellten Feldspieler – Summen von Moral, Form,
   * Fitness (Kondition × Frische); Team-Spiele mit Moral ≥ TEAM_MOR_HI, Form ≥ TEAM_FORM_HI, Fitness ≥ TEAM_FIT_HI; Tagesstärke über
   * der Nennstärke in Stufen `TOP_BINS`; längste Folge von Team-Spielen mit Moral ≥ TEAM_MOR_HI je Verein und Saison
   */
  team: { n: number; mor: number; form: number; fit: number; morHi: number; formHi: number; fitHi: number; bins: number[]; runs: number[]; tempo?: number };
  /** E3.35/E3.41 zum Saisonende je Verein: Ø Moral-Mitte der Feldspieler (`moraleMiddle`) und Stufe der Heimkabine */
  mitte?: number[]; locker?: number[];
  /** KI-Maßnahmen und Führungsqualität (E3.52/E3.53) */
  measures?: MeasuresLg;
  /** Frage 8: je Spiel Tagesstärke Heim − Gast (Anzeigepunkte) und Heimsieg (1/0) – Siegchance nach realer Stärke wie `pairs` nach Nennstärke */
  dayPairs?: [number, number][];
  /** A23/A28: Tagesstärke minus Nennstärke der Aufstellung je Team-Spiel (Stärkepunkte) – [Anzahl, Summe] */
  gap: [number, number];
  /** A31: Zustand zum Saisonstart (alle Spieler im Kader); Chemie der Reihen und Paare der Aufstellung, Eingespieltheit der Systeme */
  start: { n: number; morale: number; form: number; chem: number; chemN: number; fam: number; famN: number };
  /** A33: Ø Eingespieltheit der Systeme zum Saisonstart, am ersten Spieltag im Januar und zum Saisonende */
  famPath: [number, number, number];
  /** A11/A38: Kabinenstimmung je Verein und Woche – Anzahl, Extreme (> +80 / < −80), Median der Saison */
  cabin: { n: number; ext: number; med: number };
  /** A12/A13: Ruhe im Verein je Woche; Ruhe zum Saisonstart je Verein; Vereine „gut gebaut“ zum Saisonstart; Kipp- und Euphorie-Phasen (Wochen) */
  calm: { clubs: string[]; start: Record<string, number>; well: string[]; kipp: [string, number][]; euph: [string, number][]; recover8: number; kippPhases: number; /** Ruhe je Spielwoche und Verein (gerundet) – Phasen über den Sommer hinweg (`longPhases`) */ weeks?: Record<string, number[]> };
  /** A10/A16: Beziehungen zum Saisonende je Verein (Summen), Vereins-Saisons mit zwei Lagern, Fanlieblinge (Summe, höchster Verein) */
  rel: { clubs: number; friends: number; enemies: number; best: number; campClubs: number; fanFav: number; fanFavMax: number };
  /** A14: Anlässe mit Handlung (`n`) und alle Anlässe einschließlich der stillen (`all`, Katalog RANDOM_EVENTS); Vereinsmonate */
  events: { n: number; all: number; /** schwere Zufallsereignisse (E3.49); fehlt in Läufen vor 22.12.2026 abends */ severe?: number; clubMonths: number };
  /** A17/A18/A36: Mittel der Vereine in der Saison – Termine aus P-12, Suspendierungen, Trainerwechsel, Auflösungen, Vereine mit Psychologe */
  means: Record<string, number>;
  /** A36: Unruhestifter – Vereinswochen mit Unruhestifter, Wochen gesamt, verschiedene Spieler, Vereins-Saisons mit Unruhestifter */
  trouble: { clubWeeks: number; weeks: number; players: number; clubSeasons: number };
  /** A37: Wechselwünsche (Bindung unter `BOND.WISH`) zum Saisonende – Summe, höchster Verein */
  wish: { players: number; maxClub: number };
  /** A20: längste Sieges- und Niederlagenserie der Liga; Verhältnis der Schwankung je 10-Spiele-Fenster zur Schwankung bei unabhängigen Spielen */
  series: { maxWin: number; maxLoss: number; varRatio: number };
  /** A22: Feldspieler ab 20 Spielen – Anzahl, davon Ø Eiszeit über 25 Minuten; Frische dieser Vielspieler vor dem Spiel */
  /** A22: Vielspieler; `freshMid` nur bei Vereinen mit mittlerem Physio und Athletiktrainer (8–14, E3.31) */
  heavy: { players: number; heavy: number; fresh: [number, number]; freshMid?: [number, number] };
  /** A32: Kurz-Trainingslager je Art, Vereine mit Lager, Verletzungen während eines Kurzlagers */
  camps: { clubs: number; withCamp: number; byKind: Record<string, number>; inj: number };
  /** A34: Team-Spiele mit Platzhaltern aus dem Nachwuchs wegen Personalmangels */
  temps: { teamGames: number; withTemp: number };
  /** A35: Vereine je Rasterstufe der Trainerschätzung (Stärkepunkte) zum Saisonstart */
  grid: Record<string, number>;
  /** A39: Playoff-Spiele [Heim, Gast, nominell Heim, nominell Gast, Tagesstärke Heim, Tagesstärke Gast, Heimsieg] */
  po: [string, string, number, number, number, number, number][];
  /** A3: Fangquote je Torhüter ab 20 Spielen (Hauptrunde) */
  sv: number[];
  /** T-14 E3.42/E3.43: Umfeld je Vereinswoche – Fanstimmung (Summe, Quadrate), Sponsorenstimmung, Vertrauen und Anteile unter 35 / unter 45 / ab 70
   * (Schwellen von Ultimatum, Vorstandsgeld und KI-Zeithorizont); Wechsel an der Vereinsspitze; Vereine mit Auftrag des Vorstands in der Saison */
  lead?: { n: number; fans: number; fansSq: number; spons: number; board: number; b35: number; b45: number; b70: number; resets: number; tasks: number; clubs: number };
};

const EGOS = ['egoist', 'diva', 'intrigant'] as const;
const P12_TERMINE = new Set(TERMINE.filter((t) => t.only === 'p12').map((t) => t.id));
const RANDOM_IDS = new Set(RANDOM_EVENTS.map((d) => d.id));
/** Anlässe mit Handlung (Entscheidung; R21/b3a „1–3 im Monat“), ohne die stillen */
const ACTION_IDS = new Set(RANDOM_EVENTS.filter((d) => !(d as { silent?: boolean }).silent).map((d) => d.id));
const blank = (): StateLg => ({
  dist: { n: 0, form: 0, formSq: 0, formHi: 0, formLo: 0, mor: 0, morSq: 0, morHi: 0, morLo: 0 },
  top: { teamGames: 0, gapTop: 0 },
  team: { n: 0, mor: 0, form: 0, fit: 0, morHi: 0, formHi: 0, fitHi: 0, bins: ZUSTAND_DEF.TOP_BINS.map(() => 0), runs: [], tempo: 0 },
  mitte: [], locker: [], dayPairs: [],
  gap: [0, 0],
  start: { n: 0, morale: 0, form: 0, chem: 0, chemN: 0, fam: 0, famN: 0 },
  famPath: [NaN, NaN, NaN],
  cabin: { n: 0, ext: 0, med: NaN },
  calm: { clubs: [], start: {}, well: [], kipp: [], euph: [], recover8: 0, kippPhases: 0 },
  rel: { clubs: 0, friends: 0, enemies: 0, best: 0, campClubs: 0, fanFav: 0, fanFavMax: 0 },
  events: { n: 0, all: 0, clubMonths: 0 },
  means: {},
  trouble: { clubWeeks: 0, weeks: 0, players: 0, clubSeasons: 0 },
  wish: { players: 0, maxClub: 0 },
  series: { maxWin: 0, maxLoss: 0, varRatio: NaN },
  heavy: { players: 0, heavy: 0, fresh: [0, 0], freshMid: [0, 0] },
  camps: { clubs: 0, withCamp: 0, byKind: {}, inj: 0 },
  temps: { teamGames: 0, withTemp: 0 },
  grid: {},
  po: [],
  sv: [],
  lead: { n: 0, fans: 0, fansSq: 0, spons: 0, board: 0, b35: 0, b45: 0, b70: 0, resets: 0, tasks: 0, clubs: 0 },
});

const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const r2 = (x: number) => Math.round(x * 100) / 100;

/** Phasen eines Wochenverlaufs, in denen `inside` mindestens `weeks` Wochen in Folge gilt: Länge je Phase */
function phases(xs: number[], inside: (v: number) => boolean, weeks: number): number[] {
  const out: number[] = [];
  let run = 0;
  for (const v of [...xs, NaN]) {
    if (!Number.isNaN(v) && inside(v)) { run++; continue; }
    if (run >= weeks) out.push(run);
    run = 0;
  }
  return out;
}

/** Eine Phase über Saisongrenzen: Länge in Spielwochen (der Sommer zählt nicht), Ebene zu Beginn; `ended` = vor dem Ende der Messung vorbei */
export type LongPhase = { id: string; lv: number; weeks: number; ended: boolean };
/** Phasen über mehrere Saisons. `seasons`: je Saison die Wochenwerte je Verein. Eine Phase läuft weiter, wenn der erste Wert der neuen Saison noch darin liegt */
export function longPhases(seasons: Map<string, { lv: number; calm: number[] }>[], inside: (v: number) => boolean, weeks: number): LongPhase[] {
  const out: LongPhase[] = [], run = new Map<string, { lv: number; n: number }>();
  const close = (id: string, ended: boolean) => { const r = run.get(id); if (r && r.n >= weeks) out.push({ id, lv: r.lv, weeks: r.n, ended }); run.delete(id); };
  for (const s of seasons) {
    for (const id of [...run.keys()]) if (!s.has(id)) close(id, false);
    for (const [id, x] of s) for (const v of x.calm) {
      if (!inside(v)) { close(id, true); continue; }
      const r = run.get(id);
      if (r) r.n++; else run.set(id, { lv: x.lv, n: 1 });
    }
  }
  for (const id of [...run.keys()]) close(id, false);
  return out;
}
/** Anteil (%) der Phasen, die mindestens `n` Wochen dauern; am Ende der Messung noch offene, kürzere Phasen zählen nicht mit (ihr Ende ist unbekannt) */
export function shareLasting(ps: LongPhase[], n: number): number {
  const known = ps.filter((p) => p.ended || p.weeks >= n);
  return known.length ? (100 * known.filter((p) => p.weeks >= n).length) / known.length : NaN;
}

/** „Gut gebaut“ (E3.10, nur Messgruppe): Finanzen Stufe ≤ 1, mindestens ein Leader, höchstens zwei Egoisten, Diven oder Intriganten */
export function wellBuilt(w: World, clubId: string): boolean {
  const c = clubOf(w, clubId);
  if (!c || (c.lead?.stage ?? 0) > ZUSTAND_DEF.WELL_STAGE_MAX) return false;
  const squad = squadOf(w, clubId);
  const leaders = squad.filter((p) => hasTrait(p, 'leader') > 0).length;
  const egos = squad.filter((p) => EGOS.some((id) => hasTrait(p, id) > 0)).length;
  return leaders >= ZUSTAND_DEF.WELL_LEADERS_MIN && egos <= ZUSTAND_DEF.WELL_EGOS_MAX;
}

/** Sammler für eine Saison des Welt-Laufs */
export function stateCollector(levels: number[]) {
  const S: Record<number, StateLg> = Object.fromEntries(levels.map((lv) => [lv, blank()]));
  const Z = ZUSTAND_DEF;
  const measures = measuresCollector(levels);
  const weekly = new Map<string, { lv: number; calm: number[]; cabin: number[]; trouble: number; camp: boolean }>();
  const troubleIds: Record<number, Set<string>> = Object.fromEntries(levels.map((lv) => [lv, new Set<string>()]));
  const seq = new Map<string, { lv: number; pts: number[] }>();
  const run = new Map<string, number>(), bestWin = new Map<string, number>(), bestLoss = new Map<string, number>();
  const freshOfPlayer = new Map<string, [number, number]>();
  const morRun = new Map<string, { lv: number; run: number; best: number }>();
  const dayGap = new Map<string, number>();
  const fxKey = (f: Fixture) => `${f.date}|${f.home}|${f.away}`;
  let lastWeek = '', start = '', janDone = false;
  const avgFam = (w: World, lv: number, levelOf: (id: string) => number | undefined) => {
    const xs = w.clubs.filter((c) => c.matchplan && levelOf(c.id) === lv).flatMap((c) => Object.values(c.familiarity));
    return mean(xs);
  };
  return {
    /** Saisonstart: Zustand nach dem Sommer (A31), Rasterstufen (A35), Ruhe und „gut gebaut“ (A12) */
    seasonStart(w: World, levelOf: (id: string) => number | undefined): void {
      start = w.date;
      measures.seasonStart(w, levelOf);
      for (const c of w.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const s = S[lv];
        for (const p of squadOf(w, c.id)) { s.start.n++; s.start.morale += p.condition.morale; s.start.form += p.condition.form; }
        for (const unit of [...c.matchplan.forwardLines, ...c.matchplan.defensePairs]) {
          for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) { s.start.chem += w.chemistry[pairKey(unit[i], unit[j])] ?? CONFIG.CHEM_START; s.start.chemN++; }
        }
        for (const v of Object.values(c.familiarity)) { s.start.fam += v; s.start.famN++; }
        const g = String(coachGrid(w, c.id));
        s.grid[g] = (s.grid[g] ?? 0) + 1;
        s.calm.clubs.push(c.id);
        s.calm.start[c.id] = Math.round(calmOf(w, c.id));
        if (wellBuilt(w, c.id)) s.calm.well.push(c.id);
      }
      for (const lv of levels) S[lv].famPath[0] = avgFam(w, lv, levelOf);
    },
    /** vor einem Spiel (Stand am Morgen des Spieltags): Verteilung, Top-Zustand, Frische je Spieler, Playoff-Stärken */
    game(pre: World, f: Fixture, lv: number): void {
      const s = S[lv];
      if (!s) return;
      const byId = new Map(pre.players.map((p) => [p.id, p]));
      const day: number[] = [], nom: number[] = [];
      for (const id of [f.home, f.away]) {
        const c = clubOf(pre, id);
        if (!c?.matchplan) { day.push(NaN); nom.push(NaN); continue; }
        const dressed = [...c.matchplan.forwardLines.flat(), ...c.matchplan.defensePairs.flat()].map((pid) => byId.get(pid)).filter((p): p is Player => !!p);
        for (const p of dressed) {
          const fo = p.condition.form, mo = p.condition.morale;
          s.dist.n++; s.dist.form += fo; s.dist.formSq += fo * fo; s.dist.mor += mo; s.dist.morSq += mo * mo;
          if (fo > Z.DIST_HI) s.dist.formHi++; if (fo < Z.DIST_LO) s.dist.formLo++;
          if (mo > Z.DIST_HI) s.dist.morHi++; if (mo < Z.DIST_LO) s.dist.morLo++;
          const fr = freshOfPlayer.get(p.id) ?? [0, 0];
          fr[0]++; fr[1] += freshOf(p.condition); freshOfPlayer.set(p.id, fr);
        }
        s.top.teamGames++;
        nom.push(toDisplay1(teamStrength(c.matchplan, byId)));
        const dem = leagueDemand(pre, c.id);
        day.push(toDisplay1(dayStrength(c.matchplan, byId, dem)));
        s.gap[0]++; s.gap[1] += day.at(-1)! - nom.at(-1)!;
        if (day.at(-1)! - nom.at(-1)! >= Z.TOP_GAP) s.top.gapTop++;
        if (dressed.length) {
          const avg = (g: (p: Player) => number) => dressed.reduce((t, p) => t + g(p), 0) / dressed.length;
          const mo = avg((p) => p.condition.morale), fo = avg((p) => p.condition.form), fi = avg((p) => fitnessOf(p.condition));
          const t = s.team;
          t.n++; t.mor += mo; t.form += fo; t.fit += fi; t.tempo = (t.tempo ?? 0) + avg((p) => p.skater.skating) / 10;
          if (mo >= Z.TEAM_MOR_HI) t.morHi++; if (fo >= Z.TEAM_FORM_HI) t.formHi++; if (fi - dem >= Z.TEAM_FIT_HI) t.fitHi++;
          const g = day.at(-1)! - nom.at(-1)!;
          Z.TOP_BINS.forEach((b, i) => { if (g >= b) t.bins[i]++; });
          const r = morRun.get(id) ?? { lv, run: 0, best: 0 };
          r.run = mo >= Z.TEAM_MOR_HI ? r.run + 1 : 0; r.best = Math.max(r.best, r.run);
          morRun.set(id, r);
        }
      }
      if (f.stage !== 'regular') s.po.push([f.home, f.away, r2(nom[0]), r2(nom[1]), r2(day[0]), r2(day[1]), 0]);
      else if (Number.isFinite(day[0]) && Number.isFinite(day[1])) dayGap.set(fxKey(f), day[0] - day[1]);
    },
    /** nach einem Spiel: Serien (A20), Platzhalter (A34), Ausgang der Playoff-Spiele (A39) */
    result(f: Fixture, lv: number, res: Res): void {
      const s = S[lv];
      if (!s) return;
      const [a, b] = res.score;
      const g = dayGap.get(fxKey(f));
      if (g !== undefined) { (s.dayPairs ??= []).push([r2(g), a > b ? 1 : 0]); dayGap.delete(fxKey(f)); }
      if (f.stage !== 'regular') { const last = s.po.at(-1); if (last && last[0] === f.home && last[1] === f.away && last[6] === 0) last[6] = a > b ? 1 : -1; }
      for (const [id, won] of [[f.home, a > b], [f.away, b > a]] as const) {
        const n = won ? Math.max(0, run.get(id) ?? 0) + 1 : Math.min(0, run.get(id) ?? 0) - 1;
        run.set(id, n);
        if (n > (bestWin.get(id) ?? 0)) bestWin.set(id, n);
        if (-n > (bestLoss.get(id) ?? 0)) bestLoss.set(id, -n);
        if (f.stage === 'regular') {
          const x = seq.get(id) ?? { lv, pts: [] };
          x.pts.push(won ? (res.decidedIn === 'REG' ? 3 : 2) : res.decidedIn === 'REG' ? 0 : 1);
          seq.set(id, x);
        }
        s.temps.teamGames++;
        if (res.playerStats.some((p) => isTemp(p.playerId) && !isFillTemp(p.playerId) && p.playerId.includes(`:${id}:`))) s.temps.withTemp++;
      }
    },
    /** nach einem Spieltag: Woche (Kabine, Ruhe, Unruhestifter, Lager), Eingespieltheit im Januar, Verletzungen im Kurzlager */
    day(before: World, after: World, levelOf: (id: string) => number | undefined): void {
      const wk = mondayOf(after.date);
      measures.changes(before, after, levelOf);
      if (!janDone && after.date >= `${start.slice(0, 4)}-12-31`) {
        janDone = true;
        for (const lv of levels) S[lv].famPath[1] = avgFam(after, lv, levelOf);
      }
      // neue Verletzungen während eines Kurzlagers
      const old = new Map(before.players.map((p) => [p.id, p.injury?.date]));
      for (const p of after.players) {
        if (!p.injury || !p.contract || old.get(p.id) === p.injury.date) continue;
        const c = clubOf(after, p.contract.clubId), lv = levelOf(p.contract.clubId);
        if (!c || !lv || !S[lv]) continue;
        if ((c.shortCamps ?? []).some((x) => x.season === after.season && p.injury!.date >= x.start && p.injury!.date < addDaysIso(x.start, x.days))) S[lv].camps.inj++;
      }
      // Wechsel an der Vereinsspitze (LEAD.RESET_*): Monate unter der Schwelle fallen auf 0 und das Vertrauen steht auf RESET_TO
      for (const c of after.clubs) {
        const b = clubOf(before, c.id), lv = levelOf(c.id);
        if (b?.lead && c.lead && lv && S[lv] && b.lead.lowMonths > 0 && c.lead.lowMonths === 0 && c.boardConfidence === CONFIG.LEAD.RESET_TO && b.boardConfidence !== c.boardConfidence) S[lv].lead!.resets++;
      }
      if (wk === lastWeek) return;
      lastWeek = wk;
      measures.week(after, levelOf);
      for (const c of after.clubs) {
        const lv0 = levelOf(c.id);
        if (c.matchplan && lv0 && S[lv0]) {
          const L = S[lv0].lead!, b = c.boardConfidence;
          L.n++; L.fans += c.mood.fans; L.fansSq += c.mood.fans ** 2; L.spons += c.mood.sponsors; L.board += b;
          if (b < 35) L.b35++; if (b < 45) L.b45++; if (b >= 70) L.b70++;
        }
      }
      for (const c of after.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const x = weekly.get(c.id) ?? { lv, calm: [], cabin: [], trouble: 0, camp: false };
        x.calm.push(calmOf(after, c.id));
        x.cabin.push(cabinMood(after, c.id));
        const pairs = cabinPairs(after, c.id);
        const tm = troublemakers(after, c.id, pairs);
        if (tm.length) { x.trouble++; tm.forEach((t) => troubleIds[lv].add(t.p.id)); }
        if (cabinCamps(after, c.id, pairs)) x.camp = true;
        weekly.set(c.id, x);
      }
    },
    /** Saisonende (vor der Sommerpause): Beziehungen, Mittel, Wechselwünsche, Lager, Vielspieler, Fangquoten; Auswertung der Wochen */
    end(w: World, levelOf: (id: string) => number | undefined): Record<number, StateLg> {
      for (const r of morRun.values()) S[r.lv]?.team.runs.push(r.best);
      measures.end(w, levelOf);
      for (const lv of levels) S[lv].measures = measures.out[lv];
      for (const c of w.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const sk = squadOf(w, c.id).filter((p) => p.position !== 'G');
        if (sk.length) (S[lv].mitte ??= []).push(sk.reduce((t, p) => t + moraleMiddle(w, p, c.id), 0) / sk.length);
        (S[lv].locker ??= []).push(c.venue.facilities.homeLocker);
      }
      const months = Math.max(1, (Date.parse(w.date) - Date.parse(start)) / 86400000 / 30.44);
      for (const lv of levels) S[lv].famPath[2] = avgFam(w, lv, levelOf);
      for (const c of w.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const s = S[lv];
        const squad = squadOf(w, c.id);
        const pairs = cabinPairs(w, c.id);
        s.rel.clubs++;
        s.rel.friends += pairs.filter((p) => p.value >= CONFIG.REL.FRIEND).length;
        s.rel.enemies += pairs.filter((p) => p.value <= CONFIG.REL.ENEMY).length;
        s.rel.best += squad.filter((p) => p.bestFriend && squad.some((q) => q.id === p.bestFriend)).length / 2;
        const fan = squad.filter((p) => p.fanFavorite).length;
        s.rel.fanFav += fan; s.rel.fanFavMax = Math.max(s.rel.fanFavMax, fan);
        const wish = squad.filter((p) => contractedTo(p, c.id) && p.bond && p.bond.value < CONFIG.BOND.WISH).length;
        s.wish.players += wish; s.wish.maxClub = Math.max(s.wish.maxClub, wish);
        const done = c.events.done.filter((d) => d.date >= start);
        s.events.n += done.filter((d) => ACTION_IDS.has(d.id)).length; s.events.all += done.filter((d) => RANDOM_IDS.has(d.id)).length; s.events.severe = (s.events.severe ?? 0) + done.filter((d) => SCHWERE_SPEC.some((x) => x.id === d.id)).length; s.events.clubMonths += months;
        s.lead!.clubs++; if (c.lead?.task && c.lead.task.season === w.season) s.lead!.tasks++;
        const add = (k: string, n = 1) => { s.means[k] = (s.means[k] ?? 0) + n; };
        for (const d of done) {
          if (P12_TERMINE.has(d.id)) add(d.id);
          if (d.id === 'suspendierung' || d.id === 'unruhestifterAufgeloest') add(d.id);
        }
        add('coachChanges', c.events.coaching.changes.filter((x) => x >= start).length);
        if (staffOfClub(w, c.id).some((x) => x.role === 'psychologist')) add('psyClubs');
        const camps = (c.shortCamps ?? []).filter((x) => x.season === w.season && x.done);
        s.camps.clubs++; if (camps.length) s.camps.withCamp++;
        for (const x of camps) s.camps.byKind[x.kind] = (s.camps.byKind[x.kind] ?? 0) + 1;
      }
      // Wochenverlauf: Kabine, Ruhe, Unruhestifter, Lager
      const cab: Record<number, number[]> = {};
      for (const [id, x] of weekly) {
        const s = S[x.lv];
        (cab[x.lv] ??= []).push(...x.cabin);
        s.cabin.n += x.cabin.length; s.cabin.ext += x.cabin.filter((v) => Math.abs(v) > Z.CABIN_EXTREME).length;
        s.trouble.clubWeeks += x.trouble; s.trouble.weeks += x.calm.length; if (x.trouble) s.trouble.clubSeasons++;
        if (x.camp) s.rel.campClubs++;
        (s.calm.weeks ??= {})[id] = x.calm.map(Math.round);
        for (const n of phases(x.calm, (v) => v < Z.KIPP_BELOW, Z.KIPP_WEEKS)) s.calm.kipp.push([id, n]);
        for (const n of phases(x.calm, (v) => v > Z.EUPH_ABOVE, Z.EUPH_WEEKS)) s.calm.euph.push([id, n]);
        // Rauchtest-Maß (nur Information): Einbruch unter die Kipp-Schwelle, binnen RECOVER_WEEKS Wochen wieder über die Zurück-Schwelle
        for (let i = 0; i < x.calm.length; i++) {
          if (x.calm[i] < Z.KIPP_BELOW && (i === 0 || x.calm[i - 1] >= Z.KIPP_BELOW)) {
            s.calm.kippPhases++;
            if (x.calm.slice(i + 1, i + 1 + Z.RECOVER_WEEKS).some((v) => v > Z.BACK_ABOVE)) s.calm.recover8++;
          }
        }
      }
      for (const lv of levels) {
        const s = S[lv];
        s.cabin.med = median(cab[lv] ?? []);
        s.trouble.players = troubleIds[lv].size;
        // Serien und Schwankung (A20)
        const ids = s.calm.clubs;
        s.series.maxWin = Math.max(0, ...ids.map((id) => bestWin.get(id) ?? 0));
        s.series.maxLoss = Math.max(0, ...ids.map((id) => bestLoss.get(id) ?? 0));
        const ratios: number[] = [];
        for (const id of ids) {
          const xs = seq.get(id)?.pts ?? [];
          const blocks = Math.floor(xs.length / Z.WINDOW);
          if (blocks < 2) continue;
          const m = mean(xs), v1 = mean(xs.map((x) => (x - m) ** 2));
          const sums = Array.from({ length: blocks }, (_, b) => xs.slice(b * Z.WINDOW, (b + 1) * Z.WINDOW).reduce((t, x) => t + x, 0));
          const ms = mean(sums), vs = mean(sums.map((x) => (x - ms) ** 2));
          if (v1 > 0) ratios.push(vs / (Z.WINDOW * v1));
        }
        s.series.varRatio = mean(ratios);
        // Vielspieler (A22) und Fangquote je Torhüter (A3) aus der Hauptrundenstatistik
        const comps = new Set(ids.map((id) => compOf(w, id)).filter((c): c is NonNullable<typeof c> => !!c));
        const pos = new Map(w.players.map((p) => [p.id, p.position]));
        for (const comp of comps) for (const [pid, st] of Object.entries(comp.stats.regular)) {
          if (!ids.includes(st.clubId) || st.gp < Z.MIN_GP) continue;
          if (pos.get(pid) === 'G') { if (st.sa > 0) s.sv.push(r2((100 * (st.sa - st.ga)) / st.sa)); continue; }
          s.heavy.players++;
          if (st.toi / st.gp / 60 > Z.HEAVY_TOI) {
            s.heavy.heavy++;
            const fr = freshOfPlayer.get(pid);
            if (fr) {
              s.heavy.fresh[0] += fr[0]; s.heavy.fresh[1] += fr[1];
              // E3.31: Ziel 80–82 % gilt bei mittlerem Personal – besseres Personal darf frischer halten
              const mid = (role: 'physio' | 'athleticsCoach') => { const v = staffLevel(w, st.clubId, role); return v >= Z.STAFF_MID[0] && v <= Z.STAFF_MID[1]; };
              if (mid('physio') && mid('athleticsCoach')) { s.heavy.freshMid![0] += fr[0]; s.heavy.freshMid![1] += fr[1]; }
            }
          }
        }
      }
      return S;
    },
  };
}

const addDaysIso = (iso: string, n: number) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);
