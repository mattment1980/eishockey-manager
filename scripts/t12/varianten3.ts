/**
 * T-12 Phase 2 Block 3: Variantenliste aus den Einstufungen von Block 1 und 2.
 *   A Bestätigung: Hebel/heikel aus Block 1+2 und Schichtwechsel mit neuen Startwerten (Salz p3) und doppelter Spielzahl
 *   B Verlängerung/Penaltyschießen gezielt (Auswertung nur über Spiele, die in der Basis in die Verlängerung gehen)
 *   C Werkzeug nachholen: K08_COVER als gültige Zuordnung, Heimvorteil 0
 *   D Doppelte Wege: K08.HOME_K × Heimvorteil
 *   E Gegenprobe Liga 3 (Spieltag 39) und Saisonstart (Liga 1, Spieltag 0) für die stärksten Stellschrauben
 *   F Wechselwirkungen: die 15 stärksten Stellschrauben paarweise je ±25 %
 *   npx tsx scripts/t12/varianten3.ts → scripts/t12/phase2-block3.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DATA_LAB } from './labparams.ts';

type V = { id: string; block: 3; gruppe: string; key: string; stufe: string; label: string; faktor?: number; value: unknown; n: number;
  params?: Record<string, unknown>; edge?: number; salt?: string; level?: number; day?: number; paar?: [string, string] };
type E = { key: string; klass: string[]; grob_p1: number[]; grob_goals: number[] };
const dir = new URL('.', import.meta.url).pathname;
const einst = [...JSON.parse(readFileSync(dir + 'phase2-block1-einstufung.json', 'utf8')), ...JSON.parse(readFileSync(dir + 'phase2-block2-einstufung.json', 'utf8'))] as E[];
const out: V[] = [];
const num = (k: string) => DATA_LAB.readParam(k) as number;
const r = (v: number, x: number) => (Number.isInteger(v) && Math.abs(v) >= 2 ? Math.round(x) : Math.round(x * 1e9) / 1e9);
const grob = (gruppe: string, key: string, n: number, extra: Partial<V> = {}, tag = '') => {
  const v = num(key);
  for (const f of [0.75, 1.25]) out.push({ id: `${gruppe}:${key}@×${String(f).replace('.', ',')}${tag}`, block: 3, gruppe, key, stufe: 'grob', label: `×${String(f).replace('.', ',')}`, faktor: f, value: r(v, v * f), n, ...extra });
};
const NOGO = new Set(['K08.CLOCK']); // Spieldauer – kein Regler
const isNum = (k: string) => { try { return typeof DATA_LAB.readParam(k) === 'number'; } catch { return false; } };

// A Bestätigung (Salz p3, 10.000 Spiele je Stufe, Basis 40.000)
const strong = einst.filter((e) => (e.klass.includes('Hebel') || e.klass.includes('heikel')) && !NOGO.has(e.key) && isNum(e.key)).map((e) => e.key);
for (const k of strong) grob('A', k, 10000, { salt: 'p3' });
out.push({ id: 'A:K08.SHIFTS@false', block: 3, gruppe: 'A', key: 'K08.SHIFTS', stufe: 'schalter', label: 'aus', value: false, n: 20000, salt: 'p3' });
for (const k of ['K08.SHIFT_F', 'K08.SHIFT_D', 'K08.SHIFT_PP']) for (const f of [0.5, 2]) out.push({ id: `A:${k}@×${String(f).replace('.', ',')}`, block: 3, gruppe: 'A', key: k, stufe: 'extrem', label: `×${String(f).replace('.', ',')}`, faktor: f, value: Math.round(num(k) * f), n: 10000, salt: 'p3' });

// B Verlängerung und Penaltyschießen (10.000 Spiele ≈ 2.000 Verlängerungen je Variante)
const otKeys = einst.map((e) => e.key).filter((k) => /^K08\.(OT_|SO_|T_OT)/.test(k) && k !== 'K08.OT_MIN' && isNum(k));
for (const k of otKeys) { grob('B', k, 10000); const v = num(k); for (const f of [0, 2]) out.push({ id: `B:${k}@${f === 0 ? '0' : '×2'}`, block: 3, gruppe: 'B', key: k, stufe: 'extrem', label: f === 0 ? '0' : '×2', faktor: f, value: r(v, v * f), n: 10000 }); }
const otTables = einst.map((e) => e.key).filter((k) => /^K08_W\.(OT|OT_D|SO)\./.test(k));
for (const k of otTables) grob('B', k, 10000);

// C Werkzeug nachholen
for (const pos of ['LW', 'RW', 'C', 'LD', 'RD']) {
  const cur = num(`K08_COVER.${pos}`);
  for (let i = 0; i < 5; i++) if (i !== cur) out.push({ id: `C:K08_COVER.${pos}@${i}`, block: 3, gruppe: 'C', key: `K08_COVER.${pos}`, stufe: 'wahl', label: `Spieler ${i}`, value: i, n: 5000 });
}
out.push({ id: 'C:homeEdge@0', block: 3, gruppe: 'C', key: 'homeEdge (Eingabe)', stufe: 'kurve', label: '0', value: 0, n: 10000, edge: 0 });

// D Doppelte Wege: gleiches Produkt HOME_K × Heimvorteil → gleiche Spiele?
const hk = num('K08.HOME_K');
for (const [f, e] of [[1, 0.04], [2, 0.02], [0.5, 0.08]] as const) out.push({ id: `D:HOME_K×${f}·edge${e}`, block: 3, gruppe: 'D', key: 'K08.HOME_K × homeEdge', stufe: 'wege', label: `HOME_K ×${f}, Heimvorteil ${e}`, value: f, n: 5000, edge: e, params: { 'K08.HOME_K': hk * f } });

// Rangliste der stärksten Stellschrauben (Grob-Stufe): je 8 nach Siegchance Favorit +1 und nach Toren
const mx = (a: number[]) => Math.max(0, ...a.map((x) => Math.abs(x)));
const cand = einst.filter((e) => !NOGO.has(e.key) && isNum(e.key) && !e.key.startsWith('homeEdge'));
const byP1 = [...cand].sort((a, b) => mx(b.grob_p1) - mx(a.grob_p1)).slice(0, 8).map((e) => e.key);
const byG = [...cand].sort((a, b) => mx(b.grob_goals) - mx(a.grob_goals)).map((e) => e.key);
const top: string[] = [...byP1];
for (const k of byG) { if (top.length >= 15) break; if (!top.includes(k)) top.push(k); }

// E Gegenprobe Liga 3 und Saisonstart (eigene Basis je Szenario, 20.000 Spiele)
for (const [lv, day] of [[3, 39], [1, 0]] as const) for (const k of top) grob(`E${lv}-${day}`, k, 5000, { level: lv, day }, `·L${lv}T${day}`);

// F Wechselwirkungen: 105 Paare × 4 Vorzeichen, gepaart gegen die Block-1/2-Basis (Einzelwirkungen aus Block 1/2)
for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
  const a = top[i], b = top[j], va = num(a), vb = num(b);
  for (const fa of [0.75, 1.25]) for (const fb of [0.75, 1.25]) out.push({ id: `F:${a}×${fa}|${b}×${fb}`, block: 3, gruppe: 'F', key: `${a} + ${b}`, stufe: 'paar', label: `×${fa} / ×${fb}`, value: null, n: 5000, paar: [a, b], params: { [a]: r(va, va * fa), [b]: r(vb, vb * fb) } });
}

writeFileSync(dir + 'phase2-block3.json', JSON.stringify({ top, strong, otKeys, otTables, varianten: out }));
const g = (p: string) => out.filter((o) => o.gruppe.startsWith(p));
const sum = (xs: V[]) => xs.reduce((a, o) => a + o.n, 0);
for (const p of ['A', 'B', 'C', 'D', 'E', 'F']) console.log(`${p}: ${g(p).length} Varianten, ${(sum(g(p)) / 1e6).toFixed(2)} Mio. Spiele`);
console.log(`Basen: p3 40.000 + Liga 3 20.000 + Saisonstart 20.000`);
console.log(`gesamt ${(sum(out) / 1e6 + 0.08).toFixed(2)} Mio. Spiele · Top 15: ${top.join(', ')}`);
