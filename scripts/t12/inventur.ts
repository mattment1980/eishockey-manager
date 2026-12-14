/**
 * T-12 Phase 1.7: Welche Stellschrauben (Blätter von CONFIG) und welche Eingabefelder liest `simulateMatch` wirklich?
 * Zähler an jedem Blatt; gespielt werden KI-Mannschaften (Saisonstart und Spieltag 39) und zusätzlich jede Wahlmöglichkeit
 * des Managers, die die KI nicht nutzt (jede Taktik-Option, Formationen, Matchups, Taktik je Reihe, jede Coaching-Aktion,
 * Trainer-Eigenschaften, Playoff-Verlängerung).
 *   npx tsx scripts/t12/inventur.ts <mannschaften.json.gz> <ausgabe.json>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { CONFIG, simulateMatch, type MatchInput, type TeamInput } from '@ehm/core';
import type { LabLeague } from '@ehm/sim';
import { mirrorTeam, modTeam, drawState } from '@ehm/sim';

const [file, out] = process.argv.slice(2);
let on = false, label = 'ki';
const reads = new Map<string, Set<string>>();
const leaves: string[] = [];
function instrument(obj: Record<string, unknown>, path: string, depth = 0) {
  for (const k of Object.keys(obj)) {
    const v = obj[k], p = `${path}.${k}`;
    if (v !== null && typeof v === 'object' && depth < 6) { instrument(v as Record<string, unknown>, p, depth + 1); continue; }
    if (typeof v === 'function') continue;
    leaves.push(p);
    let cur = v;
    Object.defineProperty(obj, k, { enumerable: true, configurable: true, get() { if (on) { let s = reads.get(p); if (!s) reads.set(p, (s = new Set())); s.add(label); } return cur; }, set(x) { cur = x; } });
  }
}
for (const root of Object.keys(CONFIG)) { const o = (CONFIG as Record<string, unknown>)[root]; if (o && typeof o === 'object') instrument(o as Record<string, unknown>, root); }

const inReads = new Map<string, Set<string>>();
const norm = (p: string) => p.replace(/\.\d+(?=\.|$)/g, '[]');
function deep<T extends object>(o: T, path: string): T {
  return new Proxy(o, { get(t, k, r) {
    const v = Reflect.get(t, k, r);
    if (typeof k === 'symbol' || (typeof v === 'function' && Array.isArray(t))) return v;
    const p = norm(`${path}.${String(k)}`);
    if (on) { let s = inReads.get(p); if (!s) inReads.set(p, (s = new Set())); s.add(label); }
    return v !== null && typeof v === 'object' ? deep(v as object, p) : v;
  } });
}

const lgs = JSON.parse(gunzipSync(readFileSync(file)).toString()) as LabLeague[];
const L = lgs[0];
const T = L.teams[Math.floor(L.teams.length / 2)].input;
const play = (lab: string, home: TeamInput, away: TeamInput, n: number, phase: 'regular' | 'playoff' = 'regular', extra: Partial<MatchInput> = {}) => {
  label = lab;
  for (let g = 0; g < n; g++) {
    const input: MatchInput = { home: deep(home, 'team'), away: deep(away, 'team'), seed: `inv:${lab}:${g}`, phase, format: deep(L.format, 'format'), keepEvents: g % 4 === 0, homeEdge: 0.04, ...extra };
    on = true; simulateMatch(input); on = false;
  }
};
// KI gegen KI, alle Ligen, mit und ohne gestreuten Zustand
for (const lg of lgs) for (let g = 0; g < 60; g++) {
  const h = lg.teams[g % lg.teams.length], a = lg.teams[(g * 7 + 3) % lg.teams.length];
  if (h === a) continue;
  const sp = g % 2 ? { morale: [60, 15] as [number, number], form: [50, 15] as [number, number], chemistry: [65, 15] as [number, number], seed: g } : undefined;
  label = 'ki';
  const input: MatchInput = { home: deep(drawState(h.input, sp, 'h' + g), 'team'), away: deep(drawState(a.input, sp, 'a' + g), 'team'), seed: `inv:ki:${lg.level}:${g}`, phase: g % 3 ? 'regular' : 'playoff', format: deep(lg.format, 'format'), keepEvents: g % 4 === 0, homeEdge: h.homeEdge };
  on = true; simulateMatch(input); on = false;
}
const B = mirrorTeam(T);
const OPTS: Record<string, string[]> = {
  forecheck: ['1-2-2', '2-1-2', 'leftWingLock', '1-3-1'], forecheckIntensity: ['passive', 'normal', 'aggressive'], breakout: ['short', 'd2d', 'boards', 'stretch', 'carry'],
  entry: ['controlled', 'dump', 'auto'], offensiveZone: ['cycle', 'point', 'slot', 'netFront'], defensiveZone: ['zone', 'man', 'swarm'], gap: ['tight', 'medium', 'loose'],
  tempo: ['slow', 'normal', 'high'], physicality: ['fair', 'normal', 'hard'],
};
for (const [k, vs] of Object.entries(OPTS)) for (const v of vs) play(`taktik:${k}=${v}`, modTeam(T, { tactics: { [k]: v } }), modTeam(B, { tactics: { [k]: v } }), 25);
for (const v of ['umbrella', 'overload', 'spread']) play(`pp:${v}`, { ...T, plan: { ...T.plan, specialTeams: { ...T.plan.specialTeams, ppFormation: v } } } as TeamInput, { ...B, plan: { ...B.plan, specialTeams: { ...B.plan.specialTeams, ppFormation: v } } } as TeamInput, 40);
for (const v of ['box', 'diamond', 'aggressive']) play(`pk:${v}`, { ...T, plan: { ...T.plan, specialTeams: { ...T.plan.specialTeams, pkFormation: v } } } as TeamInput, { ...B, plan: { ...B.plan, specialTeams: { ...B.plan.specialTeams, pkFormation: v } } } as TeamInput, 40);
play('matchups', { ...T, plan: { ...T.plan, matchups: [{ unit: 'line', mine: 0, vs: 0 }, { unit: 'pair', mine: 0, vs: 0 }] } } as TeamInput, B, 40);
play('reihentaktik', { ...T, plan: { ...T.plan, lineTactics: [{ offensiveZone: 'slot', defensiveZone: 'man' }, { offensiveZone: 'point', defensiveZone: 'swarm' }, null, null] } } as TeamInput, B, 40);
const rule = (action: Record<string, unknown>, cond: Record<string, unknown> = { type: 'time', fromMinute: 0 }) => ({ id: 'r', name: 'r', enabled: true, conditions: [cond], actions: [action] });
for (const a of [{ type: 'shortBench' }, { type: 'topLines' }, { type: 'pullGoalie' }, { type: 'switchGoalie' }, { type: 'timeout' }, { type: 'benchPenalized' }, { type: 'matchups', on: true }, { type: 'tactic', key: 'tempo', value: 'high' }])
  play(`regel:${a.type}`, { ...T, plan: { ...T.plan, rules: [rule(a)] } } as TeamInput, B, 30);
for (const c of [{ type: 'score', state: 'trailing', min: 1, max: 9 }, { type: 'lastMinutes', minutes: 5 }, { type: 'period', period: 'OT' }, { type: 'situation', situation: 'PP' }, { type: 'shots', state: 'behind', diff: 1 }, { type: 'goalieSave', below: 95, minShots: 3 }, { type: 'goalsAgainst', goals: 2, withinMinutes: 20 }, { type: 'playerPenalties', count: 1 }, { type: 'playoffs' }])
  play(`bedingung:${c.type}`, { ...T, plan: { ...T.plan, rules: [rule({ type: 'timeout' }, c)] } } as TeamInput, B, 20, c.type === 'playoffs' ? 'playoff' : 'regular');
play('trainer', { ...T, coach: { slots: 2, fastReaction: false, matchupSkill: 1, penaltyFactor: 0.5, traits: ['disziplinfanatiker', 'motivator', 'taktikfuchs'] } }, B, 60);
play('playoff', T, B, 200, 'playoff');
play('ohne-heimvorteil', T, B, 20, 'regular', { homeEdge: undefined });

const read = leaves.filter((p) => reads.has(p));
const result = {
  leaves: leaves.length, read: read.length,
  config: leaves.map((p) => ({ path: p, root: p.split('.')[0], read: reads.has(p), by: reads.has(p) ? (reads.get(p)!.has('ki') ? ['ki'] : [...reads.get(p)!].slice(0, 4)) : [] })),
  inputs: [...inReads].map(([p, s]) => ({ path: p, by: s.has('ki') ? ['ki'] : [...s].slice(0, 4) })).sort((a, b) => a.path.localeCompare(b.path)),
};
writeFileSync(out, JSON.stringify(result, null, 1));
const roots = new Map<string, [number, number]>();
for (const c of result.config) { const e = roots.get(c.root) ?? [0, 0]; e[0]++; if (c.read) e[1]++; roots.set(c.root, e); }
console.log(`${result.read}/${result.leaves} Blätter gelesen`);
console.log([...roots].filter(([, e]) => e[1]).map(([r, e]) => `${r} ${e[1]}/${e[0]}`).join(' · '));
console.log('in gelesenen Gruppen nie gelesen:', result.config.filter((c) => !c.read && roots.get(c.root)![1] > 0).map((c) => c.path).join(' '));
console.log('nur durch Manager-Wahl erreicht:', result.config.filter((c) => c.read && c.by[0] !== 'ki').map((c) => `${c.path} (${c.by.join(',')})`).join(' · '));
