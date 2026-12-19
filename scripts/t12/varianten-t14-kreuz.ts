/**
 * T-14 Schicht 2b: Kreuztabelle der Taktik (Stein-Schere-Papier, E2.17). Geprüfte Mannschaft spielt Option a, der Gegner Option b;
 * beide Eingespieltheit 90, nur „Torhüter raus“. Paare: Angriffswahl gegen die Abwehrwahl, die ihr im Spiel begegnet.
 *   npx tsx scripts/t12/varianten-t14-kreuz.ts [Spiele je Zelle=1000] [nur Paare, z. B. breakout×forecheck,tempo×forecheckIntensity] → scripts/t12/phase4-t14k-varianten.json
 */
import { writeFileSync } from 'node:fs';
import { TAC_OPTIONS, type P3Mod } from './p3mods.ts';

const N = Number(process.argv[2] ?? 1000);
const fix = (set: Record<string, string> = {}): P3Mod => {
  const { pp, pk, ...rest } = set;
  return { k: 'tac', set: rest, ...(pp ? { pp } : {}), ...(pk ? { pk } : {}), fam: 90, rules: 'pullOnly' } as P3Mod;
};
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const PAIRS_ALL: [string, string][] = [['breakout', 'forecheck'], ['breakout', 'forecheckIntensity'], ['entry', 'gap'], ['entry', 'forecheck'], ['entry', 'forecheckIntensity'], ['offensiveZone', 'defensiveZone'], ['pp', 'pk'], ['tempo', 'tempo'], ['tempo', 'forecheckIntensity'], ['physicality', 'physicality']];
const PAIRS = ONLY ? PAIRS_ALL.filter(([x, y]) => ONLY.includes(`${x}×${y}`)) : PAIRS_ALL;
const out: unknown[] = [];
for (const [x, y] of PAIRS) for (const o of TAC_OPTIONS[x]) for (const q of TAC_OPTIONS[y])
  out.push({ block: 3, value: null, id: `K:${x}×${y}:${o}|${q}`, gruppe: 'K', key: `${x}×${y}`, stufe: 'matrix', label: `${o} gegen ${q}`, n: N, p3: fix({ [x]: o }), p3opp: fix({ [y]: q }) });
writeFileSync(new URL('./phase4-t14k-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
console.log(out.length, 'Zellen à', N);
