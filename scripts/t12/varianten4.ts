/**
 * T-12 Phase 4 (Taktik, Stein-Schere-Papier, B21): Variantenliste. Je Spiel eine geprüfte Seite (gerade Heim, ungerade Gast).
 * Damit nur die Taktik zählt: geprüfte Seite (und in B der Gegner) mit Eingespieltheit 90 für alle Optionen und ohne taktikwechselnde
 * Coaching-Regeln (nur „Torhüter raus“ bleibt).
 *   A Jede Option einzeln gegen das Feld (Bezug A0: Eingespieltheit 90, eigene Taktik); Eingespieltheit 0/100
 *   B Matrizen: geprüfte Option gegen feste Gegner-Option, je Einstellung und über Kreuz
 *   C B21: Abwehr-Profil (Abwehrwerte ×1,25) je Abwehrtaktik und unter veränderten Duellregeln (LOSE_PTS, MAX_DEF_WINS, T_LOSE)
 *   D Taktik je Reihe, Matchups, Coaching-Regeln, Kapitän
 *   E Taktik-Tabellen (166 Werte, ×0,75/×1,25/×2/0), geprüfte Seite spielt die zugehörige Option; Bezug in `ref`
 *   npx tsx scripts/t12/varianten4.ts → scripts/t12/phase4-varianten.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DATA_LAB } from './labparams.ts';
import { TAC_OPTIONS, type P3Mod } from './p3mods.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; value: unknown; n: number; p3?: P3Mod; p3opp?: P3Mod; params?: Record<string, unknown>; ref?: string };
const out: V[] = [];
const add = (v: Omit<V, 'block' | 'value'> & { value?: unknown }) => out.push({ block: 3, value: null, ...v });
const fix = (set: Record<string, string> = {}): P3Mod => {
  const { pp, pk, ...rest } = set;
  return { k: 'tac', set: rest, ...(pp ? { pp } : {}), ...(pk ? { pk } : {}), fam: 90, rules: 'pullOnly' };
};
const DIMS = Object.keys(TAC_OPTIONS);

// A
add({ id: 'A0', gruppe: 'A', key: 'Bezug', stufe: 'bezug', label: 'Eingespieltheit 90, eigene Taktik', n: 10000, p3: fix() });
for (const d of DIMS) for (const o of TAC_OPTIONS[d]) add({ id: `A:${d}=${o}`, gruppe: 'A', key: d, stufe: 'option', label: o, n: 10000, p3: fix({ [d]: o }), ref: 'A0' });
for (const f of [0, 50, 100]) add({ id: `A:Eingespieltheit=${f}`, gruppe: 'A', key: 'Eingespieltheit', stufe: 'wert', label: String(f), n: 10000, p3: { k: 'tac', fam: f, rules: 'pullOnly' }, ref: 'A0' });

// B Matrizen
const cell = (gruppe: string, key: string, a: Record<string, string>, b: Record<string, string>) =>
  add({ id: `B:${key}:${Object.values(a).join('/')}|${Object.values(b).join('/')}`, gruppe, key, stufe: 'matrix', label: `${Object.values(a).join('/')} gegen ${Object.values(b).join('/')}`, n: 5000, p3: fix(a), p3opp: fix(b) });
for (const d of DIMS.filter((x) => x !== 'pp' && x !== 'pk')) for (const o of TAC_OPTIONS[d]) for (const q of TAC_OPTIONS[d]) cell('B', d, { [d]: o }, { [d]: q });
const cross: [string, string][] = [['breakout', 'forecheck'], ['offensiveZone', 'defensiveZone'], ['pp', 'pk'], ['entry', 'gap'], ['entry', 'forecheck']];
for (const [x, y] of cross) for (const o of TAC_OPTIONS[x]) for (const q of TAC_OPTIONS[y]) cell('B', `${x}×${y}`, { [x]: o }, { [y]: q });

// C B21
const DEF: P3Mod = { k: 'multi', mods: ['defPositioning', 'stickChecking', 'anticipation', 'shotBlocking'].map((a) => ({ k: 'attr', group: 'skater', attr: a, mul: 1.25 }) as P3Mod) };
const ATT: P3Mod = { k: 'attr', group: 'skater', attr: 'shotAccuracy', mul: 1.25 };
const settings: [string, Record<string, string>, Record<string, unknown> | undefined][] = [
  ['heute', {}, undefined],
  ...TAC_OPTIONS.defensiveZone.map((o) => [`Abwehrzone ${o}`, { defensiveZone: o }, undefined] as [string, Record<string, string>, undefined]),
  ...TAC_OPTIONS.gap.map((o) => [`Gap ${o}`, { gap: o }, undefined] as [string, Record<string, string>, undefined]),
  ['Forecheck leftWingLock passiv', { forecheck: 'leftWingLock', forecheckIntensity: 'passive' }, undefined],
];
const lp = DATA_LAB.readParam('K08.LOSE_PTS') as number;
const rules: [string, Record<string, unknown>][] = [
  ['LOSE_PTS ×1,5', { 'K08.LOSE_PTS': lp * 1.5 }], ['LOSE_PTS ×2', { 'K08.LOSE_PTS': lp * 2 }], ['LOSE_PTS ×3', { 'K08.LOSE_PTS': lp * 3 }],
  ['MAX_DEF_WINS 2', { 'K08.MAX_DEF_WINS': 2 }], ['MAX_DEF_WINS 1', { 'K08.MAX_DEF_WINS': 1 }],
  ['T_LOSE −0,6', { 'K08.T_LOSE': -0.6 }], ['T_LOSE −0,3', { 'K08.T_LOSE': -0.3 }],
  ['MAX_DEF_WINS 2 + LOSE_PTS ×2', { 'K08.MAX_DEF_WINS': 2, 'K08.LOSE_PTS': lp * 2 }],
  ['MAX_DEF_WINS 2 + T_LOSE −0,6', { 'K08.MAX_DEF_WINS': 2, 'K08.T_LOSE': -0.6 }],
];
for (const [name, set] of settings) {
  add({ id: `C:${name}|ohne`, gruppe: 'C', key: name, stufe: 'b21', label: 'ohne Abwehr-Profil', n: 10000, p3: fix(set) });
  add({ id: `C:${name}|Abwehr`, gruppe: 'C', key: name, stufe: 'b21', label: 'Abwehr ×1,25', n: 10000, p3: { k: 'multi', mods: [fix(set), DEF] }, ref: `C:${name}|ohne` });
}
for (const [name, params] of rules) {
  add({ id: `C:${name}|ohne`, gruppe: 'C', key: name, stufe: 'b21', label: 'ohne Abwehr-Profil', n: 10000, p3: fix(), params, ref: 'A0' });
  add({ id: `C:${name}|Abwehr`, gruppe: 'C', key: name, stufe: 'b21', label: 'Abwehr ×1,25', n: 10000, p3: { k: 'multi', mods: [fix(), DEF] }, params, ref: `C:${name}|ohne` });
  add({ id: `C:${name}|Schuss`, gruppe: 'C', key: name, stufe: 'b21', label: 'shotAccuracy ×1,25', n: 10000, p3: { k: 'multi', mods: [fix(), ATT] }, params, ref: `C:${name}|ohne` });
}
add({ id: 'C:heute|Schuss', gruppe: 'C', key: 'heute', stufe: 'b21', label: 'shotAccuracy ×1,25', n: 10000, p3: { k: 'multi', mods: [fix(), ATT] }, ref: 'C:heute|ohne' });

// D
add({ id: 'D:Reihentaktik Reihe 1 Slot, Reihe 4 Mann', gruppe: 'D', key: 'Reihentaktik', stufe: 'plan', label: 'R1 slot / R4 man', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'lineTac', lt: [{ offensiveZone: 'slot' }, null, null, { defensiveZone: 'man' }] }] }, ref: 'A0' });
add({ id: 'D:Reihentaktik alle Reihen netFront', gruppe: 'D', key: 'Reihentaktik', stufe: 'plan', label: 'alle netFront', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'lineTac', lt: [{ offensiveZone: 'netFront' }, { offensiveZone: 'netFront' }, { offensiveZone: 'netFront' }, { offensiveZone: 'netFront' }] }] }, ref: 'A0' });
add({ id: 'D:Matchup Reihe 4 gegen Top-Reihe', gruppe: 'D', key: 'Matchups', stufe: 'plan', label: 'Checking-Reihe', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'matchups', m: [{ unit: 'line', mine: 3, vs: 0 }] }] }, ref: 'A0' });
add({ id: 'D:Matchup Reihe 1 und Paar 1 gegen Top-Reihe', gruppe: 'D', key: 'Matchups', stufe: 'plan', label: 'Top gegen Top', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'matchups', m: [{ unit: 'line', mine: 0, vs: 0 }, { unit: 'pair', mine: 0, vs: 0 }] }] }, ref: 'A0' });
add({ id: 'D:Coaching-Regeln keine', gruppe: 'D', key: 'Regeln', stufe: 'plan', label: 'keine (auch kein Torhüter raus)', n: 10000, p3: { k: 'tac', fam: 90, rules: 'none' }, ref: 'A0' });
add({ id: 'D:Coaching-Regeln Standard', gruppe: 'D', key: 'Regeln', stufe: 'plan', label: 'Standard (3 Regeln)', n: 10000, p3: { k: 'tac', fam: 90 }, ref: 'A0' });
add({ id: 'D:Kapitän keiner', gruppe: 'D', key: 'Kapitän', stufe: 'plan', label: 'keiner', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'captain', how: 'none' }] }, ref: 'A0' });
add({ id: 'D:Kapitän beste Führung', gruppe: 'D', key: 'Kapitän', stufe: 'plan', label: 'beste Führung', n: 10000, p3: { k: 'multi', mods: [fix(), { k: 'captain', how: 'best' }] }, ref: 'A0' });

// E Taktik-Tabellen
const rows = readFileSync(new URL('./phase1-stellschrauben.csv', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split(';')).filter((r) => r[6] === '4');
const optDim = new Map<string, string>();
for (const [d, vs] of Object.entries(TAC_OPTIONS)) for (const v of vs) if (!optDim.has(v)) optDim.set(v, d);
const leaves: string[] = [];
const walk = (k: string, v: unknown) => { if (typeof v === 'number') leaves.push(k); else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(`${k}.${kk}`, vv); };
for (const r of rows) walk(r[0], DATA_LAB.readParam(r[0]));
const EXTRA: Record<string, Record<string, string>> = {
  'K08.THR_point': { offensiveZone: 'point' }, 'K08.THR_slot': { offensiveZone: 'slot' }, 'K08.THR_netFront': { offensiveZone: 'netFront' },
  'K08.BLOCK_POINT': { offensiveZone: 'point' }, 'K08.BLOCK_SWARM': { defensiveZone: 'swarm' }, 'K08.TRAP_DUMP': { entry: 'dump' }, 'K08.FC_INT_DUMP': { entry: 'dump' },
};
let unmapped = 0;
for (const k of leaves) {
  if (k.startsWith('K08.OT_STYLE')) continue; // im Datenformat nicht wählbar (I-52)
  const seg = k.split('.').slice(1);
  let mine: Record<string, string> = { ...(EXTRA[k] ?? {}) }, opp: Record<string, string> | undefined;
  if (k.startsWith('K08_BO_FC.')) { mine = { breakout: seg[0] }; opp = { forecheck: seg[1] }; }
  else if (k.startsWith('K08_PK_SC.')) { mine = { pk: seg[0] }; }
  else if (k.startsWith('K08_PP_TAC.')) { mine = { pp: seg[0] }; }
  else for (const s of seg) { const d = optDim.get(s); if (d && !mine[d]) mine[d] = s; }
  if (!Object.keys(mine).length) unmapped++;
  const refId = opp ? `B:breakout×forecheck:${mine.breakout}|${opp.forecheck}` : Object.keys(mine).length === 1 ? `A:${Object.keys(mine)[0]}=${Object.values(mine)[0]}` : 'A0';
  const v = DATA_LAB.readParam(k) as number;
  for (const [lb, f] of [['×0,75', 0.75], ['×1,25', 1.25], ['×2', 2], ['0', 0]] as const) {
    if (k.startsWith('K08.TEMPO.') && f === 0) continue; // Zeitfaktor 0: Uhr steht, Spiel endet nie (Probelauf; wie TSCALE ≤ 0, B13)
    add({ id: `E:${k}@${lb}`, gruppe: 'E', key: k, stufe: lb === '0' || lb === '×2' ? 'extrem' : 'grob', label: lb, n: 4000, p3: fix(mine), ...(opp ? { p3opp: fix(opp) } : {}), params: { [k]: Math.round(v * f * 1e9) / 1e9 }, ref: refId, value: v * f });
  }
}
const ids = new Set(out.map((o) => o.id));
const missing = out.filter((o) => o.ref && !ids.has(o.ref)).map((o) => o.ref);
writeFileSync(new URL('./phase4-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
for (const g of ['A', 'B', 'C', 'D', 'E']) { const x = out.filter((o) => o.gruppe === g); console.log(`${g}: ${x.length} Varianten, ${(x.reduce((a, o) => a + o.n, 0) / 1e6).toFixed(2)} Mio. Spiele`); }
console.log(`gesamt ${out.length}, ${(out.reduce((a, o) => a + o.n, 0) / 1e6 + 0.02).toFixed(2)} Mio. Spiele; Blätter ${leaves.length}, ohne Option ${unmapped}; fehlende Bezüge ${[...new Set(missing)].join(', ') || 'keine'}`);
