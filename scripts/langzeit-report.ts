/**
 * Auswertung des Langzeit-Testlaufs (`langzeit-check.ts`): CSV-Dateien für die beiden Berichte und eine Kurzfassung auf der Konsole.
 *   npx tsx scripts/langzeit-report.ts [eingabe=/tmp/langzeit] [ausgabe=/tmp/langzeit/report]
 * Bericht 1 (Stufe 1, nur KI): ziele.csv (Kennzahl, Liga, Wert, Ziel, Ampel), verlauf.csv (je Welt, Saison, Liga), sommer.csv
 * Bericht 2 (Stufe 2, Strategien): strategie_vereine.csv (je Verein und Saison, mit Vergleich zum unveränderten Lauf), strategie_gesamt.csv
 * Zielwerte: Testschema Matthias 01.12.2026 (docs/kalibrierung.md, CHANGELOG).
 */
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const inDir = process.argv[2] ?? '/tmp/langzeit';
const outDir = process.argv[3] ?? `${inDir}/report`;
mkdirSync(outDir, { recursive: true });

type Lg = { lv: number; games: number; goals: number; ge10: number; ot: number; one: number; home: number; pulled: number; ga6: number; injuries: number; teams: number; fitAvg: number; fitP10: number; pairs: [number, number][]; ppgTop: number; ppgBottom: number; strengthAvg: number; strengthTop: number; strengthBottom: number; champions: string[]; income: number; expense: number; personnel: number; balanceAvg: number; neg: number; budgetUse: number };
type Cl = { id: string; lv: number; rank: number; of: number; ppg: number; balance: number; result: number; income: number; strength: number | null; budget: number; youth: string; strat: string | null; champion: boolean; restructuring: boolean };
type Season = { season: number; leagues: Lg[]; clubs: Cl[]; priceIndex: Record<string, number>; restructuring: number; events: string[]; moves: [number, number, number, number][]; faStart: { ge11: number; ge9: number }; levelAfter: Record<string, number> };
type Run = { mode: string; seed: number; seasons: number; strategies: Record<string, string>; names: Record<string, string>; data: Season[] };

const runs: Run[] = readdirSync(inDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${inDir}/${f}`, 'utf8')));
const basis = runs.filter((r) => r.mode === 'basis').sort((a, b) => a.seed - b.seed);
const strat = runs.filter((r) => r.mode === 'strategie').sort((a, b) => a.seed - b.seed);
const csv = (rows: (string | number | null)[][]) => rows.map((r) => r.map((v) => (v === null ? '' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(3)) : `"${String(v).replace(/"/g, '""')}"`)).join(',')).join('\n') + '\n';
const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
const LV = [1, 2, 3];

/** Logistische Kurve Heimsieg ~ Stärkeunterschied: liefert Siegchance bei +1 und +3 Punkten ohne Heimvorteil */
function curve(pairs: [number, number][]) {
  let h = 0, k = 0;
  for (let it = 0; it < 2000; it++) {
    let gh = 0, gk = 0;
    for (const [d, y] of pairs) { const p = 1 / (1 + Math.exp(-(h + k * d))); gh += y - p; gk += (y - p) * d; }
    h += (0.5 * gh) / pairs.length; k += (0.5 * gk) / pairs.length;
  }
  const at = (d: number) => 100 / (1 + Math.exp(-k * d));
  return { p1: at(1), p3: at(3), home: 100 / (1 + Math.exp(-h)) };
}

// ---------------------------------------------------------------- Bericht 1
type Target = { key: string; label: string; unit: string; lo: number; hi: number; group: string; byLv?: Record<number, [number, number]>; note?: string };
const T: Target[] = [
  { key: 'goals', label: 'Tore pro Spiel', unit: '', lo: 5.6, hi: 6.4, group: 'Spiel', byLv: { 1: [5.6, 6.0], 2: [5.9, 6.4], 3: [5.8, 6.8] } },
  { key: 'ge10', label: 'Spiele mit 10+ Toren', unit: '%', lo: 0, hi: 8, group: 'Spiel' },
  { key: 'ot', label: 'Spiele mit Verlängerung', unit: '%', lo: 18, hi: 25, group: 'Spiel' },
  { key: 'home', label: 'Heimsiege', unit: '%', lo: 52, hi: 56, group: 'Spiel' },
  { key: 'ga6', label: 'Torhüter mit 6+ Gegentoren', unit: '%', lo: 4, hi: 10, group: 'Spiel' },
  { key: 'pulled', label: 'Torhüterwechsel', unit: '%', lo: 8, hi: 15, group: 'Spiel' },
  { key: 'p1', label: 'Siegchance bei +1 Stärkepunkt', unit: '%', lo: 60, hi: 63, group: 'Ausgeglichenheit' },
  { key: 'p3', label: 'Siegchance bei +3 Stärkepunkten', unit: '%', lo: 75, hi: 80, group: 'Ausgeglichenheit' },
  { key: 'champs', label: 'Verschiedene Meister in 10 Saisons', unit: '', lo: 4, hi: 999, group: 'Ausgeglichenheit' },
  { key: 'ppgSpread', label: 'Punkte/Spiel: Erster minus Letzter', unit: '', lo: 0.9, hi: 1.6, group: 'Ausgeglichenheit' },
  // Ziel nach echter Bilanz 2017–2026 (Recherche 02.12.2026): DEL 2 von 3 Aufsteigern im 1. Jahr gehalten, DEL2 ≈ 85–90 %
  { key: 'promoSurvive', label: 'Aufsteiger hält die Klasse', unit: '%', lo: 60, hi: 90, group: 'Auf- und Abstieg', byLv: { 1: [60, 80], 2: [70, 90] } },
  { key: 'strDrift', label: 'Stärke-Drift über die Saisons (letzte minus erste)', unit: 'Pkt', lo: -0.5, hi: 0.5, group: 'Liga-Gefüge' },
  { key: 'strAvg', label: 'Durchschnittsstärke der Liga', unit: 'Pkt', lo: -99, hi: 99, group: 'Liga-Gefüge' },
  { key: 'fit', label: 'Fitness vor dem Spiel (Ø)', unit: '%', lo: 88, hi: 92, group: 'Fitness und Verletzungen' },
  { key: 'fitP10', label: 'Fitness: jeder Zehnte unter', unit: '%', lo: 80, hi: 85, group: 'Fitness und Verletzungen' },
  { key: 'inj', label: 'Verletzungen pro Team und Saison', unit: '', lo: 12, hi: 30, group: 'Fitness und Verletzungen', note: 'Richtwert, nicht abgestimmt' },
  { key: 'result', label: 'Ergebnis in % vom Umsatz', unit: '%', lo: 0, hi: 3, group: 'Finanzen' },
  { key: 'personnel', label: 'Personalkosten-Anteil (Gehälter, Prämien, Staff, Sozialabgaben)', unit: '%', lo: 55, hi: 65, group: 'Finanzen' },
  { key: 'budgetUse', label: 'Gehaltsrahmen ausgeschöpft', unit: '%', lo: 90, hi: 100, group: 'Finanzen' },
  { key: 'neg', label: 'Vereine im Minus (Anteil)', unit: '%', lo: 0, hi: 25, group: 'Finanzen', note: 'Richtwert, nicht abgestimmt' },
];
const val: Record<string, Record<number, number>> = {};
const set = (k: string, lv: number, v: number) => { (val[k] ??= {})[lv] = v; };
const verlauf: (string | number | null)[][] = [['welt', 'saison', 'liga', 'tore_pro_spiel', 'zehn_plus_pct', 'verlaengerung_pct', 'heimsiege_pct', 'th6_pct', 'thwechsel_pct', 'fitness', 'staerke', 'staerke_top', 'staerke_unten', 'ppg_erster', 'ppg_letzter', 'ergebnis_pct', 'personal_pct', 'kontostand_tsd', 'im_minus', 'rahmen_pct', 'verletzungen_pro_team']];
for (const lv of LV) {
  const ls = basis.flatMap((r) => r.data.map((s) => s.leagues.find((l) => l.lv === lv)!)).filter(Boolean);
  const sum = (f: (l: Lg) => number) => ls.reduce((t, l) => t + f(l), 0);
  const g = sum((l) => l.games);
  set('goals', lv, sum((l) => l.goals) / g);
  set('ge10', lv, (100 * sum((l) => l.ge10)) / g);
  set('ot', lv, (100 * sum((l) => l.ot)) / g);
  set('home', lv, (100 * sum((l) => l.home)) / g);
  set('ga6', lv, (100 * sum((l) => l.ga6)) / g);
  set('pulled', lv, (100 * sum((l) => l.pulled)) / g);
  const c = curve(ls.flatMap((l) => l.pairs));
  set('p1', lv, c.p1); set('p3', lv, c.p3);
  set('champs', lv, mean(basis.map((r) => new Set(r.data.flatMap((s) => s.leagues.find((l) => l.lv === lv)!.champions)).size)));
  set('ppgSpread', lv, mean(ls.map((l) => l.ppgTop - l.ppgBottom)));
  set('strDrift', lv, mean(basis.map((r) => r.data.at(-1)!.leagues.find((l) => l.lv === lv)!.strengthAvg - r.data[0].leagues.find((l) => l.lv === lv)!.strengthAvg)));
  set('strAvg', lv, mean(ls.map((l) => l.strengthAvg)));
  set('fit', lv, mean(ls.map((l) => l.fitAvg)));
  set('fitP10', lv, mean(ls.map((l) => l.fitP10)));
  set('inj', lv, mean(ls.map((l) => l.injuries / l.teams)));
  set('result', lv, (100 * sum((l) => l.income - l.expense)) / sum((l) => l.income));
  set('personnel', lv, (100 * sum((l) => l.personnel)) / sum((l) => l.expense));
  set('budgetUse', lv, 100 * mean(ls.map((l) => l.budgetUse)));
  set('neg', lv, (100 * sum((l) => l.neg)) / sum((l) => l.teams));
  // Aufsteiger: in Saison s eine Liga höher als in s-1, hält die Klasse, wenn levelAfter der Saison s gleich bleibt
  let promoted = 0, stayed = 0;
  for (const r of basis) for (let i = 1; i < r.data.length; i++) {
    const prev = r.data[i - 1].levelAfter;
    for (const cl of r.data[i].clubs) {
      if (cl.lv !== lv || lv === 3) continue;
      const before = r.data[i - 1].clubs.find((x) => x.id === cl.id)?.lv;
      if (before && before > cl.lv && prev[cl.id] === cl.lv) { promoted++; if (r.data[i].levelAfter[cl.id] === cl.lv) stayed++; }
    }
  }
  set('promoSurvive', lv, promoted ? (100 * stayed) / promoted : NaN);
  for (const r of basis) r.data.forEach((s, i) => {
    const l = s.leagues.find((x) => x.lv === lv)!;
    verlauf.push([r.seed, i + 1, lv, l.goals / l.games, (100 * l.ge10) / l.games, (100 * l.ot) / l.games, (100 * l.home) / l.games, (100 * l.ga6) / l.games, (100 * l.pulled) / l.games, l.fitAvg, l.strengthAvg, l.strengthTop, l.strengthBottom, l.ppgTop, l.ppgBottom, (100 * (l.income - l.expense)) / l.income, (100 * l.personnel) / l.expense, l.balanceAvg / 1000, l.neg, 100 * l.budgetUse, l.injuries / l.teams]);
  });
}
const ampel = (t: Target, lv: number, v: number) => {
  if (Number.isNaN(v)) return 'keine Daten';
  if (t.key === 'strAvg') return 'Info';
  const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi];
  if (v >= lo && v <= hi) return 'grün';
  const span = Math.max(0.5, (hi - lo) * 0.25, Math.abs(hi) * 0.05);
  return v >= lo - span && v <= hi + span ? 'gelb' : 'rot';
};
const zielText = (t: Target, lv: number) => { if (t.key === 'strAvg') return 'Info'; const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi]; return hi >= 999 ? `mind. ${lo}` : lo <= 0 && t.key !== 'strDrift' && t.key !== 'result' ? `höchstens ${hi}` : `${lo} bis ${hi}`; };
const ziele: (string | number | null)[][] = [['bereich', 'kennzahl', 'einheit', 'liga', 'wert', 'ziel', 'ampel', 'hinweis']];
for (const t of T) for (const lv of LV) {
  if (t.key === 'promoSurvive' && lv === 3) continue;
  const v = val[t.key]?.[lv] ?? NaN;
  ziele.push([t.group, t.label, t.unit, `Liga ${lv}`, Number.isNaN(v) ? null : v, zielText(t, lv), ampel(t, lv, v), t.note ?? '']);
}
// Sommer und Markt (je Welt, nach jeder Saison)
const sommer: (string | number | null)[][] = [['welt', 'saison', 'sanierungsfaelle', 'insolvenzen', 'zwangsabstiege', 'marktpreis_l1', 'marktpreis_l2', 'marktpreis_l3', 'vereinslose_ab_11', 'vereinslose_ab_9', 'wechsel_nach_unten_stark_jung', 'wechsel_gesamt']];
const insolv: number[] = [];
for (const r of basis) {
  let n = 0;
  r.data.forEach((s, i) => {
    const ins = s.events.filter((e) => e.startsWith('Insolvenz')).length; n += ins;
    sommer.push([r.seed, i + 1, s.restructuring, ins, s.events.filter((e) => e.startsWith('Zwangsabstieg')).length, s.priceIndex['1'] ?? null, s.priceIndex['2'] ?? null, s.priceIndex['3'] ?? null, s.faStart.ge11, s.faStart.ge9, s.moves.filter(([f, t, st, age]) => t > f && st >= 12.5 && age < 30).length, s.moves.length]);
  });
  insolv.push(n);
}
const allS = basis.flatMap((r) => r.data);
const extra = [
  ['Finanzen', 'Sanierungsfälle pro Sommer (Ø / max.)', '', 'alle Ligen', mean(allS.map((s) => s.restructuring)), 'höchstens 3', Math.max(...allS.map((s) => s.restructuring)) <= 3 ? 'grün' : mean(allS.map((s) => s.restructuring)) <= 3 ? 'gelb' : 'rot', `max. ${Math.max(...allS.map((s) => s.restructuring))}`],
  ['Finanzen', 'Insolvenzen pro Welt in 10 Saisons', '', 'alle Ligen', mean(insolv), 'höchstens 1', mean(insolv) <= 1 ? 'grün' : mean(insolv) <= 2 ? 'gelb' : 'rot', `je Welt: ${insolv.join(', ')}`],
  ...[1, 2, 3].map((lv) => { const xs = allS.map((s) => s.priceIndex[String(lv)]).filter((x) => x !== undefined); const last = basis.map((r) => r.data.at(-1)!.priceIndex[String(lv)]).filter((x) => x !== undefined); const v = mean(last); return ['Markt', 'Marktpreis-Index nach 10 Saisons', '', `Liga ${lv}`, v, '0,9 bis 1,1', v >= 0.9 && v <= 1.1 ? 'grün' : v >= 0.85 && v <= 1.15 ? 'gelb' : 'rot', `Spanne ${Math.min(...xs).toFixed(2)}–${Math.max(...xs).toFixed(2)}`]; }),
  ['Markt', 'Wechsel nach unten (Stärke ≥ 12,5, unter 30) pro Sommer', '', 'alle Ligen', mean(allS.map((s) => s.moves.filter(([f, t, st, age]) => t > f && st >= 12.5 && age < 30).length)), 'höchstens 1', 'Info', ''],
  ['Spieler', 'Vereinslose ab Stärke 11 zum Saisonstart', '', 'alle Ligen', mean(allS.map((s) => s.faStart.ge11)), 'Info', 'Info', ''],
];
for (const e of extra) ziele.push(e as (string | number | null)[]);
writeFileSync(`${outDir}/ziele.csv`, csv(ziele));
writeFileSync(`${outDir}/verlauf.csv`, csv(verlauf));
writeFileSync(`${outDir}/sommer.csv`, csv(sommer));

// ---------------------------------------------------------------- Bericht 2
const sv: (string | number | null)[][] = [['welt', 'saison', 'strategie', 'verein', 'start_liga', 'liga', 'platz', 'teams', 'punkte_pro_spiel', 'kontostand_tsd', 'ergebnis_tsd', 'staerke', 'meister', 'sanierungsfall', 'vergleich_liga', 'vergleich_platz', 'vergleich_ppg', 'vergleich_kontostand_tsd', 'vergleich_staerke']];
type Agg = { n: number; ppg: number[]; dppg: number[]; bal: number[]; dbal: number[]; str: number[]; dstr: number[]; restr: number; champ: number; up: number; down: number; baseUp: number; baseDown: number; endBal: number[]; endDbal: number[] };
const agg = new Map<string, Agg>();
for (const r of strat) {
  const base = basis.find((b) => b.seed === r.seed);
  const startLv: Record<string, number> = {};
  for (const id of Object.keys(r.strategies)) startLv[id] = r.data[0].clubs.find((c) => c.id === id)!.lv;
  r.data.forEach((s, i) => {
    for (const c of s.clubs.filter((x) => r.strategies[x.id])) {
      const b = base?.data[i]?.clubs.find((x) => x.id === c.id);
      const st = r.strategies[c.id];
      sv.push([r.seed, i + 1, st, r.names[c.id], startLv[c.id], c.lv, c.rank, c.of, c.ppg, c.balance / 1000, c.result / 1000, c.strength, c.champion ? 1 : 0, c.restructuring ? 1 : 0, b?.lv ?? null, b?.rank ?? null, b?.ppg ?? null, b ? b.balance / 1000 : null, b?.strength ?? null]);
      const key = `${st}|${startLv[c.id]}`;
      const a = agg.get(key) ?? { n: 0, ppg: [], dppg: [], bal: [], dbal: [], str: [], dstr: [], restr: 0, champ: 0, up: 0, down: 0, baseUp: 0, baseDown: 0, endBal: [], endDbal: [] };
      a.n++; a.ppg.push(c.ppg); a.bal.push(c.balance); if (c.strength !== null) a.str.push(c.strength);
      if (b) { a.dppg.push(c.ppg - b.ppg); a.dbal.push(c.balance - b.balance); if (c.strength !== null && b.strength !== null) a.dstr.push(c.strength - b.strength); }
      if (c.restructuring) a.restr++;
      if (c.champion) a.champ++;
      const after = s.levelAfter[c.id];
      if (after !== undefined && after < c.lv) a.up++;
      if (after !== undefined && after > c.lv) a.down++;
      const bAfter = base?.data[i]?.levelAfter[c.id];
      if (b && bAfter !== undefined && bAfter < b.lv) a.baseUp++;
      if (b && bAfter !== undefined && bAfter > b.lv) a.baseDown++;
      if (i === r.data.length - 1) { a.endBal.push(c.balance); if (b) a.endDbal.push(c.balance - b.balance); }
      agg.set(key, a);
    }
  });
}
const NAMES: Record<string, string> = { spar: 'Sparfuchs (Rahmen × 0,7)', allin: 'All-in (Rahmen × 1,3)', jugend: 'Nachwuchs (Investition hoch)', kontrolle: 'Kontrolle (unverändert)' };
const sg: (string | number | null)[][] = [['strategie', 'start_liga', 'vereinssaisons', 'punkte_pro_spiel', 'diff_ppg_zum_vergleich', 'staerke', 'diff_staerke', 'kontostand_ende_tsd', 'diff_kontostand_ende_tsd', 'aufstiege', 'aufstiege_vergleich', 'abstiege', 'abstiege_vergleich', 'meistertitel', 'sanierungsfaelle']];
for (const st of ['spar', 'allin', 'jugend', 'kontrolle']) for (const lv of LV) {
  const a = agg.get(`${st}|${lv}`);
  if (!a) continue;
  sg.push([NAMES[st], `Liga ${lv}`, a.n, mean(a.ppg), mean(a.dppg), mean(a.str), mean(a.dstr), mean(a.endBal) / 1000, mean(a.endDbal) / 1000, a.up, a.baseUp, a.down, a.baseDown, a.champ, a.restr]);
}
writeFileSync(`${outDir}/strategie_vereine.csv`, csv(sv));
writeFileSync(`${outDir}/strategie_gesamt.csv`, csv(sg));

// Konsole
console.log(`Stufe 1: ${basis.length} Welten × ${basis[0]?.data.length ?? 0} Saisons · Stufe 2: ${strat.length} Welten × ${strat[0]?.data.length ?? 0} Saisons`);
for (const row of ziele.slice(1)) console.log(`${row[6] === 'grün' ? '✓' : row[6] === 'gelb' ? '~' : row[6] === 'rot' ? '✗' : '·'} ${row[1]} · ${row[3]}: ${typeof row[4] === 'number' ? row[4].toFixed(2) : '–'} (Ziel ${row[5]})${row[7] ? ` – ${row[7]}` : ''}`);
console.log('\nStrategien:');
for (const row of sg.slice(1)) console.log(`  ${row[0]} ${row[1]}: ppg ${(row[3] as number).toFixed(2)} (Δ ${(row[4] as number).toFixed(2)}), Kontostand Ende ${(row[7] as number).toFixed(0)}k (Δ ${(row[8] as number).toFixed(0)}k), Auf ${row[9]}/${row[10]} Ab ${row[11]}/${row[12]}, Sanierung ${row[14]}`);
