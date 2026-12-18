/**
 * T-14 Schicht 2b: jede Taktik-Option einzeln gegen das Feld (wie T-12 Phase 4 Gruppe A), Eingespieltheit 90, nur „Torhüter raus“ als Regel.
 *   npx tsx scripts/t12/varianten-t14-taktik.ts → scripts/t12/phase4-t14a-varianten.json
 */
import { writeFileSync } from 'node:fs';
import { TAC_OPTIONS, type P3Mod } from './p3mods.ts';

const fix = (set: Record<string, string> = {}): P3Mod => {
  const { pp, pk, ...rest } = set;
  return { k: 'tac', set: rest, ...(pp ? { pp } : {}), ...(pk ? { pk } : {}), fam: 90, rules: 'pullOnly' } as P3Mod;
};
const out: unknown[] = [];
const add = (v: Record<string, unknown>) => out.push({ block: 3, value: null, ...v });
add({ id: 'A0', gruppe: 'A', key: 'Bezug', stufe: 'bezug', label: 'Eingespieltheit 90, eigene Taktik', n: 10000, p3: fix() });
for (const d of Object.keys(TAC_OPTIONS)) for (const o of TAC_OPTIONS[d]) add({ id: `A:${d}=${o}`, gruppe: 'A', key: d, stufe: 'option', label: o, n: 10000, p3: fix({ [d]: o }), ref: 'A0' });
for (const f of [0, 50, 100]) add({ id: `A:Eingespieltheit=${f}`, gruppe: 'A', key: 'Eingespieltheit', stufe: 'wert', label: String(f), n: 10000, p3: { k: 'tac', fam: f, rules: 'pullOnly' }, ref: 'A0' });
writeFileSync(new URL('./phase4-t14a-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
console.log(out.length, 'Varianten');
