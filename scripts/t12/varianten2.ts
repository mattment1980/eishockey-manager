/**
 * T-12 Phase 2: Variantenliste für Block 1 (Zahlen, Schalter) und Block 2 (Einträge der Tabellen/Listen) aus den Stellschrauben
 * der Phase 2, die im Spiel gelesen werden (Phase-1-Listen). Jede Variante ändert genau einen Wert (Extremfälle einzeln, nie gemischt).
 *   npx tsx scripts/t12/varianten2.ts → scripts/t12/phase2-varianten.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DATA_LAB } from './labparams.ts';

type V = { id: string; block: 1 | 2; key: string; stufe: 'basis' | 'fein' | 'grob' | 'extrem' | 'spanne' | 'schalter'; label: string; faktor?: number; value: unknown; n: number };
const dir = new URL('.', import.meta.url).pathname;
const rows = readFileSync(dir + 'phase1-stellschrauben.csv', 'utf8').trim().split('\n').slice(1).map((l) => l.split(';'));
const inv = JSON.parse(readFileSync(dir + 'phase1-inventur.json', 'utf8')) as { config: { path: string; read: boolean }[] };
// Spalten: key;inventur;art;blaetter;gelesen;weg;phase;p12;hinweis
const keys = rows.filter((r) => r[6] === '2' && r[5] === 'im Spiel').map((r) => ({ key: r[0], art: r[2] }));
const N_FG = 5000, N_EX = 1000;
const SPANNE: Record<string, [number, number]> = { 'K08.K': [0.02, 0.08], 'K08.T_BIG': [0.8, 1.2], 'K08.T_LOSE': [-1.2, -0.7], 'K08.T_CLEAR': [-2, -1.4], 'K08.EDGE': [0, 1] };
const out: V[] = [];
const fmt = (x: number) => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
function ladder(block: 1 | 2, key: string, v: number) {
  const isInt = Number.isInteger(v) && Math.abs(v) >= 2;
  const r = (x: number) => (isInt ? Math.round(x) : Math.round(x * 1e9) / 1e9);
  const add = (stufe: V['stufe'], label: string, val: number, n: number, faktor?: number) => {
    if (val === v && stufe !== 'basis') return;
    if (out.some((o) => o.key === key && o.value === val)) return;
    out.push({ id: `${key}@${label}`, block, key, stufe, label, faktor, value: val, n });
  };
  for (const f of [0.9, 1.1]) add('fein', `×${fmt(f)}`, r(v * f), N_FG, f);
  for (const f of [0.75, 1.25]) add('grob', `×${fmt(f)}`, r(v * f), N_FG, f);
  for (const f of [2, 5, 10, 100]) add('extrem', `×${f}`, r(v * f), N_EX, f);
  for (const f of [2, 5, 10, 100]) add('extrem', `÷${f}`, r(v / f), N_EX, 1 / f);
  add('extrem', '0', 0, N_EX, 0);
  if (v !== 0) add('extrem', '−Wert', -v, N_EX, -1);
  // Wahrscheinlichkeiten und Anteile (0 < v ≤ 1): oberer Rand 1 und Zwischenschritt
  if (v > 0 && v < 1) { add('extrem', 'Rand 1', 1, N_EX); add('extrem', 'Mitte zu 1', r((v + 1) / 2), N_EX); }
  const sp = SPANNE[key];
  if (sp) for (const [i, x] of sp.entries()) add('spanne', i ? 'Spanne oben' : 'Spanne unten', x, N_FG);
}
for (const { key, art } of keys) {
  const v = DATA_LAB.readParam(key);
  if (art === 'Schalter') { out.push({ id: `${key}@${!v}`, block: 1, key, stufe: 'schalter', label: v ? 'aus' : 'an', value: !v, n: N_FG }); continue; }
  if (typeof v === 'number') { ladder(1, key, v); continue; }
  // Tabelle/Liste: jeden gelesenen Zahlen-Eintrag einzeln (Block 2)
  for (const c of inv.config.filter((x) => x.read && (x.path === key || x.path.startsWith(key + '.')))) {
    const ev = DATA_LAB.readParam(c.path);
    if (typeof ev !== 'number') continue;
    // Zuordnung (welcher Verteidiger deckt welche Position): jede gültige Ausprägung statt Faktor-Leiter
    if (key.startsWith('K08_COVER')) { for (let i = 0; i < 5; i++) if (i !== ev) out.push({ id: `${c.path}@${i}`, block: 2, key: c.path, stufe: 'extrem', label: `Spieler ${i}`, value: i, n: N_EX }); continue; }
    ladder(2, c.path, ev);
  }
}
// Basis je Block (Spielzahl Basis 20.000)
out.unshift({ id: 'basis', block: 1, key: '-', stufe: 'basis', label: 'Basis', value: null, n: 20000 });
writeFileSync(dir + 'phase2-varianten.json', JSON.stringify(out, null, 0));
const by = (b: number) => out.filter((o) => o.block === b);
const games = (b: number) => by(b).reduce((a, o) => a + o.n, 0);
console.log(`Block 1: ${by(1).length} Varianten, ${new Set(by(1).map((o) => o.key)).size} Stellschrauben, ${(games(1) / 1e6).toFixed(2)} Mio. Spiele`);
console.log(`Block 2: ${by(2).length} Varianten, ${new Set(by(2).map((o) => o.key)).size} Einträge, ${(games(2) / 1e6).toFixed(2)} Mio. Spiele`);
