/**
 * B21-Prototyp „Bedrängnis“: Abnahmetest, Stärkekurve/Torniveau und Wert der Profile je `PRESS.K` (Schalter an), dazu Bezug (Schalter aus).
 * Abnahmetest (Matthias 14.12.2026): geprüfte Seite Abwehr ×1,25 / Sturm ×0,75, Gegner umgekehrt – ausgeglichen heißt ≈ 50 %.
 * Formen: exp (`--k`) und logistisch (`--kl`). Optional `--thr 0.68,0.66` (absolute Werte für K08.THR, mit `--logistisch` für die
 * logistische Form) erzeugt die zweite Runde: je K und THR Abnahme und Kurve.
 *   npx tsx scripts/t12/varianten-b21.ts [--k …] [--kl …] [--thr …] [--logistisch] → scripts/t12/b21-varianten.json
 */
import { writeFileSync } from 'node:fs';
import type { P3Mod } from './p3mods.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; value: unknown; n: number; p3?: P3Mod; p3opp?: P3Mod; params?: Record<string, unknown> };
const args = process.argv.slice(2);
const list = (k: string, d: number[]) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1].split(',').map(Number) : d; };
const KS = list('--k', [0.035, 0.07, 0.14, 0.21, 0.28]);
const KL = list('--kl', [0.14, 0.5, 1, 2, 4]);
const THRS = list('--thr', []);
const out: V[] = [];
const add = (v: Omit<V, 'block' | 'value'>) => out.push({ block: 3, value: null, ...v });
const DEF = ['defPositioning', 'stickChecking', 'anticipation', 'shotBlocking'];
const ATT = ['shotAccuracy', 'shotPower', 'puckHandling', 'passing'];
const attr = (a: string, mul: number): P3Mod => ({ k: 'attr', group: 'skater', attr: a, mul });
const prof = (d: number, a: number): P3Mod => ({ k: 'multi', mods: [...DEF.map((x) => attr(x, d)), ...ATT.map((x) => attr(x, a))] });
const defOnly: P3Mod = { k: 'multi', mods: DEF.map((x) => attr(x, 1.25)) };
const n = 20000;
const fmt = (x: number) => String(x).replace('.', ',');

/** eine Einstellung: Abnahmetest, Kurve (ohne Profil; beim Bezug = Basis), Abwehr-Profil allein, Torschuss allein */
const setting = (lab: string, params: Record<string, unknown> | undefined, full: boolean) => {
  const p = params ? { params } : {};
  add({ id: `B:${lab}|Gleichgewicht`, gruppe: 'B', key: lab, stufe: 'abnahme', label: 'Abwehr hoch/Sturm niedrig gegen umgekehrt', n, p3: prof(1.25, 0.75), p3opp: prof(0.75, 1.25), ...p });
  if (params) add({ id: `B:${lab}|Kurve`, gruppe: 'B', key: lab, stufe: 'kurve', label: 'Stärkekurve und Torniveau', n, ...p });
  if (!full) return;
  add({ id: `B:${lab}|Abwehr`, gruppe: 'B', key: lab, stufe: 'profil', label: 'Abwehr-Profil ×1,25 allein', n, p3: defOnly, ...p });
  add({ id: `B:${lab}|Torschuss`, gruppe: 'B', key: lab, stufe: 'profil', label: 'shotAccuracy ×1,25 allein', n, p3: attr('shotAccuracy', 1.25), ...p });
};

if (!THRS.length) {
  setting('Bezug (Schalter aus)', undefined, true);
  for (const k of KS) setting(`exp · PRESS_K ${fmt(k)}`, { 'B21_SWITCH.pressure': true, 'PRESS.FORM': 'exp', 'PRESS.K': k }, true);
  for (const k of KL) setting(`logistisch · PRESS_K ${fmt(k)}`, { 'B21_SWITCH.pressure': true, 'PRESS.FORM': 'logistic', 'PRESS.K': k }, true);
} else {
  const form = args.includes('--logistisch') ? 'logistic' : 'exp';
  for (const k of form === 'logistic' ? KL : KS) for (const t of THRS) setting(`${form === 'logistic' ? 'logistisch' : 'exp'} · PRESS_K ${fmt(k)} · THR ${fmt(t)}`, { 'B21_SWITCH.pressure': true, 'PRESS.FORM': form, 'PRESS.K': k, 'K08.THR': t }, false);
}
writeFileSync(new URL('./b21-varianten.json', import.meta.url), JSON.stringify({ varianten: out }));
console.log(`${out.length} Varianten, ${(out.reduce((a, o) => a + o.n, 0) / 1e6).toFixed(2)} Mio. Spiele`);
