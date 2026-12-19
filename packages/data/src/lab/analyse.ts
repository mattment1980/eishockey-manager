/**
 * Auswertung des Langzeit-Tests (X-12): Zielwerte, Ampel, Kennzahlen je Liga – ohne Dateizugriff.
 * Genutzt von `scripts/langzeit-report.ts`, `scripts/labor.ts` und dem Entwickler-Labor im Browser.
 */
import type { Acc, LoadLg, StreakLg, Tier } from './load.ts';
import type { GroundsLg } from './grounds.ts';
import { STAT_INFO, type StatLg } from './stats.ts';
export type Lg = { lv: number; games: number; goals: number; ge10: number; ot: number; one: number; big?: number; home: number; pulled: number; ga6: number; injuries: number; teams: number; fitAvg: number; pairs: [number, number][]; favN?: number; favW?: number; favOt?: number; favOtW?: number; ppgTop: number; ppgBottom: number; strengthAvg: number; strengthTop: number; strengthBottom: number; champions: string[]; income: number; expense: number; personnel: number; balanceAvg: number; neg: number; budgetUse: number; gSa?: number; gGa?: number; load?: LoadLg; streak?: StreakLg; grounds?: GroundsLg; stats?: StatLg };
export type Cl = { id: string; lv: number; rank: number; of: number; ppg: number; balance: number; result: number; income: number; strength: number | null; budget: number; youth: string; strat: string | null; champion: boolean; restructuring: boolean };
export type Season = { season: number; leagues: Lg[]; clubs: Cl[]; priceIndex: Record<string, number>; restructuring: number; events: string[]; moves: [number, number, number, number][]; faStart: { ge11: number; ge9: number }; levelAfter: Record<string, number> };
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
export type Target = { key: string; label: string; unit: string; lo: number; hi: number; group: string; byLv?: Record<number, [number, number]>; note?: string; mde?: number; info?: boolean };
export const T: Target[] = [
  // DEL echt 5,78 (5,67–5,93), DEL2 echt 5,88 (5,82–5,99)
  // T-14 (Matthias 18.12.2026): 5,7–6,4 Tore in allen Ligen
  { key: 'goals', label: 'Tore pro Spiel', unit: '', lo: 5.7, hi: 6.4, group: 'Spiel', mde: 0.1 },
  // DEL echt 5,2 %, DEL2 echt 7,1 %
  // T-14 (Matthias 18.12.2026): höchstens 10 % in allen Ligen – Anrennen des Zurückliegenden bleibt bewusst (E2.28)
  { key: 'ge10', label: 'Spiele mit 10+ Toren', unit: '%', lo: 0, hi: 10, group: 'Spiel', mde: 1 },
  // DEL echt 22,1 %, DEL2 echt 22,5 %
  { key: 'ot', label: 'Spiele mit Verlängerung', unit: '%', lo: 20, hi: 25, group: 'Spiel', byLv: { 3: [18, 25] }, mde: 1.5 },
  // DEL echt 57,5 %, DEL2 echt 57,0 % (Saisons 53–61 %)
  { key: 'home', label: 'Heimsiege', unit: '%', lo: 54, hi: 60, group: 'Spiel', byLv: { 1: [55, 60] }, mde: 1.5, note: 'DEL Abgleich 04.12.; Liga 2/3 DEL2 54,1–61,3 % (E-B4)' },
  // DEL echt 44,0 %, DEL2 echt 43,7 % (einschließlich Verlängerung/Penaltyschießen)
  { key: 'one', label: 'Spiele mit einem Tor Unterschied', unit: '%', lo: 41, hi: 47, group: 'Spiel', mde: 2 },
  // DEL echt 35,7 %, DEL2 echt 36,1 %
  { key: 'big', label: 'Spiele mit 3+ Toren Unterschied', unit: '%', lo: 33, hi: 39, group: 'Spiel', mde: 2 },
  { key: 'ga6', label: 'Torhüter mit 6+ Gegentoren', unit: '%', lo: 4, hi: 10, group: 'Spiel' },
  { key: 'pulled', label: 'Torhüterwechsel', unit: '%', lo: 6, hi: 12, group: 'Spiel', note: 'DEL 6–10 % (Untergrenze), DEL2 9–11 % (E-B1)' },
  // O-08 (07.12.2026): echte DEL 2020/21–2024/25 Ligaschnitt 90,2–91,0 % je Saison (Torhüter mit mehr als 10 Spielen 90,7 %)
  { key: 'svPct', label: 'Fangquote der Torhüter (Ligaschnitt)', unit: '%', lo: 90.2, hi: 91, group: 'Spiel' },
  // 60–63 → 64–66 (Matthias 07.12.2026): mit K-08 vorerst eingefroren, im Spiel beobachten; schwächere Teams haben die Taktik
  { key: 'p1', label: 'Siegchance bei +1 Stärkepunkt', unit: '%', lo: 64, hi: 66, group: 'Ausgeglichenheit' },
  // 75–80 → 78–84 (Matthias 02.12.2026): geschätzter Wert; maßgeblich ist „Top 4 gegen Bottom 4“, das an der echten DEL geprüft ist
  // 78–84 → 85–88 (07.12.2026): folgt aus p1 64–66 über die logistische Kurve
  { key: 'p3', label: 'Siegchance bei +3 Stärkepunkten', unit: '%', lo: 85, hi: 88, group: 'Ausgeglichenheit' },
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
  { key: 'inj', label: 'Verletzungen pro Team und Saison', unit: '', lo: 12, hi: 30, group: 'Fitness und Verletzungen', note: 'Richtwert, nicht abgestimmt' },
  // Kondition, Frische und Belastung (P-25)
  // Ziel je Liga (Matthias 16.12.2026): Das Grundniveau der Kondition folgt der Ausdauer, tiefere Ligen liegen deshalb niedriger – kein Ausgleich
  { key: 'loadFit', label: 'P-25 Fitness am Spieltag (Kondition × Frische)', unit: '', lo: 65, hi: 76, group: 'Fitness und Verletzungen', byLv: { 1: [72, 76], 2: [68, 72], 3: [65, 69] } },
  { key: 'loadFresh', label: 'P-25 Frische am Spieltag (Ø)', unit: '%', lo: 88, hi: 93, group: 'Fitness und Verletzungen', note: 'Richtwert aus den Lagen der Bauanleitung (2 Spiele je Woche 88–92)' },
  { key: 'loadPeak', label: 'P-25 Zuspitzen: Frische über dem Saisonschnitt', unit: 'Pkt', lo: 2, hi: 4, group: 'Fitness und Verletzungen', note: 'Matthias 16.12.2026 statt 97–99 % absolut' },
  { key: 'loadLow', label: 'P-25 Aufgestellte mit Frische im roten Bereich', unit: '%', lo: 0, hi: 5, group: 'Fitness und Verletzungen', note: 'Richtwert' },
  { key: 'loadCondMar', label: 'P-25 Kondition im März', unit: '', lo: 72, hi: 76, group: 'Fitness und Verletzungen' },
  { key: 'loadInjNow', label: 'P-25 Verletzte je Team gleichzeitig', unit: '', lo: 1, hi: 2, group: 'Fitness und Verletzungen' },
  { key: 'loadFour', label: 'P-25 Spieltage mit vier und mehr Verletzten', unit: '%', lo: 0, hi: 10, group: 'Fitness und Verletzungen', note: '„selten“ – Richtwert' },
  // kein Mindestwert (Matthias 16.12.2026): P-25 ist keine Geldsenke, Ausgaben folgen aus Entscheidungen mit Nutzen
  { key: 'loadMoney', label: 'P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein', unit: 'T€', lo: 0, hi: 350, group: 'Fitness und Verletzungen', note: 'nur Obergrenze' },
  // Ziele je Liga (W-14, Entscheidung Matthias 02.12.2026): ≈ 82 / 78 / 72 %
  // Spielstatistik (T-14 O-81, Abdeckungsliste Schicht 2): Liga 1 = DEL, Liga 2 und 3 = DEL2 (E-A1; docs/t14-daten/statistik-del.md).
  // Werte je Team und Spiel bzw. je Liga und Saison (52 Spiele); Messung über den Statistik-Bericht (Werkzeug folgt)
  { key: 'stAtt', label: 'Schussversuche je Team und Spiel', unit: '', lo: 50, hi: 54, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (DEL2 nicht veröffentlicht, E-B4)' },
  { key: 'stSog', label: 'Schüsse aufs Tor je Team und Spiel', unit: '', lo: 30, hi: 32, group: 'Spielstatistik', byLv: { 1: [28, 30] } },
  { key: 'stOnTarget', label: 'Anteil aufs Tor an den Schussversuchen', unit: '%', lo: 53, hi: 57, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (E-B4)' },
  { key: 'stBlocks', label: 'Geblockte Schüsse je Team und Spiel', unit: '', lo: 9, hi: 10.5, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (E-B4)' },
  { key: 'stShPct', label: 'Schussquote', unit: '%', lo: 9, hi: 10.5, group: 'Spielstatistik', byLv: { 1: [9.5, 10.5] } },
  { key: 'stMinors', label: 'Kleine Strafen je Team und Spiel', unit: '', lo: 3.6, hi: 4.0, group: 'Spielstatistik', byLv: { 1: [3.4, 4.0] } },
  { key: 'stPpOpp', label: 'Überzahl-Gelegenheiten je Team und Spiel', unit: '', lo: 3.1, hi: 3.3, group: 'Spielstatistik', byLv: { 1: [2.8, 3.3] } },
  { key: 'stPpPct', label: 'Überzahlquote (Liga)', unit: '%', lo: 19, hi: 22, group: 'Spielstatistik', byLv: { 1: [18, 22] } },
  { key: 'stPpShare', label: 'Anteil Überzahltore an allen Toren', unit: '%', lo: 20, hi: 23, group: 'Spielstatistik', note: 'DEL 20,4–21,5 %, DEL2 20,6–23,1 % (E-B4)' },
  { key: 'stApg', label: 'Vorlagen je Tor', unit: '', lo: 1.65, hi: 1.75, group: 'Spielstatistik', byLv: { 1: [1.65, 1.8] } },
  { key: 'stDShare', label: 'Anteil der Tore von Verteidigern', unit: '%', lo: 14, hi: 16, group: 'Spielstatistik', byLv: { 1: [15, 19] } },
  { key: 'stTop', label: 'Topscorer, Punkte (52 Spiele)', unit: '', lo: 65, hi: 80, group: 'Spielstatistik', byLv: { 1: [55, 75] } },
  { key: 'stTop10', label: 'Ø Punkte der Top 10 (52 Spiele)', unit: '', lo: 57, hi: 64, group: 'Spielstatistik', byLv: { 1: [47, 57] } },
  { key: 'stP50', label: 'Spieler mit 50+ Punkten (14 Teams)', unit: '', lo: 8, hi: 19, group: 'Spielstatistik', byLv: { 1: [3, 10] } },
  { key: 'stP40', label: 'Spieler mit 40+ Punkten (14 Teams)', unit: '', lo: 28, hi: 33, group: 'Spielstatistik', byLv: { 1: [20, 30] } },
  { key: 'stTopG', label: 'Torjäger, Tore (52 Spiele)', unit: '', lo: 35, hi: 38, group: 'Spielstatistik', byLv: { 1: [27, 37] } },
  { key: 'stG20', label: 'Spieler mit 20+ Toren (14 Teams)', unit: '', lo: 18, hi: 22, group: 'Spielstatistik', byLv: { 1: [12, 19] } },
  { key: 'stBestD', label: 'Bester Verteidiger, Punkte (52 Spiele)', unit: '', lo: 44, hi: 56, group: 'Spielstatistik', byLv: { 1: [45, 50] } },
  { key: 'stSo', label: 'Spiele mit Penaltyschießen', unit: '%', lo: 7, hi: 10, group: 'Spielstatistik', byLv: { 1: [6, 11] } },
  { key: 'stFo', label: 'Bullys je Spiel', unit: '', lo: 57, hi: 60, group: 'Spielstatistik' },
  { key: 'stShutout', label: 'Zu-null-Spiele (Anteil Torhüter-Spiele)', unit: '%', lo: 5, hi: 7, group: 'Spielstatistik', byLv: { 1: [5, 6] }, note: 'DEL 5–6 %, DEL2 5,5–6,6 % (E-B4)' },
  { key: 'stToiFTop', label: 'Eiszeit Stürmer, Ø der Top 3 (min)', unit: '', lo: 22, hi: 24, group: 'Spielstatistik', byLv: { 1: [20, 22] } },
  { key: 'stToiFMed', label: 'Eiszeit Stürmer, Median ab 40 Spielen (min)', unit: '', lo: 17, hi: 18, group: 'Spielstatistik', info: true, note: 'strukturell: 12 Stürmer/6 Verteidiger je Spiel, DEL oft 13/7 (E2.39)', byLv: { 1: [16, 16.5] } },
  { key: 'stToiDTop', label: 'Eiszeit Verteidiger, Ø der Top 3 (min)', unit: '', lo: 24, hi: 28, group: 'Spielstatistik', byLv: { 1: [24, 26] } },
  { key: 'stToiDMed', label: 'Eiszeit Verteidiger, Median ab 40 Spielen (min)', unit: '', lo: 18.5, hi: 19.5, group: 'Spielstatistik', info: true, note: 'strukturell: 12 Stürmer/6 Verteidiger je Spiel, DEL oft 13/7 (E2.39)' },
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
    // T-14 D1: Spielstatistik – Mittel der Saisonwerte
    for (const t of T) if (t.key.startsWith('st')) { const xs = ls.map((l) => l.stats?.st[t.key]).filter((x): x is number => typeof x === 'number' && !Number.isNaN(x)); set(t.key, lv, xs.length ? mean(xs) : NaN); }
    { const sa = sum((l) => l.gSa ?? 0); set('svPct', lv, sa ? (100 * (sa - sum((l) => l.gGa ?? 0))) / sa : NaN); }
    const c = curve(ls.flatMap((l) => l.pairs));
    set('p1', lv, c.p1); set('p3', lv, c.p3);
    const fn = sum((l) => l.favN ?? 0);
    set('top4', lv, fn ? (100 * sum((l) => l.favW ?? 0)) / fn : NaN);
    set('top4Ot', lv, fn ? (100 * sum((l) => l.favOt ?? 0)) / fn : NaN);
    set('champs', lv, mean(basis.map((r) => new Set(r.data.flatMap((s) => s.leagues.find((l) => l.lv === lv)!.champions)).size)));
    set('ppgSpread', lv, mean(ls.map((l) => l.ppgTop - l.ppgBottom)));
    set('strDrift', lv, mean(basis.map((r) => r.data.at(-1)!.leagues.find((l) => l.lv === lv)!.strengthAvg - r.data[0].leagues.find((l) => l.lv === lv)!.strengthAvg)));
    set('strAvg', lv, mean(ls.map((l) => l.strengthAvg)));
    const ld = ls.map((l) => l.load).filter((x): x is LoadLg => !!x);
    {
      const tot = (f: (x: LoadLg) => Acc) => { const a = ld.reduce((t, x) => [t[0] + f(x)[0], t[1] + f(x)[1]] as Acc, [0, 0] as Acc); return a[0] ? a[1] / a[0] : NaN; };
      const n = (f: (x: LoadLg) => number) => ld.reduce((t, x) => t + f(x), 0);
      set('loadFit', lv, tot((x) => x.fit));
      set('loadFresh', lv, tot((x) => x.fresh));
      set('loadPeak', lv, tot((x) => x.peak) - tot((x) => x.fresh));
      set('loadLow', lv, ld.length ? (100 * n((x) => x.low)) / Math.max(1, n((x) => x.fresh[0])) : NaN);
      set('loadCondMar', lv, tot((x) => x.condMar));
      set('loadInjNow', lv, ld.length ? n((x) => x.injured) / Math.max(1, n((x) => x.teamDays)) : NaN);
      set('loadFour', lv, ld.length ? (100 * n((x) => x.four)) / Math.max(1, n((x) => x.teamDays)) : NaN);
      set('loadMoney', lv, ld.length ? n((x) => x.money.diag + x.money.camps + x.money.clinic) / Math.max(1, n((x) => x.money.clubs)) / 1000 : NaN);
    }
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
  const zielText = (t: Target, lv: number) => { if (t.key === 'strAvg') return 'Info'; if (t.info) return `ohne Ziel (DEL ${t.lo}–${t.hi})`; const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi]; return hi >= 999 ? `mind. ${lo}` : lo <= 0 && t.key !== 'strDrift' && t.key !== 'result' ? `höchstens ${hi}` : `${lo} bis ${hi}`; };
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
  const insolvPer10 = (mean(insolv) * 10) / Math.max(1, basis[0]?.data.length ?? 10);
  const extra = [
    ['Finanzen', 'Sanierungsfälle pro Sommer (Ø / max.)', '', 'alle Ligen', mean(allS.map((s) => s.restructuring)), 'höchstens 3', Math.max(...allS.map((s) => s.restructuring)) <= 3 ? 'grün' : mean(allS.map((s) => s.restructuring)) <= 3 ? 'gelb' : 'rot', `max. ${Math.max(...allS.map((s) => s.restructuring))}`],
    ['Finanzen', 'Insolvenzen pro Welt (je 10 Saisons)', '', 'alle Ligen', insolvPer10, 'höchstens 1', insolvPer10 <= 1 ? 'grün' : insolvPer10 <= 2 ? 'gelb' : 'rot', `je Welt: ${insolv.join(', ')}`],
    // P-08 Gehaltsmarkt: Gehalt bei vergleichbarer Stärke je Liga (Info) und Weltschnitt der Stärke (Ziel stabil)
    ...[1, 2, 3].map((lv) => { const xs = allS.map((s) => (s.leagues.find((l) => l.lv === lv) as { sal9?: number | null } | undefined)?.sal9).filter((x): x is number => typeof x === 'number'); return ['Markt', 'Ø Gehalt bei Stärke 8,5–9,5 (T€)', '', `Liga ${lv}`, xs.length ? mean(xs) / 1000 : NaN, 'Info', 'Info', xs.length ? `erste ${(xs[0] / 1000).toFixed(0)}, letzte ${(xs.at(-1)! / 1000).toFixed(0)}` : '']; }),
    (() => { const d = mean(basis.map((r) => { const ws = r.data.map((s) => (s.leagues[0] as { worldStr?: number }).worldStr).filter((x): x is number => typeof x === 'number'); return ws.length ? ws.at(-1)! - ws[0] : NaN; })); return ['Liga-Gefüge', 'Weltschnitt der Stärke: letzte minus erste Saison', 'Pkt', 'alle Ligen', d, '−0,2 bis 0,2', Math.abs(d) <= 0.2 ? 'grün' : Math.abs(d) <= 0.4 ? 'gelb' : 'rot', 'P-08']; })(),
    ['Markt', 'Wechsel nach unten (Stärke ≥ 12,5, unter 30) pro Sommer', '', 'alle Ligen', mean(allS.map((s) => s.moves.filter(([f, t, st, age]) => t > f && st >= 12.5 && age < 30).length)), 'höchstens 1', 'Info', ''],
    ['Spieler', 'Vereinslose ab Stärke 11 zum Saisonstart', '', 'alle Ligen', mean(allS.map((s) => s.faStart.ge11)), 'Info', 'Info', ''],
  ];
  // T-14 D1: Info-Zeilen ohne Band (E-C1) und Summenregeln der Spielstatistik
  for (const lv of LV) {
    const ss = allS.map((s) => s.leagues.find((l) => l.lv === lv)?.stats).filter((x): x is StatLg => !!x);
    if (!ss.length) continue;
    for (const [k, label, unit] of STAT_INFO) extra.push(['Spielstatistik (Info)', label, unit, `Liga ${lv}`, mean(ss.map((x) => x.info[k])), 'ohne Ziel', 'Info', 'Plausibilität (E-C1)']);
    const ck = (k: string) => ss.reduce((t, x) => t + (x.checks[k] ?? 0), 0);
    const bad = ['shots', 'blocks', 'periods', 'goalie', 'assists'].map((k) => [k, ck(k)] as const).filter(([, n]) => n > 0);
    extra.push(['Spielstatistik (Info)', 'Summenregeln (Versuche, Blocks, Drittel, Torhüter, Vorlagen)', '', `Liga ${lv}`, bad.reduce((t, [, n]) => t + n, 0), '0 Verstöße', bad.length ? 'rot' : 'grün', bad.length ? bad.map(([k, n]) => `${k} ${n}`).join(', ') + ` von ${ck('games')} Spielen` : `${ck('games')} Spiele`]);
  }
  // P-06 (Matthias 07.12.2026): Beobachtungen der Wirtschaft auf realen Daten – Ziele als Vorschlag, noch nicht abgestimmt
  {
    type C = { lv: number; balance: number; income: number; revenue?: number; frozen?: boolean; youthLow?: boolean; patron?: { gone: boolean; asks: number; grant: number } | null };
    const per10 = (n: number[]) => (mean(n) * 10) / Math.max(1, basis[0]?.data.length ?? 10);
    const forced = basis.map((r) => r.data.reduce((t, s) => t + s.events.filter((e) => e.startsWith('Zwangsabstieg')).length, 0));
    const gone = basis.map((r) => r.data.reduce((t, s) => t + (s.clubs as C[]).filter((c) => c.patron?.gone).length, 0));
    const fz = per10(forced), gz = per10(gone);
    extra.push(
      ['Finanzen', 'Zwangsabstiege pro Welt (je 10 Saisons)', '', 'alle Ligen', fz, 'höchstens 1', fz <= 1 ? 'grün' : fz <= 2 ? 'gelb' : 'rot', `je Welt: ${forced.join(', ')}`],
      ['Finanzen', 'Mäzen steigt aus, pro Welt (je 10 Saisons)', '', 'alle Ligen', gz, 'höchstens 1', gz <= 1 ? 'grün' : gz <= 2 ? 'gelb' : 'rot', 'Vorschlag P-06'],
    );
    for (const lv of LV) {
      const cl = basis.flatMap((r) => r.data.slice(1).flatMap((s) => (s.clubs as C[]).filter((c) => c.lv === lv)));
      if (!cl.length) continue;
      const share = (f: (c: C) => boolean | undefined) => (100 * cl.filter((c) => f(c)).length) / cl.length;
      const ratio = cl.map((c) => (100 * c.balance) / Math.max(1, c.revenue ?? c.income)).sort((a, b) => a - b);
      const med = ratio[Math.floor(ratio.length / 2)], p10 = ratio[Math.floor(ratio.length * 0.1)];
      const fr = share((c) => c.frozen), yl = share((c) => c.youthLow);
      const pat = cl.filter((c) => c.patron);
      const amp = (v: number, lo: number, hi: number) => (v >= lo && v <= hi ? 'grün' : v >= lo - (hi - lo) * 0.5 && v <= hi + (hi - lo) * 0.5 ? 'gelb' : 'rot');
      extra.push(
        ['Finanzen', 'Vereine mit Transfersperre in der Saison (Anteil, ab Saison 2)', '%', `Liga ${lv}`, fr, 'höchstens 10', fr <= 10 ? 'grün' : fr <= 15 ? 'gelb' : 'rot', 'Vorschlag P-06'],
        ['Finanzen', 'Vereine ohne neue Talente (Konto im Minus oder Jugend unter Mindestbetrag)', '%', `Liga ${lv}`, yl, 'höchstens 10', yl <= 10 ? 'grün' : yl <= 15 ? 'gelb' : 'rot', 'Richtwert P-06'],
        ['Finanzen', 'Kontostand Saisonende in % vom Umsatz (Median)', '%', `Liga ${lv}`, med, '5 bis 20', amp(med, 5, 20), `unteres Zehntel ${p10?.toFixed(1)} %`],
        ['Finanzen', 'Mäzen: Bitten je Mäzen-Verein und Saison', '', `Liga ${lv}`, pat.length ? mean(pat.map((c) => c.patron!.asks)) : NaN, 'Info', 'Info', pat.length ? `Ø Zuschuss ${Math.round(mean(pat.map((c) => c.patron!.grant)) / 1000)} T€` : ''],
      );
    }
  }
  for (const e of extra) ziele.push(e as (string | number | null)[]);
  for (const e of k18Rows(basis)) ziele.push(e);

  return { ziele, verlauf, sommer };
}

/**
 * K-18 Stufe 1: Kennzahlen aus der Tabelle „Kennzahlen Stufe 1“ (Projekt `k18-konzept.md`) als Info-Zeilen – Zielwerte legt Matthias
 * nach der Sichtung fest. Daten: `k18` je Saison aus `run.ts`. Läufe ohne diese Daten (alter Zwischenspeicher) liefern keine Zeilen.
 */
function k18Rows(basis: Run[]): (string | number | null)[][] {
  type LgK = Record<string, number>;
  type K = {
    start: { leagues: Record<number, LgK>; world: Record<string, number | null> };
    games: Record<number, { games: number; three: number; contract: number; up: number; temp: number; empty: number }>;
    after: { keep: Record<number, number>; clubsNow: Record<number, number>; expiring: Record<number, { n: number; stay: number; other: number }>; stage2: Record<number, number> };
    s2?: Record<number, Record<string, number>>;
  };
  const all = basis.flatMap((r) => r.data.map((s) => (s as unknown as { k18?: K }).k18)).filter((k): k is K => !!k);
  if (!all.length) return [];
  const G = 'K-18 Jugend';
  const out: (string | number | null)[][] = [];
  const info = (label: string, unit: string, liga: string, v: number, note = '') => out.push([G, label, unit, liga, Number.isFinite(v) ? v : null, 'Info', 'Info', note]);
  const sumL = (lv: number, f: (l: LgK) => number) => all.reduce((t, k) => t + f(k.start.leagues[lv]), 0);
  for (const lv of [1, 2]) {
    const clubs = sumL(lv, (l) => l.clubs);
    const g = all.reduce((t, k) => { const x = k.games[lv]; for (const key of Object.keys(t) as (keyof typeof t)[]) t[key] += x[key]; return t; }, { games: 0, three: 0, contract: 0, up: 0, temp: 0, empty: 0 });
    const slots = Math.max(1, g.contract + g.up + g.temp + g.empty);
    const bind = sumL(lv, (l) => l.bind);
    info('Regel bindet (Anteil Vereine zum Saisonstart)', '%', `Liga ${lv}`, (100 * bind) / clubs, 'beste Aufstellung ohne Regel verletzt sie');
    info('Stärkekosten der Regel (Vereine, bei denen sie bindet)', 'Pkt', `Liga ${lv}`, bind ? sumL(lv, (l) => l.cost) / bind : 0, 'Aufstellung ohne Regel minus Aufstellung nach der Regel');
    info('Pflichtplätze: Spieler mit Vertrag', '%', `Liga ${lv}`, (100 * g.contract) / slots);
    info('Pflichtplätze: Hochgezogene', '%', `Liga ${lv}`, (100 * g.up) / slots, 'nur Manager-Vereine');
    info('Pflichtplätze: Platzhalter', '%', `Liga ${lv}`, (100 * g.temp) / slots);
    info('Pflichtplätze: leer', '%', `Liga ${lv}`, (100 * g.empty) / slots);
    info('Spiele mit drei Reihen wegen leerer Pflichtplätze', '%', `Liga ${lv}`, (100 * g.three) / Math.max(1, g.games));
    info('Vereine unter dem Mindeststandard (Saisonstart)', '%', `Liga ${lv}`, (100 * sumL(lv, (l) => l.below)) / clubs);
    info('Junge Deutsche (U23) im Kader je Verein', '', `Liga ${lv}`, sumL(lv, (l) => l.young) / clubs, `Zielbestand 4`);
  }
  // Wechsel über/unter den Standard je Welt und Saison
  for (const lv of [1, 2, 3]) {
    const clubs = sumL(lv, (l) => l.clubs);
    info('Stärke der Platzhalter (U20 der Akademie minus Abstand)', 'Pkt', `Liga ${lv}`, sumL(lv, (l) => l.fill) / clubs);
    info('Eigengewächse unter den 18 Feldspielern', '', `Liga ${lv}`, sumL(lv, (l) => l.own18) / clubs);
    info('Eiszeit der eigenen U23 (Anteil der Feldspieler-Eiszeit)', '%', `Liga ${lv}`, (100 * sumL(lv, (l) => l.ownToi)) / clubs);
    const now = all.reduce((t, k) => t + (k.after.clubsNow[lv] ?? 0), 0);
    info('Übernahmen aus der eigenen Jugend je Verein und Sommer', '', `Liga ${lv}`, all.reduce((t, k) => t + (k.after.keep[lv] ?? 0), 0) / Math.max(1, now));
    const ex = all.reduce((t, k) => { const x = k.after.expiring[lv]; return x ? { n: t.n + x.n, stay: t.stay + x.stay, other: t.other + x.other } : t; }, { n: 0, stay: 0, other: 0 });
    info('Eigengewächse im letzten Vertragsjahr: bleiben beim Ausbildungsverein', '%', `Liga ${lv}`, ex.n ? (100 * ex.stay) / ex.n : NaN, `${(ex.n / all.length).toFixed(1)} je Saison, zu anderem Verein ${ex.n ? Math.round((100 * ex.other) / ex.n) : 0} %`);
    info('Vereine in Eskalationsstufe 2 oder höher zum Saisonende', '', `Liga ${lv}`, all.reduce((t, k) => t + (k.after.stage2[lv] ?? 0), 0) / all.length);
  }
  info('Liga 3: Kadergröße', '', 'Liga 3', sumL(3, (l) => l.roster) / sumL(3, (l) => l.clubs), 'Vorrangregel 3e');
  info('Liga 3: Anteil Deutscher im Kader', '%', 'Liga 3', (100 * sumL(3, (l) => l.german)) / sumL(3, (l) => l.clubs), 'Vorrangregel 3e');
  const wAvg = (key: string) => { const xs = all.map((k) => k.start.world[key]).filter((x): x is number => typeof x === 'number'); return xs.length ? mean(xs) : NaN; };
  info('Deutsche U23-Feldspieler ab Stärke 11 in der Welt', '', 'alle Ligen', wAvg('youngGe11'));
  info('Gehalt junger Deutscher (Stärke 10–12) gegen beste Jahre', '%', 'alle Ligen', (100 * wAvg('salYoung')) / wAvg('salPrime'), 'ohne Förderverträge');
  info('Vereinslose deutsche U23: Stärke unter 9', '', 'alle Ligen', wAvg('freeLt9'));
  info('Vereinslose deutsche U23: Stärke 9 bis unter 11', '', 'alle Ligen', wAvg('free9'));
  info('Vereinslose deutsche U23: Stärke ab 11', '', 'alle Ligen', wAvg('freeGe11'));
  info('Vereinslose deutsche U21 (Stau nach Alter)', '', 'alle Ligen', wAvg('freeU21'));
  info('Vereinslose deutsche U22/U23 (Stau nach Alter)', '', 'alle Ligen', wAvg('freeU23'));
  info('Spieler in der Welt', '', 'alle Ligen', wAvg('players'));
  info('Übernommene mit 20/21: noch unter Vertrag', '%', 'alle Ligen', (100 * wAvg('taken2021Club')) / wAvg('taken2021'));
  // K-18 Stufe 2 (Messplan „Vor dem Bau“ 3): Kooperationen je Liga des abgebenden Vereins, Entschädigung je Liga des neuen Vereins
  const s2 = all.map((k) => k.s2).filter((x): x is Record<number, Record<string, number>> => !!x);
  if (s2.length) {
    const sum = (lv: number, key: string) => s2.reduce((t, x) => t + (x[lv]?.[key] ?? 0), 0);
    for (const lv of [1, 2, 3]) {
      const n = sum(lv, 'n'), per = s2.length;
      if (lv < 3) {
        info('Kooperationen je Saison (abgebender Verein)', '', `Liga ${lv}`, n / per, `davon eine Liga tiefer ${n ? Math.round((100 * sum(lv, 'gap1')) / n) : 0} %, Laufzeit Ø ${n ? (sum(lv, 'years') / n).toFixed(1) : '–'}`);
        info('Förderspieler geschickt gegen zugesagt', '%', `Liga ${lv}`, sum(lv, 'promised') ? (100 * sum(lv, 'sent')) / sum(lv, 'promised') : NaN, `${(sum(lv, 'sent') / per).toFixed(1)} geschickt je Saison`);
        info('Rückrufe je Saison', '', `Liga ${lv}`, sum(lv, 'recalls') / per, `davon im September ${(sum(lv, 'recallsSep') / per).toFixed(1)}`);
        info('Gebrochene Eiszeit-Zusagen je Saison', '', `Liga ${lv}`, sum(lv, 'strikes') / per);
        info('Vereine mit Strafe unter dem Mindeststandard', '', `Liga ${lv}`, sum(lv, 'penalty') / per);
      }
      info('Ausbildungsentschädigung (neuer Verein in dieser Liga)', 'T€', `Liga ${lv}`, sum(lv, 'feeSum') / per / 1000, `${(sum(lv, 'fees') / per).toFixed(1)} Wechsel je Saison`);
      info('Akademie: Ertrag gegen Kosten (Median, Gewinnschwelle = 1)', '', `Liga ${lv}`, s2.reduce((t, x) => t + (x[lv]?.yieldMed ?? 0), 0) / per);
    }
  }
  // Wechsel über/unter den Mindeststandard: Veränderung der Zahl von Saison zu Saison je Welt
  for (const lv of [1, 2]) {
    let moves = 0, n = 0;
    for (const r of basis) for (let i = 1; i < r.data.length; i++) {
      const a = (r.data[i - 1] as unknown as { k18?: K }).k18, b = (r.data[i] as unknown as { k18?: K }).k18;
      if (!a || !b) continue;
      moves += Math.abs(b.start.leagues[lv].below - a.start.leagues[lv].below); n++;
    }
    info('Mindeststandard: Veränderung der Zahl der Vereine darunter je Saison', '', `Liga ${lv}`, n ? moves / n : NaN);
  }
  return out;
}

/**
 * P-25: Zusatzpunkte aus der Nachprüfung (Bauanleitung Abschnitt 11 Nr. 3) als Tabelle je Stand.
 * Zeilen: kennzahl, liga, dann je Stand ein Wert.
 */
export function loadReport(stands: { key: string; runs: Run[] }[]): { md: string } | null {
  const use = stands.map((s) => ({ key: s.key, byLv: LV.map((lv) => s.runs.flatMap((r) => r.data.map((x) => x.leagues.find((l) => l.lv === lv)?.load)).filter((x): x is LoadLg => !!x)) })).filter((s) => s.byLv.some((l) => l.length));
  if (!use.length) return null;
  const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–');
  const avg = (ld: LoadLg[], f: (x: LoadLg) => Acc) => { const a = ld.reduce((t, x) => [t[0] + f(x)[0], t[1] + f(x)[1]] as Acc, [0, 0] as Acc); return a[0] ? a[1] / a[0] : NaN; };
  const sum = (ld: LoadLg[], f: (x: LoadLg) => number) => ld.reduce((t, x) => t + f(x), 0);
  const pct = (a: number, b: number) => (b ? (100 * a) / b : NaN);
  const TIER: [Tier, string][] = [['lo', 'niedrig (bis 7)'], ['mid', 'mittel (8–14)'], ['hi', 'hoch (ab 15)']];
  const rows: [string, (ld: LoadLg[]) => number][] = [
    ['Fitness am Spieltag', (ld) => avg(ld, (x) => x.fit)],
    ['Frische am Spieltag (%)', (ld) => avg(ld, (x) => x.fresh)],
    ['Kondition am Spieltag', (ld) => avg(ld, (x) => x.cond)],
    ['Aufgestellte mit Frische im roten Bereich (%)', (ld) => pct(sum(ld, (x) => x.low), sum(ld, (x) => x.fresh[0]))],
    ['Frische in der Phase Zuspitzen (%)', (ld) => avg(ld, (x) => x.peak)],
    ['Kondition im März', (ld) => avg(ld, (x) => x.condMar)],
    ...TIER.map(([t, label]): [string, (ld: LoadLg[]) => number] => [`Kondition im März · Athletiktrainer ${label}`, (ld) => avg(ld, (x) => x.condMarBy[t])]),
    ...TIER.map(([t, label]): [string, (ld: LoadLg[]) => number] => [`Kondition über Grundniveau in den Playoffs · Athletiktrainer ${label}`, (ld) => avg(ld, (x) => x.condPo[t])]),
    ['Fitness · Spieler mit niedriger Ausdauer (bis 7)', (ld) => avg(ld, (x) => x.fitStamina.lo)],
    ['Fitness · Spieler mit hoher Ausdauer (ab 11)', (ld) => avg(ld, (x) => x.fitStamina.hi)],
    ['Verletzte je Team gleichzeitig', (ld) => sum(ld, (x) => x.injured) / Math.max(1, sum(ld, (x) => x.teamDays))],
    ['davon im Aufbau', (ld) => sum(ld, (x) => x.rehab) / Math.max(1, sum(ld, (x) => x.teamDays))],
    ['Spieltage mit vier und mehr Verletzten (%)', (ld) => pct(sum(ld, (x) => x.four), sum(ld, (x) => x.teamDays))],
    ...(['play', 'wait', 'physio', 'clinic'] as const).map((k): [string, (ld: LoadLg[]) => number] => [`Weg der Verletzten: ${{ play: 'einsetzen', wait: 'warten', physio: 'Aufbau Physio', clinic: 'Spezialklinik' }[k]} (%)`, (ld) => pct(sum(ld, (x) => x.ways[k]), sum(ld, (x) => x.ways.play + x.ways.wait + x.ways.physio + x.ways.clinic))]),
    ['Rückfälle je Team und Saison', (ld) => sum(ld, (x) => x.relapses) / Math.max(1, sum(ld, (x) => x.money.clubs))],
    ...TIER.flatMap(([t, label]): [string, (ld: LoadLg[]) => number][] => [
      [`Rotation je 100 Vereinsspiele: Pausen · Co-Trainer ${label}`, (ld) => pct(sum(ld, (x) => x.rot[t].rest), sum(ld, (x) => x.rot[t].games))],
      [`Rotation je 100 Vereinsspiele: dosiert · Co-Trainer ${label}`, (ld) => pct(sum(ld, (x) => x.rot[t].dosed), sum(ld, (x) => x.rot[t].games))],
      [`Gebremste Wochen (%) · Co-Trainer ${label}`, (ld) => pct(sum(ld, (x) => x.brake[t].braked), sum(ld, (x) => x.brake[t].weeks))],
    ]),
    ['Geld je Verein und Saison (T€)', (ld) => sum(ld, (x) => x.money.diag + x.money.camps + x.money.clinic) / Math.max(1, sum(ld, (x) => x.money.clubs)) / 1000],
    ['davon Diagnostik (T€)', (ld) => sum(ld, (x) => x.money.diag) / Math.max(1, sum(ld, (x) => x.money.clubs)) / 1000],
    ['davon Kurz-Trainingslager (T€)', (ld) => sum(ld, (x) => x.money.camps) / Math.max(1, sum(ld, (x) => x.money.clubs)) / 1000],
    ['davon Spezialklinik (T€)', (ld) => sum(ld, (x) => x.money.clinic) / Math.max(1, sum(ld, (x) => x.money.clubs)) / 1000],
    ['teuerster Verein (T€)', (ld) => Math.max(0, ...ld.map((x) => x.money.max)) / 1000],
    ...[0, 1, 2, 3].map((i): [string, (ld: LoadLg[]) => number] => [`Vereine mit Diagnostik-Stufe ${i} (%)`, (ld) => pct(sum(ld, (x) => x.money.levels[i] ?? 0), sum(ld, (x) => x.money.clubs))]),
  ];
  const md = ['# P-25 Kennzahlen (Kondition, Frische, Belastung)', '', 'Stand vor dem Spiel, aufgestellte Feldspieler; Mittel über alle Welten und Saisons. Zielwerte: Bauanleitung Abschnitt 11 und `ziele`-Tabelle im Bericht.', ''];
  for (const [i, lv] of LV.entries()) {
    md.push(`## Liga ${lv}`, '', `| Kennzahl | ${use.map((s) => s.key).join(' | ')} |`, `|---|${use.map(() => '---').join('|')}|`);
    for (const [label, f] of rows) md.push(`| ${label} | ${use.map((s) => f1(f(s.byLv[i]))).join(' | ')} |`);
    md.push('');
  }
  // Niederlagenserien (O-52): alle Stände, auch die Basis
  md.push('## Niederlagenserien (längste Serie je Verein und Saison)', '', '| Stand | Liga | längste | Ø längste je Saison | Vereine ab 10 (%) | ab 15 (%) | ab 20 (%) | Beispiele (Verein: Serie, Punkte je Spiel, Stärke gegen Ligaschnitt) |', '|---|---|---|---|---|---|---|---|');
  for (const s of stands) for (const lv of LV) {
    const seasons = s.runs.flatMap((r) => r.data.map((x) => ({ r, x, l: x.leagues.find((l) => l.lv === lv) }))).filter((y) => y.l?.streak);
    if (!seasons.length) continue;
    const st = seasons.map((y) => y.l!.streak!);
    const clubs = st.reduce((t, x) => t + x.clubs, 0);
    const worst = seasons.flatMap((y) => y.l!.streak!.top.map(([id, n]) => { const c = y.x.clubs.find((k) => k.id === id); return { n, text: `${y.r.names[id] ?? id}: ${n}, ${c ? c.ppg.toFixed(2) : '–'}, ${c?.strength ?? '–'} / ${y.l!.strengthAvg.toFixed(1)}` }; })).sort((a, b) => b.n - a.n).slice(0, 3);
    md.push(`| ${s.key} | ${lv} | ${Math.max(...st.map((x) => x.max))} | ${f1(mean(st.map((x) => x.max)))} | ${f1(pct(st.reduce((t, x) => t + x.ge10, 0), clubs))} | ${f1(pct(st.reduce((t, x) => t + x.ge15, 0), clubs))} | ${f1(pct(st.reduce((t, x) => t + x.ge20, 0), clubs))} | ${worst.map((w) => w.text).join(' · ')} |`);
  }
  md.push('');
  return { md: md.join('\n') };
}

/**
 * P-23: Vereinsgelände je Stand und Liga (Mittel über Welten und Saisons, dazu je Saison der ersten Welt der Verlauf in Liga 1).
 * Ohne Zielwerte – Ausgangspunkt für T-14 Schicht 6/7 ist der Überschlag im Konzept (`docs/p23-vereinsprestige.md`).
 */
export function groundsReport(stands: { key: string; runs: Run[] }[]): { md: string } | null {
  const use = stands.map((s) => ({ key: s.key, byLv: LV.map((lv) => s.runs.flatMap((r) => r.data.map((x) => x.leagues.find((l) => l.lv === lv)?.grounds)).filter((x): x is GroundsLg => !!x)) })).filter((s) => s.byLv.some((l) => l.length));
  if (!use.length) return null;
  const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–');
  const sum = (g: GroundsLg[], f: (x: GroundsLg) => number) => g.reduce((t, x) => t + f(x), 0);
  const per = (g: GroundsLg[], f: (x: GroundsLg) => number) => sum(g, f) / Math.max(1, sum(g, (x) => x.clubs));
  const rows: [string, (g: GroundsLg[]) => number][] = [
    ['Ø Erwartung', (g) => per(g, (x) => x.claimSum)],
    ['höchste Erwartung', (g) => Math.max(0, ...g.map((x) => x.claimMax))],
    ['Ø Prestige', (g) => per(g, (x) => x.prestigeSum)],
    ['Vereine über der Toleranz (%)', (g) => 100 * per(g, (x) => x.overTol)],
    ['Vertrauensabzug je Verein und Saison', (g) => per(g, (x) => x.trustLoss)],
    ['Vereine mit Bauten (%)', (g) => 100 * per(g, (x) => x.built)],
    ['Ø Bausumme (T€)', (g) => per(g, (x) => x.valueSum) / 1000],
    ['höchste Bausumme (T€)', (g) => Math.max(0, ...g.map((x) => x.valueMax)) / 1000],
    ['Ø Unterhalt je Saison (T€)', (g) => per(g, (x) => x.upkeepSum) / 1000],
    ['höchster Unterhalt je Saison (T€)', (g) => Math.max(0, ...g.map((x) => x.upkeepMax)) / 1000],
    ['Statuen je Verein', (g) => per(g, (x) => x.statues)],
    ['Legenden je Verein', (g) => per(g, (x) => x.legends)],
  ];
  const md = ['# P-23 Kennzahlen (Vereinsprestige und Vereinsgelände)', '', 'Am Saisonende; Mittel über alle Welten und Saisons. Ohne Zielwerte (T-14).', ''];
  for (const [i, lv] of LV.entries()) {
    md.push(`## Liga ${lv}`, '', `| Kennzahl | ${use.map((s) => s.key).join(' | ')} |`, `|---|${use.map(() => '---').join('|')}|`);
    for (const [label, f] of rows) md.push(`| ${label} | ${use.map((s) => f1(f(s.byLv[i]))).join(' | ')} |`);
    md.push('');
  }
  md.push('## Verlauf Liga 1 (erste Welt je Stand)', '', '| Stand | Saison | Ø Erwartung | höchste | Ø Prestige | über Toleranz | Ø Bausumme (T€) | Top 3 (Verein: Erwartung / Prestige / Bausumme T€) |', '|---|---|---|---|---|---|---|---|');
  for (const s of stands) {
    const r = s.runs[0];
    if (!r) continue;
    for (const x of r.data) {
      const g = x.leagues.find((l) => l.lv === 1)?.grounds;
      if (!g) continue;
      md.push(`| ${s.key} | ${x.season} | ${f1(g.claimSum / g.clubs)} | ${f1(g.claimMax)} | ${f1(g.prestigeSum / g.clubs)} | ${g.overTol} | ${f1(g.valueSum / g.clubs / 1000)} | ${g.top.map(([id, c, p, v]) => `${r.names[id] ?? id}: ${c} / ${p} / ${Math.round(v / 1000)}`).join(' · ')} |`);
    }
  }
  md.push('');
  return { md: md.join('\n') };
}
