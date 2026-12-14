/**
 * T-12 Phase 4 Nachlauf: (1) B21-Abnahmetest (Matthias 14.12.2026) unter `K08.SHOT_DANGER` × `K08.K_G`,
 * (2) beste und schlechteste Taktik-Kombination aus Phase 4 A.
 * Abnahmetest: geprüfte Seite Abwehr ×1,25 / Sturm ×0,75, Gegner umgekehrt – ausgeglichen heißt ≈ 50 %.
 *   npx tsx scripts/t12/varianten4n.ts → scripts/t12/phase4n-varianten.json
 */
import { writeFileSync } from 'node:fs';
import { DATA_LAB } from './labparams.ts';
import type { P3Mod } from './p3mods.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; value: unknown; n: number; p3?: P3Mod; p3opp?: P3Mod; params?: Record<string, unknown>; ref?: string };
const out: V[] = [];
const add = (v: Omit<V, 'block' | 'value'>) => out.push({ block: 3, value: null, ...v });
const DEF = ['defPositioning', 'stickChecking', 'anticipation', 'shotBlocking'];
const ATT = ['shotAccuracy', 'shotPower', 'puckHandling', 'passing'];
const prof = (d: number, a: number): P3Mod => ({ k: 'multi', mods: [...DEF.map((x) => ({ k: 'attr', group: 'skater', attr: x, mul: d }) as P3Mod), ...ATT.map((x) => ({ k: 'attr', group: 'skater', attr: x, mul: a }) as P3Mod)] });
const sd = DATA_LAB.readParam('K08.SHOT_DANGER') as number, kg = DATA_LAB.readParam('K08.K_G') as number;
for (const fs of [1, 1.5, 2, 3]) for (const fk of [1, 0.75, 0.5]) {
  const lab = `SHOT_DANGER ×${String(fs).replace('.', ',')} · K_G ×${String(fk).replace('.', ',')}`;
  const params = fs === 1 && fk === 1 ? undefined : { 'K08.SHOT_DANGER': sd * fs, 'K08.K_G': kg * fk };
  add({ id: `G:${lab}|Gleichgewicht`, gruppe: 'G', key: lab, stufe: 'abnahme', label: 'Abwehr hoch/Sturm niedrig gegen umgekehrt', n: 20000, p3: prof(1.25, 0.75), p3opp: prof(0.75, 1.25), ...(params ? { params } : {}) });
  if (params) add({ id: `G:${lab}|Kurve`, gruppe: 'G', key: lab, stufe: 'kurve', label: 'Stärkekurve und Torniveau', n: 20000, params });
}
const tac = (set: Record<string, string>, pp?: string, pk?: string): P3Mod => ({ k: 'tac', set, ...(pp ? { pp } : {}), ...(pk ? { pk } : {}), fam: 90, rules: 'pullOnly' });
const BEST = { tempo: 'slow', forecheckIntensity: 'aggressive', offensiveZone: 'netFront', forecheck: 'leftWingLock', entry: 'dump', breakout: 'stretch', defensiveZone: 'swarm', gap: 'tight', physicality: 'fair' };
const WORST = { tempo: 'high', forecheckIntensity: 'passive', offensiveZone: 'slot', forecheck: '2-1-2', entry: 'controlled', breakout: 'd2d', defensiveZone: 'man', gap: 'loose', physicality: 'hard' };
add({ id: 'T0', gruppe: 'T', key: 'Bezug', stufe: 'bezug', label: 'Eingespieltheit 90, eigene Taktik', n: 20000, p3: { k: 'tac', fam: 90, rules: 'pullOnly' } });
add({ id: 'T:beste Kombination', gruppe: 'T', key: 'Kombination', stufe: 'taktik', label: Object.values(BEST).join('/'), n: 20000, p3: tac(BEST, 'umbrella', 'diamond'), ref: 'T0' });
add({ id: 'T:schlechteste Kombination', gruppe: 'T', key: 'Kombination', stufe: 'taktik', label: Object.values(WORST).join('/'), n: 20000, p3: tac(WORST, 'overload', 'box'), ref: 'T0' });
add({ id: 'T:beste gegen beste', gruppe: 'T', key: 'Kombination', stufe: 'taktik', label: 'beide Seiten beste', n: 20000, p3: tac(BEST, 'umbrella', 'diamond'), p3opp: tac(BEST, 'umbrella', 'diamond') });
writeFileSync(new URL('./phase4n-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
console.log(`${out.length} Varianten, ${(out.reduce((a, o) => a + o.n, 0) / 1e6).toFixed(2)} Mio. Spiele`);
