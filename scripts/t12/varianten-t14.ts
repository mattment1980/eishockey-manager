/**
 * T-14 Schicht 2a (Spielerwerte): Variantenlisten für die Läufe L2 und L3 (docs/t14-laufplan.md).
 * Jeder Spielwert wird nur bei einer Position der geprüften Mannschaft geändert (Sturm, Abwehr oder Torhüter 1);
 * der Gegner bleibt gleich, gemessen wird gepaart gegen die Basis.
 *   Stufen je Wert: ×0,9 · ×1,1 · −1 Streuung · +1 Streuung · ÷2 · ×2 · Rand 1 · Rand 200
 *   Streuung = Standardabweichung des Werts über die Spieler dieser Position (Liga 1, Spieltag 39, Welten 2026–2029),
 *   gemessen aus den Labor-Mannschaften von L1 (scripts/t12/t14-streuung.json). Einfluss-Klassen nach E2.3 an der Stufe +1 Streuung.
 *   L2a Sturm (19 Werte) · L2b Torhüter (10 Werte) · L3a Abwehr (19 Werte) · L3b Plätze (Star/Schwachpunkt) und Spezialisten
 *   npx tsx scripts/t12/varianten-t14.ts → scripts/t12/phase3-l2a-varianten.json … phase3-l3b-varianten.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { GOALIE_ATTRIBUTES, SKATER_ATTRIBUTES } from '@ehm/schema';
import type { P3Mod } from './p3mods.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; value: unknown; n: number; p3?: P3Mod; sd?: number };
const SD = JSON.parse(readFileSync(new URL('./t14-streuung.json', import.meta.url), 'utf8')) as Record<'F' | 'D' | 'G', Record<string, { m: number; sd: number }>>;
const N = 10000;

function attrList(group: 'F' | 'D' | 'goalie', attrs: readonly string[]): V[] {
  const sdKey = group === 'goalie' ? 'G' : group;
  const name = group === 'F' ? 'Sturm' : group === 'D' ? 'Abwehr' : 'Torhüter';
  const out: V[] = [];
  for (const a of attrs) {
    const sd = SD[sdKey][a].sd;
    const stufen: [string, string, { mul?: number; set?: number; add?: number }][] = [
      ['fein', '×0,9', { mul: 0.9 }], ['fein', '×1,1', { mul: 1.1 }],
      ['streuung', '−1 Streuung', { add: -sd }], ['streuung', '+1 Streuung', { add: sd }],
      ['extrem', '÷2', { mul: 0.5 }], ['extrem', '×2', { mul: 2 }],
      ['rand', '1', { set: 1 }], ['rand', '200', { set: 200 }],
    ];
    for (const [stufe, label, op] of stufen) {
      const key = `${name}.${a}`;
      out.push({ id: `A:${key}@${label}`, block: 3, gruppe: 'A', key, stufe, label, value: null, n: N, sd, p3: { k: 'attr', group, attr: a, ...op } });
    }
  }
  return out;
}

const l2a = attrList('F', SKATER_ATTRIBUTES);
const l2b = attrList('goalie', GOALIE_ATTRIBUTES);
const l3a = attrList('D', SKATER_ATTRIBUTES);

// L3b Plätze (M8a): ein Spieler stärker/schwächer, alle Werte; Spezialisten bei gleicher Summe der Spielwerte
const l3b: V[] = [];
for (const slot of ['F1C', 'F1LW', 'F2C', 'F4C', 'F4LW', 'D1LD', 'D3LD', 'G1'] as const)
  for (const mul of [1.25, 0.75]) l3b.push({ id: `B:Platz ${slot}@×${String(mul).replace('.', ',')}`, block: 3, gruppe: 'B', key: `Platz ${slot}`, stufe: 'platz', label: `×${String(mul).replace('.', ',')}`, value: null, n: 20000, p3: { k: 'slot', slot, mul } });
const ROLES: Record<string, string[]> = {
  spielmacher: ['passing', 'hockeyIQ'], kraft: ['strength', 'bodyChecking'], techniker: ['puckHandling', 'agility'],
  schuetze: ['shotAccuracy', 'shotPower'], tempo: ['skating', 'agility'], defensiv: ['defPositioning', 'stickChecking', 'anticipation'],
};
for (const [r, plus] of Object.entries(ROLES)) for (const group of ['F', 'D'] as const)
  l3b.push({ id: `B:Spezialisten ${group === 'F' ? 'Sturm' : 'Abwehr'} ${r}@+25 %`, block: 3, gruppe: 'B', key: `Spezialisten ${group === 'F' ? 'Sturm' : 'Abwehr'} ${r}`, stufe: 'profil', label: '+25 %', value: null, n: N, p3: { k: 'profile', group, plus, pct: 0.25 } });

for (const [name, list] of [['l2a', l2a], ['l2b', l2b], ['l3a', l3a], ['l3b', l3b]] as const) {
  writeFileSync(new URL(`./phase3-${name}-varianten.json`, import.meta.url), JSON.stringify({ varianten: list }));
  console.log(`phase3-${name}: ${list.length} Varianten, ${(list.reduce((a, o) => a + o.n, 0) / 1e6).toFixed(2)} Mio. Spiele`);
}
