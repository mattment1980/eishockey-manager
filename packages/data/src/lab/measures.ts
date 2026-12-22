/**
 * T-14 S3 Punkt 5, E3.52/E3.53: Messung der KI-Maßnahmen im Welt-Lauf – Führungsqualität je Verein, Trainerwechsel je Weg, Trennungen und woran sie
 * scheitern, Kapitäne, Mäzen, Aktionen für den Vorstand. Nur Zählen; Auswertung `measuresReport` (Teil von `schicht3.md`).
 */
import type { World } from '@ehm/schema';
import { cabinMood, calmOf, clubOf, coachCandidates, coachCase, coachSkill, compOf, fixturesOfClub, hasPatron, leagueCoachSkill, playerIndex, regularTableOf, releaseFee, severance, staffOfClub, teamStrength, toDisplay, troubleCheck } from '@ehm/core';
import { ZUSTAND_DEF as Z, type Run } from './analyse.ts';

type Way = 'krise' | 'ziel' | 'sommer';
export type MeasuresLg = {
  /** je Verein zum Saisonstart: Führungsqualität (1–20: Können des Cheftrainers und Motivation des Ratgebers, je halb) und Mannschaftsstärke */
  lead: Record<string, [number, number]>;
  /** Trainerwechsel: Verein, Spielwoche (Sommer −1), Weg; Abfindungen in der Saison */
  coach: [string, number, Way][]; coachCost: number;
  /** je Wechsel in der Saison: passende Kandidaten, neuer − alter Trainer, neuer − Ligaschnitt (Punkte), Vertrauen davor; Vereinswochen, in denen kein Nachfolger zu haben ist */
  coachPick: [number, number, number, number][]; coachNone: number; coachWant: number; freeCoaches: number;
  /** je Verein und Spielwoche: Platz, Fans, Vorstand, Kabine, Siege, Verlängerungen, Niederlagen (regulär, laufend); Saisonziel */
  log: Record<string, { goal: string | null; w: number[][] }>;
  /** Trennungen von Unruhestiftern: Verein, Spielwoche; Abfindungen; Vereinswochen, in denen eine Trennung an … scheitert */
  release: [string, number][]; releaseCost: number; blocked: Record<string, number>;
  /** Kapitäne zum Saisonende: Vereine mit Kapitän, davon drückt er die Kabine, Summe seiner Wirkung; Wechsel mit Wirkung */
  captains: number; captainHurt: number; captainSum: number; captainChange: number;
  /** Mäzen: Ehrungen; Krisenwochen von Mäzen-Vereinen, davon Stimmung unter 60 */
  honor: number; patronCrisis: [number, number];
  actions: Record<string, number>;
};
const blank = (): MeasuresLg => ({ lead: {}, coach: [], coachCost: 0, coachPick: [], coachNone: 0, coachWant: 0, freeCoaches: 0, log: {}, release: [], releaseCost: 0, blocked: {}, captains: 0, captainHurt: 0, captainSum: 0, captainChange: 0, honor: 0, patronCrisis: [0, 0], actions: {} });
type LevelOf = (id: string) => number | undefined;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Sammler für eine Saison; `out[Ebene]` */
export function measuresCollector(levels: number[]) {
  const out: Record<number, MeasuresLg> = Object.fromEntries(levels.map((lv) => [lv, blank()]));
  const week = new Map<string, number>();
  let start = '';
  return {
    out,
    seasonStart(w: World, levelOf: LevelOf): void {
      start = w.date;
      const byId = playerIndex(w);
      for (const c of w.clubs) {
        const S = out[levelOf(c.id) ?? 0];
        if (!c.matchplan || !S) continue;
        const staff = staffOfClub(w, c.id), head = staff.find((s) => s.role === 'headCoach');
        const adviser = staff.find((s) => s.role === 'psychologist') ?? staff.find((s) => s.role === 'assistantCoach');
        S.lead[c.id] = [r1(((head ? coachSkill(head) : 1) + (adviser ? toDisplay(adviser.ratings.motivation) : 1)) / 2), r1(teamStrength(c.matchplan, byId))];
        // Wechsel im Sommer davor: nach dem letzten Spiel, vor dem ersten der neuen Saison
        const last = c.events.done.filter((d) => d.id === 'trainerWechsel' && d.option === 'sommer').at(-1);
        if (last && Date.parse(start) - Date.parse(last.date) < 200 * 86400000) S.coach.push([c.id, -1, 'sommer']);
      }
    },
    /** nach jedem Spieltag: Wechsel und Trennungen seit `before` */
    changes(before: World, after: World, levelOf: LevelOf): void {
      for (const c of after.clubs) {
        const b = clubOf(before, c.id), S = out[levelOf(c.id) ?? 0];
        if (!b || !S || b === c) continue;
        if (c.events.coaching.changes.length > b.events.coaching.changes.length) {
          const goal = c.events.done.some((d) => d.id === 'trainerWechsel' && d.option === 'ziel' && d.date > before.date && d.date <= after.date);
          S.coach.push([c.id, week.get(c.id) ?? 0, goal ? 'ziel' : 'krise']);
          const old = staffOfClub(before, c.id).find((s) => s.role === 'headCoach');
          if (old) S.coachCost += severance(before, old);
          const next = staffOfClub(after, c.id).find((s) => s.role === 'headCoach');
          if (old && next) S.coachPick.push([coachCandidates(before, b, before.date).length, r1(coachSkill(next) - coachSkill(old)), r1(coachSkill(next) - leagueCoachSkill(after, c.id, coachSkill(next))), r1(b.boardConfidence)]);
        }
        for (const d of c.events.done) if (d.id === 'unruhestifterAufgeloest' && d.date > before.date && d.date <= after.date) {
          S.release.push([c.id, week.get(c.id) ?? 0]);
          const p = before.players.find((x) => x.id === d.subjects?.[0]);
          if (p) S.releaseCost += releaseFee(before, p);
        }
      }
    },
    /** einmal je Spielwoche */
    week(w: World, levelOf: LevelOf): void {
      for (const c of w.clubs) {
        const S = out[levelOf(c.id) ?? 0];
        if (!c.matchplan || !S) continue;
        week.set(c.id, (week.get(c.id) ?? 0) + 1);
        if (coachCase(w, c, w.date)) { S.coachWant++; if (!coachCandidates(w, c, w.date).length) S.coachNone++; }
        const res = fixturesOfClub(w, c.id).filter((f) => f.result && f.stage === 'regular');
        const won = (f: (typeof res)[number]) => (f.home === c.id) === (f.result!.score[0] > f.result!.score[1]);
        const reg = res.filter((f) => f.result!.decidedIn === 'REG'), wins = reg.filter(won).length, comp = compOf(w, c.id);
        const place = comp ? regularTableOf(w, comp, c.leagueId).findIndex((x) => x.clubId === c.id) + 1 : 0;
        (S.log[c.id] ??= { goal: c.seasonGoal ?? null, w: [] }).w.push([place, r1(c.mood.fans), r1(c.boardConfidence), r1(cabinMood(w, c.id)), wins, res.length - reg.length, reg.length - wins]);
        const r = troubleCheck(w, c, w.date);
        if (r && 'blocked' in r) S.blocked[r.blocked] = (S.blocked[r.blocked] ?? 0) + 1;
        if (hasPatron(c) && calmOf(w, c.id) < Z.KIPP_BELOW) { S.patronCrisis[0]++; if (c.backer.mood < 60) S.patronCrisis[1]++; }
      }
    },
    end(w: World, levelOf: LevelOf): void {
      for (const c of w.clubs) {
        const S = out[levelOf(c.id) ?? 0];
        if (!c.matchplan || !S) continue;
        if (c.matchplan.captain) {
          const none = { ...w, clubs: w.clubs.map((x) => (x.id === c.id ? { ...x, matchplan: { ...x.matchplan!, captain: null } } : x)) };
          const d = cabinMood(w, c.id) - cabinMood(none, c.id);
          S.captains++; S.captainSum += d; if (d < -1) S.captainHurt++;
        }
        S.freeCoaches = w.staff.filter((s) => s.role === 'headCoach' && !s.contract).length;
        S.captainChange += c.events.done.filter((d) => d.id === 'kapitaenWechsel' && d.date >= start).length;
        if (c.events.rules.some((x) => x.id === 'maezenGeehrt' && x.season === w.season)) S.honor++;
        for (const g of c.stadium.games) if (g.actionId === 'benefiz' || g.actionId === 'kindertag') S.actions[g.actionId] = (S.actions[g.actionId] ?? 0) + 1;
      }
    },
  };
}

// ---------------------------------------------------------------- Auswertung

type Rec = { lv: number; third: number; q: number; str: number; weeks: number[]; next: number | null };
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const longest = (xs: number[], inside: (v: number) => boolean) => { let n = 0, m = 0; for (const x of xs) { n = inside(x) ? n + 1 : 0; m = Math.max(m, n); } return m; };
const kipp = (xs: number[]) => longest(xs, (v) => v < Z.KIPP_BELOW) >= Z.KIPP_WEEKS;
const euph = (xs: number[]) => longest(xs, (v) => v > Z.EUPH_ABOVE) >= Z.EUPH_WEEKS;
const f0 = (x: number) => (Number.isNaN(x) ? '–' : x.toFixed(0));
const f1 = (x: number) => (Number.isNaN(x) ? '–' : x.toFixed(1).replace('.', ','));

/** Vereins-Saisons mit Drittel der Führungsqualität innerhalb ihrer Liga und Saison, um die Mannschaftsstärke bereinigt (Rest einer Geraden) */
function leadRecords(runs: Run[]): Rec[] {
  const out: Rec[] = [];
  for (const run of runs) run.data.forEach((s, i) => {
    if (i < Z.SKIP_SEASONS) return;
    const nextStart = new Map(run.data[i + 1]?.leagues.flatMap((l) => Object.entries(l.state?.calm.start ?? {})) ?? []);
    for (const l of s.leagues) {
      const M = l.state?.measures, weeks = l.state?.calm.weeks;
      if (!M || !weeks) continue;
      const xs = Object.entries(M.lead).filter(([id]) => weeks[id]);
      const mq = mean(xs.map(([, x]) => x[0])), ms = mean(xs.map(([, x]) => x[1]));
      const varS = mean(xs.map(([, x]) => (x[1] - ms) ** 2));
      const k = varS > 0 ? mean(xs.map(([, x]) => (x[0] - mq) * (x[1] - ms))) / varS : 0;
      const sorted = xs.map(([id, [q, str]]) => ({ id, q, str, rest: q - mq - k * (str - ms) })).sort((a, b) => b.rest - a.rest);
      sorted.forEach((x, j) => out.push({ lv: l.lv, third: Math.floor((3 * j) / sorted.length), q: x.q, str: x.str, weeks: weeks[x.id], next: nextStart.get(x.id) ?? null }));
    }
  });
  return out;
}

/** Abschnitt für `schicht3.md`: Führungsdrittel und Zähler je Stand */
export function measuresReport(stands: { key: string; runs: Run[] }[]): string[] {
  const md: string[] = [];
  for (const { key, runs } of stands) {
    const recs = leadRecords(runs);
    if (!recs.length) continue;
    md.push(`## KI-Maßnahmen (E3.52/E3.53): Stand ${key}`, '', 'Gut, mittel, schwach geführt = Drittel je Liga und Saison nach Können des Cheftrainers und Motivation von Psychologe bzw. Co-Trainer, um die Mannschaftsstärke bereinigt.', '',
      '| Liga | Führung | Vereins-Saisons | Ø Können | Ø Stärke | Ø Ruhe | mit Krise (%) | längste Krise Ø (Wochen) | erholt zum Saisonstart (%) | mit Euphorie (%) | längste Euphorie Ø (Wochen) |', '|---|---|---|---|---|---|---|---|---|---|---|');
    for (const lv of [0, 1, 2, 3]) for (const t of [0, 1, 2]) {
      const xs = recs.filter((r) => (!lv || r.lv === lv) && r.third === t);
      if (!xs.length) continue;
      const K = xs.filter((r) => kipp(r.weeks)), E = xs.filter((r) => euph(r.weeks)), N = K.filter((r) => r.next !== null);
      md.push(`| ${lv ? lv : 'alle'} | ${['gut', 'mittel', 'schwach'][t]} | ${xs.length} | ${f1(mean(xs.map((r) => r.q)))} | ${f1(mean(xs.map((r) => r.str)))} | ${f0(mean(xs.flatMap((r) => r.weeks)))} | ${f1((100 * K.length) / xs.length)} | ${f0(mean(K.map((r) => longest(r.weeks, (v) => v < Z.KIPP_BELOW))))} | ${f0((100 * N.filter((r) => r.next! > Z.BACK_ABOVE).length) / N.length)} (von ${N.length}) | ${f1((100 * E.length) / xs.length)} | ${f0(mean(E.map((r) => longest(r.weeks, (v) => v > Z.EUPH_ABOVE))))} |`);
    }
    md.push('', '| Zähler (je Liga und Saison auf 14 Vereine) | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|');
    const seasons = (lv: number) => runs.flatMap((r) => r.data.slice(Z.SKIP_SEASONS).flatMap((s) => s.leagues.filter((l) => l.lv === lv && l.state?.measures).map((l) => ({ M: l.state!.measures!, teams: l.teams }))));
    const row = (label: string, f: (M: MeasuresLg) => number, dig = f1) => md.push(`| ${label} | ${[1, 2, 3].map((lv) => { const xs = seasons(lv); const n = xs.reduce((t, x) => t + x.teams, 0); return dig(n ? (14 * xs.reduce((t, x) => t + f(x.M), 0)) / n : NaN); }).join(' | ')} |`);
    for (const [w, n] of [['krise', 'Krise'], ['ziel', 'Saisonziel verfehlt'], ['sommer', 'Sommer']] as [Way, string][]) row(`Trainerwechsel: ${n}`, (M) => M.coach.filter((x) => x[2] === w).length);
    row('Abfindungen Trainer in der Saison (T€)', (M) => M.coachCost / 1000, f0);
    const picks = (lv: number) => seasons(lv).flatMap((x) => x.M.coachPick);
    const pickRow = (label: string, f: (x: [number, number, number, number]) => number) => md.push(`| ${label} | ${[1, 2, 3].map((lv) => f1(mean(picks(lv).map(f)))).join(' | ')} |`);
    pickRow('Wechsel in der Saison: passende Nachfolger Ø', (x) => x[0]);
    pickRow('Wechsel in der Saison: neuer gegen alten Trainer Ø (Punkte Können)', (x) => x[1]);
    pickRow('Wechsel in der Saison: neuer Trainer gegen Ligaschnitt Ø', (x) => x[2]);
    row('Vereinswochen, in denen der Vorstand wechseln will', (M) => M.coachWant);
    row('davon ohne passenden Nachfolger', (M) => M.coachNone);
    md.push(`| Freie Cheftrainer am Saisonende (Welt) | ${[1, 2, 3].map((lv) => f0(mean(seasons(lv).map((x) => x.M.freeCoaches)))).join(' | ')} |`);
    row('Trennungen von Unruhestiftern', (M) => M.release.length);
    row('Abfindungen Unruhestifter (T€)', (M) => M.releaseCost / 1000, f0);
    for (const [k, n] of [['protected', 'nur geschützte Spieler'], ['money', 'Geld'], ['stage', 'Eskalationsstufe'], ['minimum', 'Mindestbesetzung'], ['gap', 'Pause seit der letzten']]) row(`Trennung scheitert an: ${n} (Vereinswochen)`, (M) => M.blocked[k] ?? 0);
    row('Kapitänswechsel mit Wirkung', (M) => M.captainChange);
    row('Kapitäne, die die Kabine um mehr als 1 Punkt drücken', (M) => M.captainHurt);
    row('Ehrungen des Mäzens', (M) => M.honor);
    row('Benefizspiele / Kindertage in der Krise', (M) => (M.actions.benefiz ?? 0) + (M.actions.kindertag ?? 0));
    md.push(`| Wirkung des Kapitäns auf die Kabine Ø (Punkte) | ${[1, 2, 3].map((lv) => { const xs = seasons(lv); return f1(xs.reduce((t, x) => t + x.M.captainSum, 0) / xs.reduce((t, x) => t + x.M.captains, 0)); }).join(' | ')} |`,
      `| Mäzen-Vereine in Krisenwochen: Stimmung unter 60 (%) | ${[1, 2, 3].map((lv) => { const xs = seasons(lv); return f0((100 * xs.reduce((t, x) => t + x.M.patronCrisis[1], 0)) / xs.reduce((t, x) => t + x.M.patronCrisis[0], 0)); }).join(' | ')} |`);
    // Nach einem Trainerwechsel: neue Krise ab der 5. Woche danach oder in der nächsten Saison
    const after = (way: Way) => {
      let n = 0, again = 0;
      for (const run of runs) run.data.forEach((s, i) => {
        if (i < Z.SKIP_SEASONS) return;
        const next = new Map(run.data[i + 1]?.leagues.flatMap((l) => Object.entries(l.state?.calm.weeks ?? {})) ?? []);
        for (const l of s.leagues) for (const [id, wk, w] of l.state?.measures?.coach ?? []) {
          if (w !== way) continue;
          n++;
          if (kipp((l.state?.calm.weeks?.[id] ?? []).slice(Math.max(0, wk + 5))) || kipp(next.get(id) ?? [])) again++;
        }
      });
      return n ? `${f0((100 * again) / n)} % (von ${n})` : '–';
    };
    md.push('', `Krise ab der 5. Woche nach dem Trainerwechsel oder in der Saison danach: Weg Krise ${after('krise')} · Saisonziel ${after('ziel')} · Sommer ${after('sommer')}. Abfindungen im Sommer sind nicht gemessen.`, '');
  }
  return md;
}
