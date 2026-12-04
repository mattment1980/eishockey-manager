/**
 * Auswertung des Langzeit-Tests (X-12): Zielwerte, Ampel, Kennzahlen je Liga – ohne Dateizugriff.
 * Genutzt von `scripts/langzeit-report.ts`, `scripts/labor.ts` und dem Entwickler-Labor im Browser.
 */
export type Lg = { lv: number; games: number; goals: number; ge10: number; ot: number; one: number; big?: number; home: number; pulled: number; ga6: number; injuries: number; teams: number; fitAvg: number; fitP10: number; pairs: [number, number][]; favN?: number; favW?: number; favOt?: number; favOtW?: number; ppgTop: number; ppgBottom: number; strengthAvg: number; strengthTop: number; strengthBottom: number; champions: string[]; income: number; expense: number; personnel: number; balanceAvg: number; neg: number; budgetUse: number };
export type Cl = { id: string; lv: number; rank: number; of: number; ppg: number; balance: number; result: number; income: number; strength: number | null; budget: number; youth: string; strat: string | null; champion: boolean; restructuring: boolean };
export type Season = { season: number; leagues: Lg[]; clubs: Cl[]; priceIndex: Record<string, number>; restructuring: number; events: string[]; /** Ligaebene je Insolvenz des Sommers (0 = nicht zuzuordnen) */ insolvLv?: number[]; moves: [number, number, number, number][]; faStart: { ge11: number; ge9: number }; levelAfter: Record<string, number> };
export type Run = { mode: string; seed: number; seasons: number; strategies: Record<string, string>; names: Record<string, string>; data: Season[] };

export const csv = (rows: (string | number | null)[][]) => rows.map((r) => r.map((v) => (v === null ? '' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(3)) : `"${String(v).replace(/"/g, '""')}"`)).join(',')).join('\n') + '\n';
export const mean = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : NaN);
export const LV = [1, 2, 3];

/** Logistische Kurve Heimsieg ~ Stärkeunterschied: liefert Siegchance bei +1 und +3 Punkten ohne Heimvorteil */
export function curve(pairs: [number, number][]) {
  let h = 0, k = 0;
  for (let it = 0; it < 2000; it++) {
    let gh = 0, gk = 0;
    for (const [d, y] of pairs) { const p = 1 / (1 + Math.exp(-(h + k * d))); gh += y - p; gk += (y - p) * d; }
    h += (0.5 * gh) / pairs.length; k += (0.5 * gk) / pairs.length;
  }
  const at = (d: number) => 100 / (1 + Math.exp(-k * d));
  return { p1: at(1), p3: at(3), home: 100 / (1 + Math.exp(-h)) };
}

/**
 * Zielwerte – die eine Stelle für alle Auswertungen (altes Labor, Langzeit-Bericht und die neue Simulationsumgebung `packages/sim`).
 * `mde` = kleinster Unterschied, ab dem gehandelt wird (in der Einheit der Kennzahl); fehlt er, gilt ein Fünftel der Zielspanne.
 * Quellen der Spielwerte: echte DEL und DEL2, Hauptrunden 2022/23–2024/25 (2.247 Spiele, Abgleich 04.12.2026,
 * Projekt `simulationsumgebung-v2-nachtrag.md`). Liga 3: bis zum Abgleich mit der Oberliga die bisherigen Werte.
 */
export type Target = { key: string; label: string; unit: string; lo: number; hi: number; group: string; byLv?: Record<number, [number, number]>; note?: string; mde?: number; /** nur zur Information, ohne Ampel */ info?: boolean };
export const T: Target[] = [
  // DEL echt 5,78 (5,67–5,93), DEL2 echt 5,88 (5,82–5,99)
  { key: 'goals', label: 'Tore pro Spiel', unit: '', lo: 5.6, hi: 6.4, group: 'Spiel', byLv: { 1: [5.6, 6.0], 2: [5.7, 6.1], 3: [5.8, 6.8] }, mde: 0.1 },
  // DEL echt 5,2 %, DEL2 echt 7,1 %
  { key: 'ge10', label: 'Spiele mit 10+ Toren', unit: '%', lo: 0, hi: 8, group: 'Spiel', byLv: { 1: [0, 7] }, mde: 1 },
  // DEL echt 22,1 %, DEL2 echt 22,5 %
  { key: 'ot', label: 'Spiele mit Verlängerung', unit: '%', lo: 20, hi: 25, group: 'Spiel', byLv: { 3: [18, 25] }, mde: 1.5 },
  // DEL echt 57,5 %, DEL2 echt 57,0 % (Saisons 53–61 %)
  { key: 'home', label: 'Heimsiege', unit: '%', lo: 54, hi: 60, group: 'Spiel', byLv: { 1: [55, 60], 3: [52, 56] }, mde: 1.5 },
  // DEL echt 44,0 %, DEL2 echt 43,7 % (einschließlich Verlängerung/Penaltyschießen)
  { key: 'one', label: 'Spiele mit einem Tor Unterschied', unit: '%', lo: 41, hi: 47, group: 'Spiel', mde: 2 },
  // DEL echt 35,7 %, DEL2 echt 36,1 %
  { key: 'big', label: 'Spiele mit 3+ Toren Unterschied', unit: '%', lo: 33, hi: 39, group: 'Spiel', mde: 2 },
  { key: 'ga6', label: 'Torhüter mit 6+ Gegentoren', unit: '%', lo: 4, hi: 10, group: 'Spiel' },
  { key: 'pulled', label: 'Torhüterwechsel', unit: '%', lo: 8, hi: 15, group: 'Spiel' },
  { key: 'p1', label: 'Siegchance bei +1 Stärkepunkt', unit: '%', lo: 60, hi: 63, group: 'Ausgeglichenheit' },
  // 75–80 → 78–84 (Matthias 02.12.2026): geschätzter Wert; maßgeblich ist „Top 4 gegen Bottom 4“, das an der echten DEL geprüft ist
  { key: 'p3', label: 'Siegchance bei +3 Stärkepunkten', unit: '%', lo: 78, hi: 84, group: 'Ausgeglichenheit' },
  // Echte DEL 2022/23–2025/26 (252 Spiele, Recherche 02.12.2026): Top 4 gewinnen 77 % gegen die Bottom 4 (Saisons 72–81 %)
  { key: 'top4', label: 'Top 4 gewinnen gegen Bottom 4 (Hauptrunde)', unit: '%', lo: 74, hi: 80, group: 'Ausgeglichenheit' },
  // DEL 2024/25: 13 von 64 dieser Spiele in Verlängerung/Penaltyschießen, Favorit gewann davon 8
  { key: 'top4Ot', label: 'Top 4 gegen Bottom 4: Anteil Verlängerung', unit: '%', lo: 15, hi: 25, group: 'Ausgeglichenheit' },
  { key: 'champs', label: 'Verschiedene Meister in 10 Saisons', unit: '', lo: 4, hi: 999, group: 'Ausgeglichenheit' },
  { key: 'ppgSpread', label: 'Punkte/Spiel: Erster minus Letzter', unit: '', lo: 0.9, hi: 1.6, group: 'Ausgeglichenheit' },
  // Ziel nach echter Bilanz 2017–2026 (Recherche 02.12.2026): DEL 2 von 3 Aufsteigern im 1. Jahr gehalten, DEL2 ≈ 85–90 %
  { key: 'promoSurvive', label: 'Aufsteiger hält die Klasse', unit: '%', lo: 60, hi: 90, group: 'Auf- und Abstieg', byLv: { 1: [60, 80], 2: [70, 90] } },
  { key: 'strDrift', label: 'Stärke-Drift über die Saisons (letzte minus erste)', unit: 'Pkt', lo: -0.5, hi: 0.5, group: 'Liga-Gefüge' },
  { key: 'strAvg', label: 'Durchschnittsstärke der Liga', unit: 'Pkt', lo: -99, hi: 99, group: 'Liga-Gefüge' },
  // Matthias 04.12.2026: Fitness 83–85 statt 88–92 ist kein Problem → nur Information, Richtwerte bleiben stehen
  { key: 'fit', label: 'Fitness vor dem Spiel (Ø)', unit: '%', lo: 88, hi: 92, group: 'Fitness und Verletzungen', info: true },
  { key: 'fitP10', label: 'Fitness: jeder Zehnte unter', unit: '%', lo: 80, hi: 85, group: 'Fitness und Verletzungen', info: true },
  { key: 'inj', label: 'Verletzungen pro Team und Saison', unit: '', lo: 12, hi: 30, group: 'Fitness und Verletzungen', note: 'Richtwert, nicht abgestimmt' },
  // Ziele je Liga (W-14, Entscheidung Matthias 02.12.2026): ≈ 82 / 78 / 72 %
  { key: 'fill', label: 'Auslastung der Heimspiele', unit: '%', lo: 68, hi: 86, group: 'Zuschauer', byLv: { 1: [78, 86], 2: [74, 82], 3: [68, 76] }, mde: 2 },
  // Hauptkennzahl der Wirtschaft (Matthias 04.12.2026): schwarze Null, im Mittel etwa 2 % vom Umsatz
  { key: 'result', label: 'Jahresüberschuss in % vom Umsatz', unit: '%', lo: 1, hi: 3, group: 'Finanzen', mde: 0.5 },
  { key: 'personnel', label: 'Personalkosten-Anteil (Gehälter, Prämien, Staff, Sozialabgaben)', unit: '%', lo: 55, hi: 65, group: 'Finanzen' },
  { key: 'budgetUse', label: 'Gehaltsrahmen ausgeschöpft', unit: '%', lo: 90, hi: 100, group: 'Finanzen' },
  // Matthias 04.12.2026: 6–7 von 14 Vereinen dürfen im Minus sein, solange es nicht existenzbedrohlich ist
  { key: 'loss', label: 'Vereine mit Verlust in der Saison (Anteil)', unit: '%', lo: 0, hi: 50, group: 'Finanzen', mde: 5 },
  { key: 'neg', label: 'Vereine mit Kontostand im Minus (Anteil)', unit: '%', lo: 0, hi: 25, group: 'Finanzen', note: 'Richtwert, nicht abgestimmt' },
];

/** Zielbereich einer Kennzahl (optional je Ligaebene) – die eine Quelle auch für `scripts/kennzahlen.ts` und `pnpm sim calibrate` */
export function targetRange(key: string, level?: number): [number, number] {
  const t = T.find((x) => x.key === key);
  if (!t) throw new Error(`Zielwert ${key} gibt es nicht`);
  return (level !== undefined && t.byLv?.[level]) || [t.lo, t.hi];
}

export type Row = (string | number | null)[];
/** Höchstzahl Insolvenzen je Welt und 10 Saisons nach Ligaebene (Matthias 04.12.2026) */
export const INSOLVENCY_MAX: Record<number, number> = { 1: 1, 2: 1, 3: 3 };
const fmt1 = (x: number) => x.toFixed(1).replace('.', ',');
/** Stufe 1 (nur KI): Zielzeilen (bereich, kennzahl, einheit, liga, wert, ziel, ampel, hinweis), Verlauf, Sommer */
export function stufe1(basis: Run[]): { ziele: Row[]; verlauf: Row[]; sommer: Row[] } {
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
    set('one', lv, (100 * sum((l) => l.one)) / g);
    set('big', lv, (100 * sum((l) => l.big ?? 0)) / g);
    set('ga6', lv, (100 * sum((l) => l.ga6)) / g);
    set('pulled', lv, (100 * sum((l) => l.pulled)) / g);
    const c = curve(ls.flatMap((l) => l.pairs));
    set('p1', lv, c.p1); set('p3', lv, c.p3);
    const fn = sum((l) => l.favN ?? 0);
    set('top4', lv, fn ? (100 * sum((l) => l.favW ?? 0)) / fn : NaN);
    set('top4Ot', lv, fn ? (100 * sum((l) => l.favOt ?? 0)) / fn : NaN);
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
    {
      const cl = basis.flatMap((r) => r.data.flatMap((s) => s.clubs.filter((c) => c.lv === lv)));
      set('loss', lv, cl.length ? (100 * cl.filter((c) => c.result < 0).length) / cl.length : NaN);
      const fills = cl.map((c) => (c as { fill?: number | null }).fill).filter((x): x is number => typeof x === 'number');
      set('fill', lv, fills.length ? 100 * mean(fills) : NaN);
    }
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
    if (t.key === 'strAvg' || t.info) return 'Info';
    const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi];
    if (v >= lo && v <= hi) return 'grün';
    const span = Math.max(0.5, (hi - lo) * 0.25, Math.abs(hi) * 0.05);
    return v >= lo - span && v <= hi + span ? 'gelb' : 'rot';
  };
  const zielText = (t: Target, lv: number) => { if (t.key === 'strAvg') return 'Info'; if (t.info) return `Info (Richtwert ${t.lo} bis ${t.hi})`; const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi]; return hi >= 999 ? `mind. ${lo}` : lo <= 0 && t.key !== 'strDrift' && t.key !== 'result' ? `höchstens ${hi}` : `${lo} bis ${hi}`; };
  const ziele: (string | number | null)[][] = [['bereich', 'kennzahl', 'einheit', 'liga', 'wert', 'ziel', 'ampel', 'hinweis']];
  for (const t of T) for (const lv of LV) {
    if (t.key === 'promoSurvive' && lv === 3) continue;
    const v = val[t.key]?.[lv] ?? NaN;
    ziele.push([t.group, t.label, t.unit, `Liga ${lv}`, Number.isNaN(v) ? null : v, zielText(t, lv), ampel(t, lv, v), t.note ?? '']);
  }
  // Sommer und Markt (je Welt, nach jeder Saison)
  const sommer: (string | number | null)[][] = [['welt', 'saison', 'sanierungsfaelle', 'insolvenzen', 'zwangsabstiege', 'marktpreis_l1', 'marktpreis_l2', 'marktpreis_l3', 'vereinslose_ab_11', 'vereinslose_ab_9', 'wechsel_nach_unten_stark_jung', 'wechsel_gesamt']];
  const insolv: number[] = [];
  const insolvLv: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [] };
  const insolvTrend: number[] = [];
  for (const r of basis) {
    let n = 0;
    const perLv: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    const third = Math.max(1, Math.floor(r.data.length / 3));
    let first = 0, last = 0;
    r.data.forEach((s, i) => {
      const ins = s.events.filter((e) => e.startsWith('Insolvenz')).length; n += ins;
      for (const lv of s.insolvLv ?? []) perLv[lv in perLv ? lv : 0]++;
      if (i < third) first += ins;
      if (i >= r.data.length - third) last += ins;
      sommer.push([r.seed, i + 1, s.restructuring, ins, s.events.filter((e) => e.startsWith('Zwangsabstieg')).length, s.priceIndex['1'] ?? null, s.priceIndex['2'] ?? null, s.priceIndex['3'] ?? null, s.faStart.ge11, s.faStart.ge9, s.moves.filter(([f, t, st, age]) => t > f && st >= 12.5 && age < 30).length, s.moves.length]);
    });
    insolv.push(n);
    for (const lv of [0, 1, 2, 3]) insolvLv[lv].push((perLv[lv] * 10) / Math.max(1, r.data.length));
    insolvTrend.push(((last - first) * 10) / third);
  }
  const allS = basis.flatMap((r) => r.data);
  const insolvPer10 = (mean(insolv) * 10) / Math.max(1, basis[0]?.data.length ?? 10);
  const extra = [
    ['Finanzen', 'Sanierungsfälle pro Sommer (Ø / max.)', '', 'alle Ligen', mean(allS.map((s) => s.restructuring)), 'höchstens 3', Math.max(...allS.map((s) => s.restructuring)) <= 3 ? 'grün' : mean(allS.map((s) => s.restructuring)) <= 3 ? 'gelb' : 'rot', `max. ${Math.max(...allS.map((s) => s.restructuring))}`],
    // Matthias 04.12.2026: in Liga 3 sind 2–3 Insolvenzen in 10 Jahren normal, Liga 1/2 höchstens 1; dazu kein erkennbarer Anstieg über die Jahre
    ...[1, 2, 3].map((lv) => { const v = mean(insolvLv[lv]), hi = INSOLVENCY_MAX[lv]; return ['Finanzen', 'Insolvenzen pro Welt (je 10 Saisons)', '', `Liga ${lv}`, v, `höchstens ${hi}`, v <= hi ? 'grün' : v <= hi + 1 ? 'gelb' : 'rot', lv === 3 && insolvLv[0].some((x) => x > 0) ? `ohne Zuordnung: ${fmt1(mean(insolvLv[0]))}` : '']; }),
    ['Finanzen', 'Insolvenzen pro Welt (je 10 Saisons)', '', 'alle Ligen', insolvPer10, 'Info', 'Info', `je Welt: ${insolv.join(', ')}`],
    ['Finanzen', 'Anstieg der Insolvenzen (letztes minus erstes Drittel, je 10 Saisons)', '', 'alle Ligen', mean(insolvTrend), 'höchstens 1', mean(insolvTrend) <= 1 ? 'grün' : mean(insolvTrend) <= 2 ? 'gelb' : 'rot', 'kein erkennbarer Trend: nahe 0'],
    ...[1, 2, 3].map((lv) => { const xs = allS.map((s) => s.priceIndex[String(lv)]).filter((x) => x !== undefined); const last = basis.map((r) => r.data.at(-1)!.priceIndex[String(lv)]).filter((x) => x !== undefined); const v = mean(last); return ['Markt', 'Marktpreis-Index am Ende', '', `Liga ${lv}`, v, '0,9 bis 1,1', v >= 0.9 && v <= 1.1 ? 'grün' : v >= 0.85 && v <= 1.15 ? 'gelb' : 'rot', `Spanne ${Math.min(...xs).toFixed(2)}–${Math.max(...xs).toFixed(2)}`]; }),
    ['Markt', 'Wechsel nach unten (Stärke ≥ 12,5, unter 30) pro Sommer', '', 'alle Ligen', mean(allS.map((s) => s.moves.filter(([f, t, st, age]) => t > f && st >= 12.5 && age < 30).length)), 'höchstens 1', 'Info', ''],
    ['Spieler', 'Vereinslose ab Stärke 11 zum Saisonstart', '', 'alle Ligen', mean(allS.map((s) => s.faStart.ge11)), 'Info', 'Info', ''],
  ];
  for (const e of extra) ziele.push(e as (string | number | null)[]);

  return { ziele, verlauf, sommer };
}
