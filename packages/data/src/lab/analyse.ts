/**
 * Auswertung des Langzeit-Tests (X-12): Zielwerte, Ampel, Kennzahlen je Liga – ohne Dateizugriff.
 * Genutzt von `pnpm simlab` (`scripts/simlab*.ts`).
 */
import type { MarketSeason } from './k22.ts';
import { moneyMeasures, type MoneyRow } from './money.ts';
import type { EcoRow } from './economy.ts';
import type { T10Season } from './probe.ts';
import { economyMeasures } from './economyValues.ts';
import type { SquadSeason } from './squads.ts';
import { groupDrift, squadMeasures, squadWorldRows, stockChange } from './squadValues.ts';
import { talentMeasures, talentWorld } from './talentValues.ts';
import { PER_WORLD, judge, worstWorld } from './verdict.ts';
import type { Acc, LoadLg, StreakLg, Tier } from './load.ts';
import type { GroundsLg } from './grounds.ts';
import { CONFIG } from '@ehm/core';
import type { ClubLeague, LeagueLg, LicenceReason, SeriesLg } from './league.ts';
import { measuresReport } from './measures.ts';
import { longPhases, shareLasting, type LongPhase, type StateLg } from './state.ts';
import { STAT_INFO, type StatLg } from './stats.ts';
export type Lg = { /** Heimspiele [alle, mit abgewiesenen Fans ab 5 % der Plätze] */ turned?: [number, number]; /** Ø Alter der Vertragsspieler am 1. September */ ageAvg?: number; lv: number; games: number; goals: number; ge10: number; ot: number; one: number; big?: number; home: number; pulled: number; ga6: number; injuries: number; teams: number; fitAvg: number; pairs: [number, number][]; favN?: number; favW?: number; favOt?: number; favOtW?: number; ppgTop: number; ppgBottom: number; strengthAvg: number; strengthTop: number; strengthBottom: number; champions: string[]; income: number; expense: number; personnel: number; balanceAvg: number; neg: number; budgetUse: number; gSa?: number; gGa?: number; load?: LoadLg; streak?: StreakLg; grounds?: GroundsLg; stats?: StatLg; state?: StateLg; liga?: LeagueLg };
export type Cl = { id: string; lv: number; rank: number; of: number; ppg: number; balance: number; result: number; income: number; strength: number | null; budget: number; youth: string; strat: string | null; champion: boolean; restructuring: boolean; bestRank?: number; trustAfter?: number; lead?: { goal?: string } | null } & Partial<ClubLeague>;
export type Season = { season: number; leagues: Lg[]; clubs: Cl[]; priceIndex: Record<string, number>; restructuring: number; events: string[]; moves: [number, number, number, number][]; faStart: { ge11: number; ge9: number }; levelAfter: Record<string, number>; market?: MarketSeason; money?: MoneyRow[]; economy?: EcoRow[]; /** Entscheidungsprotokoll der Saison, gebraucht werden die Einzelentscheidungen */ t10?: Pick<T10Season, 'raw'>; venueOrders?: { id: string; lv: number; key: string; cost: number; funding: string }[]; squads?: SquadSeason; /** höchstes Jahresgehalt eines Cheftrainers am Saisonende (€) */ coachPayMax?: number };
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
export type Target = { key: string; label: string; unit: string; lo: number; hi: number; group: string; byLv?: Record<number, [number, number]>; note?: string; mde?: number; /** Mechanik der überwachten Größe (`MECHANIKEN`); fehlt sie, ist die Zeile nur Information und das Band ein Richtwert (A-138) */ mech?: string; /** ein Wert für die ganze Welt statt je Liga */ world?: boolean; /** Ziel für einen Extremwert */ extreme?: boolean; info?: boolean; /** ohne Ziel (Entscheidung Matthias): Wert nur zeigen */ free?: boolean; /** ohne Ziel nur auf diesen Ligaebenen */ freeLv?: number[]; /** nur für diese Ligaebenen eine Zeile */ only?: number[] };
/** Überwachte Mechaniken je Block, Reihenfolge des Überwachungsberichts (A-138; `docs/t14-messgroessen.md`) */
export const MECHANIKEN: { block: string; mechs: string[] }[] = [
  { block: 'Spiel', mechs: ['Tore und Ergebnisse', 'Schüsse und Torhüter', 'Strafen und Überzahl', 'Scorer', 'Stärke und Siegchance', 'Aufstellung und Spielzeiten'] },
  { block: 'Zustand', mechs: ['Ruhe im Verein', 'Moral und Form', 'Kabine', 'Fitness', 'Verletzungen'] },
  { block: 'Saison', mechs: ['Ausgeglichenheit', 'Playoffs und Meister', 'Auf- und Abstieg', 'Saisonziel und Vorstand', 'Startwelt'] },
  { block: 'Kader und Markt', mechs: ['Kaderplanung', 'Positionen', 'Preise', 'Preisdrift', 'Kaderschere und Verteilung', 'Gebote und Abschlüsse', 'Trainer und Personal', 'Nachwuchs und U23', 'Talente an der Grenze', 'Neue Ausländer', 'Superstars'] },
  { block: 'Geld', mechs: ['Ergebnis und Konto', 'Verteilung des Reichtums', 'Sparstufen', 'Schere arm und reich', 'Zuschauer', 'Sponsoren und Mäzen', 'Bauen'] },
  { block: 'Langzeit', mechs: ['Stärke-Drift', 'Abstand der Ligen', 'Spielerbestand', 'Dynastien'] },
];
/** Mechanik der festen Regeln: Ampel nur bei Verstoß, nicht im Überwachungsbericht */
export const REGEL = 'Regelprüfung';
/** Feste Regeln außerhalb von `T`: Ampel bleibt, zählen als Regelprüfung */
const RULE_ROWS = new Set(['Insolvenzen pro Welt (je 10 Saisons)', 'Zwangsabstiege pro Welt (je 10 Saisons)', 'Mäzen steigt nach einer Bitte in der Saison aus (Fälle im Lauf)', 'Summenregeln (Versuche, Blocks, Drittel, Torhüter, Vorlagen)', 'Kernrollen, die am 1. August unbesetzt sind, obwohl sie es vorher nicht waren']);
export const T: Target[] = [
  // DEL echt 5,78 (5,67–5,93), DEL2 echt 5,88 (5,82–5,99)
  // T-14 (Matthias 18.12.2026): 5,7–6,4 Tore in allen Ligen
  { key: 'goals', label: 'Tore pro Spiel', unit: '', lo: 5.7, hi: 6.3, group: 'Spiel', mech: 'Tore und Ergebnisse', mde: 0.1 },
  // DEL echt 5,2 %, DEL2 echt 7,1 %
  // T-14 (Matthias 18.12.2026): höchstens 10 % in allen Ligen – Anrennen des Zurückliegenden bleibt bewusst (E2.28)
  { key: 'ge10', label: 'Spiele mit 10+ Toren', unit: '%', lo: 0, hi: 10, group: 'Spiel', mech: 'Tore und Ergebnisse', mde: 1 },
  // DEL echt 22,1 %, DEL2 echt 22,5 %
  { key: 'ot', label: 'Spiele mit Verlängerung', unit: '%', lo: 20, hi: 25, group: 'Spiel', byLv: { 3: [18, 25] }, mde: 1.5 },
  // DEL echt 57,5 %, DEL2 echt 57,0 % (Saisons 53–61 %)
  { key: 'home', label: 'Heimsiege', unit: '%', lo: 54, hi: 60, group: 'Spiel', mech: 'Stärke und Siegchance', mde: 1.5, note: 'DEL Abgleich 04.12.; Liga 2/3 DEL2 54,1–61,3 % (E-B4)' },
  // DEL echt 44,0 %, DEL2 echt 43,7 % (einschließlich Verlängerung/Penaltyschießen)
  { key: 'one', label: 'Spiele mit einem Tor Unterschied', unit: '%', lo: 41, hi: 47, group: 'Spiel', mde: 2 },
  // DEL echt 35,7 %, DEL2 echt 36,1 %
  { key: 'big', label: 'Spiele mit 3+ Toren Unterschied', unit: '%', lo: 32, hi: 39, group: 'Spiel', mech: 'Tore und Ergebnisse', mde: 2 },
  { key: 'ga6', label: 'Torhüter mit 6+ Gegentoren', unit: '%', lo: 4, hi: 10, group: 'Spiel' },
  { key: 'pulled', label: 'Torhüterwechsel', unit: '%', lo: 6, hi: 12, group: 'Spiel', note: 'DEL 6–10 % (Untergrenze), DEL2 9–11 % (E-B1)' },
  // O-08 (07.12.2026): echte DEL 2020/21–2024/25 Ligaschnitt 90,2–91,0 % je Saison (Torhüter mit mehr als 10 Spielen 90,7 %)
  { key: 'svPct', label: 'Fangquote der Torhüter (Ligaschnitt)', unit: '%', lo: 89, hi: 91, group: 'Spiel', mech: 'Schüsse und Torhüter', note: 'Liga 3 bisher ab 90,2 (A-123, Matthias 27.12.2026)' },
  // 60–63 → 64–66 (Matthias 07.12.2026): mit K-08 vorerst eingefroren, im Spiel beobachten; schwächere Teams haben die Taktik
  { key: 'p1', label: 'Siegchance bei +1 Stärkepunkt', unit: '%', lo: 63, hi: 67, group: 'Ausgeglichenheit', mech: 'Stärke und Siegchance' },
  // 75–80 → 78–84 (Matthias 02.12.2026): geschätzter Wert; maßgeblich ist „Top 4 gegen Bottom 4“, das an der echten DEL geprüft ist
  // 78–84 → 85–88 (07.12.2026): folgt aus p1 64–66 über die logistische Kurve
  { key: 'p3', label: 'Siegchance bei +3 Stärkepunkten', unit: '%', lo: 84, hi: 88, group: 'Ausgeglichenheit', mech: 'Stärke und Siegchance' },
  // T-14 Schicht 4 (E4.1–E4.8, Matthias 22.12.2026): Bänder aus DEL und DEL2 2016/17–2025/26 (`docs/t14-daten/saison-del.md`), Liga 3 wie Liga 2 (E4.4).
  // Tabelle, Serien und Schlusslicht je Staffel; ohne Saison 1 (E3.30), außer den Zeilen zur Startwelt
  { key: 'top4', label: 'Top 4 gewinnen gegen Bottom 4 (Hauptrunde)', unit: '%', lo: 67, hi: 82, group: 'Ausgeglichenheit', mech: 'Ausgeglichenheit', note: 'DEL 69–81 %, DEL2 64–83 %' },
  { key: 'top4Ot', label: 'Top 4 gegen Bottom 4: Anteil Verlängerung', unit: '%', lo: 13, hi: 25, group: 'Ausgeglichenheit', byLv: { 1: [13, 23] } },
  { key: 'ppgSpread', label: 'Punkte/Spiel: Erster minus Letzter', unit: '', lo: 0.8, hi: 1.6, group: 'Ausgeglichenheit', byLv: { 1: [1.0, 1.5] }, note: 'je Staffel' },
  { key: 'lgLast', label: 'Saisons mit Schlusslicht ab 0,7 Punkten je Spiel', unit: '%', lo: 70, hi: 100, group: 'Ausgeglichenheit', mech: 'Ausgeglichenheit', note: 'E4.2' },
  { key: 'lgStreak', label: 'Längste Niederlagenserie der Liga je Saison (Ø)', unit: '', lo: 8, hi: 13, group: 'Ausgeglichenheit', byLv: { 1: [9, 13] }, note: 'E4.5; Hauptrunde, je Staffel' },
  { key: 'lgStreakOut', label: 'Saisons mit Ausreißer-Serie (über 17 Niederlagen in Liga 1, über 22 in Liga 2 und 3)', unit: '%', lo: 0, hi: 10, group: 'Ausgeglichenheit', mech: 'Ausgeglichenheit', extreme: true, note: 'E4.5' },
  { key: 'lgStartGap', label: 'Startwelt: schwächster Verein unter dem Schnitt seiner Staffel (Ø der Welten)', unit: 'Pkt', lo: 0, hi: 1.5, group: 'Ausgeglichenheit', note: 'E4.6, E4.14; nur Saison 1' },
  { key: 'lgStartMax', label: 'Startwelt: schwächster Verein unter dem Schnitt seiner Staffel (schlechteste Welt)', unit: 'Pkt', lo: 0, hi: 1.5, group: 'Ausgeglichenheit', mech: 'Startwelt', note: 'E4.14; nur Saison 1' },
  { key: 'lgFrame', label: 'Startwelt: Gehaltsrahmen, reichster zu ärmstem Verein', unit: 'zu 1', lo: 1, hi: 3, group: 'Ausgeglichenheit', mech: 'Startwelt', note: 'E4.15; je Staffel, nur Saison 1' },
  { key: 'lgStartLast', label: 'Startwelt: Welten, in denen derselbe Verein Letzter wird', unit: '%', lo: 0, hi: 50, group: 'Ausgeglichenheit', note: 'E4.6; nur Saison 1, ab 4 Welten' },
  { key: 'lgSeries', label: 'Playoff-Serien, die der schlechter Platzierte gewinnt', unit: '%', lo: 22, hi: 38, group: 'Playoffs', mech: 'Playoffs und Meister', note: 'ab Viertelfinale, Liga 3 ab Achtelfinale; DEL 25 % und DEL2 29 % zusammen: 126 Serien, 27 %, Zufallsspanne 19–35 % (A-118)' },
  { key: 'lgUpset', label: 'Playoff-Serien, die das stärkere Team verliert', unit: '%', lo: 0, hi: 0, free: true, group: 'Playoffs', note: 'A-118; Kaderstärke am Saisonende, für die DEL kein Vergleichswert' },
  { key: 'lgPre', label: 'Pre-Playoffs, die der schlechter Platzierte gewinnt', unit: '%', lo: 40, hi: 60, group: 'Playoffs', note: 'DEL 50 %, DEL2 44 %' },
  { key: 'lgFirst', label: 'Hauptrunden-Erster wird Meister', unit: '%', lo: 20, hi: 55, group: 'Playoffs', mech: 'Playoffs und Meister', note: 'DEL 5 von 9, DEL2 2 von 9; Liga 3: Erster einer der beiden Staffeln, deshalb höher als Liga 2 (E4.26)' },
  { key: 'promoSurvive', label: 'Aufsteiger hält die Klasse', unit: '%', lo: 50, hi: 95, group: 'Auf- und Abstieg', mech: 'Auf- und Abstieg', byLv: { 1: [50, 80], 2: [65, 95] }, only: [1, 2], note: 'DEL 2 von 3, DEL2 8 von 9, wenige Fälle; Untergrenze Matthias 26.12.2026; wer gleich weiter aufsteigt, zählt als gehalten' },
  { key: 'lgPromoGap', label: 'Aufsteiger: Punkte je Spiel gegen gleich starke Vereine der Liga', unit: '', lo: 0, hi: 0, free: true, group: 'Auf- und Abstieg', only: [1, 2], note: 'unter 0 = schlechter, als ihre Stärke erwarten lässt' },
  { key: 'lgNew', label: 'Neulinge aus der Regionalliga: Punkte je Spiel im 1. Jahr', unit: '', lo: 0.8, hi: 1.5, group: 'Auf- und Abstieg', mech: 'Auf- und Abstieg', only: [3], note: 'E4.5' },
  { key: 'lgNoUp', label: 'Saisons, in denen der Meister ohne Lizenz nicht aufsteigt', unit: '%', lo: 0, hi: 20, group: 'Auf- und Abstieg', only: [2, 3], note: 'E4.7; 0 % melden (tote Regel)' },
  { key: 'lgVenueFine', label: 'Vereine mit Strafe für fehlende Auflagen der Halle je Liga und Saison', unit: '', lo: 0, hi: 2, group: 'Auf- und Abstieg', only: [1, 2], note: 'E4.7; Liga 3 hat keine Auflagen der Halle' },
  { key: 'lgYouthFine', label: 'Vereine mit Strafe für den Akademie-Standard je Liga und Saison', unit: '', lo: 0, hi: 2, group: 'Auf- und Abstieg', only: [1, 2], note: 'E4.7' },
  { key: 'lgGoal', label: 'Vereine, die ihr Saisonziel erreichen', unit: '%', lo: 45, hi: 65, group: 'Vorstand', mech: 'Saisonziel und Vorstand', note: 'E4.8' },
  { key: 'lgTrust', label: 'Vereine in Jobgefahr (Vertrauen unter 35 nach der Saisonbilanz)', unit: '%', lo: 10, hi: 27, group: 'Vorstand', mech: 'Saisonziel und Vorstand', note: 'E4.10; darunter stellt der Vorstand ein Ultimatum' },
  // T-14 Schicht 5 „Kader und Markt“, Block Geld (Abdeckungsliste, E1, E3; Matthias 24.12.2026)
  { key: 'kmUseJul', label: 'Spielerbudget genutzt am 31. Juli', unit: '%', lo: 90, hi: 100, group: 'Budget und Geld', note: 'A1, E1' },
  { key: 'kmUseSep', label: 'Spielerbudget genutzt am 1. September', unit: '%', lo: 92, hi: 100, group: 'Budget und Geld', mech: 'Ergebnis und Konto', note: 'A1, E1' },
  { key: 'kmRichUse', label: 'Spielerbudget genutzt, vier Reichste ab Saison 3', unit: '%', lo: 85, hi: 100, group: 'Budget und Geld', note: 'A4, K38, E1; über 100 nur mit Ablösung alter Verträge' },
  { key: 'kmOverSep', label: 'Vereine über 105 % des Spielerbudgets am 1. September', unit: '%', lo: 0, hi: 5, group: 'Budget und Geld', mech: 'Kaderplanung', note: 'K9, E1' },
  { key: 'kmOverEnd', label: 'Vereine über 105 % des Gehaltsrahmens am Saisonende', unit: '%', lo: 0, hi: 5, group: 'Budget und Geld', note: 'K49, E1; mit Nebenleistungen (PERK_COST)' },
  { key: 'kmLowered', label: 'Vereine, die im August ihr Ziel senken', unit: '%', lo: 0, hi: 20, group: 'Budget und Geld', note: 'K9' },
  { key: 'kmStrGap', label: 'Kaderstärke im September minus Plan (Ø)', unit: 'Pkt', lo: -0.3, hi: 0.3, group: 'Budget und Geld', note: 'K6' },
  { key: 'kmStrLow', label: 'Kaderstärke im September minus Plan (schwächstes Zehntel)', unit: 'Pkt', lo: -1, hi: 999, group: 'Budget und Geld', note: 'K6' },
  { key: 'kmPlanMed', label: 'Konto am Saisonende gegen Finanzplan (Median, vom Umsatz)', unit: '%', lo: -3, hi: 3, group: 'Budget und Geld', note: 'K12, E1' },
  { key: 'kmPlanLow', label: 'Konto am Saisonende gegen Finanzplan (schwächstes Zehntel, vom Umsatz)', unit: '%', lo: -12, hi: 999, group: 'Budget und Geld', note: 'K12' },
  { key: 'kmSurplus', label: 'Überschuss vom Umsatz (Liga 3 ab Saison 7)', unit: '%', lo: -0.5, hi: 2, group: 'Budget und Geld', note: 'A1, L61: kein Sparziel über der Untergrenze; ohne Zuschüsse im Umsatz; −0,5 bis 2 in allen Ligen (Schicht 6 E1, Matthias 28.12.2026); Liga 3 bis Saison 6 eigene Zeile (A-129)' },
  { key: 'kmSurplusEarly', label: 'Überschuss vom Umsatz, Saison 2 bis 6', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', only: [3], note: 'A-129; die Vereine bauen zu volle Startkonten ab' },
  { key: 'kmBonus', label: 'Prämien vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L60, L62' },
  { key: 'kmCamp', label: 'Trainingslager vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L60' },
  { key: 'kmPoPlan', label: 'Tickets nach der Hauptrunde: geplant ÷ gebucht', unit: '×', lo: 0.9, hi: 1.1, group: 'Budget und Geld', note: 'L65' },
  { key: 'kmActPlan', label: 'Sponsorenaktionen: geplant ÷ gebucht', unit: '×', lo: 0.9, hi: 1.1, group: 'Budget und Geld', note: 'L66' },
  { key: 'kmSeason', label: 'Bezahlte Anträge und Kurz-Trainingslager vom Umsatz', unit: '%', lo: 0, hi: 3, group: 'Budget und Geld', note: 'K33 b, L68' },
  { key: 'kmSeasonPlan', label: 'Anträge und Kurz-Trainingslager: Rücklage ÷ bezahlt', unit: '×', lo: 0.8, hi: 1.2, group: 'Budget und Geld', note: 'L68; nur Vereine mit geplanter Rücklage' },
  { key: 'kmStaff', label: 'Vereine, deren Zusatzpersonal am 1. August um mehr als 1 % vom Umsatz vom Plan abweicht', unit: '%', lo: 0, hi: 5, group: 'Budget und Geld', note: 'A-121 (bisher K54 a), L17, L69' },
  { key: 'kmStaffSum', label: 'Zusatzpersonal: bezahlt ÷ geplant', unit: '×', lo: 0.95, hi: 1.05, group: 'Budget und Geld', note: 'K54 b, L69' },
  { key: 'kmFines', label: 'Strafen vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'nicht im Finanzplan (L60)' },
  { key: 'kmFees', label: 'Abfindungen und Beraterhonorare vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'nicht im Finanzplan (L60)' },
  { key: 'kmBalance', label: 'Konto am Saisonende vom Umsatz (Median)', unit: '%', lo: 5, hi: 20, group: 'Budget und Geld', note: 'A3, E1' },
  { key: 'kmRichSurplus', label: 'Überschuss der vier Reichsten vom Umsatz, ab Saison 3', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'K52 a; Ziel ist das Konto, das nicht wächst (K35 d)' },
  { key: 'kmRichBalance', label: 'Konto der vier Reichsten vom Umsatz (Median), ab Saison 3', unit: '%', lo: 5, hi: 20, group: 'Budget und Geld', mech: 'Ergebnis und Konto', note: 'K52 a' },
  { key: 'kmLiga', label: 'Geld der ganzen Liga: Zuwachs aller Konten je Saison vom Umsatz', unit: '%', lo: 0, hi: 3, group: 'Budget und Geld', note: 'K23' },
  { key: 'kmLower', label: 'Vereine unter ihrer Kontountergrenze am Saisonende', unit: '%', lo: 0, hi: 40, group: 'Budget und Geld', note: 'K13; ohne Sparziel (L61) darf der Plan auf die Untergrenze zielen. Liga 3 ohne Ziel (Matthias 26.12.2026): etwa die Hälfte liegt darunter; Risiko messen kmMinus und das mittlere Konto', freeLv: [3] },
  { key: 'kmMinus', label: 'Vereine mit Konto im Minus am Saisonende', unit: '%', lo: 0, hi: 15, group: 'Budget und Geld', mech: 'Sparstufen', note: 'K13, Prüfbericht 3 Fund 3' },
  { key: 'kmIdle', label: 'Reich und erfolglos (Konto über 30 % vom Umsatz, zwei Saisons ohne Playoffs)', unit: '%', lo: 0, hi: 5, group: 'Budget und Geld', note: 'A5' },
  { key: 'kmBudgetGap', label: 'Etat, reichster zu ärmstem Verein', unit: 'zu 1', lo: 1, hi: 3.5, group: 'Budget und Geld', mech: 'Schere arm und reich', note: 'A7, E3; je Staffel (A-119)' },
  { key: 'kmSalaryGap', label: 'Spielergehälter, reichster zu ärmstem Verein', unit: 'zu 1', lo: 1, hi: 4, group: 'Budget und Geld', mech: 'Schere arm und reich', note: 'A7, E3; je Staffel (A-119)' },
  { key: 'kmSalaryGapOld', label: 'Spielergehälter, reichster zu ärmstem Verein, ohne Neulinge', unit: 'zu 1', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'A-119; je Staffel' },
  { key: 'kmFit', label: 'Vereine, die am 1. August zu teuren Staff ersetzen', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L81' },
  { key: 'kmFitSum', label: 'Staff gesamt am 1. August: bezahlt ÷ geplant', unit: '×', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L81; nur Vereine, die ersetzen' },
  { key: 'kmVacant', label: 'Kernrollen, die am 1. August unbesetzt sind, obwohl sie es vorher nicht waren', unit: '', lo: 0, hi: 0, group: 'Budget und Geld', mech: REGEL, note: 'L81; feste Regel' },
  { key: 'kmRelief', label: 'Mäzenvereine: Minus zu Saisonbeginn ausgeglichen', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L82; Anteil der Mäzenvereine je Saison' },
  { key: 'kmPatronDeep', label: 'Mäzenvereine: Konto endet mehr als 8 % vom Umsatz im Minus', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'L82; S5-L3 zum Vergleich 11 %' },
  { key: 'kmPatronBuild', label: 'Mäzenvereine, die im Sommer an der Halle bauen', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'A-124; wer tilgt, nimmt keinen Baukredit auf; vom Konto baut er, wenn der Plan Geld übrig hat. Ohne die Bauten der zweiten Verteilung im August' },
  { key: 'kmBudgetTrend', label: 'Spreizung der Etats: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4', unit: '%', lo: -10, hi: 10, group: 'Budget und Geld', mech: 'Schere arm und reich', note: 'A7, E3, A-127; je Staffel, alle Vereine, braucht 7 Saisons' },
  { key: 'kmSalaryTrend', label: 'Spreizung der Spielergehälter: Platz 2–5 gegen die letzten fünf vor dem Letzten, letzte drei Saisons gegen Saison 2 bis 4', unit: '%', lo: -100, hi: 10, group: 'Budget und Geld', note: 'A7, E3, A-127; je Staffel, alle Vereine; kleiner werden ist erlaubt, braucht 7 Saisons' },
  { key: 'kmScissors', label: 'Einnahmen, vier reichste zu vier ärmsten Vereinen', unit: 'zu 1', lo: 1, hi: 2.5, group: 'Budget und Geld', mech: 'Schere arm und reich', note: 'K14; Liga 3 je Staffel' },
  { key: 'kmTop', label: 'Einnahmen des reichsten Vereins', unit: 'Mio. €', lo: 17, hi: 23, free: true, group: 'Budget und Geld', only: [1], note: 'K14; ohne Ziel, auf dem Eis bringt der Vorsprung kaum etwas (A-104)' },
  { key: 'kmRichTrend', label: 'Konto der vier Reichsten vom Umsatz: Änderung über die letzten fünf Saisons', unit: 'Pkt', lo: -100, hi: 0, group: 'Budget und Geld', note: 'K35 d; braucht 8 Saisons' },
  { key: 'kmIncomeGrow', label: 'Einnahmen der Liga, letzte Saison gegen Saison 3', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'Entscheidung 2: gemeinsames Wachstum' },
  { key: 'kmPlayersGrow', label: 'Spielerbudget der Liga, letzte Saison gegen Saison 3', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'Entscheidung 2: gemeinsames Wachstum' },
// T-14 Schicht 6 „Wirtschaft“ (Abdeckungsliste, E1–E13, S1–S8, W1–W3; Matthias 28.12.2026). Zeilen „alle Ligen“ stehen bei Liga 1
  { key: 'keResMed', label: 'Ergebnis der Vereine vom Umsatz (Median)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A1' },
  { key: 'keResLow', label: 'Ergebnis der Vereine vom Umsatz (schwächstes Zehntel)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A1' },
  { key: 'keLossPlan', label: 'Vereine mit Verlust, deren Plan schon einen Verlust vorsah', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A3' },
  { key: 'keLower', label: 'Untergrenze des Kontos vom Umsatz (Median)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A5' },
  { key: 'kePlanEnd', label: 'Konto am Saisonende gegen erwarteten Kontostand der Vereinsführung (Median, vom Umsatz)', unit: '%', lo: -1, hi: 1, group: 'Wirtschaft', note: 'A10, O-139, S2' },
  { key: 'keKept', label: 'Vereine, die den erwarteten Kontostand erreichen (gute Finanznote)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A10, B24' },
  { key: 'keUnplanned', label: 'Unvorhergesehenes (Strafen, Abfindungen, Ereignisse, Medizin über Plan) ÷ Pauschale', unit: '×', lo: 0.8, hi: 1.2, group: 'Wirtschaft', note: 'A74, E13' },
  { key: 'keUnplannedShare', label: 'Unvorhergesehenes vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A74' },
  { key: 'keMedical', label: 'Medizin: gebucht ÷ geplant', unit: '×', lo: 0.8, hi: 1.25, group: 'Wirtschaft', note: 'S3' },
  { key: 'keGateUp', label: 'Tickets und Catering der Hauptrunde gegen Plan: Aufsteiger', unit: '%', lo: -3, hi: 3, group: 'Wirtschaft', note: 'S5' },
  { key: 'keGateDown', label: 'Tickets und Catering der Hauptrunde gegen Plan: Absteiger', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S5' },
  { key: 'keGateRest', label: 'Tickets und Catering der Hauptrunde gegen Plan: wer in der Liga blieb', unit: '%', lo: -3, hi: 3, group: 'Wirtschaft', note: 'S5' },
  { key: 'keJan', label: 'Hochrechnung im Januar: Fehler am Saisonende (Median, vom Umsatz)', unit: '%', lo: 0, hi: 3, group: 'Wirtschaft', note: 'B2' },
  { key: 'keJanIn', label: 'Saisonende liegt in der Spanne des Geschäftsführers vom Januar', unit: '%', lo: 70, hi: 100, group: 'Wirtschaft', note: 'B3' },
  { key: 'keJanWide', label: 'Breite der Spanne des Geschäftsführers im Januar (Median, vom Umsatz)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'B3, F17' },
  { key: 'keSep', label: 'Erwarteter Kontostand am 1. September: Fehler am Saisonende (Median, vom Umsatz)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'B2, F17' },
  { key: 'keFansPlan', label: 'Zuschauer je Heimspiel gegen Erwartung (Median)', unit: '%', lo: -5, hi: 5, group: 'Wirtschaft', note: 'B13' },
  { key: 'keBuild', label: 'Aufbau des Polsters: erreicht ÷ geplant (alle Ligen, geplant ab 1 % vom Umsatz)', unit: '×', lo: 0.5, hi: 999, group: 'Wirtschaft', only: [1], note: 'A7' },
  { key: 'keDebt', label: 'Tilgung: erreicht ÷ geplant (Median, alle Ligen)', unit: '×', lo: 0.5, hi: 999, group: 'Wirtschaft', only: [1], note: 'A8' },
  { key: 'keDebtBig', label: 'Tilgung: erreicht ÷ geplant, nur Schulden ab 3 % vom Umsatz (Median, alle Ligen)', unit: '×', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A8, F17' },
  { key: 'keOut', label: 'Drei Jahre nach einem tiefen Minus wieder heraus (alle Ligen)', unit: '%', lo: 60, hi: 100, group: 'Wirtschaft', only: [1], note: 'A17, E4' },
  { key: 'keDownDebt', label: 'Abstieg: Vereine mit Schulden zu Saisonbeginn', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keDownFree', label: 'Abstieg: Vereine ohne Schulden', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keDebtFree', label: 'Neue Schulden sind nach drei Saisons getilgt', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keCrisis', label: 'Vereine, die das ganze Jahr in Sparstufe 2 oder höher sind', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keYouthCrisis', label: 'Nachwuchs vom Umsatz: ganzes Jahr in Sparstufe 2 oder höher', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keYouthRest', label: 'Nachwuchs vom Umsatz: Vereine ohne Krise', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keCrisisPts', label: 'Punkte je Spiel gegenüber der Kaderstärke nach einem ganzen Krisenjahr', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-149' },
  { key: 'keGoneCrisis', label: 'Abstieg aus Liga 3 nach einem ganzen Krisenjahr', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'O-131' },
  { key: 'keGoneCalm', label: 'Abstieg aus Liga 3 ohne Monat in Sparstufe 2', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'O-131' },
  { key: 'keFallen', label: 'Durchgereicht: aus Liga 3 verschwunden, vorher höher gespielt und mindestens zweimal über 5 % vom Umsatz verschuldet (alle Welten)', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'O-131; in Klammern alle Verschwundenen, die vorher höher spielten' },
  { key: 'keFlap', label: 'Vereine mit fünf und mehr Wechseln zwischen Sparstufe 1 und 2', unit: '%', lo: 0, hi: 1, group: 'Wirtschaft', note: 'A14, E13' },
  { key: 'keCrisisNew', label: 'Finanzkrisen: neue je Saison (in Klammern alle)', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-152, F7' },
  { key: 'keCrisisEnd', label: 'Finanzkrisen: beendet mit Rückgabe des Vertrauens je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-152, F7' },
  { key: 'keCrisisOpen', label: 'Finanzkrisen: am Ende des Laufs noch offen (alle Welten)', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-152, F7' },
  { key: 'keTipDebt', label: 'Ruhe im Verein kippt: Vereine mit Start im Minus', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A16, F9' },
  { key: 'keTipFree', label: 'Ruhe im Verein kippt: übrige Vereine', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A16, F9' },
  { key: 'keGoalSave', label: 'Saisonziel erreicht: Vereine in Sparstufe am 1. September', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S8' },
  { key: 'keGoalFree', label: 'Saisonziel erreicht: Vereine ohne Sparstufe', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S8' },
  { key: 'keGoalHigh', label: 'Vereine in Sparstufe mit Ziel Halbfinale oder Titel', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S8' },
  { key: 'keTitles', label: 'Vereine mit Ziel Titel je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S8' },
  { key: 'keWaiver', label: 'Gehaltsverzicht: Fälle je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A18' },
  { key: 'keRescue', label: 'Notprogramm: Fälle je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A18' },
  { key: 'keRelease', label: 'Vertragsauflösungen in der Notlage je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A18, F11' },
  { key: 'keCorp', label: 'Zuschuss des Konzerns: Bitten je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A49, F11' },
  { key: 'keDonate', label: 'Spendenaufrufe je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A49, F11' },
  { key: 'keDormant', label: 'Stillgelegte Stufen je Verein am Saisonende', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A27' },
  { key: 'keStandSurvive', label: 'Halle zwei Saisons oft ausverkauft, lohnende Tribüne binnen drei Jahren: Ziel Klassenerhalt oder Sparstufe (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A21, E3' },
  { key: 'keStandBuild', label: 'Halle zwei Saisons oft ausverkauft, lohnende Tribüne binnen drei Jahren: Aufbau (alle Ligen)', unit: '%', lo: 50, hi: 100, group: 'Wirtschaft', only: [1], note: 'A21' },
  { key: 'keStandWin', label: 'Halle zwei Saisons oft ausverkauft, lohnende Tribüne binnen drei Jahren: „Win now“ (alle Ligen)', unit: '%', lo: 50, hi: 100, group: 'Wirtschaft', only: [1], note: 'A21, S4' },
  { key: 'keYield', label: 'Tribünen: Mehreinnahme (brutto) ÷ Kreditraten je Verein (Median, alle Ligen)', unit: '×', lo: 1, hi: 999, group: 'Wirtschaft', only: [1], note: 'A24, W1' },
  { key: 'keYieldBad', label: 'Tribünen, die ihre Rate nicht einspielen (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A24, W1' },
  { key: 'keYieldYears', label: 'Tribünen: geschätzte ÷ wirkliche Rückzahlzeit (Median, alle Ligen)', unit: '×', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A24, F11' },
  { key: 'keStandFell', label: 'Tribünen auf Kredit, Abstieg binnen drei Jahren: Vereine (alle Ligen, alle Welten)', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'F3' },
  { key: 'keStandFellRate', label: '… höchste Rate dieser Tribünen vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'F3' },
  { key: 'keStandFellCrisis', label: '… davon in den drei Jahren ab dem Abstieg in Sparstufe 2 oder höher', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'F3' },
  { key: 'keUpSeats', label: 'Aufsteiger in Liga 1: Plätze nach sechs Saisons gegen die Ankunft (Median)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A22, F11' },
  { key: 'keSeated', label: 'Anteil der Sitzplätze an Sitz- und Stehplätzen', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A-150, F17' },
  { key: 'keLoanBad', label: 'Neue Baukredite über der Grenze (Halle 4 %, mit Akademie 8 %, Abstiegs-Check 2 %)', unit: '', lo: 0, hi: 0, group: 'Wirtschaft', mech: REGEL, note: 'A25, E3, W2' },
  { key: 'keLicBad', label: 'Absteiger bauen im Mai für die alte Liga', unit: '', lo: 0, hi: 0, group: 'Wirtschaft', mech: REGEL, note: 'A69, B-60' },
  { key: 'keRatesMax', label: 'Raten von Halle und Akademie vom Umsatz (höchster Wert)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A71' },
  { key: 'keRates8', label: 'Vereine mit Raten über 8 % vom Umsatz', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A71' },
  { key: 'keOpRent', label: 'Mietaufschlag des Betreibers vom Umsatz (Median)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A72' },
  { key: 'keGroundsQF', label: 'Vereinsgelände: Bausumme nach zwölf Saisons, Viertelfinalist (Median)', unit: 'Mio. €', lo: 0.5, hi: 2, group: 'Wirtschaft', only: [1], note: 'A31, S6' },
  { key: 'keGroundsDyn', label: 'Vereinsgelände: Bausumme nach zwölf Saisons, Dauermeister (Median)', unit: 'Mio. €', lo: 2.5, hi: 8, group: 'Wirtschaft', only: [1], note: 'A31, S6' },
  { key: 'kePrice', label: 'Ticketpreis gegen den üblichen Preis (Median)', unit: '×', lo: 0.9, hi: 1.15, group: 'Wirtschaft', note: 'A37' },
  { key: 'kePriceUp', label: 'Vereine, die im Sommer die Ticketpreise erhöhen', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A37' },
  { key: 'kePriceDown', label: 'Vereine, die im Sommer die Ticketpreise senken', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A37' },
  { key: 'keFans', label: 'Fanbasis: Änderung über den Lauf', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A39, O-142' },
  { key: 'keFansLate', label: 'Fanbasis: Änderung je Jahr zuletzt (letzte drei Saisons gegen die drei davor)', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'O-142: flacht sie ab?' },
  { key: 'keGapLate', label: 'Stärkeabstand reich zu arm: Änderung je Jahr zuletzt (letzte drei Saisons gegen die drei davor)', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'O-145: pendelt er sich ein?' },
  { key: 'keSlots', label: 'Leere Werbeflächen am 1. September', unit: '%', lo: 0, hi: 5, group: 'Wirtschaft', note: 'A46' },
  { key: 'kePerHead', label: 'Catering je Zuschauer, Eigenbetrieb (Median)', unit: '€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A41, F11' },
  { key: 'kePerHeadLease', label: 'Catering je Zuschauer, Pacht (Median)', unit: '€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A41, F11' },
  { key: 'keLease', label: 'Vereine mit verpachtetem Catering', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A41, F11' },
  { key: 'keCrowd', label: 'Zuschauerbonus der Sponsoren: geplant ÷ erreicht', unit: '×', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A45, F11; Richtwert 0,9 bis 1,1' },
  { key: 'keMinPay', label: 'Verträge zum Mindestgehalt je Verein am 1. September', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A61, F11' },
  { key: 'keMinPayDown', label: 'Verträge zum Mindestgehalt je Verein am 1. September: Absteiger', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A61, F11' },
  { key: 'keQuits', label: 'Sponsoren, die in der Saison aussteigen, je Verein', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A46' },
  { key: 'kePoGap', label: 'Einnahmen nach der Hauptrunde: vier Umsatzstärkste zu vier Schwächsten', unit: 'zu 1', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A70' },
  { key: 'keFundGap', label: 'Nachwuchsförderung nach Abzug der Abgabe: vier Umsatzstärkste minus vier Schwächste', unit: 'T€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A75' },
  { key: 'keGap', label: 'Kaderstärke: vier Umsatzstärkste minus vier Schwächste', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'S6; heute 1,7' },
  { key: 'keGapTrend', label: 'Kaderstärke, vier Umsatzstärkste minus vier Schwächste: Änderung über den Lauf', unit: 'Pkt', lo: -0.3, hi: 0.3, group: 'Wirtschaft', note: 'S6; Richtwert' },
  { key: 'keFixed', label: 'Feste Kosten vom Umsatz (ohne Personal, Bau, Nachwuchs)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A53' },
  { key: 'keSever', label: 'Abfindungen und Beraterhonorare für Spieler und Staff vom Umsatz', unit: '%', lo: 0, hi: 0.5, group: 'Wirtschaft', note: 'A55, O-95' },
  { key: 'keEvents', label: 'Saldo der Ereignisse vom Umsatz (Median)', unit: '%', lo: -0.5, hi: 0.5, group: 'Wirtschaft', note: 'A57' },
  { key: 'keEventsLow', label: 'Saldo der Ereignisse vom Umsatz (schwächstes Zehntel)', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A57' },
  { key: 'keSanction', label: 'Teilsperren und Geisterspiele je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Wirtschaft', note: 'A77' },
  { key: 'keUpYear', label: 'Aufsteiger: Ergebnis im ersten Jahr vom Umsatz', unit: '%', lo: -5, hi: 999, group: 'Wirtschaft', note: 'A59' },
  { key: 'keYear1', label: 'Umsatz des Aufsteigers im ersten Jahr gegen den Ligaschnitt', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [1], note: 'A47' },
  { key: 'keYear4', label: 'Umsatz des Aufsteigers im vierten Jahr gegen den Ligaschnitt', unit: '%', lo: 65, hi: 999, group: 'Wirtschaft', only: [1], note: 'A47, E3' },
  { key: 'keNew', label: 'Neulinge in den ersten drei Jahren in Sparstufe 2 oder höher', unit: '%', lo: 0, hi: 20, group: 'Wirtschaft', only: [3], note: 'A62, E5' },
  { key: 'keCapital', label: 'Startkapital je Neuling', unit: 'T€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'A62, B-59' },
  { key: 'keGone', label: 'Konten der Vereine, die die Liga verlassen, je Saison', unit: 'T€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'A65' },
  { key: 'keGoneRes', label: 'Ergebnis der Vereine vom Umsatz (Median): Abgänger ohne Abschlussbilanz', unit: '%', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'A1, F17' },
  { key: 'keGoneDebt', label: 'Offene Bauraten der Vereine, die die Liga verlassen, je Saison', unit: 'T€', lo: 0, hi: 0, free: true, group: 'Wirtschaft', only: [3], note: 'A65' },
  { key: 'kePoor', label: 'Ergebnis der drei umsatzschwächsten Vereine vom Umsatz (Median)', unit: '%', lo: -3, hi: 999, group: 'Wirtschaft', only: [3], note: 'A63' },
  // T-14 Schicht 5, Blöcke Markt, Kader, Verein (Abdeckungsliste; Bänder E1–E13, Matthias 24.12.2026)
  { key: 'ksRoster', label: 'Spieler je Verein am 1. September', unit: '', lo: 24, hi: 28, group: 'Kader und Markt', only: [1], note: 'A12; DEL, nur Liga 1 (E4)' },
  { key: 'ksNew', label: 'Neuzugänge je Verein und Sommer', unit: '', lo: 6, hi: 10, group: 'Kader und Markt', only: [1], note: 'A15; DEL, nur Liga 1 (E4)' },
  { key: 'ksReplace', label: 'Stammspieler, die in der Saison gehen: binnen 6 Wochen ersetzt', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A13, A-108; zu wenige Fälle für ein Ziel; ohne Fälle, in denen niemand passte oder der Verein nicht suchen durfte' },
  { key: 'ksBuys', label: '15 % mehr Spielerbudget bringen so viel Stärke', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A6; ohne Ziel, es zählen die Punkte (A-107)' },
  { key: 'ksPoints', label: '15 % mehr Spielerbudget bringen so viele Punkte auf 52 Spiele', unit: '', lo: 3, hi: 8, group: 'Kader und Markt', mech: 'Preise', note: 'A6, A-107; aus allen Vereinen der Liga abgelesen' },
  { key: 'ksPrice9', label: 'Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt', unit: '×', lo: 0.85, hi: 1.2, group: 'Kader und Markt', mech: 'Preise', note: 'A20, E7' },
  { key: 'ksPrice11', label: 'Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice13', label: 'Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice9D', label: 'Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice11D', label: 'Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice13D', label: 'Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Verteidiger', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice9G', label: 'Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice11G', label: 'Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice13G', label: 'Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: Torhüter', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice9A', label: 'Preis Stärke 9 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice11A', label: 'Preis Stärke 11 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksPrice13A', label: 'Preis Stärke 13 gegen Spielerbudget, Saison 3 bis zuletzt: ausländische Stürmer', unit: '×', lo: 0.8, hi: 1.25, group: 'Kader und Markt', note: 'A20, E7' },
  { key: 'ksRatio', label: 'Abschluss ÷ Basispreis (Median)', unit: '×', lo: 0.9, hi: 1.1, group: 'Kader und Markt', note: 'K1' },
  { key: 'ksDeal', label: 'Abschluss ÷ Basispreis (Mittel), ab Saison 3', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'K51; Ursache zu A20 (Entscheidung 5)' },
  { key: 'ksFloor', label: 'Abschlüsse bei höchstens 80 % des Basispreises', unit: '%', lo: 0, hi: 25, group: 'Kader und Markt', note: 'K2; dazu EARLY_EXIT_*' },
  { key: 'ksLost', label: 'Gehälter, die am 1. August trotz Vertrag wegfallen, vom Spielerbudget', unit: '%', lo: 0, hi: 1.5, free: true, group: 'Kader und Markt', note: 'B-72; Richtwert höchstens 1,5, vorher rund 6 % in Liga 1; Stopp über 3' },
  { key: 'ksSlots', label: 'Belegte Plätze am 1. September (von 25)', unit: '%', lo: 94, hi: 100, group: 'Kader und Markt', mech: 'Kaderplanung', note: 'K7' },
  { key: 'ksCore', label: 'Gerüst der nächsten Saison belegt am letzten Spieltag', unit: '%', lo: 70, hi: 100, group: 'Kader und Markt', note: 'K7, A-106; die Vereine warten bewusst auf fallende Forderungen' },
  { key: 'ksStyle', label: 'Tabellenplatz gegen Budgetrang: größte Abweichung eines Vereinstyps', unit: 'Plätze', lo: 0, hi: 1, group: 'Kader und Markt', note: 'K10, K32 d; gegen den üblichen Platz desselben Budgetrangs (A-118)' },
  { key: 'ksBehind', label: 'Saisons mit abgehängtem Verein (Kader im September mindestens 1,0 unter dem Schnitt der fünf schwächsten anderen)', unit: '%', lo: 0, hi: 25, free: true, group: 'Kader und Markt', mech: 'Kaderplanung', note: 'K11, A-128; je Staffel, ohne Saison 1; nur beobachten (Matthias 30.12.2026)' },
  { key: 'ksKids', label: 'Zugeteilte Jugendspieler im Kader am 1. September je Verein', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A-114' },
  { key: 'ksSponsor', label: 'Sponsorenfaktor aus dem Saisonziel (Ø)', unit: '×', lo: 0.97, hi: 1.03, group: 'Kader und Markt', note: 'K15' },
  { key: 'ksBonus', label: 'Sponsorenboni geplant ÷ gebucht', unit: '×', lo: 0.9, hi: 1.1, group: 'Kader und Markt', mech: 'Sponsoren und Mäzen', note: 'K16' },
  { key: 'ksPatron', label: 'Mäzenvereine ohne Zuschuss: mehr Monate in Eskalationsstufe 2 als andere', unit: 'Pkt', lo: -999, hi: 5, group: 'Kader und Markt', note: 'K18; kleiner ist erlaubt' },
  { key: 'ksPatronAll', label: 'Mäzenvereine: mehr Monate in Eskalationsstufe 2 als andere, auch mit Zuschuss', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A-125; die Zeile darüber wählt nach Zahlungen aus' },
  { key: 'ksSwapDone', label: 'Geplante Austausche, die vollzogen werden', unit: '%', lo: 50, hi: 100, group: 'Kader und Markt', note: 'K29 a' },
  { key: 'ksSwapGain', label: 'Austausch: Stärkegewinn auf dem Platz (Ø)', unit: 'Pkt', lo: 1, hi: 999, group: 'Kader und Markt', note: 'K29 b (K19 b: ab 0,5)' },
  { key: 'ksSwapFee', label: 'Abfindungen für Austausche an den Personalkosten', unit: '%', lo: 0, hi: 2, group: 'Kader und Markt', note: 'K19 c' },
  { key: 'ksDownPay', label: 'Absteiger, deren Gehälter im Mai ins neue Budget passen', unit: '%', lo: 80, hi: 100, group: 'Kader und Markt', only: [2, 3], note: 'K25 a' },
  { key: 'ksDownSlots', label: 'Absteiger: Spieler im Kader am 1. September', unit: '', lo: 24, hi: 999, group: 'Kader und Markt', only: [2, 3], note: 'K25 b, A-114' },
  { key: 'ksDownAuto', label: 'Absteiger: vom Saisonwechsel zugeteilte Spieler je Verein', unit: '', lo: 0, hi: 1, group: 'Kader und Markt', only: [2, 3], note: 'K31 d; im Mittel aller Vereine verdeckt (S5-L1)' },
  { key: 'ksDownStage', label: 'Absteiger in Eskalationsstufe 2 oder höher im ersten Jahr', unit: '%', lo: 0, hi: 25, free: true, group: 'Kader und Markt', mech: 'Sparstufen', only: [2, 3], note: 'K25 d; nur beobachten (Matthias 29.12.2026)' },
  { key: 'ksMoveDown', label: 'Absteiger: Spielerbudget im Mai ÷ am 1. September', unit: '×', lo: 0.7, hi: 1.1, group: 'Kader und Markt', only: [2, 3], note: 'K34' },
  { key: 'ksMoveUp', label: 'Aufsteiger: Spielerbudget im Mai ÷ am 1. September', unit: '×', lo: 0.7, hi: 1.1, group: 'Kader und Markt', only: [1, 2], note: 'K34' },
  { key: 'ksThreat', label: 'Abschlüsse je Gebot ab November: letzte drei gegen den Rest', unit: '×', lo: 0.5, hi: 999, group: 'Kader und Markt', note: 'K26' },
  { key: 'ksGoalDown', label: 'Endgültiges Saisonziel unter dem Planziel', unit: '%', lo: 0, hi: 30, group: 'Kader und Markt', note: 'K27 b; gegen das im Mai verkündete Ziel' },
  { key: 'ksTrust', label: 'Vertrauensabzug für verfehltes Planziel (Ø je Verein)', unit: 'Pkt', lo: 0, hi: 1.5, group: 'Kader und Markt', note: 'K28' },
  { key: 'ksTrustBig', label: 'Vereine mit 6 oder mehr Punkten Abzug für das Planziel', unit: '%', lo: 0, hi: 10, group: 'Kader und Markt', note: 'K28' },
  { key: 'ksOver', label: 'Zusagen über dem „bis“ des Platzes', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'K31 c; erlaubt für bessere Spieler (L47)' },
  { key: 'ksOver25', label: 'Zusagen mehr als 25 % über dem Marktpreis des Spielers', unit: '%', lo: 0, hi: 15, group: 'Kader und Markt', note: 'K31 c, S5-L1 Entscheidung 5' },
  { key: 'ksOver100', label: 'Zusagen über dem doppelten Marktpreis', unit: '%', lo: 0, hi: 1.5, group: 'Kader und Markt', mech: 'Gebote und Abschlüsse', note: 'K31 c, S5-L1 Entscheidung 5' },
  { key: 'ksOver4', label: 'Zusagen über dem vierfachen Marktpreis', unit: '%', lo: 0, hi: 0.01, group: 'Kader und Markt', mech: 'Gebote und Abschlüsse', note: 'O-151 (Matthias 31.12.2026)' },
  { key: 'ksTopRatio', label: 'Höchste Zusage gegen den Marktpreis', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'O-151; größter Einzelfall des Laufs' },
  { key: 'ksPayYoung', label: 'Zusage ÷ Marktpreis: Spieler bis 21 Jahre', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'O-151; nur beobachten' },
  { key: 'ksPayStar', label: 'Zusage ÷ Marktpreis: Spieler ab Stärke 12', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'O-151; nur beobachten' },
  { key: 'ksPayC', label: 'Zusage ÷ Marktpreis: Center', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66; nur beobachten' },
  { key: 'ksPayLW', label: 'Zusage ÷ Marktpreis: Linksaußen', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66; nur beobachten' },
  { key: 'ksPayRW', label: 'Zusage ÷ Marktpreis: Rechtsaußen', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66; nur beobachten' },
  { key: 'ksPayLD', label: 'Zusage ÷ Marktpreis: linke Verteidiger', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66; nur beobachten' },
  { key: 'ksPayRD', label: 'Zusage ÷ Marktpreis: rechte Verteidiger', unit: '×', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66; nur beobachten' },
  { key: 'ksFew', label: 'Vereine mit höchstens zwei Spielern auf einer Feldposition am 1. September', unit: '%', lo: 0, hi: 5, group: 'Kader und Markt', mech: 'Positionen', note: 'B-66 (Matthias 31.12.2026)' },
  { key: 'ksForeign', label: 'Plätze der Reihen und Paare mit einem Spieler fremder Position im Kaderplan', unit: '%', lo: 0, hi: 5, group: 'Kader und Markt', mech: 'Positionen', note: 'B-66 (Matthias 31.12.2026)' },
  { key: 'ksDrift9', label: 'Preisdrift ab Saison 5, Stärke 9 (deutsche Stürmer und Verteidiger)', unit: '% je Jahr', lo: -0.5, hi: 2, free: true, group: 'Kader und Markt', mech: 'Preisdrift', only: [1], note: 'kein Ziel mehr (Matthias 1.1.2027): Wird die Liga besser, darf eine feste Stärke billiger werden; es zählt der typische Spieler' },
  { key: 'ksDrift10', label: 'Preisdrift ab Saison 5, Stärke 10 (deutsche Stürmer und Verteidiger)', unit: '% je Jahr', lo: -0.5, hi: 2, free: true, group: 'Kader und Markt', mech: 'Preisdrift', only: [1], note: 'kein Ziel mehr (Matthias 1.1.2027): Wird die Liga besser, darf eine feste Stärke billiger werden; es zählt der typische Spieler' },
  { key: 'ksDriftTop', label: 'Preisdrift ab Saison 5, Stärke 11 bis 13 (deutsche Stürmer und Verteidiger)', unit: '% je Jahr', lo: -0.5, hi: 2, group: 'Kader und Markt', mech: 'Preisdrift', only: [1], note: 'Ziel Matthias 31.12.2026: stabil oder leicht aufwärts wie die Budgets, nicht abwärts' },
  { key: 'ksTypical', label: 'Preis eines typischen Spielers der Liga zum Spielerbudget: letzte Saison ÷ Saison 3', unit: '×', lo: 0.9, hi: 1.1, group: 'Kader und Markt', mech: 'Preisdrift', note: 'Schicht 7, P6' },
  { key: 'ksBidLate', label: 'Abschlüsse mit mindestens zwei Bietern: letzte drei Saisons minus Saison 2 bis 4', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7, P7: sinkt der Wettbewerb? Eingreifen ab −5' },
  { key: 'ksLow10', label: 'Unterstes Zehntel der Spieler: letzte drei Saisons minus Saison 2 bis 4', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7, P11: eingreifen unter −0,5' },
  { key: 'ksDriftMax', label: 'Preisdrift ab Saison 5: größte Abweichung einer Gruppe und Stärke (9 bis 13, deutsche Feldspieler)', unit: '% je Jahr', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'nur beobachten; Einzelwert schwankt' },
  { key: 'ksDriftG', label: 'Preisdrift ab Saison 5: deutsche Torhüter', unit: '% je Jahr', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'nur beobachten' },
  { key: 'ksDriftA', label: 'Preisdrift ab Saison 5: ausländische Feldspieler', unit: '% je Jahr', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'nur beobachten' },
  { key: 'ksGapOpen', label: 'Schere der Kader: Abstand reichstes zu ärmstem Drittel, letzte drei Saisons minus Saison 2 bis 4', unit: 'Pkt', lo: -999, hi: 0.2, group: 'Kader und Markt', mech: 'Kaderschere und Verteilung', note: 'Ziel Matthias 31.12.2026: Schere reißt nicht auf' },
  { key: 'ksTopPay', label: 'Anteil der bestbezahlten 15 % eines Kaders an seinen Gehältern', unit: '%', lo: 0, hi: 33, group: 'Kader und Markt', mech: 'Kaderschere und Verteilung', byLv: { 1: [0, 33], 2: [0, 33], 3: [0, 30] }, note: 'Ziel Matthias 31.12.2026: Geld breiter verteilt' },
  { key: 'ksRichRest', label: 'Die vier Reichsten: Geld ohne Verwendung am 1. September vom Spielerbudget, ab Saison 3', unit: '%', lo: 0, hi: 6, group: 'Kader und Markt', mech: 'Kaderschere und Verteilung', byLv: { 1: [0, 6], 2: [0, 5], 3: [0, 5] }, note: 'Ziel Matthias 31.12.2026: keine erhöhten Rücklagen der Großen' },
  { key: 'ksBase9', label: 'Basispreis Stärke 9, deutsche Stürmer 24 bis 30: Änderung von Saison 3 bis zuletzt (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L86, L87' },
  { key: 'ksBase9D', label: 'Basispreis Stärke 9, deutsche Verteidiger 24 bis 30: Änderung von Saison 3 bis zuletzt (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L86, L87' },
  { key: 'ksBase10', label: 'Basispreis Stärke 10, deutsche Stürmer 24 bis 30: Änderung von Saison 3 bis zuletzt (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L86, L87' },
  { key: 'ksBase10D', label: 'Basispreis Stärke 10, deutsche Verteidiger 24 bis 30: Änderung von Saison 3 bis zuletzt (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L86, L87' },
  { key: 'ksLate9', label: 'Basispreis Stärke 9, deutsche Stürmer 24 bis 30: Änderung in den letzten vier Jahren (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L87' },
  { key: 'ksLate9D', label: 'Basispreis Stärke 9, deutsche Verteidiger 24 bis 30: Änderung in den letzten vier Jahren (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L87' },
  { key: 'ksLate10', label: 'Basispreis Stärke 10, deutsche Stürmer 24 bis 30: Änderung in den letzten vier Jahren (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L87' },
  { key: 'ksLate10D', label: 'Basispreis Stärke 10, deutsche Verteidiger 24 bis 30: Änderung in den letzten vier Jahren (alle Ligen)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1], note: 'O-151, L87' },
  { key: 'ksEarly', label: 'Frühe Verlängerungen von Spielern der Stärke 8,5 bis 10,5 je Welt und Saison (Oktober bis Februar, alle Ligen)', unit: '', lo: 70, hi: 999, group: 'Kader und Markt', mech: 'Kaderplanung', only: [1], note: 'L86' },
  { key: 'ksExt', label: 'Verlängerungen an allen Abschlüssen', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66, L86; nur beobachten' },
  { key: 'ksSummer', label: 'Abschlüsse im Juli und August an allen', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'B-66, L86; nur beobachten' },
  { key: 'ksLined', label: 'Feldspieler auf fremder Position in der echten Aufstellung am 1. September', unit: '%', lo: 0, hi: 6, group: 'Kader und Markt', mech: 'Positionen', byLv: { 1: [0, 6], 2: [0, 5], 3: [0, 3] }, note: 'B-66' },
  { key: 'ksLimRule', label: 'Gebotsgrenzen unter dem Marktpreis durch die Bietregel', unit: '', lo: 0, hi: 0, group: 'Kader und Markt', mech: REGEL, note: 'O-151; darf nicht vorkommen' },
  { key: 'ksLimMoney', label: 'Gebotsgrenzen unter dem Marktpreis, weil das Geld fehlt', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'O-151; Anteil an allen Grenzen beim Nachbessern und in der letzten Runde' },
  { key: 'ksRichBid', label: 'Zusage ÷ Marktpreis bei mindestens zwei Bietern: reichstes minus ärmstes Drittel der Liga', unit: '×', lo: 0, hi: 999, group: 'Kader und Markt', only: [1], note: 'L87; Reiche gehen weiter mit' },
  { key: 'ksRichGap', label: 'Kaderstärke im September: reichstes minus ärmstes Drittel der Liga', unit: 'Pkt', lo: 0.8, hi: 999, group: 'Kader und Markt', byLv: { 1: [1.2, 999], 2: [0.8, 999], 3: [0.8, 999] }, note: 'L87' },
  { key: 'ksTopShare', label: 'Neue Verträge über 20 % des Spielerbudgets', unit: '%', lo: 0, hi: 1, group: 'Kader und Markt', note: 'K32 e; Anteil statt Einzelfall (Prüfbericht 3 Fund 4)' },
  { key: 'ksTopDeal', label: 'Höchstes neues Einzelgehalt vom Spielerbudget', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'K32 e; größter Einzelfall des Laufs' },
  { key: 'ksRequests', label: 'Anträge in der Saison vom Umsatz', unit: '%', lo: 0, hi: 3, group: 'Kader und Markt', note: 'K33 b' },
  { key: 'ksDynasty', label: 'Dynastien zugleich (Ø)', unit: '', lo: 0, hi: 0.7, group: 'Kader und Markt', mech: 'Dynastien', note: 'K37 a' },
  { key: 'ksChamps', label: 'Verschiedene Meister in 10 Saisons', unit: '', lo: 3, hi: 9, group: 'Kader und Markt', mech: 'Dynastien', byLv: { 1: [3, 6], 2: [5, 9] }, only: [1, 2], note: 'K37 b; braucht 10 gezählte Saisons' },
  { key: 'ksBidders', label: 'Neuzugänge ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3', unit: '%', lo: 50, hi: 100, group: 'Kader und Markt', mech: 'Gebote und Abschlüsse', note: 'K39 a, A-109; auch ausgestiegene Bieter' },
  { key: 'ksBiddersExt', label: 'Verlängerungen ab Stärke 12 mit mindestens zwei Bietern, ab Saison 3', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A-109; umkämpfte Spieler gehen öfter und zählen dann als Neuzugang' },
  { key: 'ksRest', label: 'Geld ohne Verwendung am 1. September vom Spielerbudget', unit: '%', lo: 0, hi: 5, group: 'Kader und Markt', note: 'K41 b, K20, E1' },
  { key: 'ksFlip', label: 'Vereine mit Ausbau und Kürzung im Nachwuchs binnen zwei Jahren je Saison', unit: '', lo: 0, hi: 0.5, group: 'Kader und Markt', mech: 'Nachwuchs und U23', note: 'K42 a' },
  { key: 'ksSuccess', label: 'Verträge mit Final- oder Meisterprämie je Verein mit Ziel Titel oder Halbfinale', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'A17, L62' },
  { key: 'ksMoved', label: 'Kadergeld der vier Reichsten, das mangels Spielern woanders landet, ab Saison 3', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Entscheidung 1; Anteile nach Lage (L44) zählen nicht mit' },
  { key: 'ksShort', label: 'Vereine mit offenem Fehlbetrag am 1. September', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'N3, L32' },
  { key: 'ksSeen', label: 'Neuzugänge: gesehene minus echte Stärke (Ø)', unit: 'Pkt', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'N1' },
  { key: 'strDrift', label: 'Stärke-Drift über die Saisons (letzte minus erste)', unit: 'Pkt', lo: -0.3, hi: 0.3, group: 'Liga-Gefüge', mech: 'Stärke-Drift' },
  { key: 'strLast5', label: 'Stärke-Drift: Änderung der letzten fünf Saisons', unit: 'Pkt', lo: -0.1, hi: 0.1, group: 'Liga-Gefüge', mech: 'Stärke-Drift', note: 'Schicht 7 (Matthias 1.1.2027); braucht 8 Saisons' },
  { key: 'wGap12', label: 'Abstand Liga 1 zu Liga 2 (Stärke): letzte minus erste Saison', unit: 'Pkt', lo: -0.15, hi: 0.2, group: 'Liga-Gefüge', mech: 'Abstand der Ligen', world: true, note: 'Schicht 7, P3' },
  { key: 'wGap23', label: 'Abstand Liga 2 zu Liga 3 (Stärke): letzte minus erste Saison', unit: 'Pkt', lo: -0.15, hi: 0.2, group: 'Liga-Gefüge', mech: 'Abstand der Ligen', world: true, note: 'Schicht 7' },
  { key: 'strAvg', label: 'Durchschnittsstärke der Liga', unit: 'Pkt', lo: -99, hi: 99, group: 'Liga-Gefüge' },
  { key: 'inj', label: 'Verletzungen pro Team und Saison', unit: '', lo: 18, hi: 30, group: 'Fitness und Verletzungen', mech: 'Verletzungen', note: 'Richtwert, nicht abgestimmt' },
  // Kondition, Frische und Belastung (P-25)
  // Ziel je Liga (Matthias 16.12.2026): Das Grundniveau der Kondition folgt der Ausdauer, tiefere Ligen liegen deshalb niedriger – kein Ausgleich
  { key: 'loadFit', label: 'P-25 Fitness am Spieltag (Kondition × Frische)', unit: '', lo: 63, hi: 75, group: 'Fitness und Verletzungen', mech: 'Fitness', byLv: { 1: [70, 75], 2: [66, 71], 3: [63, 68] }, note: 'Liga 2 bisher ab 68 (A-123, Matthias 27.12.2026)' },
  { key: 'loadFresh', label: 'P-25 Frische am Spieltag (Ø)', unit: '%', lo: 88, hi: 93, group: 'Fitness und Verletzungen', byLv: { 3: [87.5, 93] }, note: 'Richtwert aus den Lagen der Bauanleitung (2 Spiele je Woche 88–92); Liga 3 bisher ab 88 (A-123, Matthias 27.12.2026)' },
  { key: 'loadPeak', label: 'P-25 Zuspitzen: Frische über dem Saisonschnitt', unit: 'Pkt', lo: 2, hi: 4, group: 'Fitness und Verletzungen', note: 'Matthias 16.12.2026 statt 97–99 % absolut; ohne vom Co-Trainer gebremste Wochen (A-120)' },
  { key: 'loadLow', label: 'P-25 Aufgestellte mit Frische im roten Bereich', unit: '%', lo: 0, hi: 8, group: 'Fitness und Verletzungen', mech: 'Fitness', note: 'Richtwert; Liga 3 bisher höchstens 5 (A-123, Matthias 27.12.2026)' },
  // je Liga wie die Fitness am Spieltag (T-14 E3.11, Matthias 19.12.2026)
  { key: 'loadCondMar', label: 'P-25 Kondition im März', unit: '', lo: 70, hi: 79, group: 'Fitness und Verletzungen', byLv: { 1: [75, 79], 2: [72, 76], 3: [70, 74] } },
  { key: 'loadInjNow', label: 'P-25 Verletzte je Team gleichzeitig', unit: '', lo: 1, hi: 2, group: 'Fitness und Verletzungen' },
  { key: 'loadFour', label: 'P-25 Spieltage mit vier und mehr Verletzten', unit: '%', lo: 0, hi: 13, group: 'Fitness und Verletzungen', mech: 'Verletzungen', note: '„selten“ – Richtwert; Liga 3 bisher höchstens 12 (A-123, Matthias 27.12.2026); 10 → 12 mit spürbarer Belastung (E3.32), Folge für den Spieler: Spiele mit Platzhaltern bleiben selten' },
  // kein Mindestwert (Matthias 16.12.2026): P-25 ist keine Geldsenke, Ausgaben folgen aus Entscheidungen mit Nutzen
  { key: 'loadMoney', label: 'P-25 Geld für Diagnostik, Kurzlager, Klinik je Verein', unit: 'T€', lo: 0, hi: 350, group: 'Fitness und Verletzungen', note: 'nur Obergrenze' },
  // Ziele je Liga (W-14, Entscheidung Matthias 02.12.2026): ≈ 82 / 78 / 72 %
  // Spielstatistik (T-14 O-81, Abdeckungsliste Schicht 2): Liga 1 = DEL, Liga 2 und 3 = DEL2 (E-A1; docs/t14-daten/statistik-del.md).
  // Werte je Team und Spiel bzw. je Liga und Saison (52 Spiele); Messung über den Statistik-Bericht (Werkzeug folgt)
  { key: 'stAtt', label: 'Schussversuche je Team und Spiel', unit: '', lo: 50, hi: 54, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (DEL2 nicht veröffentlicht, E-B4)' },
  { key: 'stSog', label: 'Schüsse aufs Tor je Team und Spiel', unit: '', lo: 27, hi: 31, group: 'Spielstatistik', mech: 'Schüsse und Torhüter' },
  { key: 'stOnTarget', label: 'Anteil aufs Tor an den Schussversuchen', unit: '%', lo: 53, hi: 57, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (E-B4)' },
  { key: 'stBlocks', label: 'Geblockte Schüsse je Team und Spiel', unit: '', lo: 9, hi: 10.5, group: 'Spielstatistik', note: 'DEL, auch Liga 2/3 (E-B4)' },
  { key: 'stShPct', label: 'Schussquote', unit: '%', lo: 9, hi: 10.5, group: 'Spielstatistik', byLv: { 1: [9.5, 10.5] } },
  { key: 'stMinors', label: 'Kleine Strafen je Team und Spiel', unit: '', lo: 3.6, hi: 4.0, group: 'Spielstatistik', byLv: { 1: [3.4, 4.0] } },
  { key: 'stPpOpp', label: 'Überzahl-Gelegenheiten je Team und Spiel', unit: '', lo: 2.8, hi: 3.6, group: 'Spielstatistik', mech: 'Strafen und Überzahl', note: 'bisher bis 3,3 (A-123, Matthias 27.12.2026)' },
  { key: 'stPpPct', label: 'Überzahlquote (Liga)', unit: '%', lo: 18, hi: 22, group: 'Spielstatistik', mech: 'Strafen und Überzahl', note: 'Liga 3 bisher ab 19 (A-123, Matthias 27.12.2026)' },
  { key: 'stPpShare', label: 'Anteil Überzahltore an allen Toren', unit: '%', lo: 20, hi: 23, group: 'Spielstatistik', note: 'DEL 20,4–21,5 %, DEL2 20,6–23,1 % (E-B4)' },
  { key: 'stApg', label: 'Vorlagen je Tor', unit: '', lo: 1.65, hi: 1.75, group: 'Spielstatistik', byLv: { 1: [1.65, 1.8] } },
  { key: 'stDShare', label: 'Anteil der Tore von Verteidigern', unit: '%', lo: 14, hi: 19, group: 'Spielstatistik', mech: 'Scorer', note: 'Liga 2 und 3 bisher bis 16 (A-123, Matthias 27.12.2026)' },
  { key: 'stTop', label: 'Topscorer, Punkte (52 Spiele)', unit: '', lo: 60, hi: 80, group: 'Spielstatistik', mech: 'Scorer', extreme: true },
  { key: 'stTop10', label: 'Ø Punkte der Top 10 (52 Spiele)', unit: '', lo: 52, hi: 64, group: 'Spielstatistik', mech: 'Scorer' },
  { key: 'stP50', label: 'Spieler mit 50+ Punkten (14 Teams)', unit: '', lo: 8, hi: 19, group: 'Spielstatistik', byLv: { 1: [3, 10] } },
  { key: 'stP40', label: 'Spieler mit 40+ Punkten (14 Teams)', unit: '', lo: 28, hi: 33, group: 'Spielstatistik', byLv: { 1: [20, 30] } },
  { key: 'stTopG', label: 'Torjäger, Tore (52 Spiele)', unit: '', lo: 35, hi: 38, group: 'Spielstatistik', byLv: { 1: [27, 37], 3: [33, 38] }, note: 'Liga 3 bisher ab 35 (A-123, Matthias 27.12.2026)' },
  { key: 'stG20', label: 'Spieler mit 20+ Toren (14 Teams)', unit: '', lo: 18, hi: 22, group: 'Spielstatistik', byLv: { 1: [12, 19] } },
  { key: 'stBestD', label: 'Bester Verteidiger, Punkte (52 Spiele)', unit: '', lo: 44, hi: 56, group: 'Spielstatistik', byLv: { 1: [45, 50] } },
  { key: 'stSo', label: 'Spiele mit Penaltyschießen', unit: '%', lo: 7, hi: 10, group: 'Spielstatistik', byLv: { 1: [6, 11] } },
  { key: 'stFo', label: 'Bullys je Spiel', unit: '', lo: 57, hi: 60, group: 'Spielstatistik' },
  { key: 'stShutout', label: 'Zu-null-Spiele (Anteil Torhüter-Spiele)', unit: '%', lo: 5, hi: 7, group: 'Spielstatistik', byLv: { 1: [5, 6] }, note: 'DEL 5–6 %, DEL2 5,5–6,6 % (E-B4)' },
  { key: 'stToiFTop', label: 'Eiszeit Stürmer, Ø der Top 3 (min)', unit: '', lo: 21, hi: 24, group: 'Spielstatistik', mech: 'Aufstellung und Spielzeiten' },
  { key: 'stToiFMed', label: 'Eiszeit Stürmer, Median ab 40 Spielen (min)', unit: '', lo: 17, hi: 18, group: 'Spielstatistik', info: true, note: 'strukturell: 12 Stürmer/6 Verteidiger je Spiel, DEL oft 13/7 (E2.39)', byLv: { 1: [16, 16.5] } },
  { key: 'stToiDTop', label: 'Eiszeit Verteidiger, Ø der Top 3 (min)', unit: '', lo: 24, hi: 27, group: 'Spielstatistik', mech: 'Aufstellung und Spielzeiten' },
  { key: 'stToiDMed', label: 'Eiszeit Verteidiger, Median ab 40 Spielen (min)', unit: '', lo: 18.5, hi: 19.5, group: 'Spielstatistik', info: true, note: 'strukturell: 12 Stürmer/6 Verteidiger je Spiel, DEL oft 13/7 (E2.39)' },
  { key: 'fill', label: 'Auslastung der Heimspiele', unit: '%', lo: 70, hi: 95, group: 'Zuschauer', mech: 'Zuschauer', byLv: { 1: [86, 95], 2: [78, 90], 3: [70, 83] }, mde: 2, note: 'DEL 2025/26 93,2 % (A-120); Liga 2 und 3 ohne Vergleichswert' },
  // Hauptkennzahl der Wirtschaft (Matthias 04.12.2026): schwarze Null, im Mittel etwa 2 % vom Umsatz
  { key: 'result', label: 'Jahresüberschuss in % vom Umsatz', unit: '%', lo: 0, hi: 2, group: 'Finanzen', mde: 0.5 },
  { key: 'personnel', label: 'Personalkosten-Anteil (Gehälter, Prämien, Staff, Sozialabgaben)', unit: '%', lo: 55, hi: 65, group: 'Finanzen', byLv: { 3: [45, 55] }, note: 'Liga 3: aus der eigenen Kostenrechnung (A-120)' },
  { key: 'budgetUse', label: 'Gehaltsrahmen ausgeschöpft', unit: '%', lo: 90, hi: 100, group: 'Finanzen' },
  // Matthias 04.12.2026: 6–7 von 14 Vereinen dürfen im Minus sein, solange es nicht existenzbedrohlich ist
  { key: 'loss', label: 'Vereine mit Verlust in der Saison (Anteil)', unit: '%', lo: 40, hi: 57, group: 'Finanzen', mech: 'Ergebnis und Konto', mde: 5 },
  { key: 'neg', label: 'Vereine mit Kontostand im Minus (Anteil)', unit: '%', lo: 0, hi: 25, group: 'Finanzen', note: 'Richtwert, nicht abgestimmt' },
  // Überwachte Größen ohne bisherige Zielzeile (A-138, A-140, Matthias 28.12.2026)
  { key: 'zTemps', label: 'Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele)', unit: '', lo: 0, hi: 2, group: 'Zustand', mech: 'Aufstellung und Spielzeiten' },
  { key: 'zKipp', label: 'Kippende Vereine je Liga und Saison (14 Teams)', unit: '', lo: 0.5, hi: 2.5, group: 'Zustand', mech: 'Ruhe im Verein' },
  { key: 'zAfter', label: 'Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise', unit: '%', lo: 70, hi: 100, group: 'Zustand', mech: 'Ruhe im Verein', world: true, note: 'O-117; schwankt je Lauf um rund 7 Punkte' },
  { key: 'zEuph60', label: 'Euphorie-Phasen mit mindestens 60 Spielwochen, alle Ligen zusammen', unit: '%', lo: 0, hi: 12, group: 'Zustand', mech: 'Ruhe im Verein', world: true, note: 'je Liga zu wenige Phasen' },
  { key: 'zKipp60', label: 'Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt)', unit: '%', lo: 0, hi: 5, group: 'Zustand', mech: 'Ruhe im Verein', extreme: true },
  { key: 'zHigh', label: `Vereine je Liga und Saison mit Moral-Phase ≥ 75 über ≥ 8 Team-Spiele (14 Teams)`, unit: '', lo: 1.5, hi: 3.5, byLv: { 3: [0.5, 1.5] }, group: 'Zustand', mech: 'Moral und Form', note: 'Liga 3 eigenes Ziel (Matthias 30.12.2026): rund 70 % ohne ausgebaute Heimkabine' },
  { key: 'zTop', label: 'Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + 0.6, E3.16)', unit: '%', lo: 2, hi: 10, group: 'Zustand', mech: 'Moral und Form' },
  { key: 'zDriftMor', label: 'Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison)', unit: 'Pkt', lo: -3, hi: 3, group: 'Zustand', mech: 'Moral und Form' },
  { key: 'zDriftForm', label: 'Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison)', unit: 'Pkt', lo: -1, hi: 1, group: 'Zustand', mech: 'Moral und Form' },
  { key: 'zFoes', label: 'Feindschaften je Verein (Saisonende)', unit: '', lo: 1, hi: 2, group: 'Zustand', mech: 'Kabine' },
  { key: 'zCamps', label: 'Vereins-Saisons mit zwei Lagern', unit: '%', lo: 5, hi: 20, group: 'Zustand', mech: 'Kabine' },
  { key: 'wDrift', label: 'Preisabstand der Spielergruppen (Stärke 11): stärkste ÷ schwächste Änderung', unit: '×', lo: 1, hi: 1.5, group: 'Kader und Markt (Welt)', mech: 'Preise', world: true, note: 'A18 c' },
  { key: 'wPaused', label: 'Spieler ab Stärke 9, die nach einer ganzen Saison ohne Verein zurückkommen, je Saison', unit: '', lo: 0, hi: 25, group: 'Kader und Markt (Welt)', mech: 'Gebote und Abschlüsse', world: true, note: 'L4; Ausland zählt mit' },
  { key: 'zCoach', label: 'Trainerwechsel je Liga und Saison (Krise, Saisonziel, Sommer; 14 Teams)', unit: '', lo: 1.5, hi: 5, group: 'Zustand', mech: 'Trainer und Personal' },
  { key: 'wCoachPay', label: 'Höchstes Gehalt eines Cheftrainers', unit: 'T€', lo: 0, hi: 600, group: 'Kader und Markt (Welt)', mech: 'Trainer und Personal', world: true, extreme: true, note: 'größter Einzelfall des Laufs' },
  { key: 'yOwn', label: 'Eigengewächse unter den 18 Feldspielern (Saisonstart)', unit: '', lo: 1, hi: 3, group: 'Kader und Markt', mech: 'Nachwuchs und U23' },
  { key: 'yGaps', label: 'U23-Pflichtplätze leer oder mit Platzhalter', unit: '%', lo: 0, hi: 2, group: 'Kader und Markt', mech: 'Nachwuchs und U23', only: [1, 2] },
  { key: 'ktSide', label: 'Talente mit genug Potenzial an der Entwicklungsgrenze, neuer Vertrag: wechseln seitwärts', unit: '%', lo: 0, hi: 15, group: 'Kader und Markt', mech: 'Talente an der Grenze', only: [3], note: 'Schicht 7 A2, Q1; Stopp über 25' },
  { key: 'ktUp', label: 'Talente mit genug Potenzial an der Entwicklungsgrenze, neuer Vertrag: steigen auf', unit: '%', lo: 55, hi: 100, group: 'Kader und Markt', mech: 'Talente an der Grenze', only: [3], note: 'Schicht 7 A2, Q2; Stopp unter 50' },
  { key: 'ktNever', label: 'Talente an der Entwicklungsgrenze: binnen vier Saisons nicht in eine höhere Liga (je Talent einmal)', unit: '%', lo: 0, hi: 25, group: 'Kader und Markt', mech: 'Talente an der Grenze', only: [3], note: 'Schicht 7 A2, Q11; neue Zählweise seit 2.1.2027' },
  { key: 'ktSide2', label: 'Talente mit genug Potenzial für Liga 1, neuer Vertrag: seitwärts oder tiefer', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2], note: 'Schicht 7 A2' },
  { key: 'ktUp2', label: 'Talente mit genug Potenzial für Liga 1, neuer Vertrag: steigen auf', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2], note: 'Schicht 7 A2' },
  { key: 'ktNever2', label: 'Talente der Liga 2 mit Potenzial für Liga 1: binnen vier Saisons nicht höher (je Talent einmal)', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2], note: 'Schicht 7 A2' },
  { key: 'ktGone', label: 'Talente an der Entwicklungsgrenze: binnen vier Saisons nicht höher und nicht mehr im Spiel', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktUp21', label: 'Talente an der Entwicklungsgrenze bis 21: steigen auf', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktUp24', label: 'Talente an der Entwicklungsgrenze von 22 bis 24: steigen auf', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktSide24', label: 'Talente an der Entwicklungsgrenze von 22 bis 24: wechseln seitwärts', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktWish', label: 'Spieler ab 25 mit Wechselwunsch nach oben und auslaufendem Vertrag, je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktWishUp', label: 'Davon in der nächsten Saison in einer höheren Liga', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktTop', label: 'Entwicklungsgrenze in der letzten Saison', unit: 'Punkte', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [2, 3], note: 'Schicht 7 A2' },
  { key: 'ktPromoImp', label: 'Ausländer im Kader des Aufsteigers am 1. September', unit: '', lo: 7, hi: 9, group: 'Kader und Markt', mech: 'Neue Ausländer', only: [1], note: 'Schicht 7 A2, Q3; Stopp unter 6' },
  { key: 'ktPromoGap', label: 'Rückstand des Aufsteigers auf die fünf Vereine vor dem Letzten (Stärke)', unit: 'Punkte', lo: 0, hi: 1, group: 'Kader und Markt', mech: 'Neue Ausländer', only: [1], note: 'Schicht 7 A2, Q4; Stopp über 1,16' },
  { key: 'ktPromoBefore', label: 'Stärke des Aufsteigers in der Saison davor', unit: 'Punkte', lo: 0, hi: 0, free: true, group: 'Kader und Markt', only: [1, 2], note: 'Schicht 7 A2' },
  { key: 'ktImports', label: 'Ausländer je Verein am 1. September', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7 A2' },
  { key: 'ktFresh', label: 'Neue Ausländer mit dem Niveau dieser Liga, je Saison', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7 A2' },
  { key: 'ktFreshIn', label: 'Neue Ausländer mit dem Niveau dieser Liga: finden bis Saisonende einen Verein', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7 A2' },
  { key: 'ktCaps23', label: 'Deutsche Feldspieler bis 23 je Team und Spiel der Hauptrunde', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7 A2, Q9; höchstens 10 % weniger als Paket A, Stopp 20 %' },
  { key: 'ktCaps28', label: 'Deutsche Feldspieler von 24 bis 28 je Team und Spiel der Hauptrunde', unit: '', lo: 0, hi: 0, free: true, group: 'Kader und Markt', note: 'Schicht 7 A2, Q9; höchstens 10 % weniger als Paket A, Stopp 20 %' },
  { key: 'wkFreshIn', label: 'Neue Ausländer, die bis Saisonende einen Verein finden', unit: '%', lo: 70, hi: 100, group: 'Kader und Markt (Welt)', mech: 'Neue Ausländer', world: true, note: 'Schicht 7 A2, Q8; Stopp unter 50' },
  { key: 'wkStarBid', label: 'Superstars mit mindestens zwei Bietern', unit: '%', lo: 50, hi: 100, group: 'Kader und Markt (Welt)', mech: 'Superstars', world: true, note: 'Schicht 7 A2, Q7; Stopp unter 30' },
  { key: 'wkStarIn', label: 'Superstars, die einen Verein finden', unit: '%', lo: 67, hi: 100, group: 'Kader und Markt (Welt)', mech: 'Superstars', world: true, note: 'Schicht 7 A2, Q7b; Stopp unter 33' },
  { key: 'wkStarRich', label: 'Superstars ohne Verein, obwohl einer der vier Reichsten sie bezahlen könnte', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt (Welt)', world: true, note: 'Schicht 7 A2' },
  { key: 'wkStarTop', label: 'Superstars beim Verein mit den meisten, Anteil an allen seiner Welt', unit: '%', lo: 0, hi: 0, free: true, group: 'Kader und Markt (Welt)', world: true, note: 'Schicht 7 A2' },
  { key: 'ksCapUp', label: 'Talente an der Entwicklungsgrenze, Vertrag läuft aus: steigen auf', unit: '%', lo: 60, hi: 999, free: true, group: 'Kader und Markt', only: [3], note: 'O-154, abgelöst durch ktUp und ktSide (E-A2.7), nur zum Vergleich' },
  { key: 'ksCapOther', label: 'Talente an der Entwicklungsgrenze, Vertrag läuft aus: gehen zu einem anderen Drittligisten', unit: '%', lo: 0, hi: 15, free: true, group: 'Kader und Markt', only: [3], note: 'O-154, abgelöst durch ktUp und ktSide (E-A2.7), nur zum Vergleich' },
  { key: 'kmRichLong', label: 'Konto der vier Reichsten vom Umsatz: Änderung über den ganzen Lauf', unit: 'Pkt', lo: -10, hi: 10, group: 'Budget und Geld', mech: 'Ergebnis und Konto', note: 'Mittel der letzten drei Saisons gegen Saison 2 bis 4; soll langfristig ±0 sein; braucht 7 Saisons' },
  { key: 'kmRich20', label: 'Vereine mit Konto über 20 % vom Umsatz, je Saison (ab Saison 3)', unit: '', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'Verteilung des Reichtums, Schicht 7' },
  { key: 'kmRich35', label: 'Vereine mit Konto über 35 % vom Umsatz, je Saison (ab Saison 3)', unit: '', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'Verteilung des Reichtums, Schicht 7' },
  { key: 'kmRich35Max', label: 'Meiste Vereine gleichzeitig mit Konto über 35 % vom Umsatz', unit: '', lo: 0, hi: 2, group: 'Budget und Geld', mech: 'Verteilung des Reichtums', only: [1], extreme: true, note: 'größter Einzelfall des Laufs; Schicht 7, Schwelle Vorschlag' },
  { key: 'kmTopHeld', label: 'Anteil des reichsten Vereins am Geld der Liga (Summe aller Konten im Plus)', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'Verteilung des Reichtums, Schicht 7' },
  { key: 'kmRichYears', label: 'Längste Zeit, die ein Verein am Stück über 50 % vom Umsatz auf dem Konto hat', unit: 'Saisons', lo: 0, hi: 5, group: 'Budget und Geld', mech: 'Verteilung des Reichtums', only: [1], extreme: true, note: 'größter Einzelfall des Laufs; Schicht 7, Schwelle Vorschlag' },
  { key: 'kmBudgetLate', label: 'Schere der Etats (Platz 2–5 gegen die unteren fünf): letzte drei Saisons gegen die drei davor', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'O-155: steigt sie weiter?' },
  { key: 'kmIncomeLate', label: 'Schere der Einnahmen (Platz 2–5 gegen die unteren fünf): letzte drei Saisons gegen die drei davor', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'O-155: steigt sie weiter?' },
  { key: 'kmSalaryLate', label: 'Schere der Gehälter (Platz 2–5 gegen die unteren fünf): letzte drei Saisons gegen die drei davor', unit: '%', lo: 0, hi: 0, free: true, group: 'Budget und Geld', note: 'O-155: steigt sie weiter?' },
  { key: 'ksStage1', label: 'Vereinsmonate in Sparstufe 1 oder höher', unit: '%', lo: 0, hi: 40, group: 'Kader und Markt', byLv: { 1: [0, 25], 2: [0, 35], 3: [0, 40] }, note: 'K33 c' },
  { key: 'ksStage2', label: 'Vereinsmonate in Sparstufe 2 oder höher', unit: '%', lo: 0, hi: 10, free: true, group: 'Kader und Markt', mech: 'Sparstufen', byLv: { 1: [0, 5], 2: [0, 8], 3: [0, 10] }, note: 'nur beobachten (Matthias 29.12.2026)' },
  { key: 'turned', label: 'Heimspiele mit vielen abgewiesenen Fans (ab 5 % der Plätze)', unit: '%', lo: 0, hi: 40, group: 'Zuschauer', mech: 'Zuschauer', byLv: { 1: [0, 40], 2: [0, 33], 3: [0, 20] } },
  { key: 'wPatron', label: 'Mäzen steigt aus, pro Welt (je 10 Saisons)', unit: '', lo: 0.2, hi: 1.5, group: 'Finanzen', mech: 'Sponsoren und Mäzen', world: true },
  { key: 'kmBuild', label: 'Bauausgaben vom Umsatz (Halle und Gelände, mit Kreditraten und Unterhalt des Geländes)', unit: '%', lo: 0.2, hi: 4, group: 'Budget und Geld', mech: 'Bauen', byLv: { 1: [1, 4], 2: [0.5, 3], 3: [0.2, 2] } },
  { key: 'upkeep', label: 'Höchster Unterhalt des Geländes, vom Gehaltsrahmen des Vereins', unit: '%', lo: 0, hi: 15, group: 'Budget und Geld', mech: 'Bauen', only: [1], extreme: true, note: 'größter Einzelfall des Laufs; in Liga 2 und 3 baut niemand' },
  { key: 'wStr', label: 'Weltschnitt der Stärke: letzte minus erste Saison', unit: 'Pkt', lo: -0.3, hi: 0.3, group: 'Liga-Gefüge', mech: 'Stärke-Drift', world: true, note: 'P-08' },
  { key: 'wStrLast5', label: 'Weltschnitt der Stärke: Änderung der letzten fünf Saisons', unit: 'Pkt', lo: -0.1, hi: 0.1, group: 'Liga-Gefüge', mech: 'Stärke-Drift', world: true, note: 'Schicht 7 (Matthias 1.1.2027); braucht 8 Saisons' },
  { key: 'w1112', label: 'Spieler der Stärke 11–12: letzte Saison ÷ Saison 3', unit: '', lo: 0.85, hi: 1.15, group: 'Kader und Markt (Welt)', mech: 'Spielerbestand', world: true, note: 'K4' },
  { key: 'w13', label: 'Spieler der Stärke ab 13: letzte Saison ÷ erste', unit: '', lo: 0.85, hi: 1.15, group: 'Kader und Markt (Welt)', mech: 'Spielerbestand', world: true, note: 'K4; gegen die Startwelt, weil ein früher Einbruch gegen Saison 3 unsichtbar blieb' },
  { key: 'w13Low', label: 'Spieler der Stärke ab 13: schwächste Saison ÷ erste', unit: '', lo: 0.85, hi: 1.15, group: 'Kader und Markt (Welt)', mech: 'Spielerbestand', world: true, note: 'Schicht 7 (S7-L2: 0,73)' },
  { key: 'age', label: 'Ø Alter der Vertragsspieler', unit: '', lo: 26.5, hi: 28.5, group: 'Liga-Gefüge', mech: 'Spielerbestand', note: 'Stichtag 1. September' },
];

/**
 * T-14 Schicht 3: Definitionen der Messfühler im Welt-Lauf (`state.ts`), Entscheidungen Matthias 19.12.2026 (E3.10, E3.9). Nur Messung, keine Spielwerte.
 */
export const ZUSTAND_DEF = {
  /** Kippen: Ruhe im Verein unter KIPP_BELOW an mindestens KIPP_WEEKS Wochen in Folge (R21) */
  KIPP_BELOW: -40, KIPP_WEEKS: 6,
  /** schwere Krise ab dieser Schwere (Punkte unter KIPP_BELOW × Wochen; typisch 25 Wochen, tiefster Wert −80) (O-117) */
  CRISIS_HEAVY: 300,
  /** Zurück: Ruhe über BACK_ABOVE am 1. Spieltag der nächsten Saison (R21); Rauchtest-Maß „binnen RECOVER_WEEKS Wochen“ als Information */
  BACK_ABOVE: -10, RECOVER_WEEKS: 8,
  /** Euphorie: Ruhe über EUPH_ABOVE an mindestens EUPH_WEEKS Wochen in Folge (R23); „hält lange“ ab EUPH_LONG Wochen */
  EUPH_ABOVE: 40, EUPH_WEEKS: 6, EUPH_LONG: 20,
  /** Prüfstufen der Dauer in Spielwochen für Krise und Euphorie, über den Sommer hinweg gezählt (Matthias 22.12.2026) */
  PHASE_STEPS: [10, 20, 30, 40, 60],
  /** Gut gebaut (Messgruppe): Finanzstufe höchstens WELL_STAGE_MAX, mindestens WELL_LEADERS_MIN Leader, höchstens WELL_EGOS_MAX Egoisten/Diven/Intriganten */
  WELL_STAGE_MAX: 1, WELL_LEADERS_MIN: 1, WELL_EGOS_MAX: 2,
  /** Kabinenstimmung: Extrem über ±CABIN_EXTREME (R21) */
  CABIN_EXTREME: 80,
  /** Verteilung von Form und Moral: Anteile über DIST_HI und unter DIST_LO (A8/A9) */
  DIST_HI: 70, DIST_LO: 30,
  /** Schwankung der Punkte je WINDOW Spiele (A20) */
  WINDOW: 10,
  /** Vielspieler: Ø Eiszeit über HEAVY_TOI Minuten bei mindestens MIN_GP Spielen; auch Mindestspiele der Torhüter für die Fangquote (A22, A3) */
  HEAVY_TOI: 25, MIN_GP: 20,
  /** K3.3 Top-Zustand (E3.16): Tagesstärke mindestens TOP_GAP Stärkepunkte über der Nennstärke (≈ halbes „alles top“) */
  TOP_GAP: 0.6,
  /** E3.30: so viele erste Saisons eines Laufs zählen in den Schicht-3-Tabellen nicht (Startwelt schwingt ein); bei kürzeren Läufen zählen alle */
  SKIP_SEASONS: 1,
  /** E3.34–E3.37: Stufen der Tagesstärke über der Nennstärke (Stärkepunkte), Schwellen des Mannschaftsschnitts (Moral, Form, Fitness) und Länge einer Moral-Phase (Team-Spiele ≈ 4 Wochen) */
  TOP_BINS: [0.3, 0.4, 0.5, 0.6, 0.8, 1.0],
  TEAM_MOR_HI: 75, TEAM_FORM_HI: 60, TEAM_FIT_HI: 78, MOR_PHASE_GAMES: 8,
  /** Mittleres Personal (Physio, Athletiktrainer) für das Frische-Ziel der Vielspieler (E3.31), Stufen wie im P-25-Bericht */
  STAFF_MID: [8, 14] as [number, number],
};

/**
 * T-14 Schicht 3, Messung M3a (Spiel-Labor `pnpm simlab spiel spiegel1 --zustand`): Wirkung des Zustands in Stärkepunkten, Mannschaft A gegen ihr
 * neutrales Spiegelbild. Designziele P-22 (`docs/zustand-im-spiel.md`, Budget je Größe ±30 %), A30 (E3.7/E3.13: kein Zug stärker als die Form).
 * Schlüssel = Name der Variante in `scripts/t14/zustand-m3a.json`; ohne Eintrag = Information (Plausibilität, z. B. schwächstes Glied).
 * Fälle zu Moral, Fitness und Form gelten nur für die Feldspieler: der Torhüter bleibt neutral (`goalieState`), seine Wirkung misst `torhueter_*` (P-22 Z3).
 */
export const ZUSTAND_ZIELE: { key: string; label: string; lo: number; hi: number; note: string }[] = [
  { key: 'moral_fitness_top', label: 'Moral und Fitness top (Bereitschaft)', lo: 0.55, hi: 1.01, note: 'P-22 0,52 × 1,5 (E3.40) = 0,78 ± 30 % (schwächstes Glied: nur gemeinsam voll)' },
  { key: 'form_top', label: 'Form top', lo: 0.25, hi: 0.47, note: 'P-22 0,24 × 1,5 (E3.40) = 0,36 ± 30 %' },
  { key: 'chemie_top', label: 'Chemie und Eingespieltheit top', lo: 0.17, hi: 0.31, note: 'P-22 0,24 ± 30 %' },
  { key: 'torhueter_top', label: 'Torhüter top', lo: 0.26, hi: 0.49, note: 'P-22 0,25 × 1,5 (E3.40) = 0,375 ± 30 %' },
  { key: 'volltank_basis', label: 'Ohne Tankverbrauch, Zustand neutral (Bezug der Vollen-Tank-Fälle)', lo: -0.15, hi: 0.15, note: 'E3.17: nur Bezug, sollte ≈ 0 sein' },
  { key: 'fitness_schwach', label: 'Fitness ziemlich platt (52, 20 unter normal)', lo: -0.585, hi: -0.315, note: 'P-22 ≈ 0,45 ± 30 % (L6); Messpunkt 52 statt 62 (E3.33: 62 ist nur etwas schlapp)' },
  { key: 'fitness_schlapp', label: 'Fitness etwas schlapp (62)', lo: -0.33, hi: -0.17, note: 'E3.33: ≈ −0,25, kleine gewollte Wirkung' },
  { key: 'alles_top', label: 'Alles top gegen normal (K3.1 Summe)', lo: 1.33, hi: 2.47, note: 'E3.40: ≈ 1,9 ± 30 % (vorher P-22 E1 1,1–1,4)' },
  { key: 'top_gegen_schwach', label: 'Alles top gegen alles schwach (K3.2)', lo: 2.2, hi: 4.0, note: 'P-22 E1 2,5 + 0,6 aus E3.40 = 3,1 ± 30 %' },
  ...['psycho', 'provokateur', 'opferbereit', 'eiskalt', 'freigeist', 'diva', 'kaempfer', 'nervenbuendel', 'leader'].map((z) => ({ key: `zug_${z}`, label: `Zug ${z}`, lo: -0.24, hi: 0.24, note: 'E3.7: kein Zug stärker als die Form (0,24)' })),
];

/** Zielbereich einer Kennzahl (optional je Ligaebene) – die eine Quelle auch für `scripts/kennzahlen.ts` und `pnpm sim calibrate` */
/** E3.17 (Matthias 20.12.2026): bei vollem Tank wirkt Fitness halb so stark wie Moral (1 : 2); im Spielverlauf darf die Fitness über den Tank übernehmen */
export const VOLLTANK_ZIEL = { lo: 0.35, hi: 0.65, note: 'E3.17: Fitness ÷ Moral bei vollem Tank ≈ 1 : 2 (± 30 %)' };

/** Überwachte Größe mit Ampel (A-138) */
export const watched = (key: string): boolean => !!T.find((t) => t.key === key)?.mech;
/** Wie weit neben dem Band noch gelb ist: ein Viertel der Spanne, mindestens 5 % der Obergrenze */
const nearMiss = (lo: number, hi: number) => Math.max((hi - lo) * 0.25, Math.abs(hi) * 0.05);
export const isFree = (t: Target, lv?: number): boolean => !!t.free || (lv !== undefined && !!t.freeLv?.includes(lv));
export function targetRange(key: string, level?: number): [number, number] {
  const t = T.find((x) => x.key === key);
  if (!t) throw new Error(`Zielwert ${key} gibt es nicht`);
  return (level !== undefined && t.byLv?.[level]) || [t.lo, t.hi];
}

/** Saisons eines Laufs ohne die eingeschwungene Startwelt (E3.30); bei nur einer Saison zählt sie */
const counted = (r: Run): Season[] => r.data.slice(r.data.length > ZUSTAND_DEF.SKIP_SEASONS ? ZUSTAND_DEF.SKIP_SEASONS : 0);
const leagueOf = (s: Season, lv: number) => s.leagues.find((l) => l.lv === lv);
const STREAK_OUT: Record<number, number> = { 1: 17, 2: 22, 3: 22 };
/** Aufsteiger, Absteiger und Neulinge einer Ebene: Vereine der Saison `i` (ab der zweiten) mit ihrer Ebene in der Vorsaison (null = neu) */
const arrivals = (r: Run, lv: number) => r.data.slice(1).flatMap((s, k) => {
  const before = new Map(r.data[k].clubs.map((c) => [c.id, c.lv]));
  return s.clubs.filter((c) => c.lv === lv && before.get(c.id) !== lv).map((c) => ({ c, s, from: before.get(c.id) ?? null }));
});
const seriesOf = (runs: Run[], lv: number, stage: SeriesLg[0]) => runs.flatMap((r) => counted(r).flatMap((s) => leagueOf(s, lv)?.liga?.series ?? [])).filter((x) => x[0] === stage);

/** Punkte je Spiel, die Vereine der Stärke `at` in dieser Staffel holen (Gerade durch die übrigen Vereine); null ohne Streuung oder Messung */
function strengthPoints(cs: Cl[], at: number | null): number | null {
  const xs = cs.filter((c) => c.strength !== null && c.strength !== undefined).map((c) => [c.strength!, c.ppg] as const);
  if (at === null || at === undefined || xs.length < 4) return null;
  const mx = mean(xs.map((x) => x[0])), my = mean(xs.map((x) => x[1])), sxx = xs.reduce((t, x) => t + (x[0] - mx) ** 2, 0);
  return sxx ? my + (xs.reduce((t, x) => t + (x[0] - mx) * (x[1] - my), 0) / sxx) * (at - mx) : null;
}

/** Vereine der Startwelt je Staffel */
const startGroups = (runs: Run[], lv: number): Cl[][] => runs.flatMap((r) => {
  const by = new Map<string, Cl[]>();
  for (const c of r.data[0].clubs) if (c.lv === lv && c.lid) by.set(c.lid, [...(by.get(c.lid) ?? []), c]);
  return [...by.values()];
});
const startGaps = (runs: Run[], lv: number) => startGroups(runs, lv).map((cs) => cs.map((c) => c.strength).filter((x): x is number => typeof x === 'number')).filter((x) => x.length).map((x) => mean(x) - Math.min(...x));
const startFrames = (runs: Run[], lv: number) => startGroups(runs, lv).map((cs) => cs.map((c) => (c as { frame?: number }).frame).filter((x): x is number => !!x)).filter((x) => x.length).map((x) => Math.max(...x) / Math.min(...x));

/** T-14 Schicht 4: Werte der Zielzeilen „Saison und Liga“ einer Ebene (`T`); ohne Messfühler (`liga`) oder zu kurzem Lauf NaN */
function leagueValues(runs: Run[], lv: number): Record<string, number> {
  const ls = runs.flatMap((r) => counted(r).map((s) => leagueOf(s, lv))).filter((l): l is Lg => !!l);
  const pct = (n: number, of: number) => (of ? (100 * n) / of : NaN);
  const sum = (f: (l: Lg) => number) => ls.reduce((t, l) => t + f(l), 0);
  const lg = ls.map((l) => l.liga).filter((x): x is LeagueLg => !!x);
  const gs = lg.flatMap((x) => x.groups);
  // verschiedene Meister: jedes Fenster von zehn aufeinanderfolgenden gezählten Saisons
  const known = seriesOf(runs, lv, 'playoffs').filter((x) => x[4] !== undefined), upset = pct(known.filter((x) => x[4]).length, known.length);
  const under = (stage: SeriesLg[0]) => { const xs = seriesOf(runs, lv, stage); return pct(xs.filter((x) => x[3]).length, xs.length); };
  const promoted = runs.flatMap((r) => arrivals(r, lv)).filter((x) => x.from !== null && x.from > lv);
  const fresh = lv === 3 ? runs.flatMap((r) => arrivals(r, lv)).filter((x) => x.from === null) : [];
  const start = runs.map((r) => ({ last: leagueOf(r.data[0], lv)?.liga?.groups.map((g) => g.last) ?? [] }));
  const lastN = new Map<string, number>();
  for (const x of start) for (const id of x.last) lastN.set(id, (lastN.get(id) ?? 0) + 1);
  const ups = lg.filter((x) => x.champUp !== null);
  const goals = runs.flatMap((r) => counted(r).flatMap((s) => s.clubs.filter((c) => c.lv === lv && c.goalOk !== undefined)));
  const fines = runs.flatMap((r) => counted(r).map((s) => (s as { k18?: { s2?: Record<number, { penalty?: number }> } }).k18?.s2?.[lv]?.penalty)).filter((x): x is number => typeof x === 'number');
  const trust = runs.flatMap((r) => counted(r).flatMap((s) => s.clubs.filter((c) => c.lv === lv && c.trustAfter !== undefined).map((c) => c.trustAfter!)));
  const fav = sum((l) => l.favN ?? 0);
  return {
    top4: pct(sum((l) => l.favW ?? 0), fav), top4Ot: pct(sum((l) => l.favOt ?? 0), fav),
    ppgSpread: mean(gs.map((g) => g.top - g.bottom)),
    lgLast: pct(gs.filter((g) => g.bottom >= 0.7).length, gs.length),
    lgStreak: mean(gs.map((g) => g.streak)), lgStreakOut: pct(gs.filter((g) => g.streak > STREAK_OUT[lv]).length, gs.length),
    lgStartGap: mean(startGaps(runs, lv)), lgStartMax: startGaps(runs, lv).length ? Math.max(...startGaps(runs, lv)) : NaN, lgFrame: mean(startFrames(runs, lv)),
    lgStartLast: runs.length >= 4 && lastN.size ? pct(Math.max(...lastN.values()), runs.length) : NaN,
    lgSeries: under('playoffs'), lgUpset: upset, lgPre: under('prePlayoffs'), lgFirst: pct(lg.filter((x) => x.champFirst).length, lg.length),
    promoSurvive: pct(promoted.filter((x) => x.s.levelAfter[x.c.id] <= lv).length, promoted.length),
    lgPromoGap: mean(promoted.flatMap((x) => { const e = strengthPoints(x.s.clubs.filter((c) => c.lid === x.c.lid && c.id !== x.c.id), x.c.strength); return e === null ? [] : [x.c.ppg - e]; })),
    lgNew: mean(fresh.map((x) => x.c.ppg)),
    lgNoUp: pct(ups.filter((x) => !x.champUp).length, ups.length),
    lgVenueFine: lg.length ? mean(lg.map((x) => x.venueFine)) : NaN, lgYouthFine: mean(fines),
    lgGoal: pct(goals.filter((c) => c.goalOk).length, goals.length), lgTrust: pct(trust.filter((x) => x < 35).length, trust.length),
  };
}

export type Row = (string | number | null)[];
/** Stufe 1 (nur KI): Zielzeilen (bereich, kennzahl, einheit, liga, wert, ziel, ampel, hinweis), Verlauf, Sommer */
export function stufe1(basis: Run[]): { ziele: Row[]; verlauf: Row[]; sommer: Row[] } {
  const val: Record<string, Record<number, number>> = {};
  /** Schicht 5: Fallzahl je Quote, Wert je Welt bei Verlaufszeilen */
  const more = new Map<string, { n?: number; worlds?: number[] }>();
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
    for (const [k, v] of Object.entries({ ...leagueValues(basis, lv), ...clubValues(basis, lv) })) set(k, lv, v);
    for (const [k, f] of Object.entries(STATE_VALUES)) set(k, lv, f(basis, lv));
    for (const f of [moneyMeasures, squadMeasures, talentMeasures, economyMeasures]) {
      const m = f(basis, lv), per = basis.map((r) => f([r], lv).v);
      for (const [k, v] of Object.entries(m.v)) { set(k, lv, v); more.set(`${k}|${lv}`, { n: m.n[k], ...(PER_WORLD.includes(k) ? { worlds: per.map((x) => x[k] ?? NaN) } : {}) }); }
    }
    set('strDrift', lv, mean(basis.map((r) => r.data.at(-1)!.leagues.find((l) => l.lv === lv)!.strengthAvg - r.data[0].leagues.find((l) => l.lv === lv)!.strengthAvg)));
    set('strLast5', lv, mean(basis.map((r) => lastFive(r.data.map((x) => x.leagues.find((l) => l.lv === lv)?.strengthAvg))).filter(Number.isFinite)));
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
    for (const r of basis) r.data.forEach((s, i) => {
      const l = s.leagues.find((x) => x.lv === lv)!;
      verlauf.push([r.seed, i + 1, lv, l.goals / l.games, (100 * l.ge10) / l.games, (100 * l.ot) / l.games, (100 * l.home) / l.games, (100 * l.ga6) / l.games, (100 * l.pulled) / l.games, l.fitAvg, l.strengthAvg, l.strengthTop, l.strengthBottom, l.ppgTop, l.ppgBottom, (100 * (l.income - l.expense)) / l.income, (100 * l.personnel) / l.expense, l.balanceAvg / 1000, l.neg, 100 * l.budgetUse, l.injuries / l.teams]);
    });
  }
  const ampel = (t: Target, lv: number, v: number) => {
    if (Number.isNaN(v)) return 'keine Daten';
    if (!t.mech) return 'Info';
    const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi];
    return judge(v, lo, hi, nearMiss(lo, hi), more.get(`${t.key}|${lv}`));
  };
  const zielText = (t: Target, lv: number) => {
    if (t.key === 'strAvg') return 'Info';
    if (isFree(t, lv)) return 'ohne Ziel';
    const [lo, hi] = t.byLv?.[lv] ?? [t.lo, t.hi], text = hi >= 999 ? `mind. ${lo}` : lo === 0 || lo <= -100 ? `höchstens ${hi}` : `${lo} bis ${hi}`;
    return t.mech ? text : `ohne Ziel (${t.info ? 'DEL' : 'Richtwert'} ${text})`;
  };
  const ziele: (string | number | null)[][] = [['bereich', 'kennzahl', 'einheit', 'liga', 'wert', 'ziel', 'ampel', 'hinweis', 'faelle', 'schlechteste_welt', 'mechanik']];
  for (const [k, x] of Object.entries(worldValues(basis))) { set(k, 0, x.v); if (x.worlds) more.set(`${k}|0`, { worlds: x.worlds }); }
  for (const t of T) for (const lv of t.world ? [0] : LV) {
    if (t.only && !t.only.includes(lv)) continue;
    const v = val[t.key]?.[lv] ?? NaN, x = more.get(`${t.key}|${lv}`);
    ziele.push([t.group, t.label, t.unit, lv ? `Liga ${lv}` : 'alle Ligen', Number.isNaN(v) ? null : v, zielText(t, lv), ampel(t, lv, v), t.note ?? '', x?.n ?? null, x?.worlds && !isFree(t, lv) ? worstWorld(x.worlds, ...(t.byLv?.[lv] ?? [t.lo, t.hi])) : null, t.mech ?? '']);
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
    ['Finanzen', 'Sanierungsfälle pro Sommer (Ø / max.)', '', 'alle Ligen', mean(allS.map((s) => s.restructuring)), 'ohne Ziel (Richtwert höchstens 3)', 'Info', `max. ${Math.max(...allS.map((s) => s.restructuring))}`],
    ['Finanzen', 'Insolvenzen pro Welt (je 10 Saisons)', '', 'alle Ligen', insolvPer10, 'höchstens 1', insolvPer10 <= 1 ? 'grün' : insolvPer10 <= 2 ? 'gelb' : 'rot', `je Welt: ${insolv.join(', ')}`],
    // P-08 Gehaltsmarkt: Gehalt bei vergleichbarer Stärke je Liga (Info) und Weltschnitt der Stärke (Ziel stabil)
    ...[1, 2, 3].map((lv) => { const xs = allS.map((s) => (s.leagues.find((l) => l.lv === lv) as { sal9?: number | null } | undefined)?.sal9).filter((x): x is number => typeof x === 'number'); return ['Markt', 'Ø Gehalt bei Stärke 8,5–9,5 (T€)', '', `Liga ${lv}`, xs.length ? mean(xs) / 1000 : NaN, 'Info', 'Info', xs.length ? `erste ${(xs[0] / 1000).toFixed(0)}, letzte ${(xs.at(-1)! / 1000).toFixed(0)}` : '']; }),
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
    type C = { lv: number; balance: number; income: number; revenue?: number; frozen?: boolean; youthLow?: boolean; patron?: { gone: boolean; early?: boolean; asks: number; grant: number } | null };
    const per10 = (n: number[]) => (mean(n) * 10) / Math.max(1, basis[0]?.data.length ?? 10);
    const forced = basis.map((r) => r.data.reduce((t, s) => t + s.events.filter((e) => e.startsWith('Zwangsabstieg')).length, 0));
    const fz = per10(forced);
    extra.push(
      ['Finanzen', 'Zwangsabstiege pro Welt (je 10 Saisons)', '', 'alle Ligen', fz, 'höchstens 1', fz <= 1 ? 'grün' : fz <= 2 ? 'gelb' : 'rot', `je Welt: ${forced.join(', ')}`],
    );
    // Die KI bittet nur, soweit der Mäzen bleibt (A-125); Läufe davor kennen den Zeitpunkt nicht
    if (basis.some((r) => r.data.some((s) => (s.clubs as C[]).some((c) => c.patron?.early !== undefined)))) {
      const early = basis.map((r) => r.data.reduce((t, s) => t + (s.clubs as C[]).filter((c) => c.patron?.early).length, 0)), n = early.reduce((a, b) => a + b, 0);
      extra.push(['Finanzen', 'Mäzen steigt nach einer Bitte in der Saison aus (Fälle im Lauf)', '', 'alle Ligen', n, 'genau 0', n ? 'rot' : 'grün', `A-125; je Welt: ${early.join(', ')}`]);
    }
    for (const lv of LV) {
      const cl = basis.flatMap((r) => r.data.slice(1).flatMap((s) => (s.clubs as C[]).filter((c) => c.lv === lv)));
      if (!cl.length) continue;
      const share = (f: (c: C) => boolean | undefined) => (100 * cl.filter((c) => f(c)).length) / cl.length;
      const ratio = cl.map((c) => (100 * c.balance) / Math.max(1, c.revenue ?? c.income)).sort((a, b) => a - b);
      const med = ratio[Math.floor(ratio.length / 2)], p10 = ratio[Math.floor(ratio.length * 0.1)];
      const fr = share((c) => c.frozen), yl = share((c) => c.youthLow);
      const pat = cl.filter((c) => c.patron);
      extra.push(
        ['Finanzen', 'Vereine mit Transfersperre in der Saison (Anteil, ab Saison 2)', '%', `Liga ${lv}`, fr, 'ohne Ziel (Richtwert höchstens 10)', 'Info', 'Vorschlag P-06'],
        ['Finanzen', 'Vereine ohne neue Talente (Konto im Minus oder Jugend unter Mindestbetrag)', '%', `Liga ${lv}`, yl, 'ohne Ziel (Richtwert höchstens 10)', 'Info', 'Richtwert P-06'],
        ['Finanzen', 'Kontostand Saisonende in % vom Umsatz (Median)', '%', `Liga ${lv}`, med, 'ohne Ziel (Richtwert 5 bis 20)', 'Info', `unteres Zehntel ${p10?.toFixed(1)} %`],
        ['Finanzen', 'Mäzen: Bitten je Mäzen-Verein und Saison', '', `Liga ${lv}`, pat.length ? mean(pat.map((c) => c.patron!.asks)) : NaN, 'Info', 'Info', pat.length ? `Ø Zuschuss ${Math.round(mean(pat.map((c) => c.patron!.grant)) / 1000)} T€` : ''],
      );
    }
  }
  extra.push(...(squadWorldRows(basis) as typeof extra));
  for (const e of extra) ziele.push(e as (string | number | null)[]);
  for (const row of ziele.slice(1)) if (!row[10] && RULE_ROWS.has(String(row[1])) || row[5] === '0 Verstöße') { while (row.length < 10) row.push(null); row[10] = REGEL; }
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

/**
 * T-14 Schicht 3: Standardbericht über alle Welt-Zeilen der Abdeckungsliste (`docs/t14-daten/abdeckung-schicht3.md`), eine Ergebnistabelle je Kette
 * (Testkonzept „Prüfen und Kalibrieren je Schicht“, Punkt 6). Zählgrößen je Liga und Saison auf 14 Teams, je Team und Saison auf 52 Spiele
 * hochgerechnet (E3.11, wie Schicht 2 E-B5). Varianten (`zustand-0`, `p12-aus`, `ki-ohne-steuerung`) als Vergleich gegen die Basis.
 * Läufe ohne `state` (alter Zwischenspeicher) liefern keinen Bericht.
 */
type ZVal = number | string;
type ZRow = { id: string; label: string; unit: string; /** überwachte Größe: Ziel und Ampel aus `T` */ key?: string; /** Richtwert ohne Ampel */ soll?: (lv: number) => [number, number] | null; plaus?: string; val: (runs: Run[], lv: number) => ZVal };
const ZK = ZUSTAND_DEF;
/** Ligen einer Ebene mit Zustandsdaten; die ersten `ZK.SKIP_SEASONS` Saisons eines Laufs zählen nicht (Einschwingen der Startwelt, E3.30) */
function stLeagues(runs: Run[], lv: number): (Lg & { state: StateLg })[] {
  return runs.flatMap((r) => r.data.slice(r.data.length > ZK.SKIP_SEASONS ? ZK.SKIP_SEASONS : 0).map((s) => s.leagues.find((l) => l.lv === lv))).filter((l): l is Lg & { state: StateLg } => !!l?.state);
}
const perTeams = (l: Lg) => 14 / Math.max(1, l.teams);
const pct0 = (a: number, b: number) => (b ? (100 * a) / b : NaN);
const sumS = (ls: (Lg & { state: StateLg })[], f: (s: StateLg, l: Lg) => number) => ls.reduce((t, l) => t + f(l.state, l), 0);
/** Zielzeilen je Stand nur einmal rechnen: Die Berichte fragen sie für jede Zelle ab (S7-L1: über eine Stunde statt Sekunden) */
const goalCache = new WeakMap<Run[], Row[]>();
function goalRows(runs: Run[]): Row[] {
  let rows = goalCache.get(runs);
  if (!rows) goalCache.set(runs, (rows = stufe1(runs).ziele));
  return rows;
}
/** Wert einer Zeile aus `T` (Standard-Zielzeilen) */
function tVal(runs: Run[], key: string, lv: number): number {
  const t = T.find((x) => x.key === key)!;
  const row = goalRows(runs).find((r) => r[1] === t.label && r[3] === `Liga ${lv}`);
  return typeof row?.[4] === 'number' ? row[4] : NaN;
}
const tSoll = (key: string) => (lv: number): [number, number] => targetRange(key, lv);
/** Werte der überwachten Zustandsgrößen je Ligaebene (Schlüssel wie in `T`); dieselbe Rechnung für Zielzeilen und Schicht-3-Tabellen */
const STATE_VALUES = {
  zTemps: (r: Run[], lv: number) => mean(stLeagues(r, lv).map((l) => (l.state.temps.withTemp / Math.max(1, l.state.temps.teamGames)) * 52)),
  zKipp: (r: Run[], lv: number) => mean(stLeagues(r, lv).map((l) => new Set(l.state.calm.kipp.map(([c]) => c)).size * perTeams(l))),
  zKipp60: (r: Run[], lv: number) => shareLasting(calmPhases(r, lv, 'kipp'), 60),
  zHigh: (r: Run[], lv: number) => mean(stLeagues(r, lv).map((l) => l.state.team.runs.filter((x) => x >= ZK.MOR_PHASE_GAMES).length * perTeams(l))),
  zTop: (r: Run[], lv: number) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.top.gapTop), sumS(ls, (s) => s.top.teamGames)); },
  zDriftMor: (r: Run[], lv: number) => driftOf(r, lv, (s) => s.start.morale / s.start.n),
  zDriftForm: (r: Run[], lv: number) => driftOf(r, lv, (s) => s.start.form / s.start.n),
  zFoes: (r: Run[], lv: number) => { const ls = stLeagues(r, lv), n = sumS(ls, (s) => s.rel.clubs); return n ? sumS(ls, (s) => s.rel.enemies) / n : NaN; },
  zCamps: (r: Run[], lv: number) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.rel.campClubs), sumS(ls, (s) => s.rel.clubs)); },
  zCoach: (r: Run[], lv: number) => measPer(r, lv, (m) => m.coach.length),
};
/** Abstand der Stärke einer Ligaebene zur nächsten: letzte minus erste Saison */
const gapChange = (runs: Run[], lv: number): number => mean(runs.map((r) => { const at = (s: Season) => (leagueOf(s, lv)?.strengthAvg ?? NaN) - (leagueOf(s, lv + 1)?.strengthAvg ?? NaN); return r.data.length > 1 ? at(r.data.at(-1)!) - at(r.data[0]) : NaN; }).filter(Number.isFinite));
/** Änderung über die letzten fünf Saisons; NaN unter acht Saisons, weil sonst die Anlaufzeit mitzählt */
const lastFive = (xs: (number | undefined)[]): number => (xs.length < 8 ? NaN : (xs.at(-1) ?? NaN) - (xs.at(-6) ?? NaN));
/** Werte der überwachten Größen für die ganze Welt */
function worldValues(runs: Run[]): Record<string, { v: number; worlds?: number[] }> {
  const all = runs.flatMap((r) => r.data), crisis = crisisAfter(runs), per10 = (r: Run, n: number) => (n * 10) / Math.max(1, r.data.length);
  const stock = (k: string) => { const worlds = runs.map((r) => stockChange(r, 'bands', k)).filter(Number.isFinite); return { v: mean(worlds), worlds }; };
  // Spitzenspieler gegen die Startwelt: letzte bzw. schwächste Saison ÷ erste
  const strong = (pick: (xs: number[]) => number) => { const worlds = runs.flatMap((r) => { const xs = r.data.map((s) => s.squads?.world.bands['ab 13'] ?? 0); return r.data.length > 2 && xs[0] > 0 ? [pick(xs) / xs[0]] : []; }); return { v: mean(worlds), worlds }; };
  const paused = runs.flatMap((r) => counted(r).flatMap((s) => s.squads?.world.paused ?? [])), pay = all.flatMap((s) => s.coachPayMax ?? []);
  const patrons = runs.filter((r) => r.data.some((s) => s.clubs.some((c) => (c as { patron?: object | null }).patron !== undefined)));
  return {
    zAfter: { v: pct0(crisis.ok, crisis.n) },
    zEuph60: { v: shareLasting(LV.flatMap((lv) => calmPhases(runs, lv, 'euph')), 60) },
    wDrift: { v: groupDrift(runs), worlds: runs.map((r) => groupDrift([r])) },
    wPaused: { v: mean(paused) },
    wCoachPay: { v: pay.length ? Math.max(...pay) / 1000 : NaN },
    wPatron: { v: mean(patrons.map((r) => per10(r, r.data.reduce((t, s) => t + (s.clubs as { patron?: { gone: boolean } | null }[]).filter((c) => c.patron?.gone).length, 0)))) },
    wStr: { v: mean(runs.map((r) => { const ws = r.data.map((s) => (s.leagues[0] as { worldStr?: number }).worldStr).filter((x): x is number => typeof x === 'number'); return ws.length ? ws.at(-1)! - ws[0] : NaN; })) },
    wGap12: { v: gapChange(runs, 1) }, wGap23: { v: gapChange(runs, 2) },
    wStrLast5: { v: mean(runs.map((r) => lastFive(r.data.map((x) => (x.leagues[0] as { worldStr?: number }).worldStr))).filter(Number.isFinite)) },
    w1112: stock('11–12'), w13: strong((xs) => xs.at(-1)!), w13Low: strong((xs) => Math.min(...xs)),
    ...Object.fromEntries(Object.entries(talentWorld(runs)).map(([k, v]) => [k, { v, worlds: runs.map((r) => talentWorld([r])[k]) }])),
  };
}
/** Nachwuchs, Alter, Zuschauer und Gelände je Ligaebene; Läufe ohne den Messfühler liefern NaN */
function clubValues(runs: Run[], lv: number): Record<string, number> {
  type K = { start: { leagues: Record<number, { own18: number; clubs: number }> }; games: Record<number, { contract: number; up: number; temp: number; empty: number }> };
  const k18 = runs.flatMap((r) => r.data.map((s) => (s as { k18?: K }).k18)).filter((x): x is K => !!x);
  const starts = k18.map((x) => x.start.leagues[lv]).filter(Boolean), games = k18.map((x) => x.games[lv]).filter(Boolean), add = <X,>(xs: X[], f: (x: X) => number) => xs.reduce((t, x) => t + f(x), 0);
  const ls = runs.flatMap((r) => counted(r).map((s) => leagueOf(s, lv))).filter((l): l is Lg => !!l), turned = ls.map((l) => l.turned).filter((x) => !!x), up = ls.map((l) => l.grounds?.upkeepShare).filter((x) => x !== undefined);
  return {
    yOwn: starts.length ? add(starts, (x) => x.own18) / add(starts, (x) => x.clubs) : NaN,
    yGaps: pct0(100 * add(games, (x) => x.temp + x.empty), 100 * add(games, (x) => x.contract + x.up + x.temp + x.empty)),
    turned: pct0(add(turned, (x) => x![1]), add(turned, (x) => x![0])),
    upkeep: up.length ? 100 * Math.max(...up) : NaN,
    age: mean(runs.flatMap((r) => r.data.map((s) => leagueOf(s, lv)?.ageAvg)).filter((x): x is number => x !== undefined)),
  };
}
/** Kipper einer Saison, die zum 1. Spieltag der nächsten Saison wieder über der Zurück-Schwelle liegen: [gekippt, zurück] */
function recovery(runs: Run[], lv: number): [number, number] {
  let n = 0, back = 0;
  for (const r of runs) r.data.forEach((s, i) => {
    const next = r.data[i + 1];
    const st = s.leagues.find((l) => l.lv === lv)?.state;
    if (!st || !next) return;
    for (const id of new Set(st.calm.kipp.map(([c]) => c))) {
      const v = next.leagues.map((l) => l.state?.calm.start[id]).find((x) => typeof x === 'number');
      if (typeof v !== 'number') continue;
      n++; if (v > ZK.BACK_ABOVE) back++;
    }
  });
  return [n, back];
}
/** Kipper der gezählten Saisons, die in der nächsten Saison erneut kippen (E3.56): [gekippt, davon wieder]; ohne Saison danach nicht gezählt */
function kippAgain(runs: Run[], lv: number): [number, number] {
  let n = 0, again = 0;
  for (const r of runs) r.data.forEach((s, i) => {
    const next = r.data[i + 1], st = s.leagues.find((l) => l.lv === lv)?.state;
    if (i < ZK.SKIP_SEASONS || !st || !next) return;
    const played = new Set(next.leagues.flatMap((l) => l.state?.calm.clubs ?? [])), kipp = new Set(next.leagues.flatMap((l) => l.state?.calm.kipp.map(([c]) => c) ?? []));
    for (const id of new Set(st.calm.kipp.map(([c]) => c))) if (played.has(id)) { n++; if (kipp.has(id)) again++; }
  });
  return [n, again];
}
/** Schwere einer Saison: Punkte unter der Krisenschwelle, über alle Spielwochen summiert (10 Punkte darunter über 10 Wochen = 100) */
const crisisLoad = (weeks: number[]) => weeks.reduce((t, v) => t + Math.max(0, ZK.KIPP_BELOW - v), 0);
/**
 * Krisen mit Folgesaison (O-117), alle Ligen oder die Ebene `only` der Krisensaison: n Fälle, `ok` danach keine neue oder höchstens halb so schwere,
 * `heavy` schwere, `again` davon danach wieder schwer; `gone` = nach der Krise in die Regionalliga abgestiegen (keine Folgesaison, nicht in n), `goneHeavy` davon schwer
 */
export function crisisAfter(runs: Run[], only?: number) {
  const x = { n: 0, ok: 0, heavy: 0, again: 0, gone: 0, goneHeavy: 0 };
  for (const r of runs) r.data.forEach((s, i) => {
    const next = r.data[i + 1];
    if (i < ZK.SKIP_SEASONS || !next) return;
    const kipp = new Set(next.leagues.flatMap((l) => l.state?.calm.kipp.map(([c]) => c) ?? []));
    const weeks = new Map(next.leagues.flatMap((l) => Object.entries(l.state?.calm.weeks ?? {})));
    for (const l of s.leagues) if (only === undefined || l.lv === only) for (const id of new Set(l.state?.calm.kipp.map(([c]) => c) ?? [])) {
      const a = crisisLoad(l.state!.calm.weeks?.[id] ?? []), w = weeks.get(id), heavy = a >= ZK.CRISIS_HEAVY;
      if (!w) { x.gone++; if (heavy) x.goneHeavy++; continue; }
      const b = crisisLoad(w);
      x.n++; if (!kipp.has(id) || b <= a / 2) x.ok++;
      if (heavy) { x.heavy++; if (b >= ZK.CRISIS_HEAVY) x.again++; }
    }
  });
  return x;
}
/** Trainerwechsel im Sommer einer Ligaebene (O-117); `seasons` = gezählte Saisons aller Welten */
function coachSummers(runs: Run[], lv: number) {
  const data = runs.flatMap((r) => r.data.slice(ZK.SKIP_SEASONS));
  return { seasons: data.length, xs: data.flatMap((s) => s.squads?.clubs ?? []).flatMap((c) => (c.lv === lv && c.coachSummer ? [c.coachSummer] : [])) };
}
const kEuro = (n: number) => `${Math.round(n / 1000)} T€`;
/** Anteil der Vereins-Saisons mit Krise bei gut gebauten Vereinen geteilt durch den Anteil bei den anderen, über alle Ligen (E3.61) */
function wellRisk(runs: Run[]): number {
  const n = [0, 0], k = [0, 0];
  for (const lv of LV) for (const l of stLeagues(runs, lv)) {
    const kipp = new Set(l.state.calm.kipp.map(([c]) => c)), well = new Set(l.state.calm.well);
    for (const id of l.state.calm.clubs) { const g = well.has(id) ? 0 : 1; n[g]++; if (kipp.has(id)) k[g]++; }
  }
  return n[0] && n[1] && k[1] ? k[0] / n[0] / (k[1] / n[1]) : NaN;
}
type LeadS = NonNullable<StateLg['lead']>;
/** Umfeld je Vereinswoche (Fans, Vorstand): Mittel über alle Vereinswochen */
const leadSum = (r: Run[], lv: number, f: (x: LeadS) => number) => stLeagues(r, lv).reduce((t, l) => t + (l.state.lead ? f(l.state.lead) : 0), 0);
const leadPer = (r: Run[], lv: number, f: (x: LeadS) => number) => { const n = leadSum(r, lv, (x) => x.n); return n ? leadSum(r, lv, f) / n : NaN; };
type MeasS = NonNullable<StateLg['measures']>;
/** Zähler der KI-Maßnahmen je Liga und Saison, auf 14 Vereine gerechnet */
const measPer = (r: Run[], lv: number, f: (m: MeasS) => number) => mean(stLeagues(r, lv).filter((l) => l.state.measures).map((l) => f(l.state.measures!) * perTeams(l)));
/** Vertrauen des Vorstands in der letzten Spielwoche je Vereins-Saison (Stellvertreter für das Ultimatum nach der Saisonbilanz) */
const trustAtEnd = (r: Run[], lv: number) => stLeagues(r, lv).flatMap((l) => Object.values(l.state.measures?.log ?? {}).map((x) => x.w.at(-1)?.[2]).filter((x): x is number => typeof x === 'number'));
/** Krisen- bzw. Euphorie-Phasen über Saisongrenzen, ohne die ersten SKIP_SEASONS Saisons; Ebene zu Beginn der Phase */
function calmPhases(runs: Run[], lv: number, kind: 'kipp' | 'euph'): LongPhase[] {
  const inside = kind === 'kipp' ? (v: number) => v < ZK.KIPP_BELOW : (v: number) => v > ZK.EUPH_ABOVE;
  return runs.flatMap((r) => {
    const seasons = r.data.slice(r.data.length > ZK.SKIP_SEASONS ? ZK.SKIP_SEASONS : 0).map((s) => new Map(s.leagues.flatMap((l) => Object.entries(l.state?.calm.weeks ?? {}).map(([id, calm]) => [id, { lv: l.lv, calm }] as const))));
    return longPhases(seasons, inside, kind === 'kipp' ? ZK.KIPP_WEEKS : ZK.EUPH_WEEKS).filter((p) => p.lv === lv);
  });
}
/** Playoff-Serien aus den Spielen (A39): Anteil der Serien, die das nominell schwächere Team mit besserem Zustand gewinnt */
function underdogSeries(ls: (Lg & { state: StateLg })[]): [number, number] {
  let n = 0, won = 0;
  for (const l of ls) {
    const series = new Map<string, { a: string; b: string; wa: number; wb: number; nom: [number, number]; state: [number, number]; g: number }>();
    for (const [h, a, nh, na, dh, da, hw] of l.state.po) {
      if (!hw) continue;
      const [x, y] = [h, a].sort();
      const k = `${x}|${y}`;
      const s = series.get(k) ?? { a: x, b: y, wa: 0, wb: 0, nom: [0, 0], state: [0, 0], g: 0 };
      const hx = h === x;
      s.g++; s.nom[0] += hx ? nh : na; s.nom[1] += hx ? na : nh; s.state[0] += hx ? dh - nh : da - na; s.state[1] += hx ? da - na : dh - nh;
      if ((hw > 0) === hx) s.wa++; else s.wb++;
      series.set(k, s);
    }
    for (const s of series.values()) {
      if (s.nom[0] === s.nom[1]) continue;
      const under = s.nom[0] < s.nom[1] ? 0 : 1;
      if (s.state[under] <= s.state[1 - under]) continue;
      n++; if ((under === 0 ? s.wa : s.wb) > (under === 0 ? s.wb : s.wa)) won++;
    }
  }
  return [n, won];
}
const famAt = (ls: (Lg & { state: StateLg })[], i: number) => mean(ls.map((l) => l.state.famPath[i]).filter((x) => !Number.isNaN(x)));
/** Letzte minus erste gezählte Saison (ohne die Startwelt, E3.30) */
const driftOf = (runs: Run[], lv: number, f: (s: StateLg) => number) => mean(runs.map((r) => {
  const xs = r.data.slice(r.data.length > ZK.SKIP_SEASONS ? ZK.SKIP_SEASONS : 0).map((s) => s.leagues.find((l) => l.lv === lv)?.state).filter((x): x is StateLg => !!x && x.start.n > 0);
  return xs.length >= 2 ? f(xs.at(-1)!) - f(xs[0]) : NaN;
}).filter((x) => !Number.isNaN(x)));

export const ZUSTAND_KETTEN: { kette: string; rows: ZRow[] }[] = [
  { kette: 'Größe', rows: [
    { id: 'A1–A4, A30', label: 'Wirkung je Größe und je Zug in Stärkepunkten', unit: '', plaus: 'Spiel-Labor M3a (`simlab spiel spiegel1 --zustand`), Bericht zustand.json', val: () => 'M3a' },
    { id: 'A7', label: 'Siegchance bei +1 Stärkepunkt in der Welt (minus Labor neutral = Abstand, Ziel −1 bis +2, E3.14)', unit: '%', plaus: 'Abstand mit dem Labor-Wert aus M3a ausrechnen', val: (r, lv) => tVal(r, 'p1', lv) },
    { id: 'A7/A28', label: 'Tagesstärke minus Nennstärke je Team-Spiel (Ø)', unit: 'Pkt', plaus: 'Information', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.gap[0]); return n ? sumS(ls, (s) => s.gap[1]) / n : NaN; } },
    { id: 'A26', label: 'Würfeltabelle gegen Engine', unit: '', plaus: 'M3f (`simlab eichen`, gepaart)', val: () => 'M3f' },
    { id: 'A35', label: 'Vereine je Rasterstufe der Trainerschätzung (0,5 / 0,3 / 0,2 / 0,1)', unit: '%', plaus: 'Raster wie P-22 E7; Verteilung ohne Ziel', val: (r, lv) => {
      const ls = stLeagues(r, lv); const g: Record<string, number> = {};
      for (const l of ls) for (const [k, v] of Object.entries(l.state.grid)) g[k] = (g[k] ?? 0) + v;
      const tot = Object.values(g).reduce((t, x) => t + x, 0);
      return tot ? ['0.5', '0.3', '0.2', '0.1'].map((k) => `${Math.round(pct0(g[k] ?? 0, tot))}`).join(' / ') : NaN;
    } },
  ] },
  { kette: 'Kopplung Erfolg ↔ Zustand', rows: [
    { id: 'A8', label: 'Form der Aufgestellten: über 70 / unter 30', unit: '%', plaus: 'ohne Ziel (E3.6)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.dist.n); return n ? `${pct0(sumS(ls, (s) => s.dist.formHi), n).toFixed(1)} / ${pct0(sumS(ls, (s) => s.dist.formLo), n).toFixed(1)}` : NaN; } },
    { id: 'A8', label: 'Form der Aufgestellten: Ø (Streuung)', unit: '', plaus: 'ohne Ziel (E3.6)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.dist.n); if (!n) return NaN; const m = sumS(ls, (s) => s.dist.form) / n; return `${m.toFixed(1)} (${Math.sqrt(Math.max(0, sumS(ls, (s) => s.dist.formSq) / n - m * m)).toFixed(1)})`; } },
    { id: 'A9', label: 'Moral der Aufgestellten: über 70 / unter 30', unit: '%', plaus: 'ohne Ziel (E3.6)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.dist.n); return n ? `${pct0(sumS(ls, (s) => s.dist.morHi), n).toFixed(1)} / ${pct0(sumS(ls, (s) => s.dist.morLo), n).toFixed(1)}` : NaN; } },
    { id: 'A9', label: 'Moral der Aufgestellten: Ø (Streuung)', unit: '', plaus: 'ohne Ziel (E3.6)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.dist.n); if (!n) return NaN; const m = sumS(ls, (s) => s.dist.mor) / n; return `${m.toFixed(1)} (${Math.sqrt(Math.max(0, sumS(ls, (s) => s.dist.morSq) / n - m * m)).toFixed(1)})`; } },
    { id: 'A9 (K3.3)', label: `Team-Spieltage mit Top-Zustand (Tagesstärke ≥ Nennstärke + ${ZK.TOP_GAP}, E3.16)`, unit: '%', key: 'zTop', val: STATE_VALUES.zTop },
    { id: 'A9 (E3.34–37)', label: `Team-Spieltage mit Tagesstärke über Nennstärke ≥ ${ZK.TOP_BINS.join(' / ')}`, unit: '%', plaus: 'Information (Ziel nach dem Punkt „Wirkung“)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? ZK.TOP_BINS.map((_, i) => pct0(sumS(ls, (s) => s.team.bins[i]), n).toFixed(1)).join(' / ') : NaN; } },
    { id: 'A9 (E3.34–37)', label: 'Mannschaftsschnitt der Aufgestellten: Moral / Form / Fitness (Ø)', unit: '', plaus: 'Information', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? `${(sumS(ls, (s) => s.team.mor) / n).toFixed(1)} / ${(sumS(ls, (s) => s.team.form) / n).toFixed(1)} / ${(sumS(ls, (s) => s.team.fit) / n).toFixed(1)}` : NaN; } },
    { id: 'A9 (E3.34–37)', label: `Team-Spieltage mit Mannschaftsschnitt Moral ≥ ${ZK.TEAM_MOR_HI} / Form ≥ ${ZK.TEAM_FORM_HI} / Fitness ≥ ${ZK.TEAM_FIT_HI}`, unit: '%', plaus: 'Information', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? `${pct0(sumS(ls, (s) => s.team.morHi), n).toFixed(1)} / ${pct0(sumS(ls, (s) => s.team.formHi), n).toFixed(1)} / ${pct0(sumS(ls, (s) => s.team.fitHi), n).toFixed(1)}` : NaN; } },
    { id: 'A9 (E3.38)', label: 'Tempo der Aufgestellten (Ø Schnelligkeit 1–20) je gezählter Saison – Drift des Anspruchs', unit: '', plaus: 'Information: stabil ±0,3 (E3.39)', val: (r, lv) => { const by: number[][] = []; for (const run of r) run.data.forEach((s, i) => { const l = s.leagues.find((x) => x.lv === lv) as (Lg & { state?: StateLg }) | undefined; const t = l?.state?.team; if (t?.n && t.tempo !== undefined) (by[i] ??= []).push(t.tempo / t.n); }); const xs = by.map((v, i) => (i < ZK.SKIP_SEASONS || !v?.length ? null : mean(v))).filter((x): x is number => x !== null); return xs.length ? xs.map((x) => x.toFixed(2)).join(' / ') : NaN; } },
    { id: 'A9 (E3.35)', label: 'Moral-Mitte je Verein zum Saisonende (Ø Feldspieler): min / p10 / Ø / p90 / max', unit: '', plaus: 'Ziel E3.35 schlecht 40–45 / Ø 60 / sehr gut 75–80 (Information)', val: (r, lv) => { const xs = stLeagues(r, lv).flatMap((l) => l.state.mitte ?? []).sort((a, b) => a - b); if (!xs.length) return NaN; const q = (f: number) => xs[Math.min(xs.length - 1, Math.round(f * (xs.length - 1)))]; return [xs[0], q(0.1), mean(xs), q(0.9), xs[xs.length - 1]].map((x) => x.toFixed(1)).join(' / '); } },
    { id: 'A9 (E3.41)', label: 'Heimkabine je Verein zum Saisonende: Stufe 0 / 1 / 2 / 3 (Anteil)', unit: '%', plaus: 'Information (KI baut die Heimkabine zuerst)', val: (r, lv) => { const xs = stLeagues(r, lv).flatMap((l) => l.state.locker ?? []); return xs.length ? [0, 1, 2, 3].map((st) => pct0(xs.filter((x) => x === st).length, xs.length).toFixed(0)).join(' / ') : NaN; } },
    { id: 'A9 (E3.34)', label: `Vereine je Liga und Saison mit Moral-Phase ≥ ${ZK.TEAM_MOR_HI} über ≥ ${ZK.MOR_PHASE_GAMES} Team-Spiele (14 Teams)`, unit: '', key: 'zHigh', val: STATE_VALUES.zHigh },
    { id: 'A12 (K3.8)', label: 'Kippende Vereine je Liga und Saison (14 Teams)', unit: '', key: 'zKipp', val: STATE_VALUES.zKipp },
    { id: 'A12 (E3.61)', label: 'Krisenrisiko gut gebauter Vereine gegen die anderen, alle Ligen zusammen (1 = kein Schutz)', unit: '', soll: () => [0, 0.55], plaus: '„höchstens etwa halb so oft“; je Liga zu wenige Fälle, deshalb in allen Spalten derselbe Wert', val: (r) => wellRisk(r) },
    { id: 'A12 (K3.8)', label: 'Gut gebaute unter den Kippern', unit: '%', plaus: 'Information; Ziel ersetzt durch das Krisenrisiko (E3.61)', val: (r, lv) => { const ls = stLeagues(r, lv); let n = 0, w = 0; for (const l of ls) for (const id of new Set(l.state.calm.kipp.map(([c]) => c))) { n++; if (l.state.calm.well.includes(id)) w++; } return pct0(w, n); } },
    { id: 'A12', label: 'Anteil „gut gebaut“ an allen Vereinen', unit: '%', plaus: 'Information; unter ≈ 20 % ist „< 10 % der Kipper“ kaum aussagekräftig (E3.10)', val: (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.calm.well.length), sumS(ls, (s) => s.calm.clubs.length)); } },
    { id: 'A12 (K3.8)', label: 'Gekippte Vereine zum 1. Spieltag der nächsten Saison zurück (Ruhe > −10)', unit: '%', plaus: 'Information; Ziel ersetzt durch „keine neue Krise“ (E3.56)', val: (r, lv) => { const [n, b] = recovery(r, lv); return pct0(b, n); } },
    { id: 'A12 (E3.56)', label: 'Gekippte Vereine ohne neue Krise in der Folgesaison', unit: '%', plaus: 'Information; Ziel ersetzt durch „keine neue oder höchstens halb so schwere Krise“ (O-117, Matthias 27.12.2026)', val: (r, lv) => { const [n, k] = kippAgain(r, lv); return pct0(n - k, n); } },
    { id: 'A12 (O-117)', label: 'Gekippte Vereine, alle Ligen zusammen: danach keine neue oder höchstens halb so schwere Krise', unit: '%', key: 'zAfter', plaus: 'Schwere = Punkte unter −40 × Wochen; ohne die Änderungen aus O-117: S5-L5 72,7 %, S5-L6 63,3 %, zusammen 68 % (244 von 360, je 12 Saisons). Etwa 61 bis 75 % = Wirkung nicht nachweisbar', val: (r) => { const x = crisisAfter(r); return pct0(x.ok, x.n); } },
    { id: 'A12 (O-117)', label: 'dasselbe je Liga der Krisensaison, mit Fallzahl', unit: '', plaus: 'Information; S5-L5 80 / 79 / 68 %, S5-L6 58 / 69 / 62 %', val: (r, lv) => { const x = crisisAfter(r, lv); return x.n ? `${x.ok} von ${x.n} (${Math.round((100 * x.ok) / x.n)} %)` : NaN; } },
    { id: 'A12 (O-117)', label: 'Gekippte Vereine, die danach in die Regionalliga absteigen und oben fehlen', unit: '', plaus: 'Information; Liga 3 in S5-L5 35 von 134 (20 schwer), in S5-L6 42 von 132 (19 schwer)', val: (r, lv) => { const x = crisisAfter(r, lv); return x.n + x.gone ? `${x.gone} von ${x.n + x.gone} (${x.goneHeavy} schwer)` : NaN; } },
    { id: 'A12 (O-117)', label: 'Schwere Krisen, alle Ligen zusammen: im Jahr danach wieder schwer', unit: '%', plaus: 'schwer ab 300; S5-L5 29 %, S5-L6 45 % (58 und 60 Fälle, grob)', val: (r) => { const x = crisisAfter(r); return pct0(x.again, x.heavy); } },
    { id: 'A12', label: 'Einbrüche unter −40, binnen 8 Wochen über −10 (Rauchtest-Maß)', unit: '%', plaus: 'Information', val: (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.calm.recover8), sumS(ls, (s) => s.calm.kippPhases)); } },
    { id: 'A13 (K3.9)', label: 'Euphorie-Phasen je Liga und Saison (14 Teams)', unit: '', soll: () => [1, 999], val: (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.calm.euph.length * perTeams(l))) },
    { id: 'A13 (K3.9)', label: `Euphorie-Phasen mit mindestens ${ZK.EUPH_LONG} Wochen (je Saison gezählt)`, unit: '%', plaus: 'Information; Ziel ersetzt durch 40/60 Spielwochen (Matthias 22.12.2026)', val: (r, lv) => { const xs = stLeagues(r, lv).flatMap((l) => l.state.calm.euph.map(([, n]) => n)); return pct0(xs.filter((n) => n >= ZK.EUPH_LONG).length, xs.length); } },
    { id: 'A12', label: `Krisen-Phasen ≥ ${ZK.PHASE_STEPS.join(' / ')} Spielwochen (über den Sommer gezählt)`, unit: '%', plaus: 'Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026)', val: (r, lv) => { const ps = calmPhases(r, lv, 'kipp'); return ps.length ? ZK.PHASE_STEPS.map((n) => shareLasting(ps, n).toFixed(0)).join(' / ') : NaN; } },
    { id: 'A12', label: 'Krisen-Phasen: Zahl / davon beendet / längste (Spielwochen)', unit: '', plaus: 'Information; nicht beendet = am Ende der Messung noch offen', val: (r, lv) => { const ps = calmPhases(r, lv, 'kipp'); return ps.length ? `${ps.length} / ${ps.filter((p) => p.ended).length} / ${Math.max(...ps.map((p) => p.weeks))}` : NaN; } },
    { id: 'A13', label: `Euphorie-Phasen ≥ ${ZK.PHASE_STEPS.join(' / ')} Spielwochen (über den Sommer gezählt)`, unit: '%', plaus: 'Prüfstufen: lange Phasen erlaubt, müssen aber enden (Matthias 22.12.2026)', val: (r, lv) => { const ps = calmPhases(r, lv, 'euph'); return ps.length ? ZK.PHASE_STEPS.map((n) => shareLasting(ps, n).toFixed(0)).join(' / ') : NaN; } },
    { id: 'A13', label: 'Euphorie-Phasen: Zahl / davon beendet / längste (Spielwochen)', unit: '', plaus: 'Information; nicht beendet = am Ende der Messung noch offen', val: (r, lv) => { const ps = calmPhases(r, lv, 'euph'); return ps.length ? `${ps.length} / ${ps.filter((p) => p.ended).length} / ${Math.max(...ps.map((p) => p.weeks))}` : NaN; } },
    { id: 'A12', label: 'Krisen-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt)', unit: '%', soll: () => [0, 10], val: (r, lv) => shareLasting(calmPhases(r, lv, 'kipp'), 40) },
    { id: 'A12', label: 'Krisen-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt)', unit: '%', key: 'zKipp60', val: STATE_VALUES.zKipp60 },
    { id: 'A13', label: 'Euphorie-Phasen mit mindestens 40 Spielwochen (über den Sommer gezählt)', unit: '%', soll: () => [0, 10], val: (r, lv) => shareLasting(calmPhases(r, lv, 'euph'), 40) },
    { id: 'A13', label: 'Euphorie-Phasen mit mindestens 60 Spielwochen (über den Sommer gezählt)', unit: '%', soll: () => [0, 5], val: (r, lv) => shareLasting(calmPhases(r, lv, 'euph'), 60) },
    { id: 'A20', label: 'Längste Sieges- / Niederlagenserie je Liga und Saison (Ø)', unit: '', plaus: 'ohne Ziel (E3.3)', val: (r, lv) => { const ls = stLeagues(r, lv); return ls.length ? `${mean(ls.map((l) => l.state.series.maxWin)).toFixed(1)} / ${mean(ls.map((l) => l.state.series.maxLoss)).toFixed(1)}` : NaN; } },
    { id: 'A20', label: 'Schwankung der Punkte je 10 Spiele gegen unabhängige Spiele (1 = Zufall)', unit: '', plaus: 'ohne Ziel (E3.3)', val: (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.series.varRatio).filter((x) => !Number.isNaN(x))) },
    { id: 'A31', label: 'Ø Moral zum Saisonstart', unit: '', soll: () => [45, 55], val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.start.n); return n ? sumS(ls, (s) => s.start.morale) / n : NaN; } },
    { id: 'A31', label: 'Ø Form zum Saisonstart', unit: '', soll: () => [45, 55], val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.start.n); return n ? sumS(ls, (s) => s.start.form) / n : NaN; } },
    { id: 'A31', label: 'Drift Ø Moral zum Saisonstart (letzte minus erste gezählte Saison)', unit: 'Pkt', key: 'zDriftMor', val: STATE_VALUES.zDriftMor },
    { id: 'A31', label: 'Drift Ø Form zum Saisonstart (letzte minus erste gezählte Saison)', unit: 'Pkt', key: 'zDriftForm', val: STATE_VALUES.zDriftForm },
    { id: 'A39', label: 'Playoff-Serien: Außenseiter mit besserem Zustand gewinnt', unit: '%', plaus: 'nur Information, Band → Schicht 4', val: (r, lv) => { const [n, w] = underdogSeries(stLeagues(r, lv)); return n ? `${pct0(w, n).toFixed(0)} (von ${n})` : NaN; } },
  ] },
  { kette: 'Kabine', rows: [
    { id: 'A10', label: 'Freundschaften je Verein (Saisonende)', unit: '', plaus: '„einige“ (R21)', val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.rel.friends) / Math.max(1, sumS(ls, (s) => s.rel.clubs)); } },
    { id: 'A10 (K3.5)', label: 'Feindschaften je Verein (Saisonende)', unit: '', key: 'zFoes', val: STATE_VALUES.zFoes },
    { id: 'A10 (K3.5)', label: 'Beste Freunde (Paare) je Verein', unit: '', soll: () => [0, 2], val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.rel.best) / Math.max(1, sumS(ls, (s) => s.rel.clubs)); } },
    { id: 'A10 (O-54)', label: 'Vereins-Saisons mit zwei Lagern', unit: '%', plaus: 'R21 ≈ 4 von 28 (14 %), Toleranz ± die Hälfte', key: 'zCamps', val: STATE_VALUES.zCamps },
    { id: 'A11 (K3.4)', label: 'Team-Wochen mit extremer Kabinenstimmung (> +80 / < −80)', unit: '%', soll: () => [0, 5], val: (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.cabin.ext), sumS(ls, (s) => s.cabin.n)); } },
    { id: 'A38', label: 'Median der Kabinenstimmung (Ø der Saisons)', unit: '', soll: () => [0.001, 999], plaus: '„meist leicht positiv“ (R21)', val: (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.cabin.med).filter((x) => !Number.isNaN(x))) },
    { id: 'A14 (K3.5)', label: 'Anlässe mit Handlung je Verein und Monat', unit: '', soll: () => [1, 3], plaus: 'R21, b3a: ohne die stillen', val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.events.n) / Math.max(1, sumS(ls, (s) => s.events.clubMonths)); } },
    { id: 'A14', label: 'Alle Anlässe einschließlich der stillen je Verein und Monat', unit: '', plaus: 'Information', val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.events.all ?? s.events.n) / Math.max(1, sumS(ls, (s) => s.events.clubMonths)); } },
    { id: 'A16 (K3.5)', label: 'Fanlieblinge je Verein (Ø)', unit: '', soll: () => [0, 2], val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.rel.fanFav) / Math.max(1, sumS(ls, (s) => s.rel.clubs)); } },
    { id: 'A16', label: 'Fanlieblinge, höchster Verein', unit: '', plaus: 'Information', val: (r, lv) => Math.max(0, ...stLeagues(r, lv).map((l) => l.state.rel.fanFavMax)) },
    { id: 'A17', label: 'Gegenmittel der KI je Verein und Saison', unit: '', plaus: 'ohne Ziel (E3.6)', val: (r, lv) => {
      const ls = stLeagues(r, lv); const clubs = Math.max(1, sumS(ls, (s) => s.rel.clubs)); const keys = new Set(ls.flatMap((l) => Object.keys(l.state.means)));
      return [...keys].filter((k) => k !== 'coachChanges').sort().map((k) => `${k} ${(sumS(ls, (s) => s.means[k] ?? 0) / clubs).toFixed(2)}`).join(' · ') || '–';
    } },
    { id: 'A18', label: 'Trainerwechsel je Liga und Saison (14 Teams)', unit: '', plaus: 'ohne Ziel (E3.3)', val: (r, lv) => mean(stLeagues(r, lv).map((l) => (l.state.means.coachChanges ?? 0) * perTeams(l))) },
    { id: 'A36 (O-54)', label: 'Unruhestifter (Spieler) je Liga und Saison (14 Teams)', unit: '', soll: () => [0, 2], plaus: 'heute „nie“ (O-54): 0 über alle Saisons ist ein Befund', val: (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.trouble.players * perTeams(l))) },
    { id: 'A36', label: 'Auflösungen von Unruhestiftern durch die KI je Liga und Saison', unit: '', plaus: 'ohne Ziel (E3.9)', val: (r, lv) => mean(stLeagues(r, lv).map((l) => (l.state.means.unruhestifterAufgeloest ?? 0) * perTeams(l))) },
    { id: 'A37', label: 'Wechselwünsche je Verein (Saisonende)', unit: '', plaus: 'Information, Grundlinie für Schicht 5', val: (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.wish.players) / Math.max(1, sumS(ls, (s) => s.rel.clubs)); } },
    { id: 'A37 (O-65)', label: 'Wechselwünsche, höchster Verein', unit: '', plaus: 'Ausreißer über 20 melden (O-65)', val: (r, lv) => Math.max(0, ...stLeagues(r, lv).map((l) => l.state.wish.maxClub)) },
  ] },
  { kette: 'Fans, Vorstand und KI-Maßnahmen', rows: [
    { id: 'A41', label: 'Fanstimmung je Vereinswoche: Ø (Streuung)', unit: '', plaus: 'S3-15, S3-21, S3-23', val: (r, lv) => { const m = leadPer(r, lv, (x) => x.fans); return Number.isNaN(m) ? NaN : `${m.toFixed(1)} (${Math.sqrt(Math.max(0, leadPer(r, lv, (x) => x.fansSq) - m * m)).toFixed(1)})`; } },
    { id: 'A42', label: 'Vertrauen des Vorstands je Vereinswoche (Ø)', unit: '', plaus: 'S3-16, S3-17, S3-19', val: (r, lv) => leadPer(r, lv, (x) => x.board) },
    { id: 'A42', label: 'Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70', unit: '%', plaus: 'wie oben', val: (r, lv) => (leadSum(r, lv, (x) => x.n) ? ([(x) => x.b35, (x) => x.b45, (x) => x.b70] as ((x: LeadS) => number)[]).map((f) => (100 * leadPer(r, lv, f)).toFixed(0)).join(' / ') : NaN) },
    { id: 'A43', label: 'Vereine mit Vertrauen unter 35 in der letzten Spielwoche (Stellvertreter Ultimatum)', unit: '%', plaus: 'V3 der Gegenprüfung; vor der Saisonbilanz gemessen', val: (r, lv) => { const xs = trustAtEnd(r, lv); return pct0(xs.filter((x) => x < 35).length, xs.length); } },
    { id: 'A44', label: 'Vereine mit Auftrag des Vorstands in der Saison', unit: '%', plaus: 'Information', val: (r, lv) => pct0(leadSum(r, lv, (x) => x.tasks), leadSum(r, lv, (x) => x.clubs)) },
    { id: 'A44 (O-117)', label: 'Aufträge des Vorstands: erfüllt', unit: '%', plaus: 'vor O-117 21 % (Endwelten S5-L5)', val: (r, lv) => { const xs = r.flatMap((x) => x.data.slice(ZK.SKIP_SEASONS)).flatMap((x) => x.squads?.clubs ?? []).filter((c) => c.lv === lv && c.task !== undefined); return pct0(xs.filter((c) => c.task === 1).length, xs.length); } },
    { id: 'A44', label: 'Wechsel an der Vereinsspitze je Liga und Saison (14 Teams)', unit: '', plaus: 'Information', val: (r, lv) => mean(stLeagues(r, lv).map((l) => (l.state.lead?.resets ?? 0) * perTeams(l))) },
    { id: 'A45', label: 'Trainerwechsel je Liga und Saison: Krise / Saisonziel / Sommer', unit: '', plaus: 'S3-24', val: (r, lv) => (stLeagues(r, lv).some((l) => l.state.measures) ? (['krise', 'ziel', 'sommer'] as const).map((w) => measPer(r, lv, (m) => m.coach.filter((x) => x[2] === w).length).toFixed(1)).join(' / ') : NaN) },
    { id: 'A45 (O-117)', label: 'Trainerwechsel im Sommer je Welt und Saison / Abfindungen zusammen / davon Vereine im Minus', unit: '', plaus: 'Information; Wechsel S5-L5 0,36 / 0,45 / 0,82, S5-L6 0,25 / 0,52 / 0,80, im Minus dort nicht möglich', val: (r, lv) => { const { seasons, xs } = coachSummers(r, lv); return xs.length ? `${(xs.length / seasons).toFixed(2).replace('.', ',')} / ${kEuro(xs.reduce((t, x) => t + x.fee, 0) / seasons)} / ${xs.filter((x) => x.balance < 0).length} von ${xs.length}` : NaN; } },
    { id: 'A45 (O-117)', label: 'je Trainerwechsel im Sommer: Abfindung / Mehrgehalt im Jahr (Ø)', unit: '', plaus: 'Information; minus = der neue verdient weniger', val: (r, lv) => { const { xs } = coachSummers(r, lv); return xs.length ? `${kEuro(xs.reduce((t, x) => t + x.fee, 0) / xs.length)} / ${kEuro(xs.reduce((t, x) => t + x.raise, 0) / xs.length)}` : NaN; } },
    { id: 'A46', label: 'Freie Cheftrainer am Saisonende (Welt): erste / letzte gezählte Saison', unit: '', plaus: 'S3-25; stabil um 20 wäre erwartet', val: (r, lv) => { const at = (i: number) => mean(r.map((x) => x.data.slice(x.data.length > ZK.SKIP_SEASONS ? ZK.SKIP_SEASONS : 0).at(i)?.leagues.find((l) => l.lv === lv)?.state?.measures?.freeCoaches).filter((x): x is number => typeof x === 'number')); return Number.isNaN(at(0)) ? NaN : `${at(0).toFixed(0)} / ${at(-1).toFixed(0)}`; } },
    { id: 'A47', label: 'Kapitän: Wirkung auf die Kabine Ø (Punkte) / Wechsel je Liga und Saison', unit: '', plaus: 'S3-27', val: (r, lv) => { const ms = stLeagues(r, lv).map((l) => l.state.measures).filter((x): x is MeasS => !!x); const n = ms.reduce((t, m) => t + m.captains, 0); return n ? `${(ms.reduce((t, m) => t + m.captainSum, 0) / n).toFixed(1)} / ${measPer(r, lv, (m) => m.captainChange).toFixed(1)}` : NaN; } },
    { id: 'A48', label: 'Ehrungen des Mäzens / Benefizspiele und Kindertage in der Krise je Liga und Saison', unit: '', plaus: 'S3-29', val: (r, lv) => (stLeagues(r, lv).some((l) => l.state.measures) ? `${measPer(r, lv, (m) => m.honor).toFixed(1)} / ${measPer(r, lv, (m) => (m.actions.benefiz ?? 0) + (m.actions.kindertag ?? 0)).toFixed(1)}` : NaN) },
    { id: 'A49', label: 'Schwere Zufallsereignisse je Verein und Saison', unit: '', plaus: 'S3-22; erwartet ≈ 0,33 (E3.49)', val: (r, lv) => { const ls = stLeagues(r, lv).filter((l) => l.state.events.severe !== undefined); return ls.length ? sumS(ls, (s) => s.events.severe ?? 0) / Math.max(1, sumS(ls, (s) => s.rel.clubs)) : 'nicht gemessen'; } },
  ] },
  { kette: 'Belastung', rows: [
    ...(['loadFit', 'loadFresh', 'loadPeak', 'loadLow', 'loadCondMar', 'inj', 'loadInjNow', 'loadFour', 'loadMoney'] as const).map((k): ZRow => ({ id: k === 'inj' || k === 'loadInjNow' || k === 'loadFour' ? 'A21' : k === 'loadMoney' ? 'A25' : 'A19', label: T.find((t) => t.key === k)!.label, unit: T.find((t) => t.key === k)!.unit, soll: tSoll(k), val: (r, lv) => tVal(r, k, lv) })),
    { id: 'A22 (K3.14)', label: 'Vielspieler: Feldspieler ab 20 Spielen mit Ø Eiszeit über 25 Minuten', unit: '%', soll: () => [0, 10], val: (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.heavy.heavy), sumS(ls, (s) => s.heavy.players)); } },
    { id: 'A22', label: 'Vielspieler: Zuwachs letzte minus erste gezählte Saison', unit: 'Pp', plaus: '„wächst nicht“ (O-59)', val: (r, lv) => driftOf(r, lv, (s) => pct0(s.heavy.heavy, s.heavy.players)) },
    { id: 'A22 (F12)', label: 'Frische der Vielspieler vor dem Spiel, mittleres Personal (Physio und Athletiktrainer 8–14)', unit: '%', soll: (lv) => ([[85, 88], [82, 85], [81, 84]] as [number, number][])[lv - 1], plaus: 'E3.64 (vorher 80–82, P-25 F14), gemessen nach E3.31', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.heavy.freshMid?.[0] ?? 0); return n ? sumS(ls, (s) => s.heavy.freshMid![1]) / n : NaN; } },
    { id: 'A22', label: 'Frische der Vielspieler vor dem Spiel, alle Vereine', unit: '%', plaus: 'Information: besseres Personal hält frischer (E3.31)', val: (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.heavy.fresh[0]); return n ? sumS(ls, (s) => s.heavy.fresh[1]) / n : NaN; } },
    { id: 'A32', label: 'Vereine mit Kurzlager je Saison; Lager je Art', unit: '', plaus: 'ohne Ziel (E3.9)', val: (r, lv) => { const ls = stLeagues(r, lv); const k: Record<string, number> = {}; for (const l of ls) for (const [a, b] of Object.entries(l.state.camps.byKind)) k[a] = (k[a] ?? 0) + b; return `${pct0(sumS(ls, (s) => s.camps.withCamp), sumS(ls, (s) => s.camps.clubs)).toFixed(0)} % · ${Object.entries(k).map(([a, b]) => `${a} ${b}`).join(', ') || 'keine'}`; } },
    { id: 'A32', label: 'Verletzungen während eines Kurzlagers je Liga und Saison', unit: '', plaus: 'selten', val: (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.camps.inj * perTeams(l))) },
    { id: 'A34', label: 'Spiele mit Platzhaltern (Personalmangel) je Team und Saison (52 Spiele)', unit: '', plaus: 'selten (E3.9)', key: 'zTemps', val: STATE_VALUES.zTemps },
    { id: 'A3', label: 'Fangquote je Torhüter ab 20 Spielen: Streuung (Standardabweichung)', unit: 'Pp', plaus: 'ohne Ziel (E3.11, L4)', val: (r, lv) => { const xs = stLeagues(r, lv).flatMap((l) => l.state.sv); if (xs.length < 2) return NaN; const m = mean(xs); return Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / (xs.length - 1)); } },
  ] },
  { kette: 'Sommer', rows: [
    { id: 'A31', label: 'Ø Chemie der Reihen / Ø Eingespieltheit der Systeme zum Saisonstart', unit: '', plaus: 'ohne Ziel (E3.8)', val: (r, lv) => { const ls = stLeagues(r, lv); const c = sumS(ls, (s) => s.start.chemN), f = sumS(ls, (s) => s.start.famN); return c ? `${(sumS(ls, (s) => s.start.chem) / c).toFixed(1)} / ${f ? (sumS(ls, (s) => s.start.fam) / f).toFixed(1) : '–'}` : NaN; } },
    { id: 'A33', label: 'Ø Eingespieltheit: Saisonstart / Jahreswechsel / Saisonende', unit: '', plaus: 'ohne Ziel (E3.9)', val: (r, lv) => { const ls = stLeagues(r, lv); return ls.length ? [0, 1, 2].map((i) => famAt(ls, i).toFixed(1)).join(' / ') : NaN; } },
  ] },
];

function zFmt(v: ZVal, unit: string): string {
  if (typeof v === 'string') return v;
  if (Number.isNaN(v)) return '–';
  const d = Math.abs(v) >= 10 ? 1 : 2;
  return `${v.toFixed(d).replace('.', ',')}${unit === '%' ? ' %' : ''}`;
}
function zAmpel(v: ZVal, s: [number, number] | null | undefined): string {
  if (!s) return '';
  if (typeof v !== 'number' || Number.isNaN(v)) return '';
  const [lo, hi] = s;
  if (v >= lo && v <= hi) return '🟢';
  const span = nearMiss(lo, hi);
  return v >= lo - span && v <= hi + span ? '🟡' : '🔴';
}
const sollText = (s: [number, number] | null | undefined) => (!s ? '' : s[1] >= 999 ? `mind. ${s[0]}` : s[0] <= 0 && s[0] > -1 ? `höchstens ${s[1]}` : `${s[0]} bis ${s[1]}`);

export function stateReport(stands: { key: string; runs: Run[] }[]): { md: string; data: unknown } | null {
  const base = stands[0];
  if (!base || !base.runs.some((r) => r.data.some((s) => s.leagues.some((l) => l.state)))) return null;
  const md: string[] = ['# T-14 Schicht 3 – Ergebnistabellen je Kette', '', `Stand ${base.key}: ${base.runs.length} Welten × ${base.runs[0]?.data.length ?? 0} Saisons, davon die ersten ${ZK.SKIP_SEASONS} nicht gezählt (E3.30). Zählgrößen je Liga auf 14 Teams, je Team auf 52 Spiele hochgerechnet (E3.11). Ampel 🟢 im Soll, 🟡 knapp, 🔴 deutlich daneben; ohne Soll = ohne Ziel (Plausibilität). Spalte „Vorschlag“ füllt die Auswertung.`, ''];
  const data: Record<string, Record<string, ZVal[]>> = {};
  // Volle Ampeltabelle für jeden Stand (Gegenprüfung V1): Eine Freigabe gilt für den Stand, der ins Spiel kommt, nicht nur für die Basis
  for (const stand of stands) for (const k of ZUSTAND_KETTEN) {
    const first = stand === base;
    md.push(`## ${k.kette}${stands.length > 1 ? ` – Stand ${stand.key}` : ''}`, '', '| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |', '|---|---|---|---|---|---|---|');
    for (const row of k.rows) {
      const vals = LV.map((lv) => row.val(stand.runs, lv));
      const solls = LV.map((lv) => (row.key ? targetRange(row.key, lv) : row.soll?.(lv) ?? null)), on = !!row.key && watched(row.key);
      const range = solls.every((s) => sollText(s) === sollText(solls[0])) ? sollText(solls[0]) : solls.map(sollText).join(' / '), st = on ? range : range && `ohne Ziel (Richtwert ${range})`;
      md.push(`| ${row.id} | ${row.label}${row.unit && row.unit !== '%' ? ` (${row.unit})` : ''} | ${st || 'ohne Ziel'}${row.plaus ? ` – ${row.plaus}` : ''} | ${vals.map((v, i) => `${zFmt(v, row.unit)} ${on ? zAmpel(v, solls[i]) : ''}`.trim()).join(' | ')} | |`);
      (data[first ? k.kette : `${k.kette} – ${stand.key}`] ??= {})[`${row.id} ${row.label}`] = vals;
    }
    md.push('');
  }
  // A27: Spielbild der Welt (Bänder aus Schicht 2): Zeilen außerhalb des Ziels
  const z = stufe1(base.runs).ziele.slice(1).filter((r) => ['Spiel', 'Ausgeglichenheit', 'Spielstatistik'].includes(String(r[0])) && r[6] !== 'grün' && r[6] !== 'Info' && r[6] !== 'keine Daten');
  md.push('## Spielbild der Welt (A27, Bänder aus Schicht 2)', '', z.length ? `${z.length} Zeile(n) außerhalb des Ziels:` : 'Alle Zeilen der Gruppen Spiel, Ausgeglichenheit und Spielstatistik im Ziel.', '');
  if (z.length) md.push('| Kennzahl | Liga | Wert | Ziel | Ampel |', '|---|---|---|---|---|', ...z.map((r) => `| ${r[1]} | ${r[3]} | ${typeof r[4] === 'number' ? r[4].toFixed(2).replace('.', ',') : '–'} | ${r[5]} | ${r[6]} |`), '');
  // Varianten gegen die Basis (A23, A28, A29)
  const keyRows: [string, (runs: Run[], lv: number) => ZVal][] = [
    ['Siegchance +1 Stärkepunkt nach Nennstärke (%)', (r, lv) => tVal(r, 'p1', lv)],
    ['Siegchance +1 Stärkepunkt nach Tagesstärke (%)', (r, lv) => { const ps = stLeagues(r, lv).flatMap((l) => l.state.dayPairs ?? []); return ps.length ? curve(ps).p1 : NaN; }],
    ['Heimsiege (%)', (r, lv) => tVal(r, 'home', lv)],
    ['Verlängerung (%)', (r, lv) => tVal(r, 'ot', lv)],
    ['Top 4 gegen Bottom 4 (%)', (r, lv) => tVal(r, 'top4', lv)],
    ['Punkte/Spiel Erster minus Letzter', (r, lv) => tVal(r, 'ppgSpread', lv)],
    ['Tagesstärke minus Nennstärke (Pkt)', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.gap[0]); return n ? sumS(ls, (s) => s.gap[1]) / n : NaN; }],
    [`Team-Spieltage Tagesstärke ≥ Nennstärke + ${ZK.TOP_GAP} (%)`, (r, lv) => { const ls = stLeagues(r, lv); const i = ZK.TOP_BINS.indexOf(ZK.TOP_GAP); return pct0(sumS(ls, (s) => s.team.bins[i]), sumS(ls, (s) => s.team.n)); }],
    [`Vereine mit Moral-Phase ≥ ${ZK.TEAM_MOR_HI} (≥ ${ZK.MOR_PHASE_GAMES} Spiele) je Liga und Saison`, (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.team.runs.filter((x) => x >= ZK.MOR_PHASE_GAMES).length * perTeams(l)))],
    ['Mannschaftsschnitt Moral / Form / Fitness: Moral (Ø)', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? sumS(ls, (s) => s.team.mor) / n : NaN; }],
    ['Mannschaftsschnitt Form (Ø)', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? sumS(ls, (s) => s.team.form) / n : NaN; }],
    ['Mannschaftsschnitt Fitness (Ø)', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.team.n); return n ? sumS(ls, (s) => s.team.fit) / n : NaN; }],
    ['Tore pro Spiel', (r, lv) => tVal(r, 'goals', lv)],
    ['Spiele mit 10+ Toren (%)', (r, lv) => tVal(r, 'ge10', lv)],
    ['Spiele mit einem Tor Unterschied (%)', (r, lv) => tVal(r, 'one', lv)],
    ['Siegchance +3 Stärkepunkte nach Nennstärke (%)', (r, lv) => tVal(r, 'p3', lv)],
    ['Siegchance +3 Stärkepunkte nach Tagesstärke (%)', (r, lv) => { const ps = stLeagues(r, lv).flatMap((l) => l.state.dayPairs ?? []); return ps.length ? curve(ps).p3 : NaN; }],
    [`Team-Spieltage Tagesstärke ≥ Nennstärke + 1,0 (%)`, (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.team.bins[ZK.TOP_BINS.length - 1]), sumS(ls, (s) => s.team.n)); }],
    ['Team-Spiele mit Mannschaftsschnitt Form ≥ 60 (%)', (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.team.formHi), sumS(ls, (s) => s.team.n)); }],
    ['Team-Spiele mit Fitness ≥ top am Anspruch (%)', (r, lv) => { const ls = stLeagues(r, lv); return pct0(sumS(ls, (s) => s.team.fitHi), sumS(ls, (s) => s.team.n)); }],
    ['Form der Aufgestellten: Streuung', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.dist.n); if (!n) return NaN; const m = sumS(ls, (s) => s.dist.form) / n; return Math.sqrt(Math.max(0, sumS(ls, (s) => s.dist.formSq) / n - m * m)); }],
    ['Moral-Mitte je Verein Ø (Saisonende)', (r, lv) => mean(stLeagues(r, lv).flatMap((l) => l.state.mitte ?? []))],
    ['Heimkabine Ø Stufe (Saisonende)', (r, lv) => mean(stLeagues(r, lv).flatMap((l) => l.state.locker ?? []))],
    ['Frische der Vielspieler vor dem Spiel (%)', (r, lv) => { const ls = stLeagues(r, lv); const n = sumS(ls, (s) => s.heavy.fresh[0]); return n ? sumS(ls, (s) => s.heavy.fresh[1]) / n : NaN; }],
    ['Gekippte zurück zum 1. Spieltag der nächsten Saison (%)', (r, lv) => { const [n, b] = recovery(r, lv); return pct0(b, n); }],
    ['Euphorie-Phasen ≥ 20 Wochen (%)', (r, lv) => { const xs = stLeagues(r, lv).flatMap((l) => l.state.calm.euph.map(([, n]) => n)); return pct0(xs.filter((n) => n >= ZK.EUPH_LONG).length, xs.length); }],
    ['Kippende Vereine je Liga und Saison', (r, lv) => mean(stLeagues(r, lv).map((l) => new Set(l.state.calm.kipp.map(([c]) => c)).size * perTeams(l)))],
    ['Längste Niederlagenserie (Ø)', (r, lv) => mean(stLeagues(r, lv).map((l) => l.state.series.maxLoss))],
    // T-14 E3.42/E3.43: Umfeld je Vereinswoche und Folgen für die Vereinsführung
    ...((): [string, (r: Run[], lv: number) => ZVal][] => {
      const L = (r: Run[], lv: number) => stLeagues(r, lv).map((l) => l.state.lead).filter((x): x is NonNullable<typeof x> => !!x);
      const sumL = (r: Run[], lv: number, f: (x: NonNullable<StateLg['lead']>) => number) => L(r, lv).reduce((t, x) => t + f(x), 0);
      const per = (r: Run[], lv: number, f: (x: NonNullable<StateLg['lead']>) => number) => { const n = sumL(r, lv, (x) => x.n); return n ? sumL(r, lv, f) / n : NaN; };
      return [
        ['Fanstimmung je Vereinswoche (Ø)', (r, lv) => per(r, lv, (x) => x.fans)],
        ['Fanstimmung: Streuung über Vereinswochen', (r, lv) => { const m = per(r, lv, (x) => x.fans); return Math.sqrt(Math.max(0, per(r, lv, (x) => x.fansSq) - m * m)); }],
        ['Sponsorenstimmung je Vereinswoche (Ø)', (r, lv) => per(r, lv, (x) => x.spons)],
        ['Vertrauen des Vorstands je Vereinswoche (Ø)', (r, lv) => per(r, lv, (x) => x.board)],
        ['Vereinswochen mit Vertrauen unter 35 / unter 45 / ab 70 (%)', (r, lv) => (sumL(r, lv, (x) => x.n) ? [(x: NonNullable<StateLg['lead']>) => x.b35, (x: NonNullable<StateLg['lead']>) => x.b45, (x: NonNullable<StateLg['lead']>) => x.b70].map((f) => (per(r, lv, f) * 100).toFixed(0)).join(' / ') : NaN)],
        ['Wechsel an der Vereinsspitze je Liga und Saison (14 Teams)', (r, lv) => mean(stLeagues(r, lv).map((l) => (l.state.lead?.resets ?? 0) * perTeams(l)))],
        ['Vereine mit Auftrag des Vorstands in der Saison (%)', (r, lv) => pct0(sumL(r, lv, (x) => x.tasks), sumL(r, lv, (x) => x.clubs))],
        ['Trainerwechsel je Liga und Saison (14 Teams)', (r, lv) => mean(stLeagues(r, lv).map((l) => (l.state.means.coachChanges ?? 0) * perTeams(l)))],
        ['Anlässe je Verein und Monat (alle, mit stillen)', (r, lv) => { const ls = stLeagues(r, lv); const m = sumS(ls, (s) => s.events.clubMonths); return m ? sumS(ls, (s) => s.events.all) / m : NaN; }],
        ['Pressekonferenzen je Verein und Saison', (r, lv) => { const ls = stLeagues(r, lv); return sumS(ls, (s) => s.means.pressekonferenz ?? 0) / Math.max(1, sumS(ls, (s) => s.rel.clubs)); }],
      ];
    })(),
    ['Verletzungen je Team und Saison', (r, lv) => tVal(r, 'inj', lv)],
    ['Kondition im März', (r, lv) => tVal(r, 'loadCondMar', lv)],
  ];
  for (const v of stands.slice(1)) {
    md.push(`## Variante ${v.key} gegen Basis`, '', '| Kennzahl | Liga 1 Basis → Variante | Liga 2 | Liga 3 |', '|---|---|---|---|');
    for (const [label, f] of keyRows) md.push(`| ${label} | ${LV.map((lv) => `${zFmt(f(base.runs, lv), '')} → ${zFmt(f(v.runs, lv), '')}`).join(' | ')} |`);
    if (v.key === 'ki-ohne-steuerung') {
      const w = LV.map((lv) => { const f = keyRows[5][1]; return Number(f(base.runs, lv)) - Number(f(v.runs, lv)); });
      md.push('', `**A23 (K3.13) Wert der Steuerung** (Tagesstärke minus Nennstärke, Basis minus ohne Steuerung; Soll 0,3–0,5): ${LV.map((lv, i) => `Liga ${lv} ${zFmt(w[i], '')} ${zAmpel(w[i], [0.3, 0.5])}`).join(' · ')}`);
    }
    md.push('');
  }
  md.push(...measuresReport(stands));
  md.push('## Nicht geprüft', '', '- A24 Staff-Skala (O-61): Entscheidung am Haltepunkt 1 mit Daten.', '- A1–A4, A30 und A5 stehen im Bericht des Spiel-Labors (M3a), A26 in M3f.', '');
  return { md: md.join('\n'), data };
}

// ---------------------------------------------------------------- T-14 Schicht 4

const REASON_TEXT: Record<LicenceReason, string> = { balance: 'Kontostand', away: 'Gästekabine', payroll: 'Gehaltsrahmen' };
/** Zahl der Wechsel zwischen den Ebenen, die nicht zum Ligaformat passt: [geprüfte Sommer, Abweichungen] (Sommer mit Zwangsabstieg oder Insolvenz ausgenommen) */
function moveFaults(runs: Run[]): [number, number] {
  let n = 0, bad = 0;
  for (const r of runs) for (const s of r.data) {
    if (s.events.length || !s.leagues.some((l) => l.liga)) continue;
    const moved = (from: number, to: number) => s.clubs.filter((c) => c.lv === from && (s.levelAfter[c.id] ?? 4) === to).length;
    const ex = (lv: number) => (leagueOf(s, lv)?.liga?.noneUp ? 0 : 1);
    n++;
    if (moved(2, 1) !== ex(2) || moved(1, 2) !== ex(2) || moved(3, 2) !== ex(3) || moved(2, 3) !== ex(3) || moved(3, 4) !== 2 || moved(1, 3) + moved(3, 1) > 0) bad++;
  }
  return [n, bad];
}

/** Erreichte Runde je Stärkerang (Saisonstart, in der eigenen Staffel) gegen die Chancen-Tabellen der Prämien (A27, E4.8) */
function chanceRows(runs: Run[], levels: number[]): { n: number; got: number[][] } {
  const got = Array.from({ length: 14 }, () => [0, 0, 0]);
  let n = 0;
  for (const r of runs) for (const s of counted(r)) for (const lv of levels) {
    const by = new Map<string, Cl[]>();
    for (const c of s.clubs) if (c.lv === lv && c.lid && c.post !== undefined && c.strength !== null) by.set(c.lid, [...(by.get(c.lid) ?? []), c]);
    for (const cs of by.values()) {
      n++;
      cs.sort((a, b) => (a.bestRank !== undefined && b.bestRank !== undefined ? a.bestRank - b.bestRank : b.strength! - a.strength!)).forEach((c, i) => [3, 2, 1].forEach((need, k) => { if (c.post! >= need) got[i][k]++; }));
    }
  }
  return { n, got };
}

const LIGA_KETTEN: { kette: string; rows: [string, string][] }[] = [
  { kette: 'Tabelle', rows: [['A1', 'ppgSpread'], ['A2', 'top4'], ['A3', 'top4Ot'], ['A4', 'lgLast'], ['A5', 'lgStreak'], ['A6', 'lgStreakOut'], ['A7', 'p1'], ['A7', 'p3']] },
  { kette: 'Playoffs und Meister', rows: [['A8', 'lgSeries'], ['A8', 'lgUpset'], ['A9', 'lgPre'], ['A11', 'lgFirst'], ['A11', 'ksChamps']] },
  { kette: 'Startwelt und Stars', rows: [['A12', 'lgStartGap'], ['A12', 'lgStartMax'], ['A12', 'lgFrame'], ['A13', 'lgStartLast'], ['A14', 'strDrift'], ['A15', 'stTop10'], ['A15', 'stP50'], ['A15', 'stG20']] },
  { kette: 'Auf- und Abstieg, Auflagen', rows: [['A17', 'lgNew'], ['A18', 'promoSurvive'], ['A18', 'lgPromoGap'], ['A21', 'lgNoUp'], ['A22', 'lgVenueFine'], ['A23', 'lgYouthFine']] },
  { kette: 'Vorstand', rows: [['A25', 'lgGoal'], ['A26', 'lgTrust']] },
];

/** Ergebnistabellen der Schicht 4 je Stand (`schicht4.md`); null, wenn kein Lauf den Messfühler `liga` hat */
export function leagueReport(stands: { key: string; runs: Run[] }[]): { md: string } | null {
  if (!stands.some((s) => s.runs.some((r) => r.data.some((x) => x.leagues.some((l) => l.liga))))) return null;
  const md = ['# T-14 Schicht 4 – Saison und Liga', '', `Zeilen nach \`docs/t14-daten/abdeckung-schicht4.md\`. ${stands[0].runs.length} Welten × ${stands[0].runs[0]?.data.length ?? 0} Saisons, die erste nicht gezählt (E3.30), außer in den Zeilen „Startwelt“. Tabelle und Niederlagenserien je Staffel.`, ''];
  for (const st of stands) {
    const ziele = stufe1(st.runs).ziele;
    md.push(`## Stand ${st.key}`, '');
    for (const k of LIGA_KETTEN) {
      md.push(`### ${k.kette}`, '', '| Zeile | Prüfkriterium | Soll (L1 / L2 / L3) | Liga 1 | Liga 2 | Liga 3 | Vorschlag |', '|---|---|---|---|---|---|---|');
      for (const [id, key] of k.rows) {
        const t = T.find((x) => x.key === key)!;
        const on = (lv: number) => !t.only || t.only.includes(lv);
        const vals = LV.map((lv) => ziele.find((r) => r[1] === t.label && r[3] === `Liga ${lv}`)?.[4]);
        const solls = LV.map((lv) => (!on(lv) ? '–' : isFree(t, lv) ? 'ohne Ziel' : t.mech ? sollText(targetRange(key, lv)) : `ohne Ziel (Richtwert ${sollText(targetRange(key, lv))})`));
        md.push(`| ${id} | ${t.label}${t.unit && t.unit !== '%' ? ` (${t.unit})` : ''} | ${solls.every((x) => x === solls[0]) ? solls[0] : solls.join(' / ')} | ${LV.map((lv, i) => (on(lv) && typeof vals[i] === 'number' ? `${zFmt(vals[i] as number, t.unit)} ${t.mech ? zAmpel(vals[i] as number, targetRange(key, lv)) : ''}` : '–')).join(' | ')} | |`);
      }
      md.push('');
    }
    const [n, bad] = moveFaults(st.runs);
    md.push(`A16 Wechsel nach Ligaformat: ${n ? `${bad} Abweichungen in ${n} Sommern ${bad ? '🔴' : '🟢'}` : 'keine Daten'}.`, '');
    // Prämien: Liga 1 und 2 zusammen, Liga 3 für sich (zwei Staffeln teilen sich einen Titel, E4.24)
    md.push('### A27 Erfolgschance nach Stärkerang (gemessen gegen Tabelle, %)', '', '| Rang | Meister Tabelle (L1+L2 / L3) | L1+L2 | L3 | Finale Tabelle (L1+L2 / L3) | L1+L2 | L3 | Playoffs Tabelle | L1+L2 | L3 |', '|---|---|---|---|---|---|---|---|---|---|');
    const a = chanceRows(st.runs, [1, 2]), b = chanceRows(st.runs, [3]);
    const tables = [CONFIG.FINE.TITLE_CHANCE, CONFIG.FINE.FINAL_CHANCE, CONFIG.FINE.PLAYOFF_CHANCE];
    const cell = (x: typeof a, i: number, k: number, want: number) => { const v = pct0(x.got[i][k], x.n); return Number.isNaN(v) ? '–' : `${v.toFixed(0)}${i < 4 ? ` ${Math.abs(v - want) <= 10 ? '🟢' : Math.abs(v - want) <= 15 ? '🟡' : '🔴'}` : ''}`; };
    for (let i = 0; i < 14; i++) md.push(`| ${i + 1} | ${tables.map((t, k) => { const want = 100 * (t[i] ?? 0), half = k < 2 ? want / 2 : want; return `${want.toFixed(0)}${k < 2 ? ` / ${half.toFixed(0)}` : ''} | ${cell(a, i, k, want)} | ${cell(b, i, k, half)}`; }).join(' | ')} |`);
    md.push('', `Ziel (E4.12): Rang 1–4 höchstens 10 Punkte daneben, im Endlauf 5. Tabellen ausgewertet: ${a.n} (L1+L2), ${b.n} (L3); Zufall bei 36 % etwa ± ${a.n ? (196 * Math.sqrt((0.36 * 0.64) / a.n)).toFixed(0) : '–'} / ${b.n ? (196 * Math.sqrt((0.36 * 0.64) / b.n)).toFixed(0) : '–'} Punkte.`, '');
    // Auf- und Abstiegsaussicht der Klauseln (E4.18), Klassen wie in `leagueOutlook`
    const O = CONFIG.OUTLOOK, seen = { up: [[0, 0], [0, 0], [0, 0]], down: [[0, 0], [0, 0], [0, 0]] };
    for (const r of st.runs) for (const s of counted(r)) for (const lid of new Set(s.clubs.map((c) => c.lid))) {
      const cs = s.clubs.filter((c) => c.lid === lid && c.lid && c.bestRank !== undefined).sort((x, y) => x.bestRank! - y.bestRank!);
      cs.forEach((c, i) => {
        const pos = i / Math.max(1, cs.length - 1), to = s.levelAfter[c.id] ?? 4;
        const u = seen.up[pos < O.UP_TOP ? 0 : pos < O.UP_NEAR ? 1 : 2], d = seen.down[pos > O.DOWN_BOTTOM ? 0 : pos > O.DOWN_NEAR ? 1 : 2];
        if (c.lv > 1) { u[1]++; if (to < c.lv) u[0]++; }
        d[1]++; if (to > c.lv) d[0]++;
      });
    }
    const chance = (x: number[], want: number) => { const v = pct0(x[0], x[1]); return Number.isNaN(v) ? '–' : `${v.toFixed(0)} gegen ${(100 * want).toFixed(0)} ${Math.abs(v - 100 * want) <= 10 ? '🟢' : '🔴'}`; };
    md.push(`Aussicht der Klauseln, gemessen gegen Tabelle (%, höchstens 10 Punkte daneben, E4.18): Aufstieg Stärkste / Verfolger / Rest ${seen.up.map((x, i) => chance(x, O.UP[i])).join(' · ')}; Abstieg Schwächste / Gefährdete / Rest ${seen.down.map((x, i) => chance(x, O.DOWN[i])).join(' · ')}.`, '');
    // Information, ohne Ziel (E4.9) und Einzelheiten
    const info: [string, (lv: number) => string][] = [
      ['A6 längste Serie überhaupt (Verein)', (lv) => { const g = st.runs.flatMap((r) => counted(r).flatMap((s) => (leagueOf(s, lv)?.liga?.groups ?? []).map((x) => ({ n: x.streak, who: r.names[x.streakClub] ?? x.streakClub })))).sort((x, y) => y.n - x.n)[0]; return g ? `${g.n} (${g.who})` : '–'; }],
      ['A25 Saisonziel erreicht nach Ziel: Titel / Halbfinale / Viertelfinale / Pre-Playoffs / Klassenerhalt (%)', (lv) => ['title', 'semifinal', 'quarterfinal', 'prePlayoffs', 'survival'].map((g) => { const xs = st.runs.flatMap((r) => counted(r).flatMap((s) => s.clubs.filter((c) => c.lv === lv && c.goalOk !== undefined && c.lead?.goal === g))); return xs.length ? pct0(xs.filter((c) => c.goalOk).length, xs.length).toFixed(0) : '–'; }).join(' / ')],
      ['A26 Vertrauen unter 35 in der letzten Spielwoche, vor der Bilanz (%)', (lv) => { const xs = trustAtEnd(st.runs, lv); return xs.length ? pct0(xs.filter((x) => x < 35).length, xs.length).toFixed(1).replace('.', ',') : '–'; }],
      ['Playdowns Liga 2: Absteiger nach Platz 11 / 12 / 13 / 14 (%)', (lv) => { if (lv !== 2) return '–'; const xs = st.runs.flatMap((r) => counted(r).flatMap((s) => s.clubs.filter((c) => c.lv === 2 && (s.levelAfter[c.id] ?? 4) > 2 && c.place))); return xs.length ? [11, 12, 13, 14].map((p) => pct0(xs.filter((c) => c.place === p).length, xs.length).toFixed(0)).join(' / ') : '–'; }],
      ['A18 Neulinge halten die Klasse', (lv) => { const xs = lv === 3 ? st.runs.flatMap((r) => arrivals(r, 3)).filter((x) => x.from === null) : []; return xs.length ? `${xs.filter((x) => (x.s.levelAfter[x.c.id] ?? 4) <= 3).length} von ${xs.length}` : '–'; }],
      ['A17 Neulinge unter 0,3 Punkten je Spiel', (lv) => { const xs = lv === 3 ? st.runs.flatMap((r) => arrivals(r, 3)).filter((x) => x.from === null) : []; return xs.length ? `${xs.filter((x) => x.c.ppg < 0.3).length} von ${xs.length}` : '–'; }],
      ['A19 Absteiger steigt im Folgejahr wieder ab / direkt wieder auf', (lv) => { const xs = st.runs.flatMap((r) => arrivals(r, lv)).filter((x) => x.from !== null && x.from < lv); const to = (x: (typeof xs)[number]) => x.s.levelAfter[x.c.id] ?? 4; return xs.length ? `${xs.filter((x) => to(x) > lv).length} / ${xs.filter((x) => to(x) < lv).length} von ${xs.length}` : '–'; }],
      ['A21 verweigerte Lizenzen je Saison (Gründe)', (lv) => { const lg = st.runs.flatMap((r) => counted(r).map((s) => leagueOf(s, lv)?.liga)).filter((x): x is LeagueLg => !!x && x.champUp !== null); const d = lg.flatMap((x) => x.denied); return lg.length ? `${(d.length / lg.length).toFixed(1).replace('.', ',')}${d.length ? ` (${(Object.keys(REASON_TEXT) as LicenceReason[]).map((k) => [REASON_TEXT[k], d.filter((x) => x === k).length] as const).filter(([, c]) => c).map(([t, c]) => `${t} ${c}`).join(', ')})` : ''}` : '–'; }],
      ['A21 Saisons, in denen niemand eine Lizenz bekam', (lv) => { const lg = st.runs.flatMap((r) => counted(r).map((s) => leagueOf(s, lv)?.liga)).filter((x): x is LeagueLg => !!x && x.champUp !== null); return lg.length ? `${lg.filter((x) => x.noneUp).length} von ${lg.length}` : '–'; }],
    ];
    md.push('### Information (ohne Ziel)', '', '| Zeile | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|', ...info.map(([l, f]) => `| ${l} | ${LV.map(f).join(' | ')} |`), '');
  }
  return { md: md.join('\n') + '\n' };
}

/** Überwachungsbericht: nur die beobachteten Größen, geordnet nach Block und Mechanik (A-138); `ziele` aus `stufe1` */
export function monitorReport(ziele: Row[]): string[] {
  const rows = ziele.slice(1), md: string[] = [], amp: Record<string, string> = { 'grün': '🟢', gelb: '🟡', rot: '🔴' };
  const num = (v: number) => v.toFixed(Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2).replace('.', ',').replace(/^-/, '−');
  const cell = (r: Row | undefined) => (!r ? '–' : typeof r[4] === 'number' ? `${num(r[4])} ${amp[String(r[6])] ?? `(${r[6]})`}` : String(r[6]));
  const extreme = new Set(T.filter((t) => t.extreme).map((t) => t.label));
  const count = (a: string) => rows.filter((r) => r[10] && r[10] !== REGEL && r[6] === a).length;
  md.push(`${count('grün')} grün, ${count('gelb')} gelb, ${count('rot')} rot; ohne Ampel: ${rows.filter((r) => r[10] && r[10] !== REGEL && !(String(r[6]) in amp)).length}.`, '');
  const broken = rows.filter((r) => r[10] === REGEL && (r[6] === 'rot' || r[6] === 'gelb'));
  md.push(broken.length ? `**Regelprüfung verletzt:** ${broken.map((r) => `${r[1]} (${r[3]}: ${r[4]})`).join('; ')}` : 'Regelprüfungen ohne Befund.', '');
  for (const { block, mechs } of MECHANIKEN) {
    md.push(`## ${block}`, '', '| Mechanik | Größe | Ziel | Liga 1 | Liga 2 | Liga 3 |', '|---|---|---|---|---|---|');
    for (const mech of mechs) for (const label of new Set(rows.filter((r) => r[10] === mech).map((r) => String(r[1])))) {
      const own = rows.filter((r) => r[1] === label && r[10] === mech), all = own.find((r) => r[3] === 'alle Ligen'), goals = [...new Set(own.map((r) => String(r[5])))];
      const text = `${label}${own[0][2] ? ` (${own[0][2]})` : ''}${extreme.has(label) ? ' – Extremwert' : ''}`;
      md.push(`| ${mech} | ${text} | ${goals.join(' / ')} | ${all ? `alle: ${cell(all)} | | ` : LV.map((lv) => cell(own.find((r) => r[3] === `Liga ${lv}`))).join(' | ')} |`);
    }
    md.push('');
  }
  return md;
}
