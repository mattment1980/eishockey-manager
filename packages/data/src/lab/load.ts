/**
 * Kennzahlen zu Kondition, Frische und Belastungssteuerung (P-25, Bauanleitung Abschnitt 11) für den Welt-Lauf:
 * sammelt je Liga-Ebene und Saison Summen an den Spieltagen (Stand vor dem Spiel) und am Saisonende. Ohne Dateizugriff.
 * Zielwerte stehen in `analyse.ts`; hier nur Zählen. Gruppen nach Staff-Wert (1–20): niedrig bis 7, mittel 8–14, hoch ab 15.
 */
import type { Fixture, World } from '@ehm/schema';
import { CONFIG, clubOf, conditioningBase, diagnosticsCost, fitnessOf, freshOf, injuryStatus, p25On, rotatePlan, shortCampCost, squadOf, staffLevel } from '@ehm/core';

/** [Anzahl, Summe] */
export type Acc = [number, number];
export type Tier = 'lo' | 'mid' | 'hi';
export type LoadLg = {
  /** aufgestellte Feldspieler vor dem Spiel: Fitness (Kondition × Frische / 100), Frische, Kondition */
  fit: Acc; fresh: Acc; cond: Acc;
  /** Messpunkte mit Frische unter dem roten Bereich */
  low: number;
  /** Frische in Wochen der Phase „Zuspitzen“ */
  peak: Acc;
  /** Kondition im März (Hauptrunde): alle, und nach Wert des Athletiktrainers */
  condMar: Acc; condMarBy: Record<Tier, Acc>;
  /** Kondition über dem eigenen Grundniveau in den Playoffs, nach Wert des Athletiktrainers (F33) */
  condPo: Record<Tier, Acc>;
  /** Fitness nach Ausdauer des Spielers (F21): niedrig bis 7, hoch ab 11 */
  fitStamina: { lo: Acc; hi: Acc };
  /** Vereine × Spieltage; Summe der Verletzten und der Spieler im Aufbau; Spieltage mit vier und mehr Verletzten */
  teamDays: number; injured: number; rehab: number; four: number;
  /** abgeschlossene oder laufende Verletzungen nach Weg in der Phase „angeschlagen“; Rückfälle */
  ways: Record<'play' | 'wait' | 'physio' | 'clinic' | 'none', number>; relapses: number;
  /** Rotation des Co-Trainers je Vereinsspiel und gebremste Wochen, nach Wert des Co-Trainers */
  rot: Record<Tier, { games: number; rest: number; dosed: number }>;
  brake: Record<Tier, { weeks: number; braked: number }>;
  /** Geld je Verein und Saison (€): Diagnostik, Kurz-Trainingslager, Spezialklinik; höchster Verein; Vereine je Diagnostik-Stufe */
  money: { clubs: number; diag: number; camps: number; clinic: number; max: number; levels: number[] };
};
/** Niederlagenserien einer Liga-Ebene in einer Saison (O-52): längste Serie je Verein – die drei längsten mit Verein, dazu Zahl der Vereine ab 10 / 15 / 20 Niederlagen in Folge */
export type StreakLg = { clubs: number; max: number; ge10: number; ge15: number; ge20: number; top: [string, number][] };

const tier = (v: number): Tier => (v >= 15 ? 'hi' : v >= 8 ? 'mid' : 'lo');
const acc = (): Acc => [0, 0];
const add = (a: Acc, v: number) => { a[0]++; a[1] += v; };
const tiers = <T>(f: () => T): Record<Tier, T> => ({ lo: f(), mid: f(), hi: f() });
const blank = (): LoadLg => ({
  fit: acc(), fresh: acc(), cond: acc(), low: 0, peak: acc(), condMar: acc(), condMarBy: tiers(acc), condPo: tiers(acc), fitStamina: { lo: acc(), hi: acc() },
  teamDays: 0, injured: 0, rehab: 0, four: 0, ways: { play: 0, wait: 0, physio: 0, clinic: 0, none: 0 }, relapses: 0,
  rot: tiers(() => ({ games: 0, rest: 0, dosed: 0 })), brake: tiers(() => ({ weeks: 0, braked: 0 })),
  money: { clubs: 0, diag: 0, camps: 0, clinic: 0, max: 0, levels: [0, 0, 0, 0] },
});

/** Sammler für eine Saison; mit Schalter aus liefert `end` nichts */
export function loadCollector(levels: number[]) {
  const on = p25On();
  const S: Record<number, LoadLg> = Object.fromEntries(levels.map((lv) => [lv, blank()]));
  const weeks = new Set<string>();
  const injuries = new Map<string, { lv: number; way: keyof LoadLg['ways']; relapses: number }>();
  return {
    /** Schalter an: gemessen wird am Morgen des Spieltags (nach Erholung und Training der Tage davor) */
    on,
    /** vor einem Spiel: Zustand der Aufgestellten beider Vereine, Rotation, Bremse */
    game(before: World, f: Fixture, lv: number): void {
      if (!on) return;
      const s = S[lv];
      for (const id of [f.home, f.away]) {
        const c = clubOf(before, id);
        if (!c?.matchplan) continue;
        const squad = squadOf(before, id), byId = new Map(squad.map((p) => [p.id, p]));
        const ath = tier(staffLevel(before, id, 'athleticsCoach')), co = tier(staffLevel(before, id, 'assistantCoach'));
        const peak = c.training.week?.phase === 'peak';
        for (const pid of [...c.matchplan.forwardLines.flat(), ...c.matchplan.defensePairs.flat()]) {
          const p = byId.get(pid);
          if (!p) continue;
          const fresh = freshOf(p.condition), cond = p.condition.conditioning, fit = fitnessOf(p.condition);
          add(s.fit, fit); add(s.fresh, fresh); add(s.cond, cond);
          if (fresh < CONFIG.LOAD.FRESH_RED) s.low++;
          if (peak) add(s.peak, fresh);
          if (f.stage === 'regular' && f.date.slice(5, 7) === '03') { add(s.condMar, cond); add(s.condMarBy[ath], cond); }
          if (f.stage !== 'regular') add(s.condPo[ath], cond - conditioningBase(p));
          const stamina = p.skater.stamina / 10;
          if (stamina <= 7) add(s.fitStamina.lo, fit); else if (stamina >= 11) add(s.fitStamina.hi, fit);
        }
        const moves = rotatePlan(before, c, c.matchplan, squad, f.date).moves.filter((m) => m.by === 'coach');
        const r = s.rot[co];
        r.games++; r.rest += moves.filter((m) => m.kind === 'rest').length; r.dosed += moves.filter((m) => m.kind === 'dosed').length;
        const wk = c.training.week;
        if (wk && !weeks.has(`${id}:${wk.start}`)) { weeks.add(`${id}:${wk.start}`); s.brake[co].weeks++; if (wk.braked) s.brake[co].braked++; }
      }
    },
    /** an einem Spieltag: Verletzte und Aufbau je Verein, Wege der Verletzten */
    day(before: World, levelOf: (clubId: string) => number | undefined): void {
      if (!on) return;
      for (const c of before.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const s = S[lv];
        let injured = 0;
        for (const p of squadOf(before, c.id)) {
          const inj = p.injury;
          if (!inj || injuryStatus(p, before.date) === 'fit') continue;
          injured++;
          if (inj.rehab) s.rehab++;
          const key = `${p.id}:${inj.date}`, old = injuries.get(key);
          // Aufbau bleibt gemerkt, auch wenn er später endet
          const way = inj.rehab?.kind ?? (old && (old.way === 'physio' || old.way === 'clinic') ? old.way : inj.way ?? 'none');
          injuries.set(key, { lv, way, relapses: inj.relapses });
        }
        s.teamDays++; s.injured += injured; if (injured >= 4) s.four++;
      }
    },
    /** Saisonende (vor der Sommerpause): Geld; gibt die Kennzahlen je Liga-Ebene zurück */
    end(w: World, levelOf: (clubId: string) => number | undefined): Record<number, LoadLg> | null {
      if (!on) return null;
      for (const x of injuries.values()) { S[x.lv].ways[x.way]++; S[x.lv].relapses += x.relapses; }
      for (const c of w.clubs) {
        const lv = levelOf(c.id);
        if (!c.matchplan || !lv || !S[lv]) continue;
        const m = S[lv].money, level = c.diagnostics ?? 0;
        const diag = diagnosticsCost(level);
        const camps = (c.shortCamps ?? []).filter((x) => x.season === w.season && x.done).reduce((t, x) => t + shortCampCost(x.days), 0);
        const clinic = c.loadMoney?.season === w.season ? c.loadMoney.clinic : 0;
        m.clubs++; m.diag += diag; m.camps += camps; m.clinic += clinic; m.max = Math.max(m.max, diag + camps + clinic); m.levels[level] = (m.levels[level] ?? 0) + 1;
      }
      return S;
    },
  };
}

/** Sammler für Niederlagenserien einer Saison (unabhängig vom Schalter): jede Niederlage zählt, auch nach Verlängerung */
export function streakCollector() {
  const run = new Map<string, number>(), best = new Map<string, number>();
  return {
    result(f: Fixture, score: [number, number]): void {
      const [win, lose] = score[0] > score[1] ? [f.home, f.away] : [f.away, f.home];
      run.set(win, 0);
      if (!best.has(win)) best.set(win, 0);
      const n = (run.get(lose) ?? 0) + 1;
      run.set(lose, n);
      if (n > (best.get(lose) ?? 0)) best.set(lose, n);
    },
    end(clubIds: string[]): StreakLg {
      const xs = clubIds.map((id): [string, number] => [id, best.get(id) ?? 0]).sort((a, b) => b[1] - a[1]);
      const ge = (n: number) => xs.filter((x) => x[1] >= n).length;
      return { clubs: xs.length, max: xs[0]?.[1] ?? 0, ge10: ge(10), ge15: ge(15), ge20: ge(20), top: xs.slice(0, 3) };
    },
  };
}
