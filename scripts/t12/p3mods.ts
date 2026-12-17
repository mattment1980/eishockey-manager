/**
 * T-12 Phase 3: Änderungen an der geprüften Mannschaft (nur Labor). Jede Änderung ist eine reine Funktion TeamInput → TeamInput.
 * Spielwerte bleiben im erlaubten Bereich 1–200 (ganzzahlig gerundet wie im Spiel).
 */
import { overall, type TeamInput } from '@ehm/core';

export type P3Mod =
  | { k: 'attr'; group: 'skater' | 'goalie' | 'F' | 'D'; attr: string | '*'; mul?: number; set?: number; add?: number }
  | { k: 'slot'; slot: 'F1C' | 'F1LW' | 'F2C' | 'F4C' | 'F4LW' | 'D1LD' | 'D3LD' | 'G1'; mul: number }
  | { k: 'profile'; group: 'F' | 'D'; plus: string[]; pct: number }
  | { k: 'shares'; f?: number[]; d?: number[] }
  | { k: 'lines'; how: 'reverse' | 'snake' }
  | { k: 'swap'; how: 'CW' | 'side' | 'DF' }
  | { k: 'backup' }
  | { k: 'pp'; how: 'second' | 'depth' }
  | { k: 'pk'; how: 'offense' }
  | { k: 'so'; how: 'reverse' }
  | { k: 'coach'; slots?: number; fastReaction?: boolean; traits?: string[] }
  | { k: 'tac'; set?: Partial<TeamInput['plan']['tactics']>; pp?: string; pk?: string; fam?: number; rules?: 'pullOnly' | 'none' }
  | { k: 'lineTac'; lt: TeamInput['plan']['lineTactics'] }
  | { k: 'matchups'; m: NonNullable<TeamInput['plan']['matchups']> }
  | { k: 'captain'; how: 'none' | 'best' }
  | { k: 'multi'; mods: P3Mod[] };

/** Alle Taktik-Optionen (Schlüssel der Eingespieltheit „taktik:wert“) */
export const TAC_OPTIONS: Record<string, string[]> = {
  forecheck: ['1-2-2', '2-1-2', 'leftWingLock', '1-3-1'], forecheckIntensity: ['passive', 'normal', 'aggressive'],
  breakout: ['short', 'd2d', 'boards', 'stretch', 'carry'], entry: ['controlled', 'dump', 'auto'], offensiveZone: ['cycle', 'point', 'slot', 'netFront'],
  defensiveZone: ['zone', 'man', 'swarm'], gap: ['tight', 'medium', 'loose'], tempo: ['slow', 'normal', 'high'], physicality: ['fair', 'normal', 'hard'],
  pp: ['umbrella', 'overload', 'spread'], pk: ['box', 'diamond', 'aggressive'],
};

const clampR = (v: number) => Math.max(1, Math.min(200, Math.round(v)));
type P = TeamInput['players'][number];

function mapPlayers(t: TeamInput, f: (p: P) => P): TeamInput { return { ...t, players: t.players.map(f) }; }
function scaleAll(p: P, mul: number): P {
  return {
    ...p,
    skater: Object.fromEntries(Object.entries(p.skater).map(([k, v]) => [k, clampR(v * mul)])) as P['skater'],
    goalie: p.goalie ? (Object.fromEntries(Object.entries(p.goalie).map(([k, v]) => [k, clampR(v * mul)])) as NonNullable<P['goalie']>) : p.goalie,
  };
}

export function applyP3(t: TeamInput, m: P3Mod | undefined): TeamInput {
  if (!m) return t;
  const plan = t.plan;
  const byId = new Map(t.players.map((p) => [p.id, p]));
  switch (m.k) {
    case 'multi': return m.mods.reduce(applyP3, t);
    case 'attr': {
      // F/D: nur Stürmer bzw. Verteidiger der Aufstellung (T-14 Schicht 2a); skater: alle Feldspieler
      const ids = new Set(m.group === 'goalie' ? plan.goalies : m.group === 'F' ? plan.forwardLines.flat() : m.group === 'D' ? plan.defensePairs.flat() : [...plan.forwardLines.flat(), ...plan.defensePairs.flat()]);
      return mapPlayers(t, (p) => {
        if (!ids.has(p.id)) return p;
        const src = (m.group === 'goalie' ? p.goalie : p.skater) as Record<string, number> | undefined;
        if (!src) return p;
        const out = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, m.attr === '*' || m.attr === k ? clampR(m.set ?? v * (m.mul ?? 1) + (m.add ?? 0)) : v]));
        return m.group === 'goalie' ? { ...p, goalie: out as NonNullable<P['goalie']> } : { ...p, skater: out as P['skater'] };
      });
    }
    case 'slot': {
      const id = m.slot === 'G1' ? plan.goalies[0]
        : m.slot.startsWith('F') ? plan.forwardLines[Number(m.slot[1]) - 1][m.slot.endsWith('C') ? 1 : 0]
        : plan.defensePairs[Number(m.slot[1]) - 1][0];
      return mapPlayers(t, (p) => (p.id === id ? scaleAll(p, m.mul) : p));
    }
    case 'profile': {
      // Spezialist bei gleicher Summe: Rollenwerte +pct, die übrigen Feldspielerwerte zusammen um denselben Betrag weniger
      const ids = new Set(m.group === 'F' ? plan.forwardLines.flat() : plan.defensePairs.flat());
      return mapPlayers(t, (p) => {
        if (!ids.has(p.id)) return p;
        const s = { ...p.skater } as Record<string, number>;
        const others = Object.keys(s).filter((k) => !m.plus.includes(k));
        let gain = 0;
        for (const k of m.plus) { const nv = clampR(s[k] * (1 + m.pct)); gain += nv - s[k]; s[k] = nv; }
        const pool = others.reduce((a, k) => a + s[k], 0);
        for (const k of others) s[k] = clampR(s[k] - (gain * s[k]) / pool);
        return { ...p, skater: s as P['skater'] };
      });
    }
    case 'shares': return { ...t, plan: { ...plan, ...(m.f ? { forwardShares: m.f } : {}), ...(m.d ? { defenseShares: m.d } : {}) } };
    case 'lines': {
      if (m.how === 'reverse') return { ...t, plan: { ...plan, forwardLines: [...plan.forwardLines].reverse(), defensePairs: [...plan.defensePairs].reverse() } };
      // Schlange: Beste je Position auf die Reihen verteilt (1-2-3-4-4-3-2-1 …), statt die Besten zusammen
      const pos = [0, 1, 2].map((i) => plan.forwardLines.map((l) => l[i]).sort((a, b) => overall(byId.get(b)!) - overall(byId.get(a)!)));
      const order = [[0, 1, 2, 3], [3, 2, 1, 0], [1, 0, 3, 2]];
      const lines = plan.forwardLines.map(() => ['', '', ''] as [string, string, string]);
      pos.forEach((ids, i) => ids.forEach((id, r) => { lines[order[i][r]][i] = id; }));
      return { ...t, plan: { ...plan, forwardLines: lines } };
    }
    case 'swap': {
      const fl = plan.forwardLines.map((l) => [...l] as [string, string, string]);
      const dp = plan.defensePairs.map((l) => [...l] as [string, string]);
      if (m.how === 'CW') [fl[0][0], fl[0][1]] = [fl[0][1], fl[0][0]];
      if (m.how === 'side') [fl[0][0], fl[0][2]] = [fl[0][2], fl[0][0]];
      if (m.how === 'DF') [fl[3][0], dp[2][0]] = [dp[2][0], fl[3][0]];
      return { ...t, plan: { ...plan, forwardLines: fl, defensePairs: dp } };
    }
    case 'backup': return { ...t, plan: { ...plan, goalies: [plan.goalies[1], plan.goalies[0]] } };
    case 'pp': {
      if (m.how === 'second') return { ...t, plan: { ...plan, powerPlay: [plan.powerPlay[1], plan.powerPlay[0]] } };
      const u = (l: number, d: number) => ({ forwards: [...plan.forwardLines[l]], defense: [...plan.defensePairs[d]] });
      return { ...t, plan: { ...plan, powerPlay: [u(3, 2), u(2, 2)] } };
    }
    case 'pk': {
      const u = (l: number, d: number) => ({ forwards: [plan.forwardLines[l][0], plan.forwardLines[l][2]], defense: [...plan.defensePairs[d]] });
      return { ...t, plan: { ...plan, penaltyKill: [u(0, 0), u(1, 1)] } };
    }
    case 'so': return { ...t, plan: { ...plan, shootout: [...plan.shootout].reverse() } };
    case 'tac': {
      const np = { ...plan, tactics: { ...plan.tactics, ...(m.set ?? {}) } as typeof plan.tactics, specialTeams: { ...plan.specialTeams, ...(m.pp ? { ppFormation: m.pp } : {}), ...(m.pk ? { pkFormation: m.pk } : {}) } as typeof plan.specialTeams };
      if (m.rules === 'none') np.rules = [];
      if (m.rules === 'pullOnly') np.rules = plan.rules.filter((r) => r.actions.every((a) => a.type === 'pullGoalie'));
      let fam = t.familiarity;
      if (m.fam !== undefined) fam = Object.fromEntries(Object.entries(TAC_OPTIONS).flatMap(([k, vs]) => vs.map((v) => [`${k}:${v}`, m.fam!])));
      return { ...t, plan: np, familiarity: fam };
    }
    case 'lineTac': return { ...t, plan: { ...plan, lineTactics: m.lt } };
    case 'matchups': return { ...t, plan: { ...plan, matchups: m.m } };
    case 'captain': {
      if (m.how === 'none') return { ...t, captainId: undefined };
      const sk = [...plan.forwardLines.flat(), ...plan.defensePairs.flat()].map((id) => byId.get(id)!);
      const best = sk.reduce((a, b) => (b.skater.leadership > a.skater.leadership ? b : a));
      return { ...t, captainId: best.id } as TeamInput;
    }
    case 'coach': {
      const c = t.coach ?? { slots: 6, fastReaction: true, matchupSkill: 0 };
      return { ...t, coach: { ...c, ...(m.slots !== undefined ? { slots: m.slots } : {}), ...(m.fastReaction !== undefined ? { fastReaction: m.fastReaction } : {}), ...(m.traits ? { traits: m.traits } : {}) } };
    }
  }
}
