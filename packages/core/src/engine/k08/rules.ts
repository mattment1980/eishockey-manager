/**
 * K-08: Coaching-Regeln des Matchplans (Bedingungen → Aktionen) und automatischer Torhüterwechsel nach vielen Gegentoren.
 * An die Spieluhr der K-08 angepasst.
 */
import type { CoachingRule, RuleCondition, Tactics } from '@ehm/schema';
import { describeAction, ONCE_ACTIONS } from '../../lineup/index.ts';
import { C } from '../../config/engine.ts';
import { K08 } from '../../config/k08.ts';
import type { RuleReport, Side } from '../../base/index.ts';
import type { Game } from './game.ts';
import type { SK, TK } from './team.ts';
import { tankTimeout } from './tank.ts';
import { drawDayForm } from './team.ts';

export interface RuleState { active: boolean; pending: boolean; fired: boolean; report: RuleReport }
export interface RuleTeam {
  rules: CoachingRule[];
  state: Map<string, RuleState>;
  baseTac: Tactics; baseOz: string[]; baseDz: string[]; baseFs: number[];
  pull: boolean;
  matchupsOn: boolean;
  benched: Set<string>;
  goalsAgainstAt: number[];
  autoSwitched: boolean;
}

export function initRules(tm: TK): RuleTeam {
  const coach = tm.input.coach ?? { slots: 6, fastReaction: true, matchupSkill: 0 };
  const rules = (tm.input.plan.rules ?? []).filter((r) => r.enabled).slice(0, coach.slots);
  return {
    rules,
    state: new Map(rules.map((r) => [r.id, { active: false, pending: false, fired: false, report: { team: tm.side, ruleId: r.id, name: r.name, activations: 0, activeSeconds: 0, goalsFor: 0, goalsAgainst: 0, shotsFor: 0, shotsAgainst: 0 } }])),
    baseTac: { ...tm.tac }, baseOz: [...tm.lineOz], baseDz: [...tm.lineDz], baseFs: [...tm.fs],
    pull: false, matchupsOn: (tm.input.plan.matchups ?? []).length > 0, benched: new Set(), goalsAgainstAt: [], autoSwitched: false,
  };
}

const minute = (g: Game) => g.clock / 60;

function conditionMet(g: Game, side: Side, c: RuleCondition): boolean {
  const o = (1 - side) as Side;
  const diff = g.g[side] - g.g[o];
  const tm = g.T[side], R = tm.rules;
  switch (c.type) {
    case 'score': return c.state === 'tied' ? diff === 0 : c.state === 'leading' ? diff >= c.min && diff <= c.max : -diff >= c.min && -diff <= c.max;
    case 'time': return minute(g) >= c.fromMinute;
    case 'lastMinutes': {
      const end = g.inOt ? Infinity : K08.CLOCK;
      const periodEnd = Math.min(end, (Math.floor(g.clock / 1200) + 1) * 1200);
      return (periodEnd - g.clock) / 60 <= c.minutes;
    }
    case 'period': return c.period === 'OT' ? g.inOt : !g.inOt && String(Math.min(3, Math.floor(g.clock / 1200) + 1)) === c.period;
    case 'situation': { const a = g.adv(side); return (a > 0 ? 'PP' : a < 0 ? 'PK' : 'EV') === c.situation; }
    case 'shots': {
      const d = g.shotsOnGoal(side) - g.shotsOnGoal(o);
      return c.state === 'ahead' ? d >= c.diff : -d >= c.diff;
    }
    case 'goalieSave': {
      const st = g.ps.get(tm.goalieId)!;
      return st.shotsAgainst >= c.minShots && (st.saves / st.shotsAgainst) * 100 < c.below;
    }
    case 'goalsAgainst': return R.goalsAgainstAt.filter((t) => g.clock - t <= c.withinMinutes * 60).length >= c.goals;
    case 'playerPenalties': return tm.all.some((p) => !R.benched.has(p.id) && (g.ps.get(p.id)?.pim ?? 0) / 2 >= c.count);
    case 'playoffs': return g.playoff;
  }
}

/** Regeln prüfen (an jeder Unterbrechung; „Torhüter raus“ auch bei eigenem Puckbesitz) */
export function coaching(g: Game, stoppage: boolean, possessionOf: Side | null) {
  for (const tm of g.T) {
    const R = tm.rules;
    if (!R.rules.length) continue;
    const coach = tm.input.coach ?? { slots: 6, fastReaction: true, matchupSkill: 0 };
    let changed = false;
    for (const rule of R.rules) {
      const st = R.state.get(rule.id)!;
      const met = rule.conditions.every((c) => conditionMet(g, tm.side, c));
      const pullOnly = rule.actions.every((a) => a.type === 'pullGoalie');
      const canApply = stoppage || (pullOnly && possessionOf === tm.side);
      if (met && !st.active) {
        if (!canApply) continue;
        if (!coach.fastReaction && !st.pending && !pullOnly) { st.pending = true; continue; }
        st.pending = false;
        const once = rule.actions.every((a) => ONCE_ACTIONS.includes(a.type));
        if (once && st.fired) continue;
        st.active = true; st.fired = true; st.report.activations++; changed = true;
        g.rec.tick('coach', `${tm.shortName}: Regel „${rule.name}“ greift – ${rule.actions.map(describeAction).join(', ')}`, tm.side);
        fireOnce(g, tm, rule);
      } else if (!met && st.active && (stoppage || pullOnly)) {
        st.active = false; st.pending = false; changed = true;
      } else if (!met) st.pending = false;
    }
    if (changed) applyRuleEffects(g, tm);
  }
}

function fireOnce(g: Game, tm: TK, rule: CoachingRule) {
  for (const a of rule.actions) {
    if (a.type === 'switchGoalie') switchGoalie(g, tm);
    if (a.type === 'timeout' && !g.timeout[tm.side]) {
      g.timeout[tm.side] = true;
      g.rec.coach(tm.side, 'auszeit', 'regel', { regel: rule.name });
      const m = tm.side === 0 ? g.mom : -g.mom;
      if (m < 0) g.mom *= K08.TO_RESET;
      tankTimeout(g, tm.side);
    }
    if (a.type === 'benchPenalized') {
      const cond = rule.conditions.find((c) => c.type === 'playerPenalties');
      const n = cond && cond.type === 'playerPenalties' ? cond.count : 2;
      for (const p of tm.all) {
        if (!tm.rules.benched.has(p.id) && (g.ps.get(p.id)?.pim ?? 0) / 2 >= n) bench(g, tm, p);
      }
    }
  }
}

/** Spieler auf die Bank: sein Platz in der Reihe geht an einen Spieler der vierten Reihe bzw. des dritten Paars */
function bench(g: Game, tm: TK, p: SK) {
  tm.rules.benched.add(p.id);
  const isF = tm.lines.some((l) => l.includes(p));
  const pool = (isF ? [...tm.lines[3], ...tm.lines[2]] : [...tm.pairs[2], ...tm.pairs[1]]).filter((x) => x !== p && !tm.rules.benched.has(x.id));
  const sub = pool[0];
  if (!sub) return;
  const units = isF ? tm.lines : tm.pairs;
  for (const u of units) for (let i = 0; i < u.length; i++) if (u[i] === p) u[i] = { ...sub, pos: p.pos };
  g.rec.tick('coach', `${g.rec.name(tm.side, p.id)} (${tm.shortName}) muss auf der Bank Platz nehmen.`, tm.side);
}

/** Wirkungen aller aktiven Regeln zusammenführen (weiter oben = wichtiger = gewinnt) */
function applyRuleEffects(g: Game, tm: TK) {
  const R = tm.rules;
  const tac: Tactics = { ...R.baseTac };
  let shares = [...R.baseFs];
  let pull = false;
  let matchups = (tm.input.plan.matchups ?? []).length > 0;
  let oz: string | null = null, dz: string | null = null;
  const active = R.rules.filter((r) => R.state.get(r.id)!.active);
  for (const rule of [...active].reverse()) {
    for (const a of rule.actions) {
      if (a.type === 'tactic') {
        (tac as Record<string, string>)[a.key] = a.value;
        if (a.key === 'offensiveZone') oz = a.value;
        if (a.key === 'defensiveZone') dz = a.value;
      }
      if (a.type === 'shortBench') shares = [0.38, 0.34, 0.28, 0];
      if (a.type === 'topLines') shares = [0.4, 0.33, 0.2, 0.07];
      if (a.type === 'pullGoalie') pull = true;
      if (a.type === 'matchups') matchups = a.on;
    }
  }
  if (R.baseFs[3] === 0 && shares[3] > 0) { const s = shares.slice(0, 3); const t = s.reduce((x, y) => x + y, 0); shares = [...s.map((x) => x / t), 0]; }
  // Umstellungen des Trainers (Forecheck bei Rückstand, Tempo bei klarer Führung) bleiben erhalten
  if (tm.adjusted) tac.forecheckIntensity = 'aggressive';
  if (tm.slowed) tac.tempo = 'slow';
  tm.tac = tac;
  tm.lineOz = oz ? R.baseOz.map(() => oz!) : [...R.baseOz];
  tm.lineDz = dz ? R.baseDz.map(() => dz!) : [...R.baseDz];
  const fam = tm.input.familiarity ?? {};
  const fox = tm.ctraits.has('taktikfuchs') ? K08.FOX_MASTERY : 0;
  tm.mfc = (fam['forecheck:' + tac.forecheck] ?? K08.FAM_DEFAULT) + fox;
  tm.fs = shares;
  R.matchupsOn = matchups;
  R.pull = pull;
  tm.shiftEndF = -1; // neue Eiszeitanteile wirken ab dem nächsten Wechsel
}

/** Torhüterwechsel (Regel oder automatisch nach vielen Gegentoren); der Ersatz bringt eigene Tagesform mit */
export function switchGoalie(g: Game, tm: TK): boolean {
  const backup = tm.backupId;
  if (!backup || backup === tm.goalieId) return false;
  const p = tm.byId.get(backup);
  if (!p?.goalie) return false;
  tm.goalieId = backup;
  tm.setGoalie(p);
  drawDayForm(tm, g.rng);
  g.rec.tick('coach', `Torhüterwechsel bei ${tm.shortName}: ${g.rec.name(tm.side, backup)} kommt ins Tor.`, tm.side);
  g.rec.proto('torhueterwechsel', tm.side, { goalie: backup });
  g.rec.ice();
  return true;
}

/** Nach einem Gegentor: Zeit merken, ggf. automatischer Torhüterwechsel (M-02: früh ab AUTO_PULL_GA_EARLY, später ab AUTO_PULL_GA_LATE) */
export function afterGoalAgainst(g: Game, b: Side, emptyNet: boolean) {
  const tm = g.T[b], R = tm.rules;
  R.goalsAgainstAt.push(g.clock);
  if (emptyNet || R.autoSwitched || tm.goalieId !== tm.input.plan.goalies[0]) return;
  const min = minute(g);
  const limit = min < C.AUTO_PULL_EARLY_UNTIL ? C.AUTO_PULL_GA_EARLY : min < C.AUTO_PULL_LATE_UNTIL ? C.AUTO_PULL_GA_LATE : Infinity;
  if ((g.ps.get(tm.goalieId)?.goalsAgainst ?? 0) < limit) return;
  if (switchGoalie(g, tm)) R.autoSwitched = true;
}

/** Zahlen für aktive Regeln: Eiszeit, Schüsse, Tore */
export function ruleTime(g: Game, dt: number) {
  for (const tm of g.T) for (const st of tm.rules.state.values()) if (st.active) st.report.activeSeconds += dt;
}
export function ruleShot(g: Game, a: Side, goal: boolean) {
  for (const tm of g.T) for (const st of tm.rules.state.values()) {
    if (!st.active) continue;
    if (tm.side === a) { st.report.shotsFor++; if (goal) st.report.goalsFor++; }
    else { st.report.shotsAgainst++; if (goal) st.report.goalsAgainst++; }
  }
}
export function ruleReports(g: Game): RuleReport[] {
  return g.T.flatMap((tm) => [...tm.rules.state.values()].map((s) => s.report));
}
