/**
 * T-12 Phase 3 (Spieler- und Mannschaftswerte): Variantenliste. Je Spiel wird eine Seite geprüft (gerade Spiele Heim, ungerade Gast).
 *   A Spielwerte der ganzen Mannschaft (19 Feldspieler-, 10 Torhüterwerte): ±10 %, ±25 %, ×2, ÷2, Rand 1 und 200
 *   B Wert eines Spielers je Platz (Star ×1,25 / Schwachpunkt ×0,75) und Spezialisten bei gleicher Summe
 *   C Aufstellung: Eiszeit, Reihenfolge, fremde Position (+ POS_FIT), Torhüter 2, Über-/Unterzahl, Penaltyschützen, drei Reihen
 *   D Trainer: Regelplätze, Reaktion, Züge, COACH_REACT, DISZ_COACH
 *   E Spielart Playoff   F Grenzen der ganzen Mannschaft
 *   npx tsx scripts/t12/varianten3p.ts → scripts/t12/phase3-varianten.json
 */
import { writeFileSync } from 'node:fs';
import { GOALIE_ATTRIBUTES, SKATER_ATTRIBUTES } from '@ehm/schema';
import { DATA_LAB } from './labparams.ts';
import type { P3Mod } from './p3mods.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; value: unknown; n: number; p3?: P3Mod; params?: Record<string, unknown>; phase?: 'playoff' };
const out: V[] = [];
const add = (gruppe: string, key: string, stufe: string, label: string, n: number, p3?: P3Mod, extra: Partial<V> = {}) =>
  out.push({ id: `${gruppe}:${key}@${label}`, block: 3, gruppe, key, stufe, label, value: null, n, p3, ...extra });
const STUFEN: [string, string, { mul?: number; set?: number }][] = [
  ['fein', '×0,9', { mul: 0.9 }], ['fein', '×1,1', { mul: 1.1 }], ['grob', '×0,75', { mul: 0.75 }], ['grob', '×1,25', { mul: 1.25 }],
  ['extrem', '×2', { mul: 2 }], ['extrem', '÷2', { mul: 0.5 }], ['rand', '1', { set: 1 }], ['rand', '200', { set: 200 }],
];

// A Spielwerte
for (const [st, lb, op] of [STUFEN[0], STUFEN[1]]) {
  add('A', 'Feldspieler alle Werte', st, lb, 10000, { k: 'attr', group: 'skater', attr: '*', ...op });
  add('A', 'Torhüter alle Werte', st, lb, 10000, { k: 'attr', group: 'goalie', attr: '*', ...op });
}
for (const a of SKATER_ATTRIBUTES) for (const [st, lb, op] of STUFEN) add('A', `skater.${a}`, st, lb, 10000, { k: 'attr', group: 'skater', attr: a, ...op });
for (const a of GOALIE_ATTRIBUTES) for (const [st, lb, op] of STUFEN) add('A', `goalie.${a}`, st, lb, 10000, { k: 'attr', group: 'goalie', attr: a, ...op });

// B Wert eines Spielers je Platz; Spezialisten (Mannschaftsteil) bei gleicher Summe der Spielwerte
for (const slot of ['F1C', 'F1LW', 'F2C', 'F4C', 'F4LW', 'D1LD', 'D3LD', 'G1'] as const) for (const mul of [1.25, 0.75]) add('B', `Platz ${slot}`, 'platz', `×${String(mul).replace('.', ',')}`, 20000, { k: 'slot', slot, mul });
const ROLES: Record<string, string[]> = {
  spielmacher: ['passing', 'hockeyIQ'], kraft: ['strength', 'bodyChecking'], techniker: ['puckHandling', 'agility'],
  schuetze: ['shotAccuracy', 'shotPower'], tempo: ['skating', 'agility'], defensiv: ['defPositioning', 'stickChecking', 'anticipation'],
};
for (const [r, plus] of Object.entries(ROLES)) for (const group of ['F', 'D'] as const) add('B', `Spezialisten ${group === 'F' ? 'Sturm' : 'Abwehr'} ${r}`, 'profil', '+25 %', 10000, { k: 'profile', group, plus, pct: 0.25 });

// C Aufstellung
add('C', 'Eiszeit Sturm', 'aufstellung', 'steil 40/30/20/10', 10000, { k: 'shares', f: [0.4, 0.3, 0.2, 0.1] });
add('C', 'Eiszeit Sturm', 'aufstellung', 'sehr steil 55/25/15/5', 10000, { k: 'shares', f: [0.55, 0.25, 0.15, 0.05] });
add('C', 'Eiszeit Sturm', 'aufstellung', 'flach 25×4', 10000, { k: 'shares', f: [0.25, 0.25, 0.25, 0.25] });
add('C', 'Eiszeit Abwehr', 'aufstellung', 'steil 50/35/15', 10000, { k: 'shares', d: [0.5, 0.35, 0.15] });
add('C', 'Eiszeit Abwehr', 'aufstellung', 'flach je 1/3', 10000, { k: 'shares', d: [1 / 3, 1 / 3, 1 / 3] });
add('C', 'nur drei Sturmreihen', 'aufstellung', '37/33/30/0', 10000, { k: 'shares', f: [0.37, 0.33, 0.3, 0] });
add('C', 'Reihen umgedreht', 'aufstellung', 'Reihe 4 spielt am meisten', 10000, { k: 'lines', how: 'reverse' });
add('C', 'Beste verteilt', 'aufstellung', 'Schlange statt Block', 10000, { k: 'lines', how: 'snake' });
add('C', 'Torhüter 2 statt 1', 'aufstellung', 'Ersatz spielt', 10000, { k: 'backup' });
add('C', 'Überzahl zweite Einheit zuerst', 'aufstellung', 'getauscht', 10000, { k: 'pp', how: 'second' });
add('C', 'Überzahl aus Reihe 3/4', 'aufstellung', 'Tiefe statt Spitze', 10000, { k: 'pp', how: 'depth' });
add('C', 'Unterzahl mit Reihe 1/2', 'aufstellung', 'Angreifer in Unterzahl', 10000, { k: 'pk', how: 'offense' });
add('C', 'Penaltyschützen umgedreht', 'aufstellung', 'Schwächste zuerst', 10000, { k: 'so', how: 'reverse' });
const SWAP: [('CW' | 'side' | 'DF'), string, string[]][] = [['CW', 'Center ↔ Flügel (Reihe 1)', ['C.POS_FIT_C_TO_W', 'C.POS_FIT_W_TO_C']], ['side', 'Flügel getauscht (Reihe 1)', ['C.POS_FIT_SIDE']], ['DF', 'Verteidiger ↔ Stürmer (Reihe 4 / Paar 3)', ['C.POS_FIT_CROSS']]];
for (const [how, name, keys] of SWAP) {
  add('C', name, 'position', 'getauscht', 10000, { k: 'swap', how });
  for (const k of keys) {
    const v = DATA_LAB.readParam(k) as number;
    for (const [lb, f] of [['×0,75', 0.75], ['×1,25', 1.25], ['0', 0], ['×2', 2]] as const) add('C', `${name} + ${k}`, 'position', lb, 10000, { k: 'swap', how }, { key: k, id: `C:${k}@${lb}`, params: { [k]: Math.round(v * f * 1e6) / 1e6 } });
  }
}

// D Trainer
for (const s of [0, 2, 12]) add('D', 'Regelplätze', 'trainer', String(s), 10000, { k: 'coach', slots: s });
add('D', 'schnelle Reaktion', 'trainer', 'aus', 10000, { k: 'coach', fastReaction: false });
for (const tr of [[], ['disziplinfanatiker'], ['motivator'], ['taktikfuchs']]) add('D', 'Trainerzug', 'trainer', tr.join('+') || 'keiner', 10000, { k: 'coach', traits: tr });
add('D', 'K08.COACH_REACT', 'schalter', 'aus', 10000, undefined, { params: { 'K08.COACH_REACT': false } });
const dz = DATA_LAB.readParam('K08.DISZ_COACH') as number;
for (const [lb, f] of [['×0,75', 0.75], ['×1,25', 1.25], ['0', 0], ['×2', 2]] as const) add('D', 'K08.DISZ_COACH (mit Disziplinfanatiker)', 'trainer', lb, 10000, { k: 'coach', traits: ['disziplinfanatiker'] }, { key: 'K08.DISZ_COACH', id: `D:K08.DISZ_COACH@${lb}`, params: { 'K08.DISZ_COACH': dz * f } });

// E Spielart
add('E', 'Spielart', 'spielart', 'Playoff', 20000, undefined, { phase: 'playoff' });

// F Grenzen
for (const [lb, m] of [['Feldspieler 1', { k: 'attr', group: 'skater', attr: '*', set: 1 }], ['Feldspieler 200', { k: 'attr', group: 'skater', attr: '*', set: 200 }], ['Torhüter 1', { k: 'attr', group: 'goalie', attr: '*', set: 1 }], ['Torhüter 200', { k: 'attr', group: 'goalie', attr: '*', set: 200 }], ['alles 200', { k: 'multi', mods: [{ k: 'attr', group: 'skater', attr: '*', set: 200 }, { k: 'attr', group: 'goalie', attr: '*', set: 200 }] }], ['alles 1', { k: 'multi', mods: [{ k: 'attr', group: 'skater', attr: '*', set: 1 }, { k: 'attr', group: 'goalie', attr: '*', set: 1 }] }]] as [string, P3Mod][]) add('F', 'Grenze', 'rand', lb, 5000, m);

writeFileSync(new URL('./phase3-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
for (const g of ['A', 'B', 'C', 'D', 'E', 'F']) { const x = out.filter((o) => o.gruppe === g); console.log(`${g}: ${x.length} Varianten, ${(x.reduce((a, o) => a + o.n, 0) / 1e6).toFixed(2)} Mio. Spiele`); }
console.log(`gesamt ${out.length} Varianten, ${(out.reduce((a, o) => a + o.n, 0) / 1e6 + 0.02).toFixed(2)} Mio. Spiele (mit Basis 20.000)`);
